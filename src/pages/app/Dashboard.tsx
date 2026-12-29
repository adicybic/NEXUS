import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import ClaimAmountConstraint from "@/components/ClaimAmountConstraint";

interface DBClaim {
  id: string;
  claim_number: string;
  status: string;
  created_at: string;
}

interface ClaimWithDetails extends DBClaim {
  type: string;
  location: string;
  incident_date: string;
  risk_level: string;
  estimated_amount: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  submitted:           { label: "Submitted",          color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",       icon: "upload_file" },
  interview_done:      { label: "Interview Done",      color: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300", icon: "record_voice_over" },
  documents_uploaded:  { label: "Docs Uploaded",       color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300", icon: "folder_open" },
  garage_selected:     { label: "Garage Selected",     color: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",       icon: "car_repair" },
  ai_review:           { label: "AI Insight",        color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",   icon: "smart_toy" },
  surveyor_scheduled:  { label: "Surveyor Scheduled",  color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300", icon: "calendar_month" },
  surveyor_done:       { label: "Surveyor Done",       color: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300", icon: "task_alt" },
  repair_approval:     { label: "Repair Approval",     color: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300", icon: "build" },
  approved:            { label: "Approved",            color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300", icon: "verified" },
  denied:              { label: "Denied",              color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",           icon: "cancel" },
  settled:             { label: "Settled",             color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",   icon: "payments" },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [claims, setClaims] = useState<ClaimWithDetails[]>([]);
  const [policyHolder, setPolicyHolder] = useState<Record<string, string> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [{ data: claimsData }, { data: accidents }, { data: analyses }, { data: holder }] = await Promise.all([
        supabase.from("claims").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("claim_accident").select("claim_id, claim_type, location, incident_date").eq("user_id", user.id),
        supabase.from("claim_analysis").select("claim_id, risk_level, estimated_amount").eq("user_id", user.id),
        supabase.from("policy_holders").select("*").eq("auth_user_id", user.id).single(),
      ]);

      const merged: ClaimWithDetails[] = (claimsData ?? []).map((c) => {
        const acc = accidents?.find((a) => a.claim_id === c.id);
        const ana = analyses?.find((a) => a.claim_id === c.id);
        return {
          ...c,
          type: acc?.claim_type ?? "accident",
          location: acc?.location ?? "—",
          incident_date: acc?.incident_date ?? c.created_at?.split("T")[0],
          risk_level: ana?.risk_level ?? "",
          estimated_amount: ana?.estimated_amount ?? "",
        };
      });

      setClaims(merged);
      setPolicyHolder(holder);
      setLoading(false);
    };
    load();
  }, [user]);

  const activeClaims = claims.filter((c) => !["settled", "denied"].includes(c.status)).length;
  const aiReview = claims.filter((c) => c.status === "ai_review").length;
  const settled = claims.filter((c) => c.status === "settled").length;
  const approved = claims.filter((c) => c.status === "approved").length;

  const STATS = [
    { icon: "assignment_turned_in", label: "Active Claims",   value: activeClaims.toString(), color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-50 dark:bg-indigo-900/30" },
    { icon: "smart_toy",            label: "Under AI Review", value: aiReview.toString(),     color: "text-amber-600 dark:text-amber-400",   bg: "bg-amber-50 dark:bg-amber-900/30" },
    { icon: "verified",             label: "Approved",        value: approved.toString(),     color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-900/30" },
    { icon: "payments",             label: "Settled",         value: settled.toString(),      color: "text-green-600 dark:text-green-400",   bg: "bg-green-50 dark:bg-green-900/30" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Dashboard</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Welcome back, <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.name || "User"}</span>.
              {activeClaims > 0 && <> You have <span className="font-bold text-indigo-600 dark:text-indigo-400">{activeClaims} active claim{activeClaims > 1 ? "s" : ""}</span>.</>}
            </p>
          </div>
          <button
            onClick={() => navigate("/app/claim/policy")}
            className="bg-slate-900 dark:bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-lg"
          >
            <span className="material-symbols-outlined">add</span>
            New Claim
          </button>
        </div>

        {/* Claim Amount Constraint Info */}
        <div className="mb-8">
          <ClaimAmountConstraint />
        </div>

        {/* Policy Card */}
        {policyHolder && (
          <div className="bg-gradient-to-r from-slate-900 to-slate-700 dark:from-indigo-950 dark:to-slate-800 rounded-2xl p-6 mb-8 text-white flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-2xl">directions_car</span>
              </div>
              <div>
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">Active Policy</p>
                <p className="text-lg font-bold">{policyHolder.vehicle_name} — {policyHolder.vehicle_registration_number}</p>
                <p className="text-white/60 text-sm">{policyHolder.policy_number} · {policyHolder.policy_type === "comprehensive" ? "Comprehensive" : "Third Party"}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full uppercase border border-emerald-500/30 block mb-2">{policyHolder.policy_status}</span>
              <p className="text-white/50 text-xs">Expires: {policyHolder.policy_end_date ?? "—"}</p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
          {STATS.map((s) => (
            <div key={s.label} className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between h-36">
              <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center`}>
                <span className={`material-symbols-outlined ${s.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{s.value}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Claims List */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Recent Claims</h3>
            <button onClick={() => navigate("/app/history")} className="text-indigo-600 dark:text-indigo-400 font-semibold text-sm hover:underline">View All</button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => <div key={i} className="h-24 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />)}
            </div>
          ) : claims.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-100 dark:border-slate-800 shadow-sm">
              <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-slate-600 mb-3 block">description</span>
              <p className="text-slate-500 dark:text-slate-400 font-medium">No claims yet</p>
              <button
                onClick={() => navigate("/app/claim/policy")}
                className="mt-4 px-6 py-2.5 bg-slate-900 dark:bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:opacity-90 transition-all"
              >
                File Your First Claim
              </button>
            </div>
          ) : (
            claims.slice(0, 5).map((claim) => {
              const cfg = STATUS_CONFIG[claim.status] ?? { label: claim.status, color: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300", icon: "description" };
              return (
                <div
                  key={claim.id}
                  onClick={() => navigate(`/app/claims/${claim.id}/tracking`)}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-6 flex items-center gap-6 shadow-sm border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 text-2xl">directions_car</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-xs font-bold text-slate-400">#{claim.claim_number}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${cfg.color}`}>{cfg.label}</span>
                      {claim.risk_level && (
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          claim.risk_level === "high"
                            ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                            : claim.risk_level === "medium"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                        }`}>
                          {claim.risk_level} risk
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white capitalize">{claim.type} — {claim.location}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Filed {claim.created_at?.split("T")[0]} {claim.estimated_amount && `· Est. ${claim.estimated_amount}`}</p>
                  </div>
                  <span className="material-symbols-outlined text-slate-400 dark:text-slate-500">chevron_right</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
