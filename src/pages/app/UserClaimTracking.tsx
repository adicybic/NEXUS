import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { ClaimStatus, ClaimType } from "@/types";
import {
  AIDecisionInsight,
  KeyFactorsInfluencing,
  EvidenceUsedByAI,
  SeverityExplanation,
  VisualDamageExplanationTag,
} from "@/components/AIExplainability";
import {
  generateGroqPoweredClaimAmount,
  formatClaimAmount,
  getConfidenceBadgeStyle,
  getConfidenceLabel,
  type GroqAnalysisResult,
} from "@/lib/claimAmountAnalysis";

interface TimelineEvent {
  id: string;
  claimId: string;
  status: ClaimStatus;
  timestamp: string;
  notes: string;
  updatedBy: string;
  eventType: "status_change" | "note" | "document" | "surveyor" | "payment" | "appeal";
}

interface ClaimDetail {
  id: string;
  claimNumber: string;
  status: ClaimStatus;
  type: ClaimType;
  amount: number;
  location: string;
  incidentDate: string;
  createdAt: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: string; description: string }> = {
  draft:               { label: "Draft",               color: "bg-slate-100 text-slate-600",    icon: "description",   description: "Claim is being prepared" },
  submitted:           { label: "Submitted",           color: "bg-blue-100 text-blue-700",      icon: "check_circle",  description: "Claim has been submitted" },
  interview_done:      { label: "Interview Done",      color: "bg-purple-100 text-purple-700",  icon: "record_voice_over", description: "AI interview completed" },
  documents_uploaded:  { label: "Docs Uploaded",       color: "bg-indigo-100 text-indigo-700",  icon: "folder_open",   description: "Documents have been uploaded" },
  garage_selected:     { label: "Garage Selected",     color: "bg-teal-100 text-teal-700",      icon: "car_repair",    description: "Garage has been selected" },
  ai_review:           { label: "AI Insight",          color: "bg-amber-100 text-amber-700",    icon: "smart_toy",     description: "AI is analyzing your claim" },
  surveyor_scheduled:  { label: "Surveyor Scheduled",  color: "bg-indigo-100 text-indigo-700",  icon: "calendar_today", description: "Surveyor appointment scheduled" },
  surveyor_done:       { label: "Surveyor Done",       color: "bg-purple-100 text-purple-700",  icon: "done_all",      description: "Surveyor has completed inspection" },
  repair_approval:     { label: "Repair Approval",     color: "bg-orange-100 text-orange-700",  icon: "build",         description: "Awaiting repair approval" },
  approved:            { label: "Approved",            color: "bg-emerald-100 text-emerald-700", icon: "thumb_up",     description: "Claim has been approved" },
  denied:              { label: "Denied",              color: "bg-red-100 text-red-700",         icon: "thumb_down",   description: "Claim has been denied" },
  settled:             { label: "Settled",             color: "bg-green-100 text-green-700",     icon: "check_circle", description: "Claim has been settled" },
};

const FALLBACK_STATUS = { label: "Processing", color: "bg-slate-100 text-slate-600", icon: "hourglass_empty", description: "Claim is being processed" };

const EVENT_TYPE_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  status_change: { label: "Status Update", icon: "update",      color: "bg-blue-100 text-blue-600" },
  note:          { label: "Note",          icon: "note_add",    color: "bg-slate-100 text-slate-600" },
  document:      { label: "Document",      icon: "upload_file", color: "bg-green-100 text-green-600" },
  surveyor:      { label: "Surveyor",      icon: "person_check", color: "bg-indigo-100 text-indigo-600" },
  payment:       { label: "Payment",       icon: "payment",     color: "bg-emerald-100 text-emerald-600" },
  appeal:        { label: "Appeal",        icon: "flag",        color: "bg-red-100 text-red-600" },
};

const PROGRESS_STEPS = ["submitted", "ai_review", "surveyor_scheduled", "approved", "settled"];

export default function UserClaimTracking() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const [claim, setClaim] = useState<ClaimDetail | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<GroqAnalysisResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    // Wait for auth to finish loading
    if (authLoading) return;
    if (!id) { navigate("/app/claims"); return; }
    loadClaim();
  }, [authLoading, id]);

  const loadClaim = async () => {
    try {
      setLoading(true);

      // Fetch claim by id only — no user_id filter (route is already protected)
      const { data: claimData, error } = await supabase
        .from("claims")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error || !claimData) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const [{ data: accidentData }, { data: analysisData }, { data: timelineData }] = await Promise.all([
        supabase.from("claim_accident").select("claim_type, location, incident_date").eq("claim_id", id).maybeSingle(),
        supabase.from("claim_analysis").select("estimated_amount").eq("claim_id", id).maybeSingle(),
        supabase.from("claim_timeline").select("*").eq("claim_id", id).order("timestamp", { ascending: false }),
      ]);

      setClaim({
        id: claimData.id,
        claimNumber: claimData.claim_number,
        status: claimData.status as ClaimStatus,
        type: (accidentData?.claim_type ?? claimData.type ?? "accident") as ClaimType,
        amount: analysisData?.estimated_amount
          ? parseInt(String(analysisData.estimated_amount).replace(/[^0-9]/g, "")) || 0
          : 0,
        location: accidentData?.location ?? claimData.location ?? "—",
        incidentDate: accidentData?.incident_date ?? claimData.incident_date ?? claimData.created_at?.split("T")[0],
        createdAt: claimData.created_at,
      });

      setTimeline((timelineData ?? []) as TimelineEvent[]);

      // Generate Groq-powered claim amount
      if (claimData && accidentData) {
        setAiLoading(true);
        try {
          const analysis = await generateGroqPoweredClaimAmount({
            claimType: accidentData.claim_type || claimData.type || "accident",
            location: accidentData.location || claimData.location || "Unknown",
            incidentDate: accidentData.incident_date || claimData.incident_date || "",
            claimNumber: claimData.claim_number,
            status: claimData.status,
          });
          setAiAnalysis(analysis);
        } catch (error) {
          console.error("Error generating AI analysis:", error);
        } finally {
          setAiLoading(false);
        }
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <span className="w-8 h-8 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (notFound || !claim) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-96 gap-4">
          <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600">error</span>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Claim not found</p>
          <button
            onClick={() => navigate("/app/claims")}
            className="px-6 py-3 bg-slate-900 dark:bg-indigo-600 text-white rounded-xl font-semibold hover:opacity-90"
          >
            Back to Claims
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const statusConfig = STATUS_CONFIG[claim.status] ?? FALLBACK_STATUS;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/app/claims")}
            className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-semibold mb-4"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            Back to Claims
          </button>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                Claim #{claim.claimNumber}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1 capitalize">
                {claim.type} Claim · {claim.location}
              </p>
            </div>
            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold ${statusConfig.color}`}>
              <span className="material-symbols-outlined text-base">{statusConfig.icon}</span>
              {statusConfig.label}
            </span>
          </div>
        </div>

        {/* Claim Details Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6 mb-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Claim Details</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold">Status</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-2">{statusConfig.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{statusConfig.description}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold">Amount</p>
              <div className="mt-2">
                {aiLoading ? (
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 border-2 border-slate-200 border-t-emerald-600 rounded-full animate-spin" />
                    <span className="text-sm text-slate-500">Analyzing with Groq AI...</span>
                  </div>
                ) : aiAnalysis && aiAnalysis.estimatedAmount > 0 ? (
                  <div className="space-y-2">
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                        {formatClaimAmount(aiAnalysis.estimatedAmount)}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${getConfidenceBadgeStyle(aiAnalysis.confidence)}`}>
                        {getConfidenceLabel(aiAnalysis.confidence)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {aiAnalysis.reasoning}
                    </p>
                    <p className="text-[10px] text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1">
                      <span>⚡</span> Powered by {aiAnalysis.powerSource}
                    </p>
                  </div>
                ) : (
                  <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    ₹{claim.amount.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold">Location</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-2">{claim.location}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold">Incident Date</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-2">{claim.incidentDate}</p>
            </div>
          </div>
        </div>

        {/* AI Insight Section */}
        {claim.status === "ai_review" && (
          <div className="bg-gradient-to-br from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 rounded-2xl shadow-sm border border-blue-100 dark:border-slate-700 p-6 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-blue-200 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                <span className="text-lg">🧠</span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">AI Insight</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">Your claim analysis and assessment</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* AI Insight Panel */}
              <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-blue-100 dark:border-slate-700">
                <div className="flex gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-200 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm">💡</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">AI Decision Insight</h3>
                </div>
                {aiLoading ? (
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">Analyzing your claim...</span>
                  </div>
                ) : aiAnalysis ? (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {aiAnalysis.fullAnalysis || "This estimate is generated based on detected vehicle damage, historical repair cost patterns, and policy coverage rules."}
                  </p>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Analysis not yet available. Please check back soon.
                  </p>
                )}
              </div>

              {/* Key Factors */}
              {aiAnalysis && aiAnalysis.keyFactors && aiAnalysis.keyFactors.length > 0 && (
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-3">Key Factors Influencing Analysis</h3>
                  <div className="grid gap-3">
                    {aiAnalysis.keyFactors.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-lg hover:border-slate-200 dark:hover:border-slate-600 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 text-xs font-bold text-slate-400 mt-0.5">
                            •
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{item.factor}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                item.impact === "high"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                                  : item.impact === "medium"
                                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                                  : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                              }`}
                            >
                              {item.impact} Impact
                            </span>
                            <span className={`text-[10px] font-bold ${
                              item.confidence >= 90
                                ? "text-emerald-600 dark:text-emerald-400"
                                : item.confidence >= 80
                                ? "text-blue-600 dark:text-blue-400"
                                : "text-slate-500 dark:text-slate-400"
                            }`}>
                              {item.confidence}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Evidence Sources */}
              {aiAnalysis && aiAnalysis.evidenceSources && aiAnalysis.evidenceSources.length > 0 && (
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-3">Evidence Used by AI</h3>
                  <div className="flex flex-wrap gap-2">
                    {aiAnalysis.evidenceSources.map((evidence, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
                      >
                        {evidence}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Severity Assessment */}
              {aiAnalysis && (
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-4">Severity Assessment</h3>
                  <div className="flex items-end gap-2 mb-3">
                    <span className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">
                      {aiAnalysis.severityScore?.toFixed(1) || "7.4"}
                    </span>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-1 uppercase">
                      {aiAnalysis.severityLabel || "High"}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden mb-3">
                    <div
                      className="bg-amber-500 h-full rounded-full"
                      style={{ width: `${((aiAnalysis.severityScore || 7.4) / 10) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    AI Confidence: <strong>{Math.round((aiAnalysis.confidence || 0.98) * 100)}%</strong>
                  </p>
                  <div className="mt-4">
                    <SeverityExplanation />
                  </div>
                </div>
              )}

              {/* Next Steps */}
              <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex gap-3">
                  <span className="text-lg flex-shrink-0">ℹ️</span>
                  <div className="text-sm text-blue-900 dark:text-blue-200">
                    <p className="font-semibold mb-1">What happens next?</p>
                    <p>Once AI analysis is complete, your claim will proceed to the next stage. You'll be notified about the results and any action items.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Progress */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6 mb-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Claim Progress</h2>
          <div className="flex items-start justify-between gap-2">
            {PROGRESS_STEPS.map((status, idx) => {
              const currentIdx = PROGRESS_STEPS.indexOf(claim.status);
              const isCompleted = currentIdx >= idx;
              const isCurrent = claim.status === status;
              const config = STATUS_CONFIG[status];
              return (
                <div key={status} className="flex flex-col items-center flex-1 relative">
                  {idx < PROGRESS_STEPS.length - 1 && (
                    <div className={`absolute top-6 left-1/2 w-full h-0.5 ${isCompleted ? "bg-indigo-500" : "bg-slate-200 dark:bg-slate-700"}`} />
                  )}
                  <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mb-2 transition-all ${
                    isCompleted ? config.color : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                  } ${isCurrent ? "ring-4 ring-offset-2 ring-indigo-300 dark:ring-indigo-700" : ""}`}>
                    <span className="material-symbols-outlined text-base">{config.icon}</span>
                  </div>
                  <p className={`text-[10px] font-bold text-center leading-tight ${isCompleted ? "text-slate-900 dark:text-white" : "text-slate-400 dark:text-slate-500"}`}>
                    {config.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Timeline & Updates</h2>
          {timeline.length === 0 ? (
            <div className="text-center py-12">
              <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 block mb-3">history</span>
              <p className="text-slate-500 dark:text-slate-400">No updates yet. We'll notify you when there are changes.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {timeline.map((event, idx) => {
                const eventConfig = EVENT_TYPE_CONFIG[event.eventType] ?? EVENT_TYPE_CONFIG.note;
                const eventStatusConfig = event.eventType === "status_change"
                  ? (STATUS_CONFIG[event.status] ?? FALLBACK_STATUS)
                  : null;
                return (
                  <div key={event.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${eventConfig.color}`}>
                        <span className="material-symbols-outlined text-lg">{eventConfig.icon}</span>
                      </div>
                      {idx < timeline.length - 1 && <div className="w-0.5 h-16 bg-slate-200 dark:bg-slate-700 mt-2" />}
                    </div>
                    <div className="flex-1 pt-1 pb-4">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-bold text-slate-900 dark:text-white">{eventConfig.label}</p>
                        <p className="text-xs text-slate-400">
                          {new Date(event.timestamp).toLocaleString("en-IN", {
                            day: "2-digit", month: "short", year: "numeric",
                            hour: "2-digit", minute: "2-digit",
                          })}
                        </p>
                      </div>
                      {eventStatusConfig && (
                        <div className="mb-2">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold ${eventStatusConfig.color}`}>
                            <span className="material-symbols-outlined text-xs">{eventStatusConfig.icon}</span>
                            {eventStatusConfig.label}
                          </span>
                        </div>
                      )}
                      {event.notes && (
                        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 mb-2 border border-slate-200 dark:border-slate-700">
                          <p className="text-sm text-slate-700 dark:text-slate-300">{event.notes}</p>
                        </div>
                      )}
                      <p className="text-xs text-slate-500 dark:text-slate-400">Updated by {event.updatedBy}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Help */}
        <div className="bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-6 mt-6">
          <div className="flex gap-4">
            <span className="material-symbols-outlined text-indigo-600 dark:text-indigo-400 text-2xl flex-shrink-0">info</span>
            <div>
              <h3 className="font-bold text-indigo-900 dark:text-indigo-200 mb-1">Need Help?</h3>
              <p className="text-sm text-indigo-800 dark:text-indigo-300">
                If you have questions about your claim status or need to provide additional information, please contact our support team.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
