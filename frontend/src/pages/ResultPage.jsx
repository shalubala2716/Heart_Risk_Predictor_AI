import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state;

  if (!state || typeof state.prediction === "undefined") {
    // If user refreshed, go back to the form.
    navigate("/predict", { replace: true });
    return null;
  }

  const prediction = Number(state.prediction);
  const probability = Number(state.probability);
  const probabilityPercent = Math.max(0, Math.min(100, probability * 100));

  const isHigh = prediction === 1;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr,0.75fr] items-start">
      <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 md:p-6">
        <h1 className="text-2xl font-bold">Prediction Result</h1>
        <p className="mt-2 text-sm text-slate-600">
          Risk estimate based on the provided inputs.
        </p>

        <div
          className={`mt-5 rounded-3xl p-6 border ${
            isHigh
              ? "bg-red-50 border-red-200"
              : "bg-green-50 border-green-200"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div
                className={`text-sm font-semibold uppercase tracking-wide ${
                  isHigh ? "text-red-700" : "text-green-700"
                }`}
              >
                {isHigh ? "High Risk" : "Low Risk"}
              </div>
              <div className="mt-2 text-4xl font-extrabold">
                {probabilityPercent.toFixed(1)}%
              </div>
              <div className="mt-2 text-sm text-slate-600 leading-relaxed">
                Probability of class <span className="font-semibold">{prediction}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Timestamp</div>
              <div className="text-sm font-semibold">
                {state.timestamp ? new Date(state.timestamp).toLocaleString() : "—"}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={() => navigate("/predict")}
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white text-slate-900 font-semibold hover:bg-slate-50 transition border border-slate-200"
          >
            New Prediction
          </button>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition"
          >
            View Dashboard
          </Link>
        </div>
      </section>

      <aside className="rounded-2xl bg-slate-900 text-white p-5 md:p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Inputs Used</h2>
        <p className="mt-2 text-sm text-slate-300">
          Patient inputs used for the AI heart risk prediction.
        </p>
        <div className="mt-4 rounded-xl bg-white/5 border border-white/10 p-4 text-xs leading-relaxed font-mono overflow-auto">
          {JSON.stringify(state.data ?? {}, null, 2)}
        </div>
      </aside>
    </div>
  );
}

