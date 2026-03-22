import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { predictHeartDisease } from "../lib/api.js";
import { saveToHistory } from "../lib/history.js";

function FieldLabel({ children }) {
  return <label className="text-sm font-medium text-slate-800">{children}</label>;
}

function FormError({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      {message}
    </div>
  );
}

function TextInput({ value, onChange, type = "number", step, placeholder }) {
  return (
    <input
      value={value}
      type={type}
      step={step}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-900 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-300"
    />
  );
}

function SelectInput({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-900 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-300"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export default function PredictionFormPage() {
  const navigate = useNavigate();

  const initialForm = useMemo(
    () => ({
      age: 45,
      sex: 0, // 0 female, 1 male (matches API contract)
      chest_pain_type: 1,
      resting_bp_s: 120,
      cholesterol: 200,
      fasting_blood_sugar: 0, // 0 No, 1 Yes
      resting_ecg: 1,
      max_heart_rate: 170,
      exercise_angina: 0, // 0 No, 1 Yes
      oldpeak: 0.0,
      st_slope: 2,
    }),
    []
  );

  const [form, setForm] = useState(initialForm);
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState({});

  const fieldOptions = {
    sex: [
      { value: 0, label: "Female" },
      { value: 1, label: "Male" },
    ],
    chest_pain_type: [
      { value: 0, label: "0" },
      { value: 1, label: "1" },
      { value: 2, label: "2" },
      { value: 3, label: "3" },
    ],
    fasting_blood_sugar: [
      { value: 0, label: "No" },
      { value: 1, label: "Yes" },
    ],
    resting_ecg: [
      { value: 0, label: "0" },
      { value: 1, label: "1" },
      { value: 2, label: "2" },
    ],
    exercise_angina: [
      { value: 0, label: "No" },
      { value: 1, label: "Yes" },
    ],
    st_slope: [
      { value: 0, label: "0" },
      { value: 1, label: "1" },
      { value: 2, label: "2" },
    ],
  };

  function validate() {
    const errors = {};
    const numFields = [
      "age",
      "resting_bp_s",
      "cholesterol",
      "max_heart_rate",
      "oldpeak",
    ];
    for (const f of numFields) {
      const v = Number(form[f]);
      if (!Number.isFinite(v)) errors[f] = "Must be a valid number.";
      if (f === "age" && (v < 1 || v > 130)) errors[f] = "Age seems out of range.";
    }
    const allowed = {
      sex: [0, 1],
      chest_pain_type: [0, 1, 2, 3],
      fasting_blood_sugar: [0, 1],
      resting_ecg: [0, 1, 2],
      exercise_angina: [0, 1],
      st_slope: [0, 1, 2],
    };
    for (const k of Object.keys(allowed)) {
      const v = Number(form[k]);
      if (!allowed[k].includes(v)) errors[k] = "Invalid selection.";
    }
    if (Number(form.oldpeak) < -5 || Number(form.oldpeak) > 10) {
      errors.oldpeak = "Oldpeak seems out of range.";
    }
    return errors;
  }

  const errors = validate();

  async function onSubmit(e) {
    e.preventDefault();
    setServerError("");

    // touch all fields so any validation errors appear.
    setTouched({
      age: true,
      sex: true,
      chest_pain_type: true,
      resting_bp_s: true,
      cholesterol: true,
      fasting_blood_sugar: true,
      resting_ecg: true,
      max_heart_rate: true,
      exercise_angina: true,
      oldpeak: true,
      st_slope: true,
    });

    if (Object.keys(errors).length > 0) {
      setServerError("Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        age: Number(form.age),
        sex: Number(form.sex),
        chest_pain_type: Number(form.chest_pain_type),
        resting_bp_s: Number(form.resting_bp_s),
        cholesterol: Number(form.cholesterol),
        fasting_blood_sugar: Number(form.fasting_blood_sugar),
        resting_ecg: Number(form.resting_ecg),
        max_heart_rate: Number(form.max_heart_rate),
        exercise_angina: Number(form.exercise_angina),
        oldpeak: Number(form.oldpeak),
        st_slope: Number(form.st_slope),
      };

      const data = await predictHeartDisease(payload);
      const entryId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `pred_${Date.now()}_${Math.random()
              .toString(16)
              .slice(2, 10)}`;
      const entry = {
        id: entryId,
        timestamp: new Date().toISOString(),
        data: payload,
        prediction: data.prediction,
        probability: data.probability,
      };
      saveToHistory(entry);
      navigate("/result", { state: entry });
    } catch (err) {
      setServerError(err?.message || "Prediction failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function FieldError({ field }) {
    if (!touched[field]) return null;
    const msg = errors[field];
    if (!msg) return null;
    return <div className="mt-1 text-xs text-red-700">{msg}</div>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr] items-start">
      <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Prediction Form</h1>
            <p className="mt-2 text-sm text-slate-600">
              Enter the patient’s data to estimate heart disease risk.
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">API</div>
            <div className="text-sm font-semibold text-slate-900">/predict</div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-5">
          <FormError message={serverError} />

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>Age</FieldLabel>
              <FieldError field="age" />
              <div className="mt-1.5">
                <TextInput
                  value={form.age}
                  onChange={(v) => setForm((p) => ({ ...p, age: v }))}
                  placeholder="e.g. 45"
                />
              </div>
            </div>

            <div>
              <FieldLabel>Sex</FieldLabel>
              <FieldError field="sex" />
              <div className="mt-1.5">
                <SelectInput
                  value={form.sex}
                  onChange={(v) => setForm((p) => ({ ...p, sex: v }))}
                  options={fieldOptions.sex}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Chest Pain Type</FieldLabel>
              <FieldError field="chest_pain_type" />
              <div className="mt-1.5">
                <SelectInput
                  value={form.chest_pain_type}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, chest_pain_type: v }))
                  }
                  options={fieldOptions.chest_pain_type}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Resting BP (systolic)</FieldLabel>
              <FieldError field="resting_bp_s" />
              <div className="mt-1.5">
                <TextInput
                  value={form.resting_bp_s}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, resting_bp_s: v }))
                  }
                  placeholder="e.g. 120"
                />
              </div>
            </div>

            <div>
              <FieldLabel>Cholesterol</FieldLabel>
              <FieldError field="cholesterol" />
              <div className="mt-1.5">
                <TextInput
                  value={form.cholesterol}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, cholesterol: v }))
                  }
                  placeholder="e.g. 200"
                />
              </div>
            </div>

            <div>
              <FieldLabel>Fasting Blood Sugar</FieldLabel>
              <FieldError field="fasting_blood_sugar" />
              <div className="mt-1.5">
                <SelectInput
                  value={form.fasting_blood_sugar}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, fasting_blood_sugar: v }))
                  }
                  options={fieldOptions.fasting_blood_sugar}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Resting ECG</FieldLabel>
              <FieldError field="resting_ecg" />
              <div className="mt-1.5">
                <SelectInput
                  value={form.resting_ecg}
                  onChange={(v) => setForm((p) => ({ ...p, resting_ecg: v }))}
                  options={fieldOptions.resting_ecg}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Max Heart Rate</FieldLabel>
              <FieldError field="max_heart_rate" />
              <div className="mt-1.5">
                <TextInput
                  value={form.max_heart_rate}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, max_heart_rate: v }))
                  }
                  placeholder="e.g. 170"
                />
              </div>
            </div>

            <div>
              <FieldLabel>Exercise Induced Angina</FieldLabel>
              <FieldError field="exercise_angina" />
              <div className="mt-1.5">
                <SelectInput
                  value={form.exercise_angina}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, exercise_angina: v }))
                  }
                  options={fieldOptions.exercise_angina}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Oldpeak</FieldLabel>
              <FieldError field="oldpeak" />
              <div className="mt-1.5">
                <TextInput
                  value={form.oldpeak}
                  onChange={(v) => setForm((p) => ({ ...p, oldpeak: v }))}
                  type="number"
                  step="0.1"
                  placeholder="e.g. 1.8"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <FieldLabel>ST Slope</FieldLabel>
              <FieldError field="st_slope" />
              <div className="mt-1.5">
                <SelectInput
                  value={form.st_slope}
                  onChange={(v) => setForm((p) => ({ ...p, st_slope: v }))}
                  options={fieldOptions.st_slope}
                />
                <div className="mt-1 text-xs text-slate-500">
                  .
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-60"
            >
              {isSubmitting ? "Predicting..." : "Predict Risk"}
            </button>
            <button
              type="button"
              onClick={() => {
                setForm(initialForm);
                setServerError("");
                setTouched({});
              }}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white text-slate-900 font-semibold hover:bg-slate-50 transition border border-slate-200"
            >
              Reset
            </button>
          </div>
        </form>
      </section>

      <aside className="rounded-2xl bg-slate-900 text-white p-5 md:p-6 shadow-sm">
  <h2 className="text-lg font-semibold">Example Input</h2>
  <p className="mt-2 text-sm text-slate-300">
    Fill in the patient details as shown below to get a heart risk prediction.
  </p>
  <ul className="mt-4 space-y-2 text-xs text-slate-200">
    <li><strong>Age:</strong> 45</li>
    <li><strong>Sex:</strong> Male  / Female </li>
    <li><strong>Chest Pain Type:</strong> 0–3</li>
    <li><strong>Resting Blood Pressure:</strong> 120 </li>
    <li><strong>Cholesterol:</strong> 200 </li>
    <li><strong>Fasting Blood Sugar :</strong> Yes  / No </li>
    <li><strong>Resting ECG:</strong> 0–2</li>
    <li><strong>Max Heart Rate:</strong> 170</li>
    <li><strong>Exercise Induced Angina:</strong> Yes  / No </li>
    <li><strong>Oldpeak:</strong> 0.0</li>
    <li><strong>ST Slope:</strong> 0–2</li>
  </ul>
</aside>
    </div>
  );
}

