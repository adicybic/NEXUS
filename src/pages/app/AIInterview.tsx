import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ClaimIntakeLayout from "@/layouts/ClaimIntakeLayout";
import { useClaim } from "@/contexts/ClaimContext";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { ChatMessage } from "@/types";
import VoiceCallModal from "@/components/ui/VoiceCallModal";

// Use SUMMARY key for interview (separate token budget)
const GROQ_KEY = import.meta.env.VITE_GROQ_SUMMARY_API_KEY || import.meta.env.VITE_GROQ_API_KEY;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// Rate limiter — max 5 requests per minute
const reqTimestamps: number[] = [];
function checkRateLimit() {
  const now = Date.now();
  while (reqTimestamps.length && reqTimestamps[0] < now - 60_000) reqTimestamps.shift();
  if (reqTimestamps.length >= 5) {
    const wait = Math.ceil((60_000 - (now - reqTimestamps[0])) / 1000);
    throw new Error(`Rate limit reached. Please wait ${wait}s before sending another message.`);
  }
  reqTimestamps.push(now);
}

async function askGroqInterview(messages: { role: string; content: string }[]): Promise<string> {
  checkRateLimit();
  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${GROQ_KEY}` },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `You are NEXUS, an AI insurance claims assistant conducting a FNOL (First Notice of Loss) interview for a motor insurance claim in India.
Ask short, focused questions ONE AT A TIME to gather: damage location on vehicle, severity, third party details, witness info, police report status.
Keep each response under 2 sentences. After 5 user exchanges, summarize what was captured and say the interview is complete.
Be empathetic and professional. Respond in the same language the user uses.`,
        },
        ...messages,
      ],
      temperature: 0.3,
      max_tokens: 200,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    if (res.status === 429) throw new Error("Groq rate limit hit. Please wait a moment.");
    throw new Error(`Groq error ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "I understand. Can you tell me more about the damage?";
}

export default function AIInterview() {
  const { activeClaim, activePolicy, updateClaim } = useClaim();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: "1",
    role: "ai",
    content: "Hello! I'm NEXUS, your AI claims assistant. I'll ask you a few questions about the incident to help process your claim faster. Can you describe where on your vehicle the damage occurred?",
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    chips: ["Front bumper", "Rear end", "Side panel", "Multiple areas"],
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [exchangeCount, setExchangeCount] = useState(0);
  const [done, setDone] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Save message to Supabase claim_interviews table
  const saveMessage = useCallback(async (role: string, content: string) => {
    if (!user?.id || !activeClaim?.id) return;
    await supabase.from("claim_interview").insert({
      claim_id: activeClaim.id,
      user_id: user.id,
      role,
      content,
    });
  }, [user?.id, activeClaim?.id]);

  // Save initial AI greeting on mount
  useEffect(() => {
    saveMessage("assistant", messages[0].content);
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setError("");
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    // Save user message to Supabase
    await saveMessage("user", text);

    const newCount = exchangeCount + 1;
    setExchangeCount(newCount);

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role === "ai" ? "assistant" : "user",
        content: m.content,
      }));
      const aiText = await askGroqInterview(history);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: aiText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        chips: newCount >= 4 ? [] : ["Yes", "No", "Not sure"],
      };
      setMessages((prev) => [...prev, aiMsg]);

      // Save AI response to Supabase
      await saveMessage("assistant", aiText);

      if (newCount >= 5) setDone(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    const userResponses = messages.filter((m) => m.role === "user").map((m) => m.content).join(". ");
    updateClaim({ description: userResponses });
    // Update claim status to interview_done
    if (activeClaim?.id) {
      supabase.from("claims").update({ status: "interview_done", updated_at: new Date().toISOString() }).eq("id", activeClaim.id);
    }
    navigate("/app/claim/documents");
  };

  return (
    <ClaimIntakeLayout>
      <div className="flex h-[calc(100vh-112px)] overflow-hidden">
        {/* Chat */}
        <section className="flex flex-col w-full lg:w-[55%] bg-white border-r border-slate-200">
          <div className="flex items-center justify-between px-8 py-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
                <span className="material-symbols-outlined text-indigo-700 dark:text-indigo-300">smart_toy</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">NEXUS Assistant</h3>
                <p className="text-[10px] text-slate-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Powered by Groq AI
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Voice Call Button */}
              <button
                onClick={() => setVoiceOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-base">call</span>
                Talk to Agent
              </button>
              <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  {done ? "Interview Complete" : `${5 - exchangeCount} questions left`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
            {messages.map((msg) => (
              <div key={msg.id}>
                {msg.role === "ai" ? (
                  <div className="flex gap-4 max-w-[85%]">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex-shrink-0 flex items-center justify-center">
                      <span className="material-symbols-outlined text-sm text-slate-500">smart_toy</span>
                    </div>
                    <div className="space-y-2">
                      <div className="bg-slate-50 p-4 rounded-xl rounded-tl-none text-sm text-slate-900 leading-relaxed shadow-sm">{msg.content}</div>
                      <span className="text-[10px] text-slate-400 ml-1">{msg.timestamp}</span>
                      {msg.chips && msg.chips.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {msg.chips.map((chip) => (
                            <button key={chip} onClick={() => sendMessage(chip)}
                              className="px-4 py-2 bg-white border border-slate-200 hover:border-indigo-400 text-sm font-medium text-indigo-700 rounded-lg transition-all active:scale-95">
                              {chip}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-end space-y-1">
                    <div className="max-w-[85%] bg-slate-900 text-white p-4 rounded-xl rounded-tr-none text-sm leading-relaxed shadow-sm">{msg.content}</div>
                    <span className="text-[10px] text-slate-400 mr-1">{msg.timestamp}</span>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-4 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex-shrink-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-sm text-slate-500">smart_toy</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl rounded-tl-none flex items-center gap-2">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="p-6 border-t border-slate-100 bg-slate-50">
            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-xs px-4 py-2.5 rounded-xl mb-3">
                <span className="material-symbols-outlined text-base flex-shrink-0">error</span>
                {error}
              </div>
            )}
            {done ? (
              <button onClick={handleContinue}
                className="w-full h-12 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-all">
                Continue to Documents <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            ) : (
              <>
                <div className="relative flex items-center bg-white rounded-xl shadow-sm ring-1 ring-slate-200 focus-within:ring-indigo-300 transition-all px-4 py-2">
                  <input value={input} onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
                    placeholder="Type your answer..." disabled={loading}
                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3 text-slate-900 placeholder:text-slate-400 outline-none" />
                  <button onClick={() => sendMessage(input)} disabled={loading || !input.trim()}
                    className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center hover:opacity-90 transition-opacity active:scale-95 disabled:opacity-40">
                    <span className="material-symbols-outlined">send</span>
                  </button>
                </div>
                <div className="mt-3 text-center">
                  <button onClick={handleContinue} className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors">
                    Skip interview & continue →
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Summary panel */}
        <section className="hidden lg:flex flex-col flex-1 bg-[#f7f9fb] p-12 overflow-y-auto">
          <div className="max-w-md mx-auto space-y-8">
            <header className="space-y-1">
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Claim Summary</h2>
              <div className="h-1 w-12 bg-slate-900 rounded-full" />
            </header>
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
              <p className="text-[10px] font-bold text-indigo-600 tracking-widest uppercase mb-4">Incident Overview</p>
              <div className="space-y-3">
                {[
                  { label: "Incident Type", value: activeClaim?.type ?? "Accident" },
                  { label: "Date", value: activeClaim?.incidentDate ?? "—" },
                  { label: "Location", value: activeClaim?.location ?? "—" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-end border-b border-slate-100 pb-2">
                    <span className="text-xs text-slate-500">{label}</span>
                    <span className="text-sm font-semibold text-slate-900 capitalize">{value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-slate-100 rounded-xl p-6">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Vehicle</p>
              <p className="text-base font-bold text-slate-900">{activePolicy?.vehicleName ?? "—"}</p>
              <p className="text-sm text-slate-500 mt-1">{activePolicy?.vehicleReg ?? "—"}</p>
            </div>
            <button onClick={handleContinue}
              className="w-full h-14 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all">
              Continue to Documents <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </section>
      </div>
      <VoiceCallModal
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        claimContext={{
          claimType: activeClaim?.type,
          location: activeClaim?.location,
          incidentDate: activeClaim?.incidentDate,
          vehicleName: activePolicy?.vehicleName,
          policyNumber: activePolicy?.policyNumber,
        }}
      />
    </ClaimIntakeLayout>
  );
}
