import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "@/layouts/AdminLayout";
import { supabase } from "@/lib/supabase";
import type { ClaimStatus, ClaimType } from "@/types";

interface AdminClaim {
  id: string;
  claimNumber: string;
  userName: string;
  userPhone: string;
  type: ClaimType;
  status: ClaimStatus;
  amount: number;
  date: string;
  location: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  draft: { label: "Draft", color: "bg-slate-100 text-slate-600" },
  submitted: { label: "Submitted", color: "bg-blue-100 text-blue-700" },
  ai_review: { label: "AI Insight", color: "bg-amber-100 text-amber-700" },
  surveyor_scheduled: { label: "Surveyor", color: "bg-indigo-100 text-indigo-700" },
  surveyor_done: { label: "Surveyor Done", color: "bg-purple-100 text-purple-700" },
  repair_approval: { label: "Repair", color: "bg-orange-100 text-orange-700" },
  approved: { label: "Approved", color: "bg-emerald-100 text-emerald-700" },
  denied: { label: "Denied", color: "bg-red-100 text-red-700" },
  settled: { label: "Settled", color: "bg-green-100 text-green-700" },
};

export default function Claims() {
  const navigate = useNavigate();
  const [claims, setClaims] = useState<AdminClaim[]>([]);
  const [claimStatusFilter, setClaimStatusFilter] = useState("all");

  useEffect(() => {
    const load = async () => {
      const { data: claimsData } = await supabase.from("claims").select("*").order("created_at", { ascending: false });
      const { data: profilesData } = await supabase.from("profiles").select("*");
      const { data: accidents } = await supabase.from("claim_accident").select("claim_id, claim_type, location, incident_date");
      const { data: analyses } = await supabase.from("claim_analysis").select("claim_id, risk_level, estimated_amount");

      const profileMap = new Map(profilesData?.map((p) => [p.id, p]) ?? []);

      const mappedClaims: AdminClaim[] = (claimsData ?? []).map((c) => {
        const acc = accidents?.find((a) => a.claim_id === c.id);
        const ana = analyses?.find((a) => a.claim_id === c.id);
        const owner = profileMap.get(c.user_id);
        return {
          id: c.id,
          claimNumber: c.claim_number,
          status: c.status as ClaimStatus,
          type: (acc?.claim_type ?? "accident") as ClaimType,
          location: acc?.location ?? "—",
          date: acc?.incident_date ?? c.created_at?.split("T")[0],
          amount: ana?.estimated_amount ? parseInt(ana.estimated_amount.replace(/[^0-9]/g, "")) || 0 : 0,
          userName: owner?.full_name ?? "Unknown",
          userPhone: owner?.phone ?? "—",
        };
      });

      setClaims(mappedClaims);
    };
    load();
  }, []);

  const filteredClaims = claims.filter((c) => claimStatusFilter === "all" || c.status === claimStatusFilter);

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900">All Claims</h1>
            <p className="text-slate-500 mt-1">Track and manage all claims across the platform.</p>
          </div>
          <button
            onClick={() => navigate("/admin")}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            Back to Dashboard
          </button>
        </div>

        {/* Claims Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">{filteredClaims.length} claims found</p>
            <select
              value={claimStatusFilter}
              onChange={(e) => setClaimStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option value="all">All Status</option>
              <option value="submitted">Submitted</option>
              <option value="ai_review">AI Review</option>
              <option value="surveyor_scheduled">Surveyor</option>
              <option value="repair_approval">Repair</option>
              <option value="approved">Approved</option>
              <option value="denied">Denied</option>
              <option value="settled">Settled</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-xs uppercase tracking-widest text-slate-400 font-bold">
                  {["Claim ID", "User", "Type", "Location", "Date", "Amount", "Status", "Actions"].map((h) => (
                    <th key={h} className={`px-5 py-4 ${h === "Actions" ? "text-right" : ""}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClaims.map((c) => {
                  const cfg = STATUS_CONFIG[c.status];
                  return (
                    <tr
                      key={c.id}
                      className="group hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/app/claims/${c.id}/tracking`)}
                    >
                      <td className="px-5 py-4 font-mono text-sm font-bold text-slate-700">#{c.claimNumber}</td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-900">{c.userName}</p>
                        <p className="text-xs text-slate-400 font-mono">{c.userPhone}</p>
                      </td>
                      <td className="px-5 py-4 text-sm capitalize text-slate-700">{c.type}</td>
                      <td className="px-5 py-4 text-sm text-slate-500">{c.location}</td>
                      <td className="px-5 py-4 text-sm text-slate-500">{c.date}</td>
                      <td className="px-5 py-4 text-sm font-bold text-slate-900">₹{c.amount.toLocaleString()}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${cfg.color}`}>{cfg.label}</span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/app/claims/${c.id}/tracking`);
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
                          >
                            <span className="material-symbols-outlined text-lg">visibility</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing {filteredClaims.length} of {claims.length} claims
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
