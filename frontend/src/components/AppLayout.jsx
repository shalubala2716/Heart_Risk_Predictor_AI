import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-3 py-2 rounded-md text-sm font-medium transition ${
          isActive
            ? "bg-rose-400 text-white shadow-sm"
            : "text-rose-600 hover:bg-rose-200 hover:text-rose-900"
        }`
      }
    >
      {label}
    </NavLink>
  );
}

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-rose-50 text-slate-900">
      <header className="sticky top-0 z-10 bg-rose-100/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-400" />
            <div>
              <div className="text-sm font-semibold leading-4 text-rose-700">
                Heart Risk
              </div>
              <div className="text-xs text-rose-500 leading-4">
                Predictor AI
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            <NavItem to="/" label="Home" />
            <NavItem to="/predict" label="Predict" />
            <NavItem to="/dashboard" label="Dashboard" />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-500">
        This app is for demonstration and not a medical device.
      </footer>
    </div>
  );
}