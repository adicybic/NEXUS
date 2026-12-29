import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";

export default function SettlementDone() {
  const navigate = useNavigate();

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-8">
          <span className="material-symbols-outlined text-5xl text-emerald-600" style={{ fontVariationSettings: "'FILL' 1" }}>task_alt</span>
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-3">Settlement Complete!</h1>
        <p className="text-slate-500 text-lg mb-2">₹38,500 has been transferred to your account.</p>
        <p className="text-slate-400 text-sm mb-10">Expected within 24–48 banking hours.</p>

        <div className="bg-white rounded-xl p-8 border border-slate-100 shadow-sm text-left space-y-6 mb-8">
          <div className="flex justify-between items-center py-3 border-b border-slate-100">
            <span className="text-slate-500 text-sm">Claim ID</span>
            <span className="font-bold text-slate-900">NX-8821</span>
          </div>
          <div className="flex justify-between items-center py-3 border-b border-slate-100">
            <span className="text-slate-500 text-sm">Settlement Amount</span>
            <span className="font-bold text-emerald-700 text-lg">₹38,500</span>
          </div>
          <div className="flex justify-between items-center py-3 border-b border-slate-100">
            <span className="text-slate-500 text-sm">Payment Method</span>
            <span className="font-bold text-slate-900">UPI</span>
          </div>
          <div className="flex justify-between items-center py-3">
            <span className="text-slate-500 text-sm">Garage Warranty</span>
            <span className="font-bold text-slate-900">6 months — City Auto Care</span>
          </div>
        </div>

        {/* Satisfaction */}
        <div className="bg-slate-50 rounded-xl p-6 mb-8">
          <p className="text-sm font-bold text-slate-700 mb-4">How was your experience?</p>
          <div className="flex justify-center gap-3">
            {["😞", "😐", "🙂", "😊", "🤩"].map((emoji) => (
              <button key={emoji} className="text-3xl hover:scale-125 transition-transform active:scale-110">{emoji}</button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button className="flex-1 flex items-center justify-center gap-2 py-3 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors">
            <span className="material-symbols-outlined">download</span>
            Download Invoice
          </button>
          <button
            onClick={() => navigate("/app/history")}
            className="flex-1 py-3 bg-slate-900 text-white font-bold rounded-xl hover:opacity-90 transition-all active:scale-[0.98]"
          >
            View Claim History
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
