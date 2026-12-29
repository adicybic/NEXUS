import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

const STEPS = [
  { label: "Policy", to: "/app/claim/policy" },
  { label: "Accident", to: "/app/claim/accident" },
  { label: "Interview", to: "/app/claim/interview" },
  { label: "Documents", to: "/app/claim/documents" },
  { label: "Garage", to: "/app/claim/garage" },
  { label: "Analysis", to: "/app/claim/analysis" },
];

export default function ClaimIntakeLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const currentStep = STEPS.findIndex((s) => pathname.startsWith(s.to));
  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="flex justify-between items-center px-6 h-14">
          <Link to="/app/dashboard" className="text-lg font-black tracking-tight text-slate-900">
            NEXUS
          </Link>

          {/* Step labels — desktop */}
          <div className="hidden md:flex items-center gap-1">
            {STEPS.map((s, i) => (
              <div key={s.to} className="flex items-center gap-1">
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded ${
                    i === currentStep
                      ? "text-indigo-700 bg-indigo-50"
                      : i < currentStep
                      ? "text-emerald-600"
                      : "text-slate-400"
                  }`}
                >
                  {i < currentStep ? "✓ " : ""}{s.label}
                </span>
                {i < STEPS.length - 1 && (
                  <span className="text-slate-300 text-xs">›</span>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-indigo-600">{Math.round(progress)}%</span>
            <Link
              to="/app/dashboard"
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </Link>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-0.5 w-full bg-slate-100">
          <div
            className="h-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
