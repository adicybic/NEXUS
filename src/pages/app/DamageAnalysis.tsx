import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ClaimIntakeLayout from "@/layouts/ClaimIntakeLayout";
import { useClaim } from "@/contexts/ClaimContext";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { generateRandomClaimAmount, formatAmount } from "@/lib/claimConstraints";

const GROQ_KEY = import.meta.env.VITE_GROQ_SUMMARY_API_KEY || import.meta.env.VITE_GROQ_API_KEY;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

interface ClaimSummary {
  overview: string;
  damageAreas: string[];
  riskLevel: "low" | "medium" | "high";
  estimatedAmount: string;
  nextSteps: string[];
  fraudFlags: string[];
  documentVerification: string;
  interviewInsights: string;
  garageRecommendation: string;
}

async function generateFullAnalysis(data: Record<string, unknown>): Promise<ClaimSummary> {
  // Generate random amount between 2-10 lakhs (claim constraint)
  const randomAmount = generateRandomClaimAmount();
  const formattedAmount = formatAmount(randomAmount);

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${GROQ_KEY}` },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `You are an expert motor insurance claim analyst for India. You have received complete data from all 6 steps of a claim process. Analyze everything thoroughly and respond ONLY in this exact JSON:
{
  "overview": "3-4 sentence comprehensive summary covering incident, documents, interview and garage",
  "damageAreas": ["area1", "area2"],
  "riskLevel": "low|medium|high",
  "estimatedAmount": "${formattedAmount}",
  "nextSteps": ["step1", "step2", "step3", "step4"],
  "fraudFlags": [],
  "documentVerification": "1-2 sentence summary of document authenticity",
  "interviewInsights": "1-2 sentence summary of what the AI interview revealed",
  "garageRecommendation": "1 sentence about garage selection or recommendation"
}`,
        },
        {
          role: "user",
          content: `Analyze this complete 6-step insurance claim:\n\n${JSON.stringify(data, null, 2)}`,
        },
      ],
      temperature: 0.2,
      max_tokens: 800,
    }),
  });
  const json = await res.json();
  const text = json.choices?.[0]?.message?.content ?? "{}";
  const match = text.match(/\{[\s\S]*\}/)?.[0] ?? "{}";
  return JSON.parse(match);
}

const RISK_COLORS = {
  low: "bg-emerald-100 text-emerald-700 border-emerald-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  high: "bg-red-100 text-red-700 border-red-200",
};

export default function DamageAnalysis() {
  const { updateClaim, activeClaim, activePolicy } = useClaim();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<ClaimSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [claimData, setClaimData] = useState<Record<string, unknown> | null>(null);
  const [documents, setDocuments] = useState<{ doc_type: string; file_url: string; is_ai_generated: boolean; ai_reason: string }[]>([]);

  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const load = async () => {
      // Try DB first, fall back to context
      let claimId = activeClaim?.id;
      let claimFromDB: Record<string, unknown> | null = null;

      const { data: latest } = await supabase
        .from("claims")
        .select("id, claim_number, status, type, location, incident_date")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latest) {
        claimId = latest.id;
        claimFromDB = latest;
        updateClaim({ id: latest.id, claimNumber: latest.claim_number, status: latest.status });
      }

      // If no DB claim but we have context data, use that to generate analysis
      if (!claimId && activeClaim?.claimNumber) {
        // Generate analysis from context data directly
        const contextData = {
          step1_policy: {
            policyNumber: activePolicy?.policyNumber ?? "N/A",
            vehicleName: activePolicy?.vehicleName ?? "N/A",
            vehicleReg: activePolicy?.vehicleReg ?? "N/A",
            policyType: activePolicy?.type ?? "N/A",
          },
          step2_accident: {
            claimNumber: activeClaim.claimNumber,
            type: activeClaim.type ?? "accident",
            incidentDate: activeClaim.incidentDate ?? "N/A",
            location: activeClaim.location ?? "N/A",
            description: activeClaim.description ?? "Not provided",
            hasInjury: activeClaim.hasInjury ?? false,
            hasThirdParty: activeClaim.hasThirdParty ?? false,
          },
          step3_interview: { summary: "Interview data from session" },
          step4_documents: { totalUploaded: 0, flaggedCount: 0 },
          step5_garage: { garageName: "Not selected" },
        };
        setClaimData(contextData);
        try {
          const result = await generateFullAnalysis(contextData);
          setSummary(result);
        } catch {
          setSummary({
            overview: `${activeClaim.type ?? "Accident"} claim #${activeClaim.claimNumber} filed at ${activeClaim.location ?? "unknown"}. Under review.`,
            damageAreas: ["Vehicle damage reported"],
            riskLevel: "medium",
            estimatedAmount: "₹5L - ₹15L",
            nextSteps: ["Surveyor will contact you within 24 hours", "Do not begin repairs", "Keep documents ready"],
            fraudFlags: [],
            documentVerification: "Documents submitted for review.",
            interviewInsights: "Interview completed.",
            garageRecommendation: "Garage selection pending.",
          });
        }
        setLoading(false);
        return;
      }

      if (!claimId) { setLoading(false); return; }

      // Fetch all data — use individual awaits so one failure doesn't block others
      const { data: claim } = await supabase.from("claims").select("*").eq("id", claimId).single();
      const { data: policyData } = await supabase.from("claim_policy").select("*").eq("claim_id", claimId).maybeSingle();
      const { data: accidentData } = await supabase.from("claim_accident").select("*").eq("claim_id", claimId).maybeSingle();
      const { data: interviews } = await supabase.from("claim_interview").select("role, content").eq("claim_id", claimId).order("created_at");
      const { data: docs } = await supabase.from("claim_documents").select("doc_type, file_url, is_ai_generated, ai_reason").eq("claim_id", claimId);
      const { data: garageData } = await supabase.from("claim_garage").select("*").eq("claim_id", claimId).maybeSingle();

      setDocuments(docs ?? []);

      // Build data from whatever is available
      const fullClaimData = {
        step1_policy: {
          policyNumber: policyData?.policy_number ?? activePolicy?.policyNumber ?? "N/A",
          vehicleName: policyData?.vehicle_name ?? activePolicy?.vehicleName ?? "N/A",
          vehicleReg: policyData?.vehicle_reg ?? activePolicy?.vehicleReg ?? "N/A",
          policyType: policyData?.policy_type ?? activePolicy?.type ?? "N/A",
        },
        step2_accident: {
          claimNumber: claim?.claim_number,
          type: accidentData?.claim_type ?? claim?.type ?? "accident",
          incidentDate: accidentData?.incident_date ?? claim?.incident_date,
          location: accidentData?.location ?? claim?.location ?? "N/A",
          description: accidentData?.description ?? "Not provided",
          hasInjury: accidentData?.has_injury ?? false,
          hasThirdParty: accidentData?.has_third_party ?? false,
          needsTowing: accidentData?.needs_towing ?? false,
        },
        step3_interview: {
          totalMessages: interviews?.length ?? 0,
          userResponses: interviews?.filter((i: {role: string}) => i.role === "user").map((i: {content: string}) => i.content) ?? [],
          summary: interviews?.filter((i: {role: string}) => i.role === "user").map((i: {content: string}) => i.content).join(". ") || "No interview conducted",
        },
        step4_documents: {
          totalUploaded: docs?.length ?? 0,
          documents: docs?.map((d: {doc_type: string; is_ai_generated: boolean; ai_reason: string}) => ({ type: d.doc_type, verified: !d.is_ai_generated, reason: d.ai_reason })) ?? [],
          flaggedCount: docs?.filter((d: {is_ai_generated: boolean}) => d.is_ai_generated).length ?? 0,
        },
        step5_garage: {
          garageName: garageData?.garage_name ?? "Not selected",
          distanceKm: garageData?.distance_km ?? null,
          towingRequested: garageData?.towing_requested ?? false,
        },
      };

      setClaimData(fullClaimData);

      // Generate AI analysis
      try {
        const result = await generateFullAnalysis(fullClaimData);
        setSummary(result);
        await supabase.from("claim_analysis").upsert({
          claim_id: claimId,
          user_id: user.id,
          overview: result.overview,
          risk_level: result.riskLevel,
          estimated_amount: result.estimatedAmount,
          damage_areas: result.damageAreas,
          fraud_flags: result.fraudFlags,
          next_steps: result.nextSteps,
          doc_verification: result.documentVerification,
          interview_insights: result.interviewInsights,
          garage_recommendation: result.garageRecommendation,
        }, { onConflict: 'claim_id' });
        await supabase.from("claims").update({ status: "ai_review", updated_at: new Date().toISOString() }).eq("id", claimId);
        updateClaim({ status: "ai_review" });
      } catch (err) {
        console.error("Groq analysis error:", err);
        // Always show fallback so user never sees blank screen
        const flagged = docs?.filter((d: {is_ai_generated: boolean}) => d.is_ai_generated) ?? [];
        setSummary({
          overview: `${accidentData?.claim_type ?? claim?.type ?? "Accident"} claim #${claim?.claim_number} filed on ${accidentData?.incident_date ?? claim?.incident_date} at ${accidentData?.location ?? claim?.location ?? "unknown location"}. ${docs?.length ?? 0} document(s) uploaded. Claim is under review.`,
          damageAreas: ["Vehicle damage reported"],
          riskLevel: flagged.length > 0 ? "high" : "medium",
          estimatedAmount: "₹5L - ₹15L",
          nextSteps: ["Surveyor will contact you within 24 hours", "Keep vehicle at selected garage", "Do not begin repairs", "Keep all documents ready"],
          fraudFlags: flagged.map((d: {doc_type: string}) => `Suspicious document: ${d.doc_type}`),
          documentVerification: `${(docs?.length ?? 0) - flagged.length} of ${docs?.length ?? 0} documents verified.`,
          interviewInsights: (interviews?.length ?? 0) > 0 ? "AI interview completed with damage information collected." : "Interview was skipped.",
          garageRecommendation: garageData?.garage_name ? `Garage selected: ${garageData.garage_name}` : "No garage selected yet.",
        });
        await supabase.from("claims").update({ status: "ai_review", updated_at: new Date().toISOString() }).eq("id", claimId);
        updateClaim({ status: "ai_review" });
      }
      setLoading(false);
    };

    load();
  }, [user]);

  if (loading) return (
    <ClaimIntakeLayout>
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="space-y-4 max-w-2xl mx-auto">
          <div className="h-8 bg-slate-100 rounded-xl animate-pulse w-1/2" />
          <div className="h-32 bg-slate-100 rounded-xl animate-pulse" />
          <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
          <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
          <p className="text-center text-sm text-slate-500 animate-pulse">Analyzing all 6 steps with Groq AI...</p>
        </div>
      </main>
    </ClaimIntakeLayout>
  );

  if (!loading && !summary && !claimData) return (
    <ClaimIntakeLayout>
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="max-w-2xl mx-auto text-center py-20">
          <span className="material-symbols-outlined text-6xl text-slate-300 mb-4 block">description</span>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">No Claim Found</h2>
          <p className="text-slate-500 mb-8">Start a new claim to see the AI analysis.</p>
          <button onClick={() => navigate("/app/claim/policy")}
            className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:opacity-90 transition-all inline-flex items-center gap-2">
            <span className="material-symbols-outlined">add</span>
            File a Claim
          </button>
        </div>
      </main>
    </ClaimIntakeLayout>
  );

  const step2 = (claimData?.step2_accident ?? {}) as Record<string, unknown>;
  const step4 = (claimData?.step4_documents ?? {}) as Record<string, unknown>;

  return (
    <ClaimIntakeLayout>
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Success Banner */}
        <div className="bg-emerald-600 rounded-xl py-3 px-6 flex justify-between items-center text-white mb-10">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            <p className="font-medium">Claim submitted & analyzed successfully</p>
          </div>
          <p className="text-sm opacity-90">Claim <span className="font-bold">#{activeClaim?.claimNumber ?? (step2.claimNumber as string) ?? "—"}</span></p>
        </div>

        <div className="grid lg:grid-cols-12 gap-10">
          {/* LEFT COLUMN */}
          <section className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">AI Claim Analysis</h1>
              <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Groq AI · All 6 Steps</span>
              </div>
            </div>

            {/* AI Overview */}
            <div className="p-6 bg-indigo-50 rounded-xl border border-indigo-100">
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-indigo-600">smart_toy</span>
                <span className="text-sm font-bold text-indigo-700">Comprehensive AI Analysis</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{summary?.overview}</p>
            </div>

            {/* Risk + Estimate */}
            {summary && (
              <div className={`p-4 rounded-xl border flex items-center gap-4 ${RISK_COLORS[summary.riskLevel]}`}>
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {summary.riskLevel === "low" ? "verified_user" : summary.riskLevel === "medium" ? "warning" : "dangerous"}
                </span>
                <div>
                  <p className="font-bold text-sm capitalize">{summary.riskLevel} Risk Claim</p>
                  <p className="text-xs">Estimated Repair: {summary.estimatedAmount}</p>
                </div>
              </div>
            )}

            {/* 3 Insight Cards */}
            <div className="grid grid-cols-1 gap-4">
              {/* Document Verification */}
              <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-blue-600">verified</span>
                  <span className="text-sm font-bold text-slate-800">Document Verification (Step 4)</span>
                  <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full ${(step4.flaggedCount as number) > 0 ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                    {(step4.flaggedCount as number) > 0 ? `${step4.flaggedCount} Flagged` : "All Verified"}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{summary?.documentVerification}</p>
                {documents.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {documents.map((doc) => (
                      <span key={doc.doc_type} className={`text-[10px] font-bold px-2 py-1 rounded-full ${doc.is_ai_generated ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                        {doc.is_ai_generated ? "⚠️" : "✓"} {doc.doc_type.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Interview Insights */}
              <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-purple-600">record_voice_over</span>
                  <span className="text-sm font-bold text-slate-800">AI Interview Insights (Step 3)</span>
                </div>
                <p className="text-xs text-slate-600">{summary?.interviewInsights}</p>
              </div>

              {/* Garage */}
              <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-teal-600">car_repair</span>
                  <span className="text-sm font-bold text-slate-800">Garage Selection (Step 5)</span>
                </div>
                <p className="text-xs text-slate-600">{summary?.garageRecommendation}</p>
              </div>
            </div>

            {/* Fraud Flags */}
            {summary && summary.fraudFlags.length > 0 && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm font-bold text-red-700 mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">flag</span>
                  Fraud Flags Detected
                </p>
                <ul className="space-y-1">
                  {summary.fraudFlags.map((f, i) => (
                    <li key={i} className="text-xs text-red-600 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0" />{f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* RIGHT COLUMN */}
          <aside className="lg:col-span-5 space-y-6">
            {/* Claim Details Summary */}
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-4">Claim Details</h2>
              <div className="space-y-2">
                {[
                  { label: "Type", value: String(step2.type ?? "—").toUpperCase() },
                  { label: "Date", value: String(step2.incidentDate ?? "—") },
                  { label: "Location", value: String(step2.location ?? "—") },
                  { label: "Injury", value: step2.hasInjury ? "Yes" : "No" },
                  { label: "Third Party", value: step2.hasThirdParty ? "Yes" : "No" },
                  { label: "Vehicle", value: String((claimData?.step1_policy as Record<string, unknown>)?.vehicleName ?? activePolicy?.vehicleName ?? "—") },
                  { label: "Policy", value: String((claimData?.step1_policy as Record<string, unknown>)?.policyNumber ?? activePolicy?.policyNumber ?? "—") },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between py-2 border-b border-slate-50 last:border-0">
                    <span className="text-xs text-slate-500">{label}</span>
                    <span className="text-xs font-semibold text-slate-900 text-right max-w-[60%] truncate">{value as string}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Damage Areas */}
            {summary && summary.damageAreas.length > 0 && (
              <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                <h2 className="text-base font-bold text-slate-900 mb-4">Damage Areas</h2>
                <div className="space-y-2">
                  {summary.damageAreas.map((area, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                      <span className="text-sm text-slate-700">{area}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">Reported</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Next Steps */}
            {summary && (
              <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                <h2 className="text-base font-bold text-slate-900 mb-4">What Happens Next</h2>
                <div className="space-y-4 relative before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
                  {summary.nextSteps.map((step, i) => (
                    <div key={i} className="relative pl-9">
                      <div className={`absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center z-10 ${i === 0 ? "bg-slate-900" : "bg-slate-200"}`}>
                        <span className={`text-[10px] font-bold ${i === 0 ? "text-white" : "text-slate-500"}`}>{i + 1}</span>
                      </div>
                      <p className={`text-sm ${i === 0 ? "font-bold text-slate-900" : "text-slate-500"}`}>{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => navigate("/app/claim/tracking")}
              className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:opacity-90 transition-all active:scale-[0.98] flex items-center justify-center gap-2">
              Track My Claim
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </aside>
        </div>
      </main>
    </ClaimIntakeLayout>
  );
}
