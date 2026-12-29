import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ClaimIntakeLayout from "@/layouts/ClaimIntakeLayout";
import { useClaim } from "@/contexts/ClaimContext";
import { supabase, companySupabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { Policy } from "@/types";

export default function PolicyLookup() {
  const [policyNum, setPolicyNum] = useState("");
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(false);
  const [autoLoading, setAutoLoading] = useState(true);
  const [error, setError] = useState("");
  const { setActivePolicy, updateClaim } = useClaim();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Auto-load user's policy — check company DB first by email, fallback to platform DB
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      // 1. Try company database policy_holders by user email
      const { data: holder } = await companySupabase
        .from("policy_holders")
        .select("*")
        .eq("email", user.email ?? "")
        .eq("policy_status", "active")
        .single();

      if (holder) {
        setPolicyNum(holder.policy_number);
        setPolicy({
          id: holder.id,
          policyNumber: holder.policy_number,
          vehicleName: holder.vehicle_name,
          vehicleReg: holder.vehicle_registration_number,
          type: holder.policy_type,
          status: holder.policy_status,
          covered: holder.covered ?? [],
          notCovered: holder.not_covered ?? [],
        });
        setAutoLoading(false);
        return;
      }

      // 2. Fallback to platform DB
      const { data } = await supabase
        .from("policies")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "active")
        .single();

      if (data) {
        setPolicyNum(data.policy_number);
        setPolicy({
          id: data.id,
          policyNumber: data.policy_number,
          vehicleName: data.vehicle_name,
          vehicleReg: data.vehicle_reg,
          type: data.type,
          status: data.status,
          covered: data.covered ?? [],
          notCovered: data.not_covered ?? [],
        });
      }
      setAutoLoading(false);
    };
    load();
  }, [user]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // 1. Check company DB policy_holders
    const { data: holder } = await companySupabase
      .from("policy_holders")
      .select("*")
      .eq("policy_number", policyNum.trim().toUpperCase())
      .single();

    if (holder) {
      setPolicy({
        id: holder.id,
        policyNumber: holder.policy_number,
        vehicleName: holder.vehicle_name,
        vehicleReg: holder.vehicle_registration_number,
        type: holder.policy_type,
        status: holder.policy_status,
        covered: holder.covered ?? [],
        notCovered: holder.not_covered ?? [],
      });
      setLoading(false);
      return;
    }

    // 2. Fallback to platform DB
    const { data } = await supabase
      .from("policies")
      .select("*")
      .eq("policy_number", policyNum.trim().toUpperCase())
      .single();

    setLoading(false);
    if (!data) { setError("Policy not found. Please check the number and try again."); return; }
    setPolicy({
      id: data.id,
      policyNumber: data.policy_number,
      vehicleName: data.vehicle_name,
      vehicleReg: data.vehicle_reg,
      type: data.type,
      status: data.status,
      covered: data.covered ?? [],
      notCovered: data.not_covered ?? [],
    });
  };

  const handleContinue = () => {
    if (!policy) return;
    setActivePolicy(policy);
    updateClaim({ policyId: policy.id });
    navigate("/app/claim/accident");
  };

  return (
    <ClaimIntakeLayout>
      <main className="max-w-2xl mx-auto px-6 py-12">
        <div className="mb-8">
          <span className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">Step 1 of 6</span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">Policy Verification</h2>
        </div>

        <div className="bg-white rounded-xl shadow-[0_12px_32px_rgba(15,23,42,0.06)] border border-slate-100 p-10">
          {autoLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-14 bg-slate-100 rounded-xl" />
              <div className="h-48 bg-slate-100 rounded-xl" />
            </div>
          ) : (
            <form onSubmit={handleLookup} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-500 mb-2">Your policy number</label>
                <div className="relative flex items-center">
                  <input value={policyNum} onChange={(e) => setPolicyNum(e.target.value)}
                    placeholder="e.g. PN-00000-XX"
                    className="w-full h-14 bg-slate-50 border-none rounded-xl px-6 text-lg font-medium text-slate-900 focus:ring-2 focus:ring-indigo-300 outline-none" />
                </div>
                {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
              </div>
              {!policy && (
                <button type="submit" disabled={loading || !policyNum.trim()}
                  className="w-full h-14 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40 transition-all">
                  {loading ? "Looking up..." : <><span>Verify Policy</span><span className="material-symbols-outlined">search</span></>}
                </button>
              )}
            </form>
          )}

          {policy && (
            <div className="mt-6 bg-[#f2faf7] border border-[#d1e9e0] rounded-xl p-8 animate-fade-in">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-teal-600 shadow-sm">
                    <span className="material-symbols-outlined text-3xl">directions_car</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{policy.vehicleName} — {policy.vehicleReg}</h3>
                    <p className="text-sm text-slate-500">Policy: {policy.policyNumber} · {policy.type === "comprehensive" ? "Comprehensive" : "Third Party"}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase ${policy.status === "active" ? "bg-white border border-[#d1e9e0] text-teal-700" : "bg-red-100 text-red-700"}`}>
                  {policy.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-teal-800 mb-3 border-l-2 border-teal-500 pl-3">Covered</h4>
                  <ul className="space-y-2">
                    {policy.covered.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                        <span className="material-symbols-outlined text-teal-600 text-lg mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-amber-800 mb-3 border-l-2 border-amber-500 pl-3">Not Covered</h4>
                  <ul className="space-y-2">
                    {policy.notCovered.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                        <span className="material-symbols-outlined text-amber-600 text-lg mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>cancel</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <button onClick={handleContinue}
                className="w-full h-14 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all mt-8">
                Continue to Incident Details
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </div>
          )}
        </div>
      </main>
    </ClaimIntakeLayout>
  );
}
