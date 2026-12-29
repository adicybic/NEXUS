import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "@/layouts/AdminLayout";
import { supabase } from "@/lib/supabase";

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

const USER_STATUS_CONFIG = {
  active: { label: "Active", color: "bg-green-100 text-green-700" },
  suspended: { label: "Suspended", color: "bg-red-100 text-red-700" },
  pending: { label: "Pending KYC", color: "bg-amber-100 text-amber-700" },
};

export default function Users() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState("all");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: profilesData } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      const { data: claimsData } = await supabase.from("claims").select("*");

      const mappedUsers: AdminUser[] = (profilesData ?? []).map((p) => ({
        id: p.id,
        name: p.full_name ?? "",
        email: p.email ?? "",
        phone: p.phone ?? "",
        joinedAt: p.created_at?.split("T")[0] ?? "",
        isKycDone: p.is_kyc_done ?? false,
        role: p.role ?? "user",
        status: "active",
        totalClaims: 0,
        activeClaims: 0,
        totalPayout: 0,
        lastActive: "—",
      }));

      (claimsData ?? []).forEach((c) => {
        const u = mappedUsers.find((u) => u.id === c.user_id);
        if (u) {
          u.totalClaims++;
          if (!["settled", "denied"].includes(c.status)) u.activeClaims++;
        }
      });

      setUsers(mappedUsers);
    };
    load();
  }, []);

  const filteredUsers = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.phone.includes(userSearch);
    const matchStatus = userStatusFilter === "all" || u.status === userStatusFilter;
    const matchRole = userRoleFilter === "all" || u.role === userRoleFilter;
    return matchSearch && matchStatus && matchRole;
  });

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900">Users</h1>
            <p className="text-slate-500 mt-1">Manage all users and their claims.</p>
          </div>
          <button
            onClick={() => navigate("/admin")}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            Back to Dashboard
          </button>
        </div>

        {/* Users Table */}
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
                    <th key={h} className={`px-5 py-4 ${h === "Actions" ? "text-right" : ""}`}>
                      {h}
                    </th>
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
                        {u.role === "company" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
                            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                              shield_person
                            </span>
                            Adjuster
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                              person
                            </span>
                            User
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600 font-mono">{u.phone}</td>
                      <td className="px-5 py-4">
                        {u.isKycDone ? (
                          <span className="flex items-center gap-1 text-emerald-600 text-xs font-bold">
                            <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                              verified
                            </span>
                            Done
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                            <span className="material-symbols-outlined text-base">pending</span>
                            Pending
                          </span>
                        )}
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
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedUser(selectedUser?.id === u.id ? null : u);
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
                            title="View Details"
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
                      {selectedUser.role === "company" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
                          <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                            shield_person
                          </span>
                          Adjuster
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                          <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                            person
                          </span>
                          User
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      {selectedUser.email} · {selectedUser.phone}
                    </p>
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
                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:bg-slate-50 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>
            </div>
          )}

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <span className="text-sm text-slate-500">
              Showing {filteredUsers.length} of {users.length} users
            </span>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
