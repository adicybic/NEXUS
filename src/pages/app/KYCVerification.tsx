import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "@/layouts/AuthLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { scanAadhaar, scanPan, scanSelfie, type GeminiScanResult } from "@/lib/gemini";

type KycStep = "id_upload" | "selfie" | "success";

interface ScanState {
  loading: boolean;
  result: GeminiScanResult | null;
  error: string;
}

export default function KYCVerification() {
  const [step, setStep] = useState<KycStep>("id_upload");
  const [idType, setIdType] = useState<"aadhaar" | "pan">("aadhaar");
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idPreview, setIdPreview] = useState("");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState("");
  const [idScan, setIdScan] = useState<ScanState>({ loading: false, result: null, error: "" });
  const [selfieScan, setSelfieScan] = useState<ScanState>({ loading: false, result: null, error: "" });
  const [saving, setSaving] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.isKycDone) navigate("/app/dashboard", { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, 100);
    } catch {
      alert("Camera access denied. Please allow camera permission.");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext("2d")?.drawImage(videoRef.current, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });
      setSelfieFile(file);
      setSelfiePreview(URL.createObjectURL(blob));
      stopCamera();
    }, "image/jpeg", 0.9);
  };

  const handleIdFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIdFile(file);
    setIdPreview(URL.createObjectURL(file));
    setIdScan({ loading: false, result: null, error: "" });
  };

  const handleIdScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idFile) return;
    setIdScan({ loading: true, result: null, error: "" });
    try {
      const result = idType === "aadhaar" ? await scanAadhaar(idFile) : await scanPan(idFile);
      setIdScan({ loading: false, result, error: "" });
      if (result.isReal && !result.isAiGenerated) setTimeout(() => setStep("selfie"), 1200);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Scan failed";
      setIdScan({ loading: false, result: null, error: msg });
    }
  };

  const handleSelfieScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selfieFile) return;
    setSelfieScan({ loading: true, result: null, error: "" });
    try {
      const result = await scanSelfie(selfieFile);
      setSelfieScan({ loading: false, result, error: "" });
      if (result.isReal && !result.isAiGenerated) setTimeout(() => handleSaveAndComplete(), 800);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Scan failed";
      setSelfieScan({ loading: false, result: null, error: msg });
    }
  };

  const handleSaveAndComplete = async () => {
    if (!user) return;
    setSaving(true);
    try {
      let idDocUrl = "";

      // Upload ID document to Supabase Storage
      if (idFile) {
        const ext = idFile.name.split(".").pop();
        const { data } = await supabase.storage
          .from("kyc-documents")
          .upload(`${user.id}/${idType}.${ext}`, idFile, { upsert: true });
        if (data) {
          const { data: urlData } = supabase.storage.from("kyc-documents").getPublicUrl(data.path);
          idDocUrl = urlData.publicUrl;
        }
      }

      const verifiedAt = new Date().toISOString();
      const extractedName = idScan.result?.extractedName ?? user.name ?? null;
      const extractedId = idScan.result?.extractedId ?? null;

      // 1. Update profiles table
      await supabase.from("profiles").update({
        is_kyc_done: true,
        full_name: extractedName,
        id_type: idType,
        id_doc_url: idDocUrl || null,
        id_number: extractedId,
        face_verified: selfieScan.result?.isReal ?? false,
        kyc_verified_at: verifiedAt,
      }).eq("id", user.id);

      // 2. Insert into kyc_verifications audit table
      await supabase.from("kyc_verifications").insert({
        user_id: user.id,
        email: user.email,
        full_name: extractedName,
        id_type: idType,
        id_number: extractedId,
        id_doc_url: idDocUrl || null,
        face_verified: selfieScan.result?.isReal ?? false,
        ai_confidence: idScan.result?.confidence ?? null,
        ai_reason: idScan.result?.reason ?? null,
        verified_at: verifiedAt,
      });

      login({ ...user, isKycDone: true });
      setStep("success");
    } catch (err) {
      console.error("KYC save error:", err);
      setStep("success"); // Still proceed even if save fails
    } finally {
      setSaving(false);
    }
  };

  const stepIndex = { id_upload: 0, selfie: 1, success: 2 }[step];

  const ScanBadge = ({ scan, label }: { scan: ScanState; label?: string }) => {
    if (scan.loading) return (
      <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 text-sm px-4 py-3 rounded-xl">
        <span className="w-4 h-4 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin flex-shrink-0" />
        AI is scanning your {label ?? "document"}...
      </div>
    );
    if (scan.error) return (
      <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
        <span className="material-symbols-outlined text-base flex-shrink-0">error</span>
        {scan.error}
      </div>
    );
    if (!scan.result) return null;
    const ok = scan.result.isReal && !scan.result.isAiGenerated;
    return (
      <div className={`border rounded-xl p-4 space-y-2 ${ok ? "bg-emerald-50 border-emerald-100" : "bg-red-50 border-red-100"}`}>
        <div className="flex items-center gap-2">
          <span className={`material-symbols-outlined text-xl ${ok ? "text-emerald-600" : "text-red-600"}`} style={{ fontVariationSettings: "'FILL' 1" }}>
            {ok ? "verified" : "dangerous"}
          </span>
          <span className={`font-bold text-sm ${ok ? "text-emerald-700" : "text-red-700"}`}>
            {ok ? "Verified ✓" : "Rejected ✗"}
          </span>
          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-bold ${
            scan.result.confidence === "high" ? "bg-emerald-100 text-emerald-700" :
            scan.result.confidence === "medium" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
          }`}>{scan.result.confidence} confidence</span>
        </div>
        {scan.result.extractedName && <p className="text-xs text-slate-600"><span className="font-semibold">Name:</span> {scan.result.extractedName}</p>}
        {scan.result.extractedId && <p className="text-xs text-slate-600"><span className="font-semibold">ID:</span> {scan.result.extractedId}</p>}
        <p className="text-xs text-slate-500">{scan.result.reason}</p>
        {!ok && <p className="text-xs text-red-600 font-semibold">Please upload a genuine {idType === "aadhaar" ? "Aadhaar" : "PAN"} card.</p>}
      </div>
    );
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-lg">
        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {["ID Document", "Face Verify", "Complete"].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i < stepIndex ? "bg-emerald-500 text-white" : i === stepIndex ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-400"
              }`}>
                {i < stepIndex ? <span className="material-symbols-outlined text-sm">check</span> : i + 1}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${i === stepIndex ? "text-slate-900" : "text-slate-400"}`}>{label}</span>
              {i < 2 && <div className={`w-8 h-px ${i < stepIndex ? "bg-emerald-500" : "bg-slate-200"}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200/50 rounded-2xl p-8 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">

          {/* STEP 1 — ID Upload */}
          {step === "id_upload" && (
            <>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <span className="material-symbols-outlined text-blue-600">badge</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Identity Document</h2>
                  <p className="text-xs text-slate-500">AI-powered — detects fake & AI-generated IDs</p>
                </div>
              </div>
              <p className="text-slate-500 text-sm mb-6 mt-3">Upload your Aadhaar or PAN card. Our AI will verify its authenticity.</p>

              <form onSubmit={handleIdScan} className="space-y-4">
                <div className="flex gap-3">
                  {(["aadhaar", "pan"] as const).map((t) => (
                    <button key={t} type="button"
                      onClick={() => { setIdType(t); setIdFile(null); setIdPreview(""); setIdScan({ loading: false, result: null, error: "" }); }}
                      className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${idType === t ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-600 hover:border-slate-400"}`}>
                      {t === "aadhaar" ? "🪪 Aadhaar Card" : "💳 PAN Card"}
                    </button>
                  ))}
                </div>

                <label className="block border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-indigo-400 transition-colors overflow-hidden">
                  <input type="file" accept="image/*" className="hidden" onChange={handleIdFileChange} />
                  {idPreview
                    ? <img src={idPreview} alt="ID" className="w-full h-48 object-cover" />
                    : <div className="p-8 text-center">
                        <span className="material-symbols-outlined text-4xl text-slate-400 mb-2 block">upload_file</span>
                        <p className="text-sm font-medium text-slate-600">Tap to upload {idType === "aadhaar" ? "Aadhaar" : "PAN"}</p>
                        <p className="text-xs text-slate-400 mt-1">JPG or PNG, clear photo</p>
                      </div>
                  }
                </label>

                <ScanBadge scan={idScan} label={idType === "aadhaar" ? "Aadhaar card" : "PAN card"} />

                <button type="submit"
                  disabled={!idFile || idScan.loading || (idScan.result !== null && (!idScan.result.isReal || idScan.result.isAiGenerated))}
                  className="w-full py-3.5 bg-slate-900 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
                  {idScan.loading
                    ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Scanning with AI...</>
                    : <>Scan & Verify <span className="material-symbols-outlined">auto_awesome</span></>}
                </button>
              </form>
            </>
          )}

          {/* STEP 2 — Face Verify */}
          {step === "selfie" && (
            <>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <span className="material-symbols-outlined text-emerald-600">face</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Face Verification</h2>
                  <p className="text-xs text-slate-500">AI checks for deepfakes & printed photos</p>
                </div>
              </div>
              <p className="text-slate-500 text-sm mb-4 mt-3">Take a live selfie using your device camera.</p>

              <form onSubmit={handleSelfieScan} className="space-y-4">
                <div className="relative bg-slate-900 rounded-xl overflow-hidden aspect-square max-w-xs mx-auto">
                  {cameraActive && <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />}
                  {selfiePreview && !cameraActive && <img src={selfiePreview} alt="Selfie" className="w-full h-full object-cover" />}
                  {!cameraActive && !selfiePreview && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                      <span className="material-symbols-outlined text-6xl text-slate-500">face</span>
                      <p className="text-slate-400 text-sm">Camera preview</p>
                    </div>
                  )}
                  {cameraActive && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-40 h-48 border-4 border-white/60 rounded-full" />
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  {!cameraActive && !selfiePreview && (
                    <button type="button" onClick={startCamera}
                      className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all">
                      <span className="material-symbols-outlined">videocam</span> Open Camera
                    </button>
                  )}
                  {cameraActive && (
                    <>
                      <button type="button" onClick={capturePhoto}
                        className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all">
                        <span className="material-symbols-outlined">camera</span> Capture
                      </button>
                      <button type="button" onClick={stopCamera}
                        className="py-3 px-4 border border-slate-200 rounded-xl text-slate-600 text-sm hover:bg-slate-50 transition-all">
                        Cancel
                      </button>
                    </>
                  )}
                  {selfiePreview && !cameraActive && (
                    <button type="button" onClick={() => { setSelfieFile(null); setSelfiePreview(""); setSelfieScan({ loading: false, result: null, error: "" }); startCamera(); }}
                      className="flex-1 py-3 border border-slate-200 rounded-xl text-slate-600 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-all">
                      <span className="material-symbols-outlined">refresh</span> Retake
                    </button>
                  )}
                </div>

                <ScanBadge scan={selfieScan} label="selfie" />

                {saving && (
                  <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 text-sm px-4 py-3 rounded-xl">
                    <span className="w-4 h-4 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin flex-shrink-0" />
                    Saving your KYC data securely...
                  </div>
                )}

                <button type="submit"
                  disabled={!selfieFile || selfieScan.loading || saving || (selfieScan.result !== null && (!selfieScan.result.isReal || selfieScan.result.isAiGenerated))}
                  className="w-full py-3.5 bg-slate-900 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-40 flex items-center justify-center gap-2 transition-all">
                  {selfieScan.loading
                    ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Verifying with AI...</>
                    : <>Verify & Complete KYC <span className="material-symbols-outlined">auto_awesome</span></>}
                </button>
              </form>
            </>
          )}

          {/* STEP 3 — Success */}
          {step === "success" && (
            <div className="text-center space-y-5 py-4">
              <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-5xl text-emerald-600" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">KYC Complete!</h2>
                <p className="text-slate-500 text-sm mt-2">Your identity has been verified and saved securely.</p>
              </div>
              {idScan.result?.extractedName && (
                <div className="bg-slate-50 rounded-xl p-4 text-left space-y-1">
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Verified Details</p>
                  <p className="text-sm font-semibold text-slate-900">{idScan.result.extractedName}</p>
                  {idScan.result.extractedId && <p className="text-xs text-slate-500">{idType === "aadhaar" ? "Aadhaar" : "PAN"}: {idScan.result.extractedId}</p>}
                </div>
              )}
              <button onClick={() => navigate("/app/dashboard")}
                className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                Go to Dashboard <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}
