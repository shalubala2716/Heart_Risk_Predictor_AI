import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { clearHistory, loadHistory } from "../lib/history.js";

function RiskBadge({ prediction }) {
  const isHigh = Number(prediction) === 1;
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
        isHigh ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
      }`}
    >
      {isHigh ? "High Risk" : "Low Risk"}
    </span>
  );
}

export default function DashboardPage() {
  const [history, setHistory] = useState(() => loadHistory());

  const summary = useMemo(() => {
    const total = history.length;
    const high = history.filter((h) => Number(h.prediction) === 1).length;
    return { total, high };
  }, [history]);

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr,0.7fr] items-start">
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="mt-2 text-sm text-slate-600">
              Stored prediction history (local to your browser).
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">Total</div>
            <div className="text-lg font-extrabold">{summary.total}</div>
            <div className="text-xs text-slate-500 mt-1">High</div>
            <div className="text-sm font-semibold text-red-700">{summary.high}</div>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-6 text-center">
            <div className="text-slate-600 font-medium">No predictions yet.</div>
            <div className="mt-2 text-sm text-slate-500">
              Go to <Link className="underline" to="/predict">Prediction</Link> to start.
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {history.map((item) => {
              const pct = Math.max(
                0,
                Math.min(100, Number(item.probability) * 100)
              );
              const ts = item.timestamp
                ? new Date(item.timestamp).toLocaleString()
                : "—";
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <RiskBadge prediction={item.prediction} />
                        <div className="text-sm font-semibold text-slate-900">
                          {pct.toFixed(1)}%
                        </div>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">{ts}</div>
                    </div>
                    <div className="text-right">
                      <Link
                        to="/result"
                        state={item}
                        className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <aside className="rounded-2xl bg-slate-900 text-white p-5 md:p-6 shadow-sm">
        <h2 className="text-lg font-semibold">History Tools</h2>
        <p className="mt-2 text-sm text-slate-300">
          Manage your locally stored prediction results.
        </p>
        <button
          type="button"
          onClick={() => {
            clearHistory();
            setHistory([]);
          }}
          disabled={history.length === 0}
          className="mt-5 w-full inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white text-slate-900 font-semibold hover:bg-slate-50 transition disabled:opacity-60"
        >
          Clear History
        </button>
      </aside>
    </section>
  );
}

