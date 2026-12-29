import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

interface DBClaim {
  id: string;
  claim_number: string;
  status: string;
  type: string;
  incident_date: string;
  incident_time: string;
  location: string;
  description: string;
  has_injury: boolean;
  has_third_party: boolean;
  needs_towing: boolean;
  created_at: string;
  updated_at: string;
}

interface DBDocument {
  id: string;
  doc_type: string;
  file_url: string;
  is_ai_generated: boolean;
  latitude: number;
  longitude: number;
  created_at: string;
}

interface DBInterview {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; step: number }> = {
  draft:               { label: "Draft",               color: "bg-slate-100 text-slate-600",   step: 0 },
  submitted:           { label: "Submitted",           color: "bg-blue-100 text-blue-700",     step: 1 },
  ai_review:           { label: "AI Insight",        color: "bg-amber-100 text-amber-700",   step: 2 },
  surveyor_scheduled:  { label: "Surveyor Scheduled",  color: "bg-indigo-100 text-indigo-700", step: 3 },
  surveyor_done:       { label: "Surveyor Done",       color: "bg-purple-100 text-purple-700", step: 4 },
  repair_approval:     { label: "Repair Approval",     color: "bg-orange-100 text-orange-700", step: 5 },
  approved:            { label: "Approved",            color: "bg-emerald-100 text-emerald-700", step: 6 },
  denied:              { label: "Denied",              color: "bg-red-100 text-red-700",       step: 6 },
  settled:             { label: "Settled",             color: "bg-green-100 text-green-700",   step: 7 },
};

const TIMELINE_STEPS = [
  { key: "submitted",          label: "Claim Submitted",         icon: "assignment_turned_in" },
  { key: "ai_review",          label: "AI Validation",           icon: "smart_toy" },
  { key: "surveyor_scheduled", label: "Surveyor Scheduled",      icon: "calendar_today" },
  { key: "surveyor_done",      label: "Surveyor Inspection Done", icon: "fact_check" },
  { key: "repair_approval",    label: "Repair Approval",         icon: "build" },
  { key: "approved",           label: "Claim Approved",          icon: "verified" },
  { key: "settled",            label: "Settlement Disbursed",    icon: "payments" },
];

export default function ClaimTracking() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();

  const [claim, setClaim] = useState<DBClaim | null>(null);
  const [documents, setDocuments] = useState<DBDocument[]>([]);
  const [interviews, setInterviews] = useState<DBInterview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      // Get claim — by URL param id or latest claim
      const claimQuery = id
        ? supabase.from("claims").select("*").eq("id", id).maybeSingle()
        : supabase.from("claims").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();

      const [{ data: claimData }, { data: docsData }, { data: interviewData }] = await Promise.all([
        claimQuery,
        id ? supabase.from("claim_documents").select("*").eq("claim_id", id).order("created_at", { ascending: false })
           : Promise.resolve({ data: [] }),
        id ? supabase.from("claim_interviews").select("*").eq("claim_id", id).order("created_at", { ascending: true })
           : Promise.resolve({ data: [] }),
      ]);

      setClaim(claimData ?? null);

      // Load docs and interviews once we have claim id
      if (claimData && !id) {
        const [{ data: d }, { data: i }] = await Promise.all([
          supabase.from("claim_documents").select("*").eq("claim_id", claimData.id).order("created_at", { ascending: false }),
          supabase.from("claim_interviews").select("*").eq("claim_id", claimData.id).order("created_at", { ascending: true }),
        ]);
        setDocuments(d ?? []);
        setInterviews(i ?? []);
      } else {
        setDocuments(docsData ?? []);
        setInterviews(interviewData ?? []);
      }
      setLoading(false);
    };
    load();
  }, [user, id]);

  const currentStep = STATUS_CONFIG[claim?.status ?? "submitted"]?.step ?? 1;

  const getStepStatus = (stepIndex: number) => {
    if (stepIndex < currentStep) return "done";
    if (stepIndex === currentStep) return "active";
    return "pending";
  };

  // Build activity log from interviews + documents
  const activity = [
    ...(interviews.filter((m) => m.role === "user").slice(-3).map((m) => ({
      label: "Interview response",
      desc: m.content.slice(0, 80) + (m.content.length > 80 ? "..." : ""),
      time: new Date(m.created_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
      color: "bg-indigo-400",
    }))),
    ...(documents.slice(0, 3).map((d) => ({
      label: `Document uploaded: ${d.doc_type.replace(/_/g, " ")}`,
      desc: d.is_ai_generated ? "⚠️ AI flagged this document" : "✓ Document verified as authentic",
      time: new Date(d.created_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
      color: d.is_ai_generated ? "bg-red-400" : "bg-emerald-500",
    }))),
    {
      label: "Claim filed",
      desc: `Claim #${claim?.claim_number ?? "—"} submitted successfully`,
      time: claim ? new Date(claim.created_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—",
      color: "bg-indigo-400",
    },
  ].sort((a, b) => b.time.localeCompare(a.time));

  if (loading) return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-4">
        {[1, 2, 3].map((i) => <div key={i} className="h-32 bg-slate-100 rounded-2xl animate-pulse" />)}
      </div>
    </DashboardLayout>
  );

  if (!claim) return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto text-center py-24">
        <span className="material-symbols-outlined text-5xl text-slate-300 mb-4 block">description</span>
        <p className="text-slate-500 font-medium mb-4">No claim found</p>
        <button onClick={() => navigate("/app/claim/policy")}
          className="px-6 py-3 bg-slate-900 text-white rounded-xl font-semibold hover:opacity-90 transition-all">
          File a Claim
        </button>
      </div>
    </DashboardLayout>
  );

  const cfg = STATUS_CONFIG[claim.status] ?? { label: claim.status, color: "bg-slate-100 text-slate-600", step: 1 };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-2xl font-black text-slate-900">Claim #{claim.claim_number}</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${cfg.color}`}>{cfg.label}</span>
            </div>
            <p className="text-slate-500 text-sm capitalize">{claim.type} · {claim.location} · {claim.incident_date}</p>
          </div>
          <button onClick={() => navigate("/app/history")}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-slate-600 text-sm font-medium hover:bg-slate-50 transition-all">
            <span className="material-symbols-outlined text-base">arrow_back</span>
            All Claims
          </button>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* Timeline */}
          <section className="col-span-12 lg:col-span-4 bg-slate-50 rounded-2xl p-8 h-fit">
            <h3 className="text-slate-500 text-xs uppercase tracking-widest font-bold mb-8">Claim Timeline</h3>
            <div className="relative">
              <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-200" />
              <div className="space-y-8 relative">
                {TIMELINE_STEPS.map((step, i) => {
                  const status = getStepStatus(i + 1);
                  return (
                    <div key={step.key} className="flex gap-6 items-start">
                      <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${
                        status === "done" ? "bg-emerald-500 text-white" :
                        status === "active" ? "bg-indigo-600 text-white shadow-[0_0_0_4px_rgba(99,102,241,0.2)] animate-pulse" :
                        "bg-slate-200 border-2 border-slate-300"
                      }`}>
                        {status === "done"
                          ? <span className="material-symbols-outlined text-sm">check</span>
                          : status === "active"
                          ? <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{step.icon}</span>
                          : <div className="w-2 h-2 rounded-full bg-slate-400" />
                        }
                      </div>
                      <div className={status === "pending" ? "opacity-40" : ""}>
                        <h4 className={`text-sm ${status === "active" ? "font-bold text-slate-900" : "font-semibold text-slate-700"}`}>
                          {step.label}
                        </h4>
                        <p className={`text-xs mt-0.5 ${status === "active" ? "text-indigo-600 font-medium" : "text-slate-400"}`}>
                          {status === "done" ? "Completed" : status === "active" ? "In Progress" : "Pending"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-200">
              <p className="text-xs text-slate-500">Filed on <span className="font-semibold text-slate-900">{new Date(claim.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</span></p>
              <p className="text-xs text-slate-500 mt-1">Last updated <span className="font-semibold text-slate-900">{new Date(claim.updated_at ?? claim.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</span></p>
            </div>
          </section>

          {/* Right panel */}
          <section className="col-span-12 lg:col-span-8 space-y-6">
            {/* Current status */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                <h3 className="text-slate-500 text-xs uppercase tracking-widest font-bold">Current Status</h3>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-indigo-100 text-indigo-700 rounded-lg">
                  <span className="material-symbols-outlined text-2xl">info</span>
                </div>
                <div>
                  <h1 className="text-slate-900 text-xl font-bold">{cfg.label}</h1>
                  <p className="text-slate-500 text-sm mt-1">{claim.description || "No description provided."}</p>
                  <div className="flex flex-wrap gap-3 mt-3">
                    {claim.has_injury && <span className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded-full font-medium">⚠️ Injury reported</span>}
                    {claim.has_third_party && <span className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-full font-medium">👥 Third party involved</span>}
                    {claim.needs_towing && <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">🚛 Towing requested</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Documents */}
            {documents.length > 0 && (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-slate-900 text-lg font-bold">Uploaded Documents</h3>
                  <span className="text-xs text-slate-400 font-medium">{documents.length} files</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-xs uppercase tracking-widest font-bold">
                        <th className="pb-3">Document</th>
                        <th className="pb-3">AI Status</th>
                        <th className="pb-3">Location</th>
                        <th className="pb-3">Uploaded</th>
                        <th className="pb-3 text-right">View</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {documents.map((doc) => (
                        <tr key={doc.id}>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-indigo-400 text-lg">description</span>
                              <span className="text-sm font-medium text-slate-900 capitalize">{doc.doc_type.replace(/_/g, " ")}</span>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${doc.is_ai_generated ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                              {doc.is_ai_generated ? "⚠ Flagged" : "✓ Verified"}
                            </span>
                          </td>
                          <td className="py-3 text-xs text-slate-500 font-mono">
                            {doc.latitude ? `${doc.latitude.toFixed(3)}, ${doc.longitude.toFixed(3)}` : "—"}
                          </td>
                          <td className="py-3 text-xs text-slate-500">
                            {new Date(doc.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                          </td>
                          <td className="py-3 text-right">
                            {doc.file_url
                              ? <a href={doc.file_url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline text-xs font-medium">View</a>
                              : <span className="text-slate-300 text-xs">—</span>
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Interview summary */}
            {interviews.length > 0 && (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <h3 className="text-slate-900 text-lg font-bold mb-4">AI Interview Summary</h3>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {interviews.map((msg) => (
                    <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
                      <div className={`max-w-[80%] px-4 py-2.5 rounded-xl text-sm ${
                        msg.role === "user"
                          ? "bg-slate-900 text-white rounded-tr-none"
                          : "bg-slate-50 text-slate-700 rounded-tl-none"
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Activity log */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
              <h3 className="text-slate-900 text-lg font-bold mb-6">Activity Log</h3>
              <div className="space-y-5">
                {activity.map((a, i) => (
                  <div key={i} className="flex justify-between items-start">
                    <div className="flex gap-4">
                      <div className={`mt-1.5 w-2 h-2 rounded-full ${a.color} shrink-0`} />
                      <div>
                        <p className="text-sm font-bold text-slate-900 capitalize">{a.label}</p>
                        <p className="text-xs text-slate-500">{a.desc}</p>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 shrink-0 ml-4">{a.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center pt-2">
              <button onClick={() => navigate("/app/claim/repair")}
                className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl font-semibold hover:opacity-90 transition-all active:scale-95">
                <span className="material-symbols-outlined text-lg">build</span>
                View Repair Approval
              </button>
              <button className="flex items-center gap-2 px-6 py-3 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all">
                <span className="material-symbols-outlined text-lg">phone_in_talk</span>
                Contact Adjuster
              </button>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
