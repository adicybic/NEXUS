import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AdminLayout from "@/layouts/AdminLayout";
import { supabase } from "@/lib/supabase";
import type { ClaimStatus, ClaimType } from "@/types";

interface TimelineEvent {
  id: string;
  claimId: string;
  status: ClaimStatus;
  timestamp: string;
  notes: string;
  updatedBy: string;
  eventType: "status_change" | "note" | "document" | "surveyor" | "payment" | "appeal";
}

interface AdminClaim {
  id: string;
  claimNumber: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  type: ClaimType;
  status: ClaimStatus;
  amount: number;
  date: string;
  location: string;
  createdAt: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  draft: { label: "Draft", color: "bg-slate-100 text-slate-600", icon: "description" },
  submitted: { label: "Submitted", color: "bg-blue-100 text-blue-700", icon: "check_circle" },
  ai_review: { label: "AI Insight", color: "bg-amber-100 text-amber-700", icon: "smart_toy" },
  surveyor_scheduled: { label: "Surveyor Scheduled", color: "bg-indigo-100 text-indigo-700", icon: "calendar_today" },
  surveyor_done: { label: "Surveyor Done", color: "bg-purple-100 text-purple-700", icon: "done_all" },
  repair_approval: { label: "Repair Approval", color: "bg-orange-100 text-orange-700", icon: "build" },
  approved: { label: "Approved", color: "bg-emerald-100 text-emerald-700", icon: "thumb_up" },
  denied: { label: "Denied", color: "bg-red-100 text-red-700", icon: "thumb_down" },
  settled: { label: "Settled", color: "bg-green-100 text-green-700", icon: "check_circle" },
};

const EVENT_TYPES = [
  { value: "status_change", label: "Status Change", icon: "update" },
  { value: "note", label: "Add Note", icon: "note_add" },
  { value: "document", label: "Document Upload", icon: "upload_file" },
  { value: "surveyor", label: "Surveyor Update", icon: "person_check" },
  { value: "payment", label: "Payment Update", icon: "payment" },
  { value: "appeal", label: "Appeal Filed", icon: "flag" },
];

export default function Tracking() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [claims, setClaims] = useState<AdminClaim[]>([]);
  const [selectedClaim, setSelectedClaim] = useState<AdminClaim | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [claimSearch, setClaimSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Form states
  const [eventType, setEventType] = useState<"status_change" | "note" | "document" | "surveyor" | "payment" | "appeal">("note");
  const [newStatus, setNewStatus] = useState<ClaimStatus>("submitted");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadClaims();
  }, []);

  useEffect(() => {
    // Auto-select claim from URL parameter
    const claimId = searchParams.get("claimId");
    if (claimId && claims.length > 0) {
      const claim = claims.find((c) => c.id === claimId);
      if (claim) {
        handleSelectClaim(claim);
      }
    }
  }, [searchParams, claims]);

  const loadClaims = async () => {
    setLoading(true);
    try {
      const { data: claimsData } = await supabase.from("claims").select("*").order("created_at", { ascending: false });
      const { data: profilesData } = await supabase.from("profiles").select("*");
      const { data: accidents } = await supabase.from("claim_accident").select("claim_id, claim_type, location, incident_date");
      const { data: analyses } = await supabase.from("claim_analysis").select("claim_id, estimated_amount");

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
          userEmail: owner?.email ?? "—",
          userPhone: owner?.phone ?? "—",
          createdAt: c.created_at,
        };
      });

      setClaims(mappedClaims);
    } finally {
      setLoading(false);
    }
  };

  const loadTimeline = async (claimId: string) => {
    const { data } = await supabase
      .from("claim_timeline")
      .select("*")
      .eq("claim_id", claimId)
      .order("timestamp", { ascending: false });

    setTimeline((data ?? []) as TimelineEvent[]);
  };

  const handleSelectClaim = (claim: AdminClaim) => {
    setSelectedClaim(claim);
    loadTimeline(claim.id);
    setNotes("");
    setEventType("note");
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaim || !notes.trim()) return;

    setSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();

      const newEventData = {
        claim_id: selectedClaim.id,
        status: eventType === "status_change" ? newStatus : selectedClaim.status,
        timestamp: new Date().toISOString(),
        notes: notes.trim(),
        updated_by: profile?.full_name || "Admin",
        event_type: eventType,
      };

      console.log("Inserting event:", newEventData);

      const { data, error: insertError } = await supabase.from("claim_timeline").insert([newEventData]).select();
      
      if (insertError) {
        console.error("Insert error:", insertError);
        throw insertError;
      }

      console.log("Event inserted:", data);

      // Update claim status if status_change
      if (eventType === "status_change") {
        const { error: updateError } = await supabase.from("claims").update({ status: newStatus, updated_at: new Date().toISOString() }).eq("id", selectedClaim.id);
        if (updateError) {
          console.error("Update error:", updateError);
          throw updateError;
        }
        setSelectedClaim({ ...selectedClaim, status: newStatus });
      }

      // Reload timeline
      await loadTimeline(selectedClaim.id);
      setNotes("");
      setEventType("note");
      alert("Update posted successfully!");
    } catch (error) {
      console.error("Error adding event:", error);
      alert(`Failed to add event: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredClaims = claims.filter((c) =>
    c.claimNumber.toLowerCase().includes(claimSearch.toLowerCase()) ||
    c.userName.toLowerCase().includes(claimSearch.toLowerCase()) ||
    c.userPhone.includes(claimSearch)
  );

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black tracking-tight text-slate-900">Claim Tracking</h1>
          <p className="text-slate-500 mt-1">Manage claim timelines and update statuses in real-time.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Claims List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
                  <input
                    value={claimSearch}
                    onChange={(e) => setClaimSearch(e.target.value)}
                    placeholder="Search claims..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {filteredClaims.length === 0 ? (
                  <div className="px-4 py-8 text-center text-slate-500">
                    <span className="material-symbols-outlined text-4xl block mb-2 opacity-50">inbox</span>
                    <p className="text-sm">No claims found</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredClaims.map((claim) => (
                      <button
                        key={claim.id}
                        onClick={() => handleSelectClaim(claim)}
                        className={`w-full px-4 py-3 text-left transition-colors ${
                          selectedClaim?.id === claim.id ? "bg-indigo-50 border-l-4 border-indigo-600" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-slate-900">#{claim.claimNumber}</p>
                            <p className="text-xs text-slate-500 truncate">{claim.userName}</p>
                            <div className="mt-1">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold ${STATUS_CONFIG[claim.status].color}`}>
                                <span className="material-symbols-outlined text-xs">{STATUS_CONFIG[claim.status].icon}</span>
                                {STATUS_CONFIG[claim.status].label}
                              </span>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-xs font-bold text-slate-900">₹{(claim.amount / 100000).toFixed(1)}L</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Timeline & Details */}
          <div className="lg:col-span-2">
            {selectedClaim ? (
              <div className="space-y-6">
                {/* Claim Details Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-black text-slate-900">#{selectedClaim.claimNumber}</h2>
                      <p className="text-sm text-slate-500 mt-1">{selectedClaim.type.toUpperCase()} Claim</p>
                    </div>
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold ${STATUS_CONFIG[selectedClaim.status].color}`}>
                      <span className="material-symbols-outlined">{STATUS_CONFIG[selectedClaim.status].icon}</span>
                      {STATUS_CONFIG[selectedClaim.status].label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Claimant</p>
                      <p className="text-sm font-semibold text-slate-900 mt-1">{selectedClaim.userName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{selectedClaim.userEmail}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Amount</p>
                      <p className="text-sm font-bold text-emerald-600 mt-1">₹{selectedClaim.amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Location</p>
                      <p className="text-sm font-semibold text-slate-900 mt-1">{selectedClaim.location}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Incident Date</p>
                      <p className="text-sm font-semibold text-slate-900 mt-1">{selectedClaim.date}</p>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Timeline</h3>
                  {timeline.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-8">No timeline events yet</p>
                  ) : (
                    <div className="space-y-4">
                      {timeline.map((event, idx) => (
                        <div key={event.id} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 flex-shrink-0">
                              <span className="material-symbols-outlined text-lg">
                                {EVENT_TYPES.find((e) => e.value === event.eventType)?.icon || "event"}
                              </span>
                            </div>
                            {idx < timeline.length - 1 && <div className="w-0.5 h-12 bg-slate-200 mt-2" />}
                          </div>
                          <div className="flex-1 pt-1">
                            <div className="flex items-center justify-between">
                              <p className="font-bold text-slate-900">
                                {EVENT_TYPES.find((e) => e.value === event.eventType)?.label || event.eventType}
                              </p>
                              <p className="text-xs text-slate-400">{new Date(event.timestamp).toLocaleString()}</p>
                            </div>
                            {event.eventType === "status_change" && (
                              <p className="text-sm text-slate-600 mt-1">
                                Status changed to <span className="font-bold">{STATUS_CONFIG[event.status].label}</span>
                              </p>
                            )}
                            {event.notes && <p className="text-sm text-slate-600 mt-1">{event.notes}</p>}
                            <p className="text-xs text-slate-400 mt-1">by {event.updatedBy}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Event Form - Simplified */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Add Update</h3>
                  <form onSubmit={handleAddEvent} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Update Type</label>
                      <select
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      >
                        <option value="note">Add Note</option>
                        <option value="status_change">Change Status</option>
                        <option value="document">Document Upload</option>
                        <option value="surveyor">Surveyor Update</option>
                        <option value="payment">Payment Update</option>
                        <option value="appeal">Appeal Filed</option>
                      </select>
                    </div>

                    {eventType === "status_change" && (
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">New Status</label>
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value as ClaimStatus)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-300"
                        >
                          <option value="submitted">Submitted</option>
                          <option value="ai_review">AI Review</option>
                          <option value="surveyor_scheduled">Surveyor Scheduled</option>
                          <option value="surveyor_done">Surveyor Done</option>
                          <option value="repair_approval">Repair Approval</option>
                          <option value="approved">Approved</option>
                          <option value="denied">Denied</option>
                          <option value="settled">Settled</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Message</label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="What's the update?"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                        rows={2}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || !notes.trim()}
                      className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? "Saving..." : "Post Update"}
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center">
                <span className="material-symbols-outlined text-6xl text-slate-300 block mb-4">assignment</span>
                <p className="text-slate-500">Select a claim to view and manage its timeline</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
