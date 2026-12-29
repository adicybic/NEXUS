import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface AnalyticsData {
  totalClaims: number;
  totalAmount: string;
  avgClaimValue: string;
  approvalRate: number;
  avgProcessingDays: number;
  claimsByStatus: Record<string, number>;
  claimsByRisk: Record<string, number>;
  topUsers: Array<{ name: string; count: number }>;
}

export default function GroupAnalytics({ groupId }: { groupId: string }) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [groupId]);

  const loadAnalytics = async () => {
    try {
      // Get group members
      const { data: members } = await supabase
        .from("group_members")
        .select("user_id")
        .eq("group_id", groupId);

      const userIds = members?.map((m) => m.user_id) || [];

      if (userIds.length === 0) {
        setAnalytics({
          totalClaims: 0,
          totalAmount: "$0",
          avgClaimValue: "$0",
          approvalRate: 0,
          avgProcessingDays: 0,
          claimsByStatus: {},
          claimsByRisk: {},
          topUsers: [],
        });
        setLoading(false);
        return;
      }

      // Get all claims
      const { data: claims } = await supabase
        .from("claims")
        .select("*, user:profiles(*), analysis:claim_analysis(*)")
        .in("user_id", userIds);

      if (!claims) {
        setAnalytics({
          totalClaims: 0,
          totalAmount: "$0",
          avgClaimValue: "$0",
          approvalRate: 0,
          avgProcessingDays: 0,
          claimsByStatus: {},
          claimsByRisk: {},
          topUsers: [],
        });
        setLoading(false);
        return;
      }

      // Calculate analytics
      const totalClaims = claims.length;
      const approved = claims.filter((c) => c.status === "approved").length;
      const approvalRate = totalClaims > 0 ? Math.round((approved / totalClaims) * 100) : 0;

      // Calculate average processing days
      const claimsWithDates = claims.filter((c) => c.created_at);
      const avgProcessingDays =
        claimsWithDates.length > 0
          ? Math.round(
              claimsWithDates.reduce((sum, c) => {
                const created = new Date(c.created_at);
                const now = new Date();
                return sum + (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
              }, 0) / claimsWithDates.length
            )
          : 0;

      // Claims by status
      const claimsByStatus: Record<string, number> = {};
      claims.forEach((c) => {
        claimsByStatus[c.status] = (claimsByStatus[c.status] || 0) + 1;
      });

      // Claims by risk
      const claimsByRisk: Record<string, number> = {};
      claims.forEach((c) => {
        const risk = c.analysis?.[0]?.risk_level || "unknown";
        claimsByRisk[risk] = (claimsByRisk[risk] || 0) + 1;
      });

      // Top users
      const userCounts: Record<string, { name: string; count: number }> = {};
      claims.forEach((c) => {
        if (c.user_id) {
          if (!userCounts[c.user_id]) {
            userCounts[c.user_id] = { name: c.user?.name || "Unknown", count: 0 };
          }
          userCounts[c.user_id].count++;
        }
      });

      const topUsers = Object.values(userCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Calculate total and average amounts
      const amounts = claims
        .map((c) => {
          const amount = c.analysis?.[0]?.estimated_amount;
          if (!amount) return 0;
          const num = parseFloat(amount.replace(/[^0-9.-]+/g, ""));
          return isNaN(num) ? 0 : num;
        })
        .filter((a) => a > 0);

      const totalAmount = amounts.reduce((a, b) => a + b, 0);
      const avgClaimValue = amounts.length > 0 ? totalAmount / amounts.length : 0;

      setAnalytics({
        totalClaims,
        totalAmount: `$${totalAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
        avgClaimValue: `$${avgClaimValue.toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
        approvalRate,
        avgProcessingDays,
        claimsByStatus,
        claimsByRisk,
        topUsers,
      });
    } catch (err) {
      console.error("Error loading analytics:", err);
      toast.error("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  if (!analytics) {
    return <div className="text-center py-8">No data available</div>;
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Total Claims", value: analytics.totalClaims, color: "text-slate-600" },
          { label: "Total Amount", value: analytics.totalAmount, color: "text-indigo-600" },
          { label: "Avg Claim", value: analytics.avgClaimValue, color: "text-blue-600" },
          { label: "Approval Rate", value: `${analytics.approvalRate}%`, color: "text-emerald-600" },
          { label: "Avg Days", value: analytics.avgProcessingDays, color: "text-amber-600" },
        ].map((metric) => (
          <div
            key={metric.label}
            className="bg-white rounded-2xl p-6 border border-slate-200"
          >
            <p className="text-xs text-slate-500 uppercase font-bold mb-2">
              {metric.label}
            </p>
            <p className={`text-2xl font-bold ${metric.color}`}>{metric.value}</p>
          </div>
        ))}
      </div>

      {/* Claims by Status */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Claims by Status</h3>
        <div className="space-y-3">
          {Object.entries(analytics.claimsByStatus).map(([status, count]) => (
            <div key={status} className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600 capitalize">
                {status.replace(/_/g, " ")}
              </span>
              <div className="flex items-center gap-3">
                <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{
                      width: `${(count / analytics.totalClaims) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-bold text-slate-900 w-8 text-right">
                  {count}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Claims by Risk Level */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Claims by Risk Level</h3>
        <div className="space-y-3">
          {Object.entries(analytics.claimsByRisk).map(([risk, count]) => {
            const colors: Record<string, string> = {
              high: "bg-red-500",
              medium: "bg-amber-500",
              low: "bg-emerald-500",
              unknown: "bg-slate-300",
            };
            return (
              <div key={risk} className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600 capitalize">
                  {risk}
                </span>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors[risk] || "bg-slate-300"}`}
                      style={{
                        width: `${(count / analytics.totalClaims) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-900 w-8 text-right">
                    {count}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Users */}
      {analytics.topUsers.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Top Users</h3>
          <div className="space-y-3">
            {analytics.topUsers.map((user, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  {user.name}
                </span>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold">
                  {user.count} claims
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
