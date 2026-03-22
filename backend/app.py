import os
import sys
from flask import Flask, jsonify, request
from flask_cors import CORS

from model import predict_heart_disease


def create_app() -> Flask:
    # Ensure `model.py` can be imported when running from different working dirs.
    sys.path.append(os.path.dirname(__file__))

    app = Flask(__name__)
    # Allow local dev (React dev server).
    CORS(app, resources={r"/*": {"origins": "*"}})

    @app.get("/health")
    def health():
        return jsonify({"status": "ok"})

    @app.post("/predict")
    def predict():
        payload = request.get_json(silent=True) or {}

        try:
            # Validate required keys exist.
            required = [
                "age",
                "sex",
                "chest_pain_type",
                "resting_bp_s",
                "cholesterol",
                "fasting_blood_sugar",
                "resting_ecg",
                "max_heart_rate",
                "exercise_angina",
                "oldpeak",
                "st_slope",
            ]
            missing = [k for k in required if k not in payload]
            if missing:
                return (
                    jsonify({"error": "Missing required fields", "missing": missing}),
                    400,
                )

            result, probability = predict_heart_disease(payload)

            # Conform to requested output: prediction (0/1) + probability.
            return jsonify(
                {
                    "prediction": int(result),
                    "probability": float(probability),
                }
            )
        except (TypeError, ValueError) as e:
            return jsonify({"error": "Invalid input", "details": str(e)}), 400
        except Exception as e:  # noqa: BLE001 - keep API stable
            # Avoid leaking internals; log locally instead.
            app.logger.exception("Prediction failed")
            return jsonify({"error": "Prediction failed"}), 500

    return app


app = create_app()


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=True)

