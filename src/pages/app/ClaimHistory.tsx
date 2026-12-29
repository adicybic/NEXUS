import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { ClaimHistoryAIInsightBadge } from "@/components/ClaimHistoryAIInsight";

interface DBClaim {
  id: string;
  claim_number: string;
  status: string;
  type: string;
  incident_date: string;
  location: string;
  created_at: string;
  updated_at: string;
}

const STATUS_BADGE: Record<string, string> = {
  settled: "bg-green-100 text-green-800",
  ai_review: "bg-amber-100 text-amber-800",
  denied: "bg-red-100 text-red-800",
  submitted: "bg-blue-100 text-blue-700",
  approved: "bg-emerald-100 text-emerald-700",
  surveyor_scheduled: "bg-indigo-100 text-indigo-700",
  surveyor_done: "bg-purple-100 text-purple-700",
  repair_approval: "bg-orange-100 text-orange-700",
  draft: "bg-slate-100 text-slate-600",
};

const STATUS_LABEL: Record<string, string> = {
  settled: "Settled", ai_review: "AI Insight", denied: "Denied",
  submitted: "Submitted", approved: "Approved",
  surveyor_scheduled: "Surveyor Scheduled", surveyor_done: "Surveyor Done",
  repair_approval: "Repair Approval", draft: "Draft",
};

export default function ClaimHistory() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [claims, setClaims] = useState<DBClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    if (!user) return;
    supabase.from("claims").select("*").eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => { setClaims(data ?? []); setLoading(false); });
  }, [user]);

  const filtered = claims.filter((c) => {
    if (filterStatus !== "all" && c.status !== filterStatus) return false;
    if (filterType !== "all" && c.type !== filterType) return false;
    return true;
  });

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 mb-2">Claim History</h1>
            <p className="text-slate-500">Review and manage your insurance claims.</p>
          </div>
          <button onClick={() => navigate("/app/claim/policy")}
            className="bg-slate-900 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-lg">
            <span className="material-symbols-outlined">add</span>
            Start New Claim
          </button>
        </div>

        {/* Filters */}
        <section className="bg-slate-50 p-4 rounded-xl mb-6 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Type:</span>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 cursor-pointer outline-none">
              <option value="all">All Types</option>
              <option value="accident">Accident</option>
              <option value="theft">Theft</option>
              <option value="flood">Flood</option>
              <option value="fire">Fire</option>
            </select>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status:</span>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 cursor-pointer outline-none">
              <option value="all">All Status</option>
              <option value="submitted">Submitted</option>
              <option value="ai_review">AI Insight</option>
              <option value="surveyor_scheduled">Surveyor Scheduled</option>
              <option value="repair_approval">Repair Approval</option>
              <option value="approved">Approved</option>
              <option value="denied">Denied</option>
              <option value="settled">Settled</option>
            </select>
          </div>
          <span className="text-xs text-slate-400 ml-auto">{filtered.length} claim{filtered.length !== 1 ? "s" : ""} found</span>
        </section>

        {/* Table */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100">
          {loading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-widest text-slate-400 font-bold">
                    {["Claim ID", "Type", "Location", "Date", "Status", "Last Updated", "Actions"].map((h) => (
                      <th key={h} className={`px-6 py-4 ${h === "Actions" ? "text-right" : ""}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((claim) => (
                    <tr key={claim.id}
                      className="group hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/app/claims/${claim.id}/tracking`)}>
                      <td className="px-6 py-5 font-mono text-sm font-bold text-slate-700">#{claim.claim_number}</td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-slate-400 text-lg">
                            {claim.type === "accident" ? "car_crash" : claim.type === "theft" ? "masks" : claim.type === "flood" ? "water_drop" : "local_fire_department"}
                          </span>
                          <span className="text-sm font-medium text-slate-700 capitalize">{claim.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-600">{claim.location}</td>
                      <td className="px-6 py-5 text-sm text-slate-500">{claim.incident_date}</td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${STATUS_BADGE[claim.status] ?? "bg-slate-100 text-slate-600"}`}>
                            {STATUS_LABEL[claim.status] ?? claim.status}
                          </span>
                          {claim.status === "ai_review" && <ClaimHistoryAIInsightBadge />}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-500">
                        {new Date(claim.updated_at ?? claim.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-2">
                          <button
                            onClick={(e) => { e.stopPropagation(); navigate(`/app/claims/${claim.id}/tracking`); }}
                            className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 hover:text-indigo-600"
                            title="View Details">
                            <span className="material-symbols-outlined text-xl">visibility</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))})
                </tbody>
              </table>
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-4xl text-slate-400">history</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">No claims found</h3>
              <p className="text-slate-500 mb-8 max-w-sm">Try adjusting your filters or file a new claim.</p>
              <button onClick={() => navigate("/app/claim/policy")}
                className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:opacity-90 transition-all">
                Start New Claim
              </button>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm text-slate-500">Showing {filtered.length} of {claims.length} claims</span>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
