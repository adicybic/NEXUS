import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";

const SUGGESTIONS = [
  { icon: "add_a_photo", label: "Additional damage photos", desc: "High-res closeups of the affected area" },
  { icon: "medical_services", label: "Medical report if injury", desc: "Official diagnosis or treatment history" },
  { icon: "groups", label: "Witness contact details", desc: "Phone numbers or written statements" },
];

export default function AppealPage() {
  const navigate = useNavigate();
  const [reason, setReason] = useState("");
  const [wantsHuman, setWantsHuman] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => navigate("/app/history"), 2000);
  };

  if (submitted) {
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto text-center py-24">
          <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-4xl text-teal-600" style={{ fontVariationSettings: "'FILL' 1" }}>gavel</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Appeal Submitted</h2>
          <p className="text-slate-500">Your appeal will be reviewed within 7 working days. Redirecting to history...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <header className="mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-2">Claim Appeal</h1>
          <p className="text-slate-500 max-w-2xl">Submit your request for a formal review. Our senior adjusters will manually evaluate the evidence provided to ensure your claim is resolved fairly.</p>
        </header>

        <div className="grid xl:grid-cols-12 gap-8 items-start">
          <div className="xl:col-span-8 space-y-8">
            {/* Original decision summary */}
            <section className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Reference Case #NX-8821</span>
                  <h3 className="text-xl font-bold text-slate-900">Original Decision Summary</h3>
                </div>
                <span className="bg-red-100 text-red-700 px-3 py-1 rounded text-xs font-semibold uppercase">Rejected</span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-4">
                The claim was automatically assessed by the AI system. The decision was based on "Insufficient proof of secondary damage impact" and "Missing independent witness validation."
              </p>
              <div className="flex gap-4 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">event</span>
                  Original Decision: 14 Oct 2024
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">account_balance_wallet</span>
                  Claim Amount: ₹42,000
                </div>
              </div>
            </section>

            {/* What can help */}
            <section className="bg-white rounded-xl p-8 border border-slate-100 shadow-sm">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500">tips_and_updates</span>
                What can help your appeal
              </h3>
              <div className="space-y-4">
                {SUGGESTIONS.map(({ icon, label, desc }) => (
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

              {/* Drop zone */}
              <div className="mt-8 border-2 border-dashed border-slate-300 rounded-xl p-10 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer">
                <span className="material-symbols-outlined text-4xl text-slate-400 mb-3">cloud_upload</span>
                <p className="text-sm font-bold text-slate-700">Drag and drop additional files</p>
                <p className="text-xs text-slate-400 mt-1">PDF, JPG, or PNG up to 10MB each</p>
              </div>
            </section>

            {/* Reason textarea */}
            <form onSubmit={handleSubmit} className="bg-white rounded-xl p-8 border border-slate-100 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold uppercase tracking-wider text-slate-500">Explain your reason</label>
                <button type="button" className="flex items-center gap-1.5 text-teal-600 hover:bg-teal-50 px-3 py-1 rounded-full transition-colors">
                  <span className="material-symbols-outlined text-lg">mic</span>
                  <span className="text-xs font-bold">Voice Record</span>
                </button>
              </div>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please describe why the original decision should be reconsidered..."
                rows={6}
                required
                className="w-full bg-slate-50 border-0 rounded-xl p-6 text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-400 transition-all resize-none outline-none"
              />
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                <input
                  type="checkbox"
                  id="human_review"
                  checked={wantsHuman}
                  onChange={(e) => setWantsHuman(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-300 text-teal-600 focus:ring-teal-400"
                />
                <label htmlFor="human_review" className="text-sm font-medium text-slate-700 cursor-pointer">
                  I want a human adjuster to review my case — not just the AI system.
                </label>
              </div>

              <div className="flex flex-col items-center gap-4 pt-4">
                <button
                  type="submit"
                  className="w-full md:w-auto px-12 py-4 bg-teal-600 text-white rounded-xl font-black text-lg hover:brightness-110 active:scale-95 transition-all shadow-xl"
                >
                  Send my appeal
                </button>
                <p className="text-xs text-slate-400 font-medium">Your appeal will be reviewed within 7 working days</p>
              </div>
            </form>

            {/* IRDAI accordion */}
            <div className="bg-slate-100 rounded-xl overflow-hidden">
              <details className="group">
                <summary className="flex justify-between items-center p-6 cursor-pointer list-none">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-slate-500">verified_user</span>
                    <span className="font-bold text-slate-900">IRDAI escalation details</span>
                  </div>
                  <span className="material-symbols-outlined group-open:rotate-180 transition-transform text-slate-400">expand_more</span>
                </summary>
                <div className="px-6 pb-6 pt-2 text-sm text-slate-600 leading-relaxed">
                  <p className="mb-4">If you are not satisfied with the resolution of your appeal, you can escalate the matter to the Insurance Regulatory and Development Authority of India (IRDAI).</p>
                  <div className="flex flex-col md:flex-row gap-6">
                    <a href="https://bimabharosa.irdai.gov.in/" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-teal-700 font-bold underline decoration-dotted underline-offset-4">
                      <span className="material-symbols-outlined text-sm">link</span>
                      Bima Bharosa Portal
                    </a>
                    <div className="flex items-center gap-2 font-bold text-slate-700">
                      <span className="material-symbols-outlined text-sm">call</span>
                      155255 / 1800-4254-732
                    </div>
                  </div>
                </div>
              </details>
            </div>
          </div>

          {/* Sidebar */}
          <div className="xl:col-span-4 sticky top-24 space-y-6">
            <div className="bg-indigo-100 p-6 rounded-2xl">
              <h4 className="font-bold mb-2 text-slate-900">Need immediate help?</h4>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">Our support agents can guide you through the documentation requirements for a successful appeal.</p>
              <button className="w-full py-3 bg-slate-900 text-white rounded-lg text-sm font-bold hover:opacity-90 transition-opacity">Chat with Support</button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[{ icon: "lock", label: "Secure" }, { icon: "gavel", label: "Regulated" }].map(({ icon, label }) => (
                <div key={label} className="bg-slate-100 p-4 rounded-xl text-center">
                  <span className="material-symbols-outlined text-slate-500 mb-1 block">{icon}</span>
                  <p className="text-[10px] font-bold uppercase tracking-tighter text-slate-600">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
