import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import { isValidClaimAmount, getAmountValidationError, CLAIM_AMOUNT_LIMITS } from "@/lib/claimConstraints";
import {
  AIDecisionInsight,
  KeyFactorsInfluencing,
  EvidenceUsedByAI,
  SeverityExplanation,
  TransparentCostLogicTag,
  VisualDamageExplanationTag,
} from "@/components/AIExplainability";

const LINE_ITEMS = [
  { label: "Front Bumper Cover", action: "Replace", covered: true, amount: 12000 },
  { label: "Left Headlamp Assembly", action: "Replace", covered: true, amount: 8500 },
  { label: "Hood Panel", action: "Repair", covered: true, amount: 6000 },
  { label: "Engine Cooling Fan", action: "Inspect", covered: false, amount: 2000 },
  { label: "Labour (est. 18.5 hrs)", action: "Labour", covered: true, amount: 9250 },
];

export default function RepairApproval() {
  const navigate = useNavigate();
  const coveredTotal = LINE_ITEMS.filter((i) => i.covered).reduce((s, i) => s + i.amount, 0);
  const notCoveredTotal = LINE_ITEMS.filter((i) => !i.covered).reduce((s, i) => s + i.amount, 0);
  const totalEstimate = coveredTotal + notCoveredTotal;
  
  const isValidAmount = isValidClaimAmount(totalEstimate);
  const amountError = getAmountValidationError(totalEstimate);

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Repair Approval</h2>
          <p className="text-slate-500 mt-1">Claim #NX-8821 — Toyota Fortuner</p>
        </div>

        {!isValidAmount && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex gap-3">
              <span className="text-amber-600 flex-shrink-0 mt-0.5">⚠️</span>
              <div className="flex-1">
                <p className="font-semibold text-amber-900">{amountError}</p>
                <p className="text-sm text-amber-800 mt-1">
                  Claim amounts must be between <strong>{CLAIM_AMOUNT_LIMITS.MIN_DISPLAY}</strong> (₹{CLAIM_AMOUNT_LIMITS.MIN.toLocaleString("en-IN")}) and <strong>{CLAIM_AMOUNT_LIMITS.MAX_DISPLAY}</strong> (₹{CLAIM_AMOUNT_LIMITS.MAX.toLocaleString("en-IN")}).
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Estimate table */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-slate-900">Repair Estimate Breakdown</h3>
                  <VisualDamageExplanationTag />
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Surveyor Verified</span>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-widest text-slate-400 font-bold">
                    <th className="px-8 py-4">Component</th>
                    <th className="px-4 py-4">Action</th>
                    <th className="px-4 py-4">Coverage</th>
                    <th className="px-8 py-4 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {LINE_ITEMS.map((item) => (
                    <tr key={item.label} className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 text-sm font-medium text-slate-900">{item.label}</td>
                      <td className="px-4 py-4 text-sm text-slate-500">{item.action}</td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${item.covered ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                          {item.covered ? "Covered" : "Not Covered"}
                        </span>
                      </td>
                      <td className={`px-8 py-4 text-sm font-bold text-right ${item.covered ? "text-slate-900" : "text-red-500"}`}>
                        {item.covered ? `₹${item.amount.toLocaleString()}` : `₹${item.amount.toLocaleString()} (self-pay)`}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 border-t-2 border-slate-200">
                    <td colSpan={3} className="px-8 py-4 font-black text-slate-900">Total Covered</td>
                    <td className="px-8 py-4 font-black text-emerald-700 text-right text-lg">₹{coveredTotal.toLocaleString()}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* XAI Components */}
            <div className="space-y-6">
              <AIDecisionInsight />
              <KeyFactorsInfluencing />
              <EvidenceUsedByAI />
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => navigate("/app/claim/approved")}
                disabled={!isValidAmount}
                className={`flex-1 h-14 font-bold rounded-xl flex items-center justify-center gap-2 transition-all ${
                  isValidAmount
                    ? "bg-emerald-600 text-white hover:opacity-90 active:scale-[0.98]"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                <span className="material-symbols-outlined">check_circle</span>
                Approve Estimate
              </button>
              <button
                onClick={() => navigate("/app/claim/denied")}
                className="flex-1 h-14 border-2 border-red-200 text-red-600 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-red-50 active:scale-[0.98] transition-all"
              >
                <span className="material-symbols-outlined">cancel</span>
                Dispute / Deny
              </button>
            </div>
          </div>

          {/* Summary sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 text-white p-8 rounded-xl shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl" />
              <div className="flex justify-between items-center mb-1">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Total Estimate</p>
                <TransparentCostLogicTag />
              </div>
              <h3 className="text-4xl font-extrabold">₹{(coveredTotal + notCoveredTotal).toLocaleString()}</h3>
              <div className="space-y-2 mt-6">
                <div className="flex justify-between text-xs border-b border-white/10 pb-2">
                  <span className="opacity-70">Covered by insurer</span>
                  <span className="font-bold">₹{coveredTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="opacity-70">Self-pay items</span>
                  <span className="font-bold text-red-300">₹{notCoveredTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
              <h4 className="font-bold text-slate-900 mb-4">Severity Index</h4>
              <div className="flex items-end gap-2 mb-3">
                <span className="text-3xl font-extrabold text-red-600">7.4</span>
                <span className="text-xs font-bold text-red-600 mb-1 uppercase">High</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div className="bg-red-500 h-full rounded-full" style={{ width: "74%" }} />
              </div>
              <p className="text-xs text-slate-500 mt-3">AI Confidence: <strong>98%</strong></p>
              <div className="mt-4 -mx-6 -mb-6">
                <SeverityExplanation />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
