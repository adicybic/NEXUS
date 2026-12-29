import { useEffect, useRef, useState } from "react";

const VAPI_PRIVATE_KEY   = import.meta.env.VITE_VAPI_PRIVATE_KEY as string;
const VAPI_ASSISTANT_ID  = import.meta.env.VITE_VAPI_ASSISTANT_ID as string;
const VAPI_PHONE_NUMBER_ID = import.meta.env.VITE_VAPI_PHONE_NUMBER_ID as string;

type Step = "phone" | "ready" | "calling" | "active" | "done" | "error";

interface Props {
  open: boolean;
  onClose: () => void;
  claimContext?: {
    claimType?: string;
    location?: string;
    incidentDate?: string;
    vehicleName?: string;
    policyNumber?: string;
  };
}

export default function VoiceCallModal({ open, onClose, claimContext }: Props) {
  const [step, setStep]       = useState<Step>("phone");
  const [phone, setPhone]     = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [callId, setCallId]   = useState<string | null>(null);
  const [callStatus, setCallStatus] = useState("");
  const [duration, setDuration] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  const pollRef  = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset on open/close
  useEffect(() => {
    if (!open) {
      stopPolling();
      stopTimer();
      setStep("phone");
      setPhone("");
      setPhoneError("");
      setCallId(null);
      setCallStatus("");
      setDuration(0);
      setErrorMsg("");
    } else {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const stopPolling = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  };
  const stopTimer = () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  };

  const startTimer = () => {
    timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
  };

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  // Poll Vapi GET /call/:id every 3s
  const pollCall = (id: string) => {
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`https://api.vapi.ai/call/${id}`, {
          headers: { Authorization: `Bearer ${VAPI_PRIVATE_KEY}` },
        });
        const data = await res.json();
        const status: string = data.status ?? "";
        setCallStatus(status);

        if (status === "in-progress" || status === "ringing") {
          if (step !== "active") {
            setStep("active");
            startTimer();
          }
        }

        if (["ended", "completed", "forwarding", "no-answer", "busy", "failed"].includes(status)) {
          stopPolling();
          stopTimer();
          setStep("done");
        }
      } catch {
        // keep polling silently
      }
    }, 3000);
  };

  // Initiate outbound phone call via Vapi REST API
  const startCall = async () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 10) return;

    setStep("calling");
    setErrorMsg("");

    try {
      const res = await fetch("https://api.vapi.ai/call/phone", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${VAPI_PRIVATE_KEY}`,
        },
        body: JSON.stringify({
          assistantId: VAPI_ASSISTANT_ID,
          phoneNumberId: VAPI_PHONE_NUMBER_ID,
          customer: {
            number: `+91${digits}`,
            name: "Policyholder",
          },
          assistantOverrides: {
            variableValues: {
              phone_number:  `+91${digits}`,
              claim_type:    claimContext?.claimType   ?? "accident",
              location:      claimContext?.location    ?? "",
              incident_date: claimContext?.incidentDate ?? "",
              vehicle_name:  claimContext?.vehicleName  ?? "",
              policy_number: claimContext?.policyNumber ?? "",
            },
          },
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message ?? `API error ${res.status}`);
      }

      const data = await res.json();
      setCallId(data.id);
      pollCall(data.id);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Failed to initiate call.");
      setStep("error");
    }
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 10) {
      setPhoneError("Enter a valid 10-digit mobile number.");
      return;
    }
    setPhoneError("");
    setStep("ready");
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={step !== "calling" && step !== "active" ? onClose : undefined}
      />

      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden">

        {/* ── Header ── */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 px-6 pt-8 pb-10 text-white text-center relative">
          <button
            onClick={onClose}
            disabled={step === "calling" || step === "active"}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors disabled:opacity-30"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          {/* Avatar */}
          <div className="relative inline-flex items-center justify-center mb-4">
            {step === "active" && (
              <>
                <span className="absolute w-24 h-24 rounded-full bg-white/20 animate-ping" style={{ animationDuration: "1.5s" }} />
                <span className="absolute w-20 h-20 rounded-full bg-white/10 animate-ping" style={{ animationDuration: "2.2s" }} />
              </>
            )}
            {step === "calling" && (
              <span className="absolute w-20 h-20 rounded-full bg-white/10 animate-ping" style={{ animationDuration: "1s" }} />
            )}
            <div className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all ${
              step === "active" ? "bg-white/20 ring-4 ring-white/30" : "bg-white/10"
            }`}>
              <span className="material-symbols-outlined text-3xl text-white">
                {step === "done"    ? "check_circle"
                : step === "error"  ? "error"
                : step === "active" ? "phone_in_talk"
                : "support_agent"}
              </span>
            </div>
          </div>

          <h3 className="text-lg font-bold">NEXUS Voice Agent</h3>
          <p className="text-indigo-200 text-sm mt-1">
            {step === "phone"   && "Enter your number — we'll call you"}
            {step === "ready"   && "Ready to call · tap Call Now"}
            {step === "calling" && `Dialling +91 ${phone.replace(/\D/g, "")}…`}
            {step === "active"  && `On call · ${fmt(duration)} · ${callStatus}`}
            {step === "done"    && `Call ended · ${fmt(duration)}`}
            {step === "error"   && "Call failed"}
          </p>
        </div>

        {/* ── Body ── */}
        <div className="px-6 py-5">

          {/* PHONE ENTRY */}
          {step === "phone" && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
                  Your Mobile Number
                </label>
                <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-indigo-400 transition-all">
                  <span className="flex items-center gap-1.5 px-4 bg-slate-50 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0">
                    🇮🇳 +91
                  </span>
                  <input
                    ref={inputRef}
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                      setPhoneError("");
                    }}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    className="flex-1 px-4 py-3 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
                  />
                  {phone.replace(/\D/g, "").length === 10 && (
                    <span className="flex items-center pr-3 text-emerald-500">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    </span>
                  )}
                </div>
                {phoneError && (
                  <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">error</span>
                    {phoneError}
                  </p>
                )}
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">
                  Vapi will call this number and connect you with the AI agent.
                </p>
              </div>

              {claimContext && (
                <div className="flex flex-wrap gap-2">
                  {claimContext.claimType && (
                    <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-semibold rounded-full capitalize">
                      {claimContext.claimType}
                    </span>
                  )}
                  {claimContext.location && (
                    <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-full">
                      📍 {claimContext.location.slice(0, 28)}{claimContext.location.length > 28 ? "…" : ""}
                    </span>
                  )}
                  {claimContext.vehicleName && (
                    <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-full">
                      🚗 {claimContext.vehicleName}
                    </span>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={phone.replace(/\D/g, "").length !== 10}
                className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined">arrow_forward</span>
                Continue
              </button>
            </form>
          )}

          {/* READY */}
          {step === "ready" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400">phone_iphone</span>
                  <div>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-widest">Calling</p>
                    <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">+91 {phone.replace(/\D/g, "")}</p>
                  </div>
                </div>
                <button onClick={() => setStep("phone")} className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                  Change
                </button>
              </div>

              <div className="flex gap-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-xl flex-shrink-0">info</span>
                <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                  Vapi will call your phone number directly. Pick up the call and speak with the AI agent to complete your FNOL interview.
                </p>
              </div>

              <button
                onClick={startCall}
                className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined">call</span>
                Call Now
              </button>
            </div>
          )}

          {/* CALLING / RINGING */}
          {step === "calling" && (
            <div className="flex flex-col items-center py-8 gap-4">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
              <div className="text-center">
                <p className="font-bold text-slate-900 dark:text-white">Initiating call…</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Your phone will ring at <span className="font-semibold">+91 {phone.replace(/\D/g, "")}</span>
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Pick up the call to speak with the agent</p>
              </div>
            </div>
          )}

          {/* ACTIVE */}
          {step === "active" && (
            <div className="flex flex-col items-center py-6 gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <p className="font-bold text-slate-900 dark:text-white">Call in progress</p>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                +91 {phone.replace(/\D/g, "")} · {fmt(duration)}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
                The AI agent is speaking with you on your phone.<br />This page will update when the call ends.
              </p>
              {callId && (
                <p className="text-[10px] text-slate-300 dark:text-slate-600 font-mono">ID: {callId}</p>
              )}
            </div>
          )}

          {/* DONE */}
          {step === "done" && (
            <div className="space-y-4">
              <div className="flex flex-col items-center py-4 gap-2 text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mb-1">
                  <span className="material-symbols-outlined text-3xl text-emerald-600 dark:text-emerald-400">check_circle</span>
                </div>
                <p className="font-bold text-slate-900 dark:text-white">Interview Complete</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Duration: {fmt(duration)} · +91 {phone.replace(/\D/g, "")}
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-full h-12 bg-slate-900 dark:bg-indigo-600 hover:opacity-90 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined">arrow_forward</span>
                Continue to Documents
              </button>
            </div>
          )}

          {/* ERROR */}
          {step === "error" && (
            <div className="space-y-4">
              <div className="flex gap-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-4">
                <span className="material-symbols-outlined text-red-600 dark:text-red-400 text-xl flex-shrink-0">error</span>
                <div>
                  <p className="text-sm font-bold text-red-800 dark:text-red-300">Call failed</p>
                  <p className="text-xs text-red-700 dark:text-red-400 mt-0.5">{errorMsg}</p>
                </div>
              </div>
              <button
                onClick={() => setStep("ready")}
                className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined">refresh</span>
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
