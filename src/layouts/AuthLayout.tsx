import { ReactNode } from "react";
import { Link } from "react-router-dom";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-white border-b border-slate-200">
        <div className="flex justify-between items-center px-6 h-14 max-w-7xl mx-auto">
          <Link to="/" className="text-xl font-black tracking-tight text-slate-900">
            NEXUS
          </Link>
          <div className="flex items-center gap-3 text-slate-400">
            <button className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
              <span className="material-symbols-outlined text-xl">shield</span>
            </button>
            <button className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
              <span className="material-symbols-outlined text-xl">help_outline</span>
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center pt-14 pb-16 px-4">
        {children}
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-slate-200 bg-white">
        <div className="flex justify-center items-center gap-6 text-slate-400 text-xs">
          <span>© 2024 NEXUS. All rights reserved.</span>
          <Link to="#" className="hover:text-slate-700 underline underline-offset-2">Privacy Policy</Link>
          <Link to="#" className="hover:text-slate-700 underline underline-offset-2">Terms</Link>
        </div>
      </footer>
    </div>
  );
}
