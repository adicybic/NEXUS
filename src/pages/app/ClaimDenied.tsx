import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";

const DENIAL_REASONS = [
  "Insufficient proof of secondary damage impact",
  "Missing independent witness validation",
  "Incident timeline inconsistency detected",
];

const WHAT_HELPS = [
  { icon: "add_a_photo", label: "Additional damage photos", desc: "High-res closeups of the affected area" },
  { icon: "medical_services", label: "Medical report if injury", desc: "Official diagnosis or treatment history" },
  { icon: "groups", label: "Witness contact details", desc: "Phone numbers or written statements" },
];

export default function ClaimDenied() {
  const navigate = useNavigate();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-red-100 text-red-800 font-bold text-sm mb-4">
            <span className="material-symbols-outlined text-lg mr-2">cancel</span>
            Claim Denied
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Decision Summary</h1>
          <p className="text-slate-500 mt-1">Claim ID: <span className="text-slate-900">NX-8821</span></p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {/* Denial reason card */}
            <div className="bg-red-50 border border-red-200 rounded-xl p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Why was your claim denied?</h2>
              <ul className="space-y-3">
                {DENIAL_REASONS.map((reason) => (
                  <li key={reason} className="flex items-start gap-3 text-sm text-slate-700">
                    <span className="material-symbols-outlined text-red-500 mt-0.5 text-lg">cancel</span>
                    {reason}
                  </li>
                ))}
              </ul>

              {/* Audio explanation */}
              <div className="mt-6 pt-6 border-t border-red-200">
                <button className="flex items-center gap-3 text-indigo-700 font-semibold hover:text-indigo-900 transition-colors group">
                  <div className="bg-indigo-100 p-2 rounded-full group-active:scale-95 duration-100">
                    <span className="material-symbols-outlined">volume_up</span>
                  </div>
                  <span>Hear this explanation in Hindi</span>
                </button>
              </div>
            </div>

            {/* What can help */}
            <div className="bg-white rounded-xl p-8 border border-slate-100 shadow-sm">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500">tips_and_updates</span>
                What can help your appeal
              </h3>
              <div className="space-y-4">
                {WHAT_HELPS.map(({ icon, label, desc }) => (
                  <div key={label} className="flex items-center justify-between p-4 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                        <span className="material-symbols-outlined text-slate-500">{icon}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-slate-900">{label}</p>
                        <p className="text-xs text-slate-500">{desc}</p>
                      </div>
                    </div>
                    <button className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors">Upload</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate("/app/claim/appeal")}
                className="flex-1 h-14 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all"
              >
                <span className="material-symbols-outlined">gavel</span>
                File an Appeal
              </button>
              <button
                onClick={() => navigate("/app/history")}
                className="flex-1 h-14 border-2 border-slate-200 text-slate-700 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-slate-50 active:scale-[0.98] transition-all"
              >
                Back to History
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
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

            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
              <h4 className="font-bold text-slate-900 mb-3">IRDAI Escalation</h4>
              <p className="text-sm text-slate-500 mb-4 leading-relaxed">Not satisfied with the outcome? Escalate directly to IRDAI.</p>
              <a href="https://bimabharosa.irdai.gov.in/" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-teal-700 font-bold text-sm hover:underline">
                <span className="material-symbols-outlined text-sm">link</span>
                Bima Bharosa Portal
              </a>
              <p className="text-xs text-slate-500 mt-2 font-medium">Helpline: 155255 / 1800-4254-732</p>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
