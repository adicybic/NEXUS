import { useState, useEffect } from "react";
import AdminLayout from "@/layouts/AdminLayout";
import { supabase } from "@/lib/supabase";
import type { ClaimStatus } from "@/types";
import ClaimAmountConstraint from "@/components/ClaimAmountConstraint";

interface AnalyticsData {
  totalUsers: number;
  totalClaims: number;
  totalPayouts: number;
  avgClaimAmount: number;
  claimsByStatus: Record<ClaimStatus, number>;
  claimsByType: Record<string, number>;
  usersByRole: { user: number; company: number };
  kycStats: { verified: number; pending: number };
  monthlyData: Array<{ month: string; claims: number; payouts: number }>;
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalUsers: 0,
    totalClaims: 0,
    totalPayouts: 0,
    avgClaimAmount: 0,
    claimsByStatus: {} as Record<ClaimStatus, number>,
    claimsByType: {},
    usersByRole: { user: 0, company: 0 },
    kycStats: { verified: 0, pending: 0 },
    monthlyData: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        // Load users
        const { data: profilesData } = await supabase.from("profiles").select("*");
        const { data: claimsData } = await supabase.from("claims").select("*");
        const { data: analyses } = await supabase.from("claim_analysis").select("claim_id, estimated_amount");
        const { data: accidents } = await supabase.from("claim_accident").select("claim_id, claim_type");

        const totalUsers = profilesData?.length ?? 0;
        const totalClaims = claimsData?.length ?? 0;

        // Calculate payouts and amounts
        let totalPayouts = 0;
        let totalAmount = 0;
        const claimsByStatus: Record<string, number> = {};
        const claimsByType: Record<string, number> = {};
        const monthlyData: Record<string, { claims: number; payouts: number }> = {};

        (claimsData ?? []).forEach((c) => {
          claimsByStatus[c.status] = (claimsByStatus[c.status] ?? 0) + 1;

          const acc = accidents?.find((a) => a.claim_id === c.id);
          const type = acc?.claim_type ?? "accident";
          claimsByType[type] = (claimsByType[type] ?? 0) + 1;

          const ana = analyses?.find((a) => a.claim_id === c.id);
          if (ana?.estimated_amount) {
            const amount = parseInt(ana.estimated_amount.replace(/[^0-9]/g, "")) || 0;
            totalAmount += amount;
            if (["settled", "approved"].includes(c.status)) {
              totalPayouts += amount;
            }
          }

          const month = c.created_at?.split("T")[0]?.slice(0, 7) ?? "unknown";
          if (!monthlyData[month]) monthlyData[month] = { claims: 0, payouts: 0 };
          monthlyData[month].claims++;
          if (["settled", "approved"].includes(c.status)) {
            monthlyData[month].payouts += ana?.estimated_amount ? parseInt(ana.estimated_amount.replace(/[^0-9]/g, "")) || 0 : 0;
          }
        });

        const usersByRole = {
          user: profilesData?.filter((p) => p.role === "user").length ?? 0,
          company: profilesData?.filter((p) => p.role === "company").length ?? 0,
        };

        const kycStats = {
          verified: profilesData?.filter((p) => p.is_kyc_done).length ?? 0,
          pending: profilesData?.filter((p) => !p.is_kyc_done).length ?? 0,
        };

        const sortedMonths = Object.keys(monthlyData).sort();
        const monthlyArray = sortedMonths.map((m) => ({
          month: new Date(m + "-01").toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
          claims: monthlyData[m].claims,
          payouts: monthlyData[m].payouts,
        }));

        setAnalytics({
          totalUsers,
          totalClaims,
          totalPayouts,
          avgClaimAmount: totalClaims > 0 ? Math.round(totalAmount / totalClaims) : 0,
          claimsByStatus: claimsByStatus as Record<ClaimStatus, number>,
          claimsByType,
          usersByRole,
          kycStats,
          monthlyData: monthlyArray,
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-screen">
          <span className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  const statCards = [
    { label: "Total Users", value: analytics.totalUsers, icon: "group", color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Total Claims", value: analytics.totalClaims, icon: "description", color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Total Payouts", value: `₹${(analytics.totalPayouts / 100000).toFixed(1)}L`, icon: "currency_rupee", color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Avg Claim", value: `₹${analytics.avgClaimAmount.toLocaleString()}`, icon: "trending_up", color: "text-blue-600", bg: "bg-blue-50" },
  ];

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black tracking-tight text-slate-900">Analytics</h1>
          <p className="text-slate-500 mt-1">Platform insights and performance metrics.</p>
        </div>

        {/* Claim Amount Constraint Info */}
        <div className="mb-8">
          <ClaimAmountConstraint />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-4`}>
                <span className={`material-symbols-outlined ${s.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                  {s.icon}
                </span>
              </div>
              <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
              <p className="text-sm font-medium text-slate-600">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Claims by Status */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Claims by Status</h2>
            <div className="space-y-3">
              {Object.entries(analytics.claimsByStatus)
                .sort(([, a], [, b]) => b - a)
                .map(([status, count]) => {
                  const statusLabels: Record<string, string> = {
                    submitted: "Submitted",
                    ai_review: "AI Review",
                    surveyor_scheduled: "Surveyor Scheduled",
                    surveyor_done: "Surveyor Done",
                    repair_approval: "Repair Approval",
                    approved: "Approved",
                    denied: "Denied",
                    settled: "Settled",
                    draft: "Draft",
                  };
                  const percentage = analytics.totalClaims > 0 ? Math.round((count / analytics.totalClaims) * 100) : 0;
                  return (
                    <div key={status}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-slate-700">{statusLabels[status] || status}</span>
                        <span className="text-sm font-bold text-slate-900">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Claims by Type */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Claims by Type</h2>
            <div className="space-y-3">
              {Object.entries(analytics.claimsByType)
                .sort(([, a], [, b]) => b - a)
                .map(([type, count]) => {
                  const percentage = analytics.totalClaims > 0 ? Math.round((count / analytics.totalClaims) * 100) : 0;
                  const colors: Record<string, string> = {
                    accident: "bg-red-600",
                    theft: "bg-purple-600",
                    flood: "bg-blue-600",
                    fire: "bg-orange-600",
                  };
                  return (
                    <div key={type}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-slate-700 capitalize">{type}</span>
                        <span className="text-sm font-bold text-slate-900">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className={`h-2 rounded-full ${colors[type] || "bg-slate-600"}`} style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Users by Role */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Users by Role</h2>
            <div className="space-y-4">
              {[
                { role: "Users", count: analytics.usersByRole.user, color: "bg-slate-600" },
                { role: "Adjusters", count: analytics.usersByRole.company, color: "bg-indigo-600" },
              ].map(({ role, count, color }) => {
                const percentage = analytics.totalUsers > 0 ? Math.round((count / analytics.totalUsers) * 100) : 0;
                return (
                  <div key={role}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-slate-700">{role}</span>
                      <span className="text-sm font-bold text-slate-900">
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className={`h-2 rounded-full ${color}`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* KYC Status */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4">KYC Verification</h2>
            <div className="space-y-4">
              {[
                { status: "Verified", count: analytics.kycStats.verified, color: "bg-emerald-600" },
                { status: "Pending", count: analytics.kycStats.pending, color: "bg-amber-600" },
              ].map(({ status, count, color }) => {
                const percentage = analytics.totalUsers > 0 ? Math.round((count / analytics.totalUsers) * 100) : 0;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-slate-700">{status}</span>
                      <span className="text-sm font-bold text-slate-900">
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className={`h-2 rounded-full ${color}`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Monthly Trends */}
        {analytics.monthlyData.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Monthly Trends</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-widest text-slate-400 font-bold">
                    <th className="px-5 py-4">Month</th>
                    <th className="px-5 py-4">Claims</th>
                    <th className="px-5 py-4">Payouts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analytics.monthlyData.map((m) => (
                    <tr key={m.month} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 text-sm font-semibold text-slate-900">{m.month}</td>
                      <td className="px-5 py-4 text-sm font-bold text-indigo-600">{m.claims}</td>
                      <td className="px-5 py-4 text-sm font-bold text-emerald-600">₹{(m.payouts / 100000).toFixed(1)}L</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
