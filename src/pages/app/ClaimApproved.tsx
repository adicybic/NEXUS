import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";

type PaymentMethod = "upi" | "bank" | "cashless";

const DEDUCTIONS = [
  { label: "Total Estimate", amount: 42000, type: "total" },
  { label: "Depreciation", amount: -2000, type: "deduction" },
  { label: "Deductible", amount: -1500, type: "deduction" },
];

export default function ClaimApproved() {
  const navigate = useNavigate();
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [upiId, setUpiId] = useState("");
  const payout = 38500;

  const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; icon: string }[] = [
    { id: "upi", label: "UPI", icon: "account_balance_wallet" },
    { id: "bank", label: "Bank Transfer", icon: "account_balance" },
    { id: "cashless", label: "Cashless to Garage", icon: "home_repair_service" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-sm mb-4">
            <span className="material-symbols-outlined text-lg mr-2" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            Approved
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Settlement Breakdown</h1>
          <p className="text-slate-500 mt-1">Claim ID: <span className="text-slate-900">NX-8821</span></p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Breakdown */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white rounded-xl p-8 border border-slate-100 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
              <div className="space-y-4">
                {DEDUCTIONS.map(({ label, amount, type }) => (
                  <div key={label} className={`flex justify-between items-center py-2 ${type !== "total" ? "border-b border-slate-100" : ""}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-600 font-medium">{label}</span>
                      {type === "deduction" && (
                        <button className="text-indigo-600 text-xs font-bold hover:underline">(Why?)</button>
                      )}
                    </div>
                    <span className={`font-semibold ${amount < 0 ? "text-red-600" : "text-slate-900"}`}>
                      {amount < 0 ? `-₹${Math.abs(amount).toLocaleString()}` : `₹${amount.toLocaleString()}`}
                    </span>
                  </div>
                ))}
                <div className="h-px bg-slate-200 my-2" />
                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-900 font-black text-xl tracking-tight">Your payout</span>
                  <span className="text-emerald-700 font-black text-3xl tracking-tighter">₹{payout.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <button className="flex items-center gap-2 text-indigo-600 font-bold text-sm group cursor-pointer">
              <span className="material-symbols-outlined group-hover:translate-y-0.5 transition-transform">download</span>
              <span className="border-b border-indigo-300">Download settlement letter (PDF)</span>
            </button>

            <button
              onClick={() => navigate("/app/claim/explanation")}
              className="w-full py-3 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors text-sm"
            >
              View Decision Explanation
            </button>
          </div>

          {/* Payment */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-slate-50 rounded-xl p-8 border border-slate-100">
              <h3 className="text-slate-900 font-extrabold text-lg tracking-tight mb-6">Payment Method</h3>
              <div className="space-y-3">
                {PAYMENT_OPTIONS.map(({ id, label, icon }) => (
                  <label key={id} className="block cursor-pointer">
                    <input type="radio" name="payment" className="sr-only" checked={method === id} onChange={() => setMethod(id)} />
                    <div className={`flex items-center gap-4 p-4 rounded-lg border-2 transition-all ${method === id ? "border-slate-900 bg-white" : "border-transparent bg-white hover:border-slate-200"}`}>
                      <div className={`p-2 rounded-full ${method === id ? "bg-indigo-100" : "bg-slate-100"}`}>
                        <span className={`material-symbols-outlined ${method === id ? "text-indigo-700" : "text-slate-500"}`}>{icon}</span>
                      </div>
                      <span className={`flex-1 font-bold text-sm ${method === id ? "text-slate-900" : "text-slate-500"}`}>{label}</span>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${method === id ? "border-slate-900" : "border-slate-300"}`}>
                        {method === id && <div className="w-2.5 h-2.5 rounded-full bg-slate-900" />}
                      </div>
                    </div>
                  </label>
                ))}

                {method === "upi" && (
                  <div className="px-4 py-2 space-y-2">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500">Enter UPI ID</label>
                    <input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="example@vpa"
                      className="w-full bg-transparent border-b border-slate-300 focus:border-slate-900 focus:ring-0 text-sm font-medium py-2 outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                )}
              </div>

              <div className="mt-8 pt-8 border-t border-slate-200">
                <div className="flex items-center gap-3 text-slate-500 font-medium text-sm mb-8">
                  <span className="material-symbols-outlined text-indigo-600">calendar_today</span>
                  <span>Expected by <span className="text-slate-900 font-bold">12 March 2025</span></span>
                </div>
                <div className="flex flex-col gap-4">
                  <button
                    onClick={() => navigate("/app/history")}
                    className="w-full bg-slate-900 text-white py-4 rounded-lg font-bold text-sm tracking-wide shadow-lg hover:opacity-90 active:scale-[0.98] transition-all"
                  >
                    Confirm payment
                  </button>
                  <button className="w-full py-2 text-red-600 font-bold text-sm hover:underline tracking-tight transition-all">
                    Dispute this amount
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
