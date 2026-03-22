import os
import math
from typing import Any, Dict, Tuple

import numpy as np


MODEL_PATHS = [
    # You can rename/copy your pre-trained model here.
    os.path.join(os.path.dirname(__file__), "model.joblib"),
    os.path.join(os.path.dirname(__file__), "model.pkl"),
]


def _sigmoid(x: float) -> float:
    return 1.0 / (1.0 + math.exp(-x))


def _fallback_probability(features: Dict[str, Any]) -> float:
    """
    Deterministic baseline (until you plug in a real model).
    Produces a probability in [0, 1] using a simple logistic heuristic.
    """

    age = float(features["age"])
    sex = float(features["sex"])  # 1 male, 0 female
    chest_pain_type = float(features["chest_pain_type"])
    resting_bp_s = float(features["resting_bp_s"])
    cholesterol = float(features["cholesterol"])
    fasting_blood_sugar = float(features["fasting_blood_sugar"])  # 1 if > 120, else 0
    resting_ecg = float(features["resting_ecg"])
    max_heart_rate = float(features["max_heart_rate"])
    exercise_angina = float(features["exercise_angina"])  # 1 yes, else 0
    oldpeak = float(features["oldpeak"])
    st_slope = float(features["st_slope"])

    # Rough scaling to keep logits in a stable range.
    logit = (
        -8.0
        + 0.045 * age
        + 0.55 * sex
        + 0.35 * chest_pain_type
        + 0.015 * resting_bp_s
        + 0.006 * cholesterol
        + 0.75 * fasting_blood_sugar
        + 0.25 * resting_ecg
        - 0.03 * max_heart_rate
        + 0.60 * exercise_angina
        + 0.95 * oldpeak
        + 0.30 * st_slope
    )

    return float(_sigmoid(logit))


def _try_load_joblib_model():
    """
    Attempt to load a pre-trained sklearn-like model (joblib/pickle).
    Expected interface: predict_proba(X) -> [n_samples, 2] or [n_samples, 1]
    """
    try:
        import joblib  # lazy import

        for p in MODEL_PATHS:
            if os.path.exists(p):
                return joblib.load(p)
    except Exception:
        return None

    return None


_MODEL = _try_load_joblib_model()


def predict_heart_disease(payload: Dict[str, Any]) -> Tuple[int, float]:
    """
    Return (prediction, probability).

    - prediction: 0 or 1
    - probability: float in [0, 1] representing risk for class 1
    """
    # If you have a real model available, use it; otherwise fallback.
    model = _MODEL
    import pandas as pd
    X = pd.DataFrame([{
    "age": float(payload["age"]),
    "sex": float(payload["sex"]),
    "chest_pain_type": float(payload["chest_pain_type"]),
    "resting_bp_s": float(payload["resting_bp_s"]),
    "cholesterol": float(payload["cholesterol"]),
    "fasting_blood_sugar": float(payload["fasting_blood_sugar"]),
    "resting_ecg": float(payload["resting_ecg"]),
    "max_heart_rate": float(payload["max_heart_rate"]),
    "exercise_angina": float(payload["exercise_angina"]),
    "oldpeak": float(payload["oldpeak"]),
    "st_slope": float(payload["st_slope"])
}])


    if model is None:
        prob = _fallback_probability(payload)
        pred = 1 if prob >= 0.5 else 0
        return pred, prob

    # sklearn-style probability output.
    if hasattr(model, "predict_proba"):
        proba = model.predict_proba(X)
        # Most sklearn classifiers return shape [n, 2] for binary.
        if isinstance(proba, (list, tuple)):
            proba = np.array(proba)
        proba_arr = np.array(proba, dtype=float)

        if proba_arr.ndim == 2 and proba_arr.shape[1] >= 2:
            prob = float(proba_arr[0, 1])
        elif proba_arr.ndim == 2 and proba_arr.shape[1] == 1:
            prob = float(proba_arr[0, 0])
        else:
            # Unexpected shape; fallback.
            prob = _fallback_probability(payload)
    elif hasattr(model, "decision_function"):
        # Convert logit-ish score to probability-ish via sigmoid.
        score = float(model.decision_function(X)[0])
        prob = float(_sigmoid(score))
    else:
        prob = _fallback_probability(payload)

    pred = 1 if prob >= 0.5 else 0
    return pred, prob

