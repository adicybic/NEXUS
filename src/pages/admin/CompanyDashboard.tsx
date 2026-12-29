import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "@/layouts/AdminLayout";
import { supabase, companySupabase } from "@/lib/supabase";
import type { ClaimStatus, ClaimType } from "@/types";

interface AdminUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  joinedAt: string;
  isKycDone: boolean;
  totalClaims: number;
  activeClaims: number;
  totalPayout: number;
  lastActive: string;
  status: "active" | "suspended" | "pending";
  role: "user" | "company";
}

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

const MOCK_USERS: AdminUser[] = [
  { id: "u1", name: "Tejas Kulkarni", phone: "+91 98765 43210", email: "tejas@example.com", joinedAt: "2024-01-10", isKycDone: true, totalClaims: 3, activeClaims: 1, totalPayout: 85000, lastActive: "2 hours ago", status: "active", role: "user" },
  { id: "u2", name: "Priya Sharma", phone: "+91 91234 56789", email: "priya@example.com", joinedAt: "2024-02-14", isKycDone: true, totalClaims: 1, activeClaims: 1, totalPayout: 0, lastActive: "1 day ago", status: "active", role: "user" },
  { id: "u3", name: "Rahul Mehta", phone: "+91 87654 32109", email: "rahul@example.com", joinedAt: "2024-03-01", isKycDone: false, totalClaims: 0, activeClaims: 0, totalPayout: 0, lastActive: "3 days ago", status: "pending", role: "user" },
  { id: "u4", name: "Anita Desai", phone: "+91 99887 76655", email: "anita@example.com", joinedAt: "2023-12-20", isKycDone: true, totalClaims: 5, activeClaims: 0, totalPayout: 210000, lastActive: "5 days ago", status: "active", role: "company" },
  { id: "u5", name: "Vikram Nair", phone: "+91 70011 22334", email: "vikram@example.com", joinedAt: "2024-01-28", isKycDone: true, totalClaims: 2, activeClaims: 0, totalPayout: 45000, lastActive: "1 week ago", status: "suspended", role: "company" },
  { id: "u6", name: "Sneha Patil", phone: "+91 88990 11223", email: "sneha@example.com", joinedAt: "2024-03-15", isKycDone: true, totalClaims: 1, activeClaims: 1, totalPayout: 0, lastActive: "Just now", status: "active", role: "user" },
  { id: "u7", name: "Arjun Reddy", phone: "+91 93344 55667", email: "arjun@example.com", joinedAt: "2024-02-05", isKycDone: false, totalClaims: 0, activeClaims: 0, totalPayout: 0, lastActive: "2 weeks ago", status: "pending", role: "user" },
  { id: "u8", name: "Kavya Iyer", phone: "+91 76655 44332", email: "kavya@example.com", joinedAt: "2023-11-30", isKycDone: true, totalClaims: 4, activeClaims: 2, totalPayout: 130000, lastActive: "4 hours ago", status: "active", role: "company" },
];

const MOCK_CLAIMS: AdminClaim[] = [
  { id: "c1", claimNumber: "NX-8821", userName: "Tejas Kulkarni", userPhone: "+91 98765 43210", type: "accident", status: "surveyor_scheduled", amount: 42000, date: "2024-03-08", location: "Worli, Mumbai" },
  { id: "c2", claimNumber: "NX-7104", userName: "Priya Sharma", userPhone: "+91 91234 56789", type: "accident", status: "ai_review", amount: 128000, date: "2024-02-20", location: "Bandra, Mumbai" },
  { id: "c3", claimNumber: "NX-9121", userName: "Anita Desai", userPhone: "+91 99887 76655", type: "theft", status: "settled", amount: 210000, date: "2024-01-15", location: "Andheri, Mumbai" },
  { id: "c4", claimNumber: "NX-6032", userName: "Sneha Patil", userPhone: "+91 88990 11223", type: "flood", status: "submitted", amount: 55000, date: "2024-03-18", location: "Pune" },
  { id: "c5", claimNumber: "NX-5511", userName: "Kavya Iyer", userPhone: "+91 76655 44332", type: "accident", status: "repair_approval", amount: 78000, date: "2024-03-10", location: "Chennai" },
];

const STATS = [
  { icon: "group", label: "Total Users", value: "8", sub: "+2 this month", color: "text-indigo-600", bg: "bg-indigo-50" },
  { icon: "description", label: "Total Claims", value: "16", sub: "5 active", color: "text-amber-600", bg: "bg-amber-50" },
  { icon: "currency_rupee", label: "Total Payouts", value: "₹4.7L", sub: "YTD settled", color: "text-emerald-600", bg: "bg-emerald-50" },
  { icon: "verified_user", label: "KYC Verified", value: "6/8", sub: "2 pending", color: "text-blue-600", bg: "bg-blue-50" },
];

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

const USER_STATUS_CONFIG = {
  active: { label: "Active", color: "bg-green-100 text-green-700" },
  suspended: { label: "Suspended", color: "bg-red-100 text-red-700" },
  pending: { label: "Pending KYC", color: "bg-amber-100 text-amber-700" },
};

type Tab = "users" | "claims" | "policies" | "tracking";

export default function CompanyDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("users");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [claims, setClaims] = useState<AdminClaim[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState("all");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [claimStatusFilter, setClaimStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [stats, setStats] = useState({ totalUsers: 0, totalClaims: 0, aiReview: 0, kycVerified: 0 });

  // Issue Policy form
  const [policyForm, setPolicyForm] = useState({ userEmail: "", userPhone: "", vehicleName: "", vehicleReg: "", type: "comprehensive", premiumAmount: "", sumInsured: "", endDate: "", notes: "" });
  const [issuingPolicy, setIssuingPolicy] = useState(false);
  const [policySuccess, setPolicySuccess] = useState("");
  const [policyError, setPolicyError] = useState("");
  const [issuedPolicies, setIssuedPolicies] = useState<{ id: string; policy_number: string; user_email: string; vehicle_name: string; vehicle_reg: string; status: string; created_at: string }[]>([]);

  useEffect(() => {
    const load = async () => {
      // Load real users from profiles
      const { data: profilesData } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      // Load real claims with accident details
      const { data: claimsData } = await supabase.from("claims").select("*").order("created_at", { ascending: false });
      const { data: accidents } = await supabase.from("claim_accident").select("claim_id, claim_type, location, incident_date");
      const { data: analyses } = await supabase.from("claim_analysis").select("claim_id, risk_level, estimated_amount");

      const mappedUsers: AdminUser[] = (profilesData ?? []).map((p) => ({
        id: p.id, name: p.full_name ?? "", email: p.email ?? "", phone: p.phone ?? "",
        joinedAt: p.created_at?.split("T")[0] ?? "", isKycDone: p.is_kyc_done ?? false,
        role: p.role ?? "user", status: "active", totalClaims: 0, activeClaims: 0, totalPayout: 0, lastActive: "—",
      }));

      // Count claims per user
      (claimsData ?? []).forEach((c) => {
        const u = mappedUsers.find((u) => u.id === c.user_id);
        if (u) {
          u.totalClaims++;
          if (!["settled", "denied"].includes(c.status)) u.activeClaims++;
        }
      });

      const mappedClaims: AdminClaim[] = (claimsData ?? []).map((c) => {
        const acc = accidents?.find((a) => a.claim_id === c.id);
        const ana = analyses?.find((a) => a.claim_id === c.id);
        const owner = mappedUsers.find((u) => u.id === c.user_id);
        return {
          id: c.id, claimNumber: c.claim_number, status: c.status as ClaimStatus,
          type: (acc?.claim_type ?? "accident") as ClaimType,
          location: acc?.location ?? "—", date: acc?.incident_date ?? c.created_at?.split("T")[0],
          amount: ana?.estimated_amount ? parseInt(ana.estimated_amount.replace(/[^0-9]/g, "")) || 0 : 0,
          userName: owner?.name ?? "Unknown", userPhone: owner?.phone ?? "—",
        };
      });

      setUsers(mappedUsers);
      setClaims(mappedClaims);
      setStats({
        totalUsers: mappedUsers.length,
        totalClaims: mappedClaims.length,
        aiReview: mappedClaims.filter((c) => c.status === "ai_review").length,
        kycVerified: mappedUsers.filter((u) => u.isKycDone).length,
      });

      // Load issued policies
      supabase.from("policy_holders").select("*").order("created_at", { ascending: false })
        .then(({ data }) => setIssuedPolicies((data ?? []).map((p) => ({ id: p.id, policy_number: p.policy_number, user_email: p.email, vehicle_name: p.vehicle_name, vehicle_reg: p.vehicle_registration_number, status: p.policy_status, created_at: p.created_at }))));
    };
    load();
  }, []);

  const filteredUsers = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.phone.includes(userSearch);
    const matchStatus = userStatusFilter === "all" || u.status === userStatusFilter;
    const matchRole = userRoleFilter === "all" || u.role === userRoleFilter;
    return matchSearch && matchStatus && matchRole;
  });

  const filteredClaims = claims.filter((c) =>
    claimStatusFilter === "all" || c.status === claimStatusFilter
  );

  const REAL_STATS = [
    { icon: "group",          label: "Total Users",   value: stats.totalUsers.toString(),  sub: "registered",       color: "text-indigo-600", bg: "bg-indigo-50" },
    { icon: "description",    label: "Total Claims",  value: stats.totalClaims.toString(), sub: `${claims.filter(c => !["settled","denied"].includes(c.status)).length} active`, color: "text-amber-600",  bg: "bg-amber-50" },
    { icon: "smart_toy",      label: "AI Insight",    value: stats.aiReview.toString(),    sub: "pending review",   color: "text-purple-600", bg: "bg-purple-50" },
    { icon: "verified_user",  label: "KYC Verified",  value: `${stats.kycVerified}/${stats.totalUsers}`, sub: `${stats.totalUsers - stats.kycVerified} pending`, color: "text-blue-600", bg: "bg-blue-50" },
  ];

  const handleIssuePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssuingPolicy(true);
    setPolicyError("");
    setPolicySuccess("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setPolicyError("Not authenticated."); setIssuingPolicy(false); return; }
    const policyNumber = `NX-${policyForm.vehicleReg.replace(/\s/g, "").toUpperCase().slice(-5)}-${Date.now().toString().slice(-4)}`;
    const { error } = await supabase.from("company_policies").insert({
      company_id: user.id,
      user_email: policyForm.userEmail,
      user_phone: policyForm.userPhone || null,
      policy_number: policyNumber,
      vehicle_name: policyForm.vehicleName,
      vehicle_reg: policyForm.vehicleReg.toUpperCase(),
      type: policyForm.type,
      premium_amount: policyForm.premiumAmount ? parseFloat(policyForm.premiumAmount) : null,
      sum_insured: policyForm.sumInsured ? parseFloat(policyForm.sumInsured) : null,
      end_date: policyForm.endDate || null,
      notes: policyForm.notes || null,
    });
    setIssuingPolicy(false);
    if (error) { setPolicyError(error.message); return; }
    setPolicySuccess(`Policy ${policyNumber} issued successfully to ${policyForm.userEmail}`);
    setPolicyForm({ userEmail: "", userPhone: "", vehicleName: "", vehicleReg: "", type: "comprehensive", premiumAmount: "", sumInsured: "", endDate: "", notes: "" });
    // Refresh list
    supabase.from("company_policies").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setIssuedPolicies(data ?? []));
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900">Company Dashboard</h1>
            <p className="text-slate-500 mt-1">Manage all users, claims and payouts across the platform.</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
              <span className="material-symbols-outlined text-lg">download</span>
              Export CSV
            </button>
            <button
              onClick={() => navigate("/app/dashboard")}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-lg">open_in_new</span>
              User View
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
          {REAL_STATS.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-4`}>
                <span className={`material-symbols-outlined ${s.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
              </div>
              <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
              <p className="text-sm font-medium text-slate-600">{s.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit mb-6">
          {(["users", "claims", "tracking", "policies"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => {
                if (t === "tracking") {
                  navigate("/admin/tracking");
                } else {
                  setTab(t);
                }
              }}
              className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                tab === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t === "users" ? `Users (${users.length})` : t === "claims" ? `Claims (${claims.length})` : t === "tracking" ? "Tracking" : "Issue Policy"}
            </button>
          ))}
        </div>

        {/* Users Tab */}
        {tab === "users" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search by name or phone..."
                  className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 w-64"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="all">All Roles</option>
                  <option value="user">User</option>
                  <option value="company">Adjuster</option>
                </select>
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="pending">Pending KYC</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-widest text-slate-400 font-bold">
                    {["User", "Role", "Phone", "KYC", "Claims", "Active", "Total Payout", "Last Active", "Status", "Actions"].map((h) => (
                      <th key={h} className={`px-5 py-4 ${h === "Actions" ? "text-right" : ""}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => {
                    const sc = USER_STATUS_CONFIG[u.status];
                    return (
                      <tr
                        key={u.id}
                        className="group hover:bg-slate-50 transition-colors cursor-pointer"
                        onClick={() => setSelectedUser(selectedUser?.id === u.id ? null : u)}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm flex-shrink-0">
                              {u.name[0]}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{u.name}</p>
                              <p className="text-xs text-slate-400">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {u.role === "company"
                            ? <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700"><span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>shield_person</span>Adjuster</span>
                            : <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600"><span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>User</span>
                          }
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-600 font-mono">{u.phone}</td>
                        <td className="px-5 py-4">
                          {u.isKycDone
                            ? <span className="flex items-center gap-1 text-emerald-600 text-xs font-bold"><span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>Done</span>
                            : <span className="flex items-center gap-1 text-amber-500 text-xs font-bold"><span className="material-symbols-outlined text-base">pending</span>Pending</span>
                          }
                        </td>
                        <td className="px-5 py-4 text-sm font-bold text-slate-900 text-center">{u.totalClaims}</td>
                        <td className="px-5 py-4 text-sm font-bold text-indigo-600 text-center">{u.activeClaims}</td>
                        <td className="px-5 py-4 text-sm font-bold text-slate-900">
                          {u.totalPayout > 0 ? `₹${u.totalPayout.toLocaleString()}` : "—"}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-400">{u.lastActive}</td>
                        <td className="px-5 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${sc.color}`}>{sc.label}</span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-1">
                            <button
                              onClick={(e) => { e.stopPropagation(); setSelectedUser(selectedUser?.id === u.id ? null : u); }}
                              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
                              title="View Details"
                            >
                              <span className="material-symbols-outlined text-lg">visibility</span>
                            </button>
                            <button
                              onClick={(e) => e.stopPropagation()}
                              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
                              title="More Options"
                            >
                              <span className="material-symbols-outlined text-lg">more_vert</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Expanded user detail */}
            {selectedUser && (
              <div className="mx-6 mb-6 mt-2 bg-indigo-50 border border-indigo-100 rounded-xl p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-indigo-600 flex items-center justify-center text-white font-black text-xl">
                      {selectedUser.name[0]}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900">{selectedUser.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        {selectedUser.role === "company"
                          ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700"><span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>shield_person</span>Adjuster</span>
                          : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600"><span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>User</span>
                        }
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{selectedUser.email} · {selectedUser.phone}</p>
                      <p className="text-xs text-slate-400">Joined {selectedUser.joinedAt}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-6 text-center">
                    <div>
                      <p className="text-2xl font-black text-slate-900">{selectedUser.totalClaims}</p>
                      <p className="text-xs text-slate-500">Total Claims</p>
                    </div>
                    <div>
                      <p className="text-2xl font-black text-indigo-600">{selectedUser.activeClaims}</p>
                      <p className="text-xs text-slate-500">Active</p>
                    </div>
                    <div>
                      <p className="text-2xl font-black text-emerald-600">
                        {selectedUser.totalPayout > 0 ? `₹${(selectedUser.totalPayout / 1000).toFixed(0)}K` : "₹0"}
                      </p>
                      <p className="text-xs text-slate-500">Paid Out</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setTab("claims"); setSelectedUser(null); }}
                      className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      View Claims
                    </button>
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:bg-slate-50 transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm text-slate-500">Showing {filteredUsers.length} of {users.length} users</span>
              <div className="flex gap-2">
                <button className="p-2 rounded hover:bg-slate-200 transition-colors text-slate-400 disabled:opacity-30" disabled>
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                <button className="px-3 py-1 rounded bg-slate-900 text-white text-sm font-bold">1</button>
                <button className="p-2 rounded hover:bg-slate-200 transition-colors text-slate-500">
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Claims Tab */}
        {tab === "claims" && (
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
                      <th key={h} className={`px-5 py-4 ${h === "Actions" ? "text-right" : ""}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClaims.map((c) => {
                    const cfg = STATUS_CONFIG[c.status];
                    return (
                      <tr key={c.id} className="group hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate(`/admin/tracking?claimId=${c.id}`)}>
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
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-2">
                            <button
                              onClick={(e) => { e.stopPropagation(); navigate(`/admin/tracking?claimId=${c.id}`); }}
                              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
                              title="Track Claim"
                            >
                              <span className="material-symbols-outlined text-lg">timeline</span>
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
              <p className="text-sm text-slate-500">Showing {filteredClaims.length} of {claims.length} claims</p>
              <div className="flex gap-2">
                <button className="p-2 rounded hover:bg-slate-200 transition-colors text-slate-400 disabled:opacity-30" disabled>
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                <button className="px-3 py-1 rounded bg-slate-900 text-white text-sm font-bold">1</button>
                <button className="p-2 rounded hover:bg-slate-200 transition-colors text-slate-500">
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
