import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";

const KEY_FACTORS = [
  { icon: "photo_library", label: "Damage photos verified", desc: "3 high-resolution photos matched incident reports.", positive: true },
  { icon: "verified_user", label: "Policy active at time", desc: "Coverage was active during the 24-hour accident window.", positive: true },
  { icon: "calendar_today", label: "No prior claims", desc: "Zero claims filed in the last 12-month rolling period.", positive: true },
];

const POLICY_CLAUSES = [
  { title: "Clause 4.2: Damage Assessment", desc: "Rules for photographic verification and field adjuster reporting requirements." },
  { title: "Clause 7.1: Active Policy Duration", desc: "Definition of coverage windows and grace periods for premium payments." },
];

export default function DecisionExplanation() {
  const navigate = useNavigate();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Approved banner */}
        <header className="relative overflow-hidden rounded-xl bg-emerald-500 p-10 text-white shadow-lg mb-8">
          <div className="relative z-10 space-y-2">
            <div className="flex items-center gap-3 bg-white/20 w-fit px-3 py-1 rounded-full backdrop-blur-md">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <span className="text-xs font-bold uppercase tracking-widest">Resolution Confirmed</span>
            </div>
            <h1 className="text-4xl font-black tracking-tight leading-tight">Your claim has been approved</h1>
            <p className="text-white/80 max-w-xl text-lg font-medium">The adjudication process is complete and funds have been allocated to your account.</p>
          </div>
          <div className="absolute -right-12 -top-12 opacity-10">
            <span className="material-symbols-outlined text-[240px]">task_alt</span>
          </div>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            {/* Explanation */}
            <div className="bg-white p-8 rounded-xl border border-slate-100 shadow-sm">
              <h2 className="text-xl font-bold mb-4 text-slate-900">Decision Explanation</h2>
              <div className="space-y-4 text-slate-600 leading-relaxed text-sm">
                <p>Based on our comprehensive review of the incident report and supporting evidence, we have determined that the damage falls within your primary coverage parameters. Our adjusters successfully cross-referenced the photographic evidence with the reported timeline of the event.</p>
                <p>We verified that your policy was in good standing and all premiums were current at the time of the claim submission. This decision was reached in accordance with the standard liability framework for personal property protection.</p>
                <p>The settlement amount reflects the current market replacement value minus your selected deductible as outlined in your policy documents.</p>
              </div>
              <div className="mt-8 pt-8 border-t border-slate-100">
                <button className="flex items-center gap-3 text-indigo-700 font-semibold hover:text-indigo-900 transition-colors group">
                  <div className="bg-indigo-100 p-2 rounded-full group-active:scale-95 duration-100">
                    <span className="material-symbols-outlined">volume_up</span>
                  </div>
                  <span>Hear this in Hindi</span>
                </button>
              </div>
            </div>

            {/* Policy clauses */}
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900 ml-1">Policy Clause Reference</h2>
              {POLICY_CLAUSES.map(({ title, desc }) => (
                <div key={title} className="bg-white rounded-lg p-5 flex justify-between items-center cursor-pointer border border-transparent hover:border-slate-200 transition-all shadow-sm">
                  <div>
                    <div className="font-bold text-slate-900">{title}</div>
                    <div className="text-sm text-slate-500 mt-1">{desc}</div>
                  </div>
                  <span className="material-symbols-outlined text-slate-400">expand_more</span>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-xl space-y-6">
              <h3 className="font-bold text-xs uppercase tracking-widest text-slate-500">Key Factors</h3>
              <ul className="space-y-6">
                {KEY_FACTORS.map(({ icon, label, desc, positive }) => (
                  <li key={label} className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg shadow-sm shrink-0 ${positive ? "bg-white text-emerald-600" : "bg-white text-red-500"}`}>
                      <span className="material-symbols-outlined">{icon}</span>
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">{label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-indigo-900 rounded-xl p-6 text-white relative overflow-hidden">
              <div className="relative z-10">
                <h4 className="font-bold mb-2">Need Help?</h4>
                <p className="text-xs text-indigo-200 mb-4 leading-relaxed">Speak with a NEXUS Advisor regarding the details of this decision.</p>
                <button className="w-full py-2 bg-white text-indigo-900 text-xs font-bold rounded hover:bg-indigo-50 transition-colors">Contact Support</button>
              </div>
              <div className="absolute -right-4 -bottom-4 opacity-20">
                <span className="material-symbols-outlined text-6xl">support_agent</span>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-8 bg-white rounded-xl border border-slate-100 shadow-sm gap-4 mt-6">
          <div>
            <div className="text-sm text-slate-500 font-medium">Approved Settlement Amount</div>
            <div className="text-3xl font-black text-slate-900">₹38,500</div>
          </div>
          <div className="flex gap-4 w-full sm:w-auto">
            <button
              onClick={() => navigate("/app/claim/approved")}
              className="flex-1 sm:flex-none px-8 py-3 bg-emerald-600 text-white font-bold rounded-lg hover:brightness-110 transition-all active:scale-95 shadow-md"
            >
              View settlement
            </button>
            <button className="flex-1 sm:flex-none px-8 py-3 bg-slate-100 text-slate-600 font-bold rounded-lg hover:bg-slate-200 transition-all active:scale-95">
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
