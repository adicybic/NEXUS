import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface Claim {
  id: string;
  claim_number: string;
  status: string;
  created_at: string;
  user_id: string;
  user?: {
    name: string;
    email: string;
  };
  accident?: {
    location: string;
    claim_type: string;
  };
  analysis?: {
    risk_level: string;
    estimated_amount: string;
  };
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  submitted: { label: "Submitted", color: "bg-blue-100 text-blue-700" },
  interview_done: { label: "Interview Done", color: "bg-purple-100 text-purple-700" },
  documents_uploaded: { label: "Docs Uploaded", color: "bg-indigo-100 text-indigo-700" },
  garage_selected: { label: "Garage Selected", color: "bg-teal-100 text-teal-700" },
  ai_review: { label: "AI Insight", color: "bg-amber-100 text-amber-700" },
  approved: { label: "Approved", color: "bg-emerald-100 text-emerald-700" },
  denied: { label: "Denied", color: "bg-red-100 text-red-700" },
  settled: { label: "Settled", color: "bg-green-100 text-green-700" },
};

export default function GroupAllClaims({ groupId }: { groupId: string }) {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadClaims();
  }, [groupId, filter]);

  const loadClaims = async () => {
    try {
      // Get group members
      const { data: members, error: membersError } = await supabase
        .from("group_members")
        .select("user_id")
        .eq("group_id", groupId);

      if (membersError) throw membersError;

      const userIds = members?.map((m) => m.user_id) || [];

      if (userIds.length === 0) {
        setClaims([]);
        setLoading(false);
        return;
      }

      // Get claims for all members
      let query = supabase
        .from("claims")
        .select("*, user:profiles(*), accident:claim_accident(*), analysis:claim_analysis(*)")
        .in("user_id", userIds);

      if (filter !== "all") {
        query = query.eq("status", filter);
      }

      const { data, error } = await query.order("created_at", {
        ascending: false,
      });

      if (error) throw error;
      setClaims(data || []);
    } catch (err) {
      console.error("Error loading claims:", err);
      toast.error("Failed to load claims");
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: claims.length,
    active: claims.filter((c) => !["settled", "denied"].includes(c.status)).length,
    approved: claims.filter((c) => c.status === "approved").length,
    settled: claims.filter((c) => c.status === "settled").length,
  };

  if (loading) {
    return <div className="text-center py-8">Loading claims...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Claims", value: stats.total, color: "text-slate-600" },
          { label: "Active", value: stats.active, color: "text-indigo-600" },
          { label: "Approved", value: stats.approved, color: "text-emerald-600" },
          { label: "Settled", value: stats.settled, color: "text-green-600" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl p-6 border border-slate-200"
          >
            <p className="text-sm text-slate-500 mb-2">{stat.label}</p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-900 bg-white"
        >
          <option value="all">All Claims</option>
          <option value="submitted">Submitted</option>
          <option value="ai_review">AI Review</option>
          <option value="approved">Approved</option>
          <option value="denied">Denied</option>
          <option value="settled">Settled</option>
        </select>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {claims.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            No claims found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase">
                    Claim #
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase">
                    Risk
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {claims.map((claim) => {
                  const cfg = STATUS_CONFIG[claim.status] || {
                    label: claim.status,
                    color: "bg-slate-100 text-slate-600",
                  };
                  return (
                    <tr
                      key={claim.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                        #{claim.claim_number}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {claim.user?.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 capitalize">
                        {claim.accident?.[0]?.claim_type || "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold uppercase ${cfg.color}`}
                        >
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {claim.analysis?.[0]?.risk_level ? (
                          <span
                            className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                              claim.analysis[0].risk_level === "high"
                                ? "bg-red-100 text-red-700"
                                : claim.analysis[0].risk_level === "medium"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {claim.analysis[0].risk_level}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                        {claim.analysis?.[0]?.estimated_amount || "—"}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {claim.created_at?.split("T")[0]}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
