import React from "react";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <section className="grid gap-6 md:grid-cols-2 md:items-center">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Predict Your Heart Risk With AI 
        </h1>
        <p className="mt-3 text-slate-700 leading-relaxed">
         Enter the patient’s medical parameters to receive an AI-powered heart risk prediction.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/predict"
            className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition shadow-sm"
          >
            Start Prediction
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white text-slate-900 font-semibold hover:bg-slate-50 transition border border-slate-200"
          >
            View Dashboard
          </Link>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
        <h2 className="text-base font-semibold text-slate-900">
          What you’ll get
        </h2>
        <div className="mt-4 space-y-3">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-800">
              1
            </div>
            <div>
              <div className="font-medium">Prediction input</div>
              <div className="text-sm text-slate-600">
                Age, labs, ECG, and symptoms.
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-800">
              2
            </div>
            <div>
              <div className="font-medium">Risk result</div>
              <div className="text-sm text-slate-600">
                High (red) or Low (green) with probability.
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-800">
              3
            </div>
            <div>
              <div className="font-medium">Dashboard history</div>
              <div className="text-sm text-slate-600">
                Your last predictions in one place.
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 text-xs text-slate-500 leading-relaxed">
          Not for clinical use. Replace the placeholder model with your
          trained model before using it for any real decisions.
        </div>
      </div>
    </section>
  );
}

