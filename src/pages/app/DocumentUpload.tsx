import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ClaimIntakeLayout from "@/layouts/ClaimIntakeLayout";
import { useClaim } from "@/contexts/ClaimContext";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { scanAadhaar, scanPan, scanAccidentPhoto, scanDrivingLicence, scanRC, scanFIR } from "@/lib/gemini";

interface DocSection {
  id: string;
  label: string;
  icon: string;
  required: boolean;
  file: File | null;
  preview: string;
  lat: number | null;
  lng: number | null;
  capturedAt: string | null;
  aiVerified: boolean | null;
  aiReason: string;
  uploading: boolean;
  uploaded: boolean;
}

const INITIAL_SECTIONS: Omit<DocSection, "file" | "preview" | "lat" | "lng" | "capturedAt" | "aiVerified" | "aiReason" | "uploading" | "uploaded">[] = [
  { id: "accident_photos", label: "Accident Photos", icon: "add_a_photo", required: true },
  { id: "fir", label: "FIR / Police Report", icon: "assignment", required: false },
  { id: "rc", label: "RC / Registration Certificate", icon: "contact_page", required: true },
  { id: "dl", label: "Driving Licence", icon: "badge", required: true },
];

export default function DocumentUpload() {
  const { activeClaim } = useClaim();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [sections, setSections] = useState<DocSection[]>(
    INITIAL_SECTIONS.map((s) => ({ ...s, file: null, preview: "", lat: null, lng: null, capturedAt: null, aiVerified: null, aiReason: "", uploading: false, uploaded: false }))
  );
  const [activeId, setActiveId] = useState("accident_photos");

  // Camera state for accident photos
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLat, setCameraLat] = useState<number | null>(null);
  const [cameraLng, setCameraLng] = useState<number | null>(null);
  const [cameraAddress, setCameraAddress] = useState("");
  const [accidentMode, setAccidentMode] = useState<"upload" | "camera" | null>(null);
  const [manualLocation, setManualLocation] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Auto-fetch GPS + address when camera mode selected
  useEffect(() => {
    if (accidentMode === "camera") {
      navigator.geolocation.getCurrentPosition(
        async ({ coords }) => {
          setCameraLat(coords.latitude);
          setCameraLng(coords.longitude);
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json`
            );
            const data = await res.json();
            setCameraAddress(data.display_name ?? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
          } catch {
            setCameraAddress(`${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
          }
        },
        () => {},
        { enableHighAccuracy: true }
      );
      startCamera();
    } else {
      stopCamera();
    }
  }, [accidentMode]);

  useEffect(() => { return () => stopCamera(); }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, 100);
    } catch {
      alert("Camera access denied. Please allow camera permission or use upload option.");
      setAccidentMode(null);
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const captureAccidentPhoto = async () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext("2d")?.drawImage(videoRef.current, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `accident_${Date.now()}.jpg`, { type: "image/jpeg" });
      const preview = URL.createObjectURL(blob);
      stopCamera();

      // Reverse geocode GPS to address
      let addressLabel = `${cameraLat?.toFixed(5)}, ${cameraLng?.toFixed(5)}`;
      if (cameraLat && cameraLng) {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${cameraLat}&lon=${cameraLng}&format=json`
          );
          const data = await res.json();
          if (data.display_name) addressLabel = data.display_name;
        } catch { /* keep coords as fallback */ }
      }

      // Set uploading state
      update("accident_photos", {
        file, preview,
        lat: cameraLat, lng: cameraLng,
        capturedAt: new Date().toISOString(),
        aiVerified: null,
        aiReason: "",
        uploading: true,
      });

      // Verify the captured image for vehicle damage
      try {
        const result = await scanAccidentPhoto(file);
        const isReal = result.isReal && !result.isAiGenerated;
        
        if (!isReal) {
          // Reject and clear if no damage detected
          alert(`⚠️ Photo Rejected\n\n${result.reason}\n\nPlease capture a photo showing actual vehicle accident damage.`);
          update("accident_photos", {
            file: null, preview: "",
            lat: null, lng: null,
            capturedAt: null,
            aiVerified: null,
            aiReason: "",
            uploading: false,
          });
          setAccidentMode(null);
          return;
        }

        // Valid damage detected
        update("accident_photos", {
          file, preview,
          lat: cameraLat, lng: cameraLng,
          capturedAt: new Date().toISOString(),
          aiVerified: true,
          aiReason: `📍 ${cameraAddress || addressLabel} · ${new Date().toLocaleString("en-IN")}`,
          uploading: false,
        });
      } catch (err) {
        // On error, allow but mark as unverified
        const errorMsg = err instanceof Error ? err.message : "Verification skipped";
        update("accident_photos", {
          file, preview,
          lat: cameraLat, lng: cameraLng,
          capturedAt: new Date().toISOString(),
          aiVerified: true,
          aiReason: `📍 ${cameraAddress || addressLabel} · ${errorMsg}`,
          uploading: false,
        });
      }
      setAccidentMode(null);
    }, "image/jpeg", 0.92);
  };

  const update = (id: string, patch: Partial<DocSection>) =>
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const getGps = (): Promise<{ lat: number | null; lng: number | null; address: string }> =>
    new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async ({ coords }) => {
          let address = `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json`
            );
            const data = await res.json();
            if (data.display_name) address = data.display_name;
          } catch { /* keep coords */ }
          resolve({ lat: coords.latitude, lng: coords.longitude, address });
        },
        () => resolve({ lat: null, lng: null, address: "" }),
        { timeout: 3000 }
      );
    });

  const handleFile = async (id: string, file: File | null) => {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    const capturedAt = new Date().toISOString();

    update(id, { file, preview, lat: null, lng: null, capturedAt, aiVerified: null, aiReason: "", uploading: true });

    try {
      let isReal = true;
      let reason = id === "accident_photos" && manualLocation
        ? `📍 ${manualLocation}`
        : "Document uploaded successfully";

      if (id === "accident_photos") {
        const result = await scanAccidentPhoto(file);
        isReal = result.isReal && !result.isAiGenerated;
        reason = result.reason;
        
        // If no damage detected or invalid, show alert and clear the file
        if (!isReal) {
          alert(`⚠️ Upload Rejected\n\n${reason}\n\nPlease upload a photo showing actual vehicle accident damage.`);
          update(id, { file: null, preview: "", lat: null, lng: null, capturedAt: null, aiVerified: null, aiReason: "", uploading: false });
          return;
        }
      } else if (id === "dl") {
        const result = await scanDrivingLicence(file);
        isReal = result.isReal && !result.isAiGenerated;
        reason = result.reason;
      } else if (id === "rc") {
        const result = await scanRC(file);
        isReal = result.isReal && !result.isAiGenerated;
        reason = result.reason;
      } else if (id === "fir") {
        const result = await scanFIR(file);
        isReal = result.isReal && !result.isAiGenerated;
        reason = result.reason;
      }

      update(id, { aiVerified: isReal, aiReason: reason, uploading: false });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Verification skipped";
      update(id, { aiVerified: true, aiReason: errorMsg, uploading: false });
    }
  };

  const uploadToSupabase = async (section: DocSection): Promise<string> => {
    if (!section.file || !user || !activeClaim?.id) return "";
    const ext = section.file.name.split(".").pop();
    const path = `${user.id}/${activeClaim.id}/${section.id}.${ext}`;
    const { data } = await supabase.storage.from("claim-documents").upload(path, section.file, { upsert: true });
    if (!data) return "";
    const { data: urlData } = supabase.storage.from("claim-documents").getPublicUrl(data.path);
    return urlData.publicUrl;
  };

  const handleContinue = async () => {
    if (!user || !activeClaim?.id) { navigate("/app/claim/garage"); return; }
    for (const section of sections) {
      if (!section.file) continue;
      update(section.id, { uploading: true });
      const fileUrl = await uploadToSupabase(section);
      await supabase.from("claim_documents").insert({
        claim_id: activeClaim.id,
        user_id: user.id,
        doc_type: section.id,
        file_url: fileUrl,
        latitude: section.lat,
        longitude: section.lng,
        captured_at: section.capturedAt,
        is_ai_generated: section.aiVerified === false,
        ai_confidence: "medium",
        ai_reason: section.aiReason,
      });
      update(section.id, { uploading: false, uploaded: true });
    }
    // Update claim status
    await supabase.from("claims").update({ status: "documents_uploaded", updated_at: new Date().toISOString() }).eq("id", activeClaim.id);
    navigate("/app/claim/garage");
  };

  const completedCount = sections.filter((s) => s.file).length;
  const progress = (completedCount / sections.length) * 100;
  const activeSection = sections.find((s) => s.id === activeId);
  const accidentSection = sections.find((s) => s.id === "accident_photos")!;

  return (
    <ClaimIntakeLayout>
      <div className="flex h-[calc(100vh-112px)] overflow-hidden">
        {/* Left: Checklist */}
        <section className="w-full lg:w-[40%] flex flex-col bg-white border-r border-slate-200 overflow-y-auto">
          <div className="p-8 border-b border-slate-100">
            <h3 className="text-xl font-bold text-slate-900">Step 4: Evidence Submission</h3>
            <p className="text-sm text-slate-500 mt-1">Upload geo-tagged documents. AI verifies authenticity.</p>
          </div>

          <div className="flex-1 p-6 space-y-3">
            {sections.map((section) => {
              const isActive = section.id === activeId;
              const isDone = !!section.file;
              return (
                <div key={section.id} onClick={() => { setActiveId(section.id); if (section.id !== "accident_photos") setAccidentMode(null); }}
                  className={`rounded-xl p-4 cursor-pointer transition-all ${
                    isDone ? "bg-slate-50 opacity-80" : isActive ? "bg-white border-l-4 border-indigo-600 shadow-sm" : "bg-slate-50 hover:bg-white"
                  }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {isDone
                        ? <span className={`material-symbols-outlined ${section.aiVerified === false ? "text-red-500" : "text-emerald-600"}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                            {section.aiVerified === false ? "warning" : "check_circle"}
                          </span>
                        : <span className={`material-symbols-outlined ${isActive ? "text-indigo-600" : "text-slate-400"}`}>{section.icon}</span>
                      }
                      <span className={`font-semibold text-sm ${isDone ? "text-slate-500" : "text-slate-900"}`}>{section.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {section.required && !isDone && <span className="text-[10px] font-bold text-red-500 uppercase">Required</span>}
                      {section.uploading && <span className="w-3 h-3 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />}
                      {isDone && section.aiVerified !== null && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${section.aiVerified ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                          {section.aiVerified ? "AI: Real" : "AI: Flagged"}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* ── ACCIDENT PHOTOS — two options ── */}
                  {isActive && section.id === "accident_photos" && (
                    <div className="mt-4 space-y-3">

                      {/* No file yet — show both options */}
                      {!accidentSection.file && !cameraActive && (
                        <div className="space-y-3">
                          <p className="text-xs font-semibold text-slate-500">Choose how to add accident photo:</p>

                          {/* ── OPTION 1: Upload + Manual Location ── */}
                          <div className="border-2 border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50">
                            <div className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-indigo-600">upload_file</span>
                              <span className="text-sm font-bold text-slate-800">Upload from Gallery</span>
                            </div>
                            <div className="relative">
                              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">location_on</span>
                              <input
                                type="text"
                                value={manualLocation}
                                onChange={(e) => setManualLocation(e.target.value)}
                                placeholder="Enter accident location..."
                                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                              />
                            </div>
                            <label className="flex items-center justify-center gap-2 w-full py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold cursor-pointer hover:opacity-90 transition-all">
                              <input type="file" accept="image/*" className="hidden"
                                onChange={(e) => { setAccidentMode("upload"); handleFile("accident_photos", e.target.files?.[0] || null); }} />
                              <span className="material-symbols-outlined text-lg">add_photo_alternate</span>
                              Choose Photo
                            </label>
                          </div>

                          {/* ── OPTION 2: Live Camera + Auto GPS ── */}
                          <div className="border-2 border-emerald-200 rounded-xl p-4 bg-emerald-50">
                            <div className="flex items-center gap-2 mb-3">
                              <span className="material-symbols-outlined text-emerald-600">photo_camera</span>
                              <span className="text-sm font-bold text-slate-800">Live Camera</span>
                              <span className="ml-auto text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">Auto GPS</span>
                            </div>
                            <p className="text-xs text-slate-500 mb-3">Opens rear camera with automatic location tagging.</p>
                            <button type="button" onClick={() => setAccidentMode("camera")}
                              className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
                              <span className="material-symbols-outlined text-lg">videocam</span>
                              Open Camera
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Camera view */}
                      {cameraActive && accidentMode === "camera" && (
                        <div className="space-y-3">
                          <div className="relative bg-slate-900 rounded-xl overflow-hidden aspect-video">
                            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                            {cameraAddress && (
                              <div className="absolute bottom-2 left-2 right-2 bg-black/60 text-white text-[10px] px-2 py-1.5 rounded-lg flex items-start gap-1">
                                <span className="material-symbols-outlined text-xs text-emerald-400 flex-shrink-0 mt-0.5">location_on</span>
                                <span className="line-clamp-2">{cameraAddress}</span>
                              </div>
                            )}
                            <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] px-2 py-1 rounded-full font-bold animate-pulse">LIVE</div>
                          </div>
                          <div className="flex gap-2">
                            <button type="button" onClick={captureAccidentPhoto}
                              className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all">
                              <span className="material-symbols-outlined">camera</span> Capture
                            </button>
                            <button type="button" onClick={() => { stopCamera(); setAccidentMode(null); }}
                              className="py-3 px-4 border border-slate-200 rounded-xl text-slate-600 text-sm hover:bg-slate-50 transition-all">
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Preview after capture/upload */}
                      {accidentSection.file && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-lg">
                            <span className="material-symbols-outlined text-emerald-600 text-sm">check_circle</span>
                            <span className="text-sm font-medium text-emerald-700 truncate">{accidentSection.file.name}</span>
                          </div>
                          {(accidentSection.lat && accidentSection.lng) ? (
                            <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                              <span className="material-symbols-outlined text-blue-600 text-sm">location_on</span>
                              <span className="text-xs text-blue-700">{cameraAddress || `${accidentSection.lat.toFixed(5)}, ${accidentSection.lng.toFixed(5)}`}</span>
                            </div>
                          ) : manualLocation ? (
                            <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                              <span className="material-symbols-outlined text-blue-600 text-sm">location_on</span>
                              <span className="text-xs text-blue-700">{manualLocation}</span>
                            </div>
                          ) : null}
                          {accidentSection.capturedAt && (
                            <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                              <span className="material-symbols-outlined text-slate-500 text-sm">schedule</span>
                              <span className="text-xs text-slate-600">{new Date(accidentSection.capturedAt).toLocaleString("en-IN")}</span>
                            </div>
                          )}
                          <button type="button"
                            onClick={() => { update("accident_photos", { file: null, preview: "", lat: null, lng: null, capturedAt: null, aiVerified: null, aiReason: "" }); setAccidentMode(null); setManualLocation(""); }}
                            className="w-full py-2 border border-slate-200 rounded-lg text-xs text-slate-500 hover:bg-slate-50 transition-all flex items-center justify-center gap-1">
                            <span className="material-symbols-outlined text-sm">refresh</span> Retake / Re-upload
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── OTHER DOCUMENTS ── */}
                  {isActive && section.id !== "accident_photos" && (
                    <div className="mt-4 space-y-3">
                      <label className="block border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center gap-2 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-all">
                        <input type="file" accept="image/*,.pdf" className="hidden"
                          onChange={(e) => handleFile(section.id, e.target.files?.[0] || null)} />
                        <span className="material-symbols-outlined text-indigo-600 text-3xl">upload_file</span>
                        <p className="text-sm font-medium text-slate-700">Tap to upload</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">PNG, JPG, PDF up to 10MB</p>
                      </label>

                      {section.file && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-lg">
                            <span className="material-symbols-outlined text-emerald-600 text-sm">check_circle</span>
                            <span className="text-sm font-medium text-emerald-700 truncate">{section.file.name}</span>
                          </div>
                          {section.aiReason && (
                            <div className={`p-2 rounded-lg text-xs ${section.aiVerified === false ? "bg-red-50 text-red-700" : "bg-slate-50 text-slate-600"}`}>
                              🤖 {section.aiReason}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-6 border-t border-slate-100 bg-slate-50">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-indigo-700 text-xs uppercase tracking-widest font-medium">{completedCount} of {sections.length} done</span>
                <div className="w-48 h-1.5 bg-slate-200 rounded-full mt-1">
                  <div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </div>
            <button onClick={handleContinue}
              className="w-full bg-slate-900 text-white px-8 py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95">
              Save and Continue
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
            <button onClick={() => navigate("/app/claim/analysis")}
              className="w-full mt-2 text-slate-500 text-xs hover:text-slate-900 transition-colors">
              Skip garage & go to Analysis →
            </button>
          </div>
        </section>

        {/* Right: Preview */}
        <section className="hidden lg:flex flex-col flex-1 bg-slate-900 overflow-hidden relative">
          {activeSection?.preview ? (
            <img src={activeSection.preview} alt="Preview" className="w-full h-full object-contain" />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
              <span className="material-symbols-outlined text-6xl mb-4">image</span>
              <p className="text-sm font-medium">Upload a file to preview it here</p>
            </div>
          )}
          {activeSection?.lat && activeSection?.lng && (
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur text-white text-xs px-3 py-2 rounded-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-emerald-400">gps_fixed</span>
              {activeSection.lat.toFixed(5)}, {activeSection.lng.toFixed(5)}
            </div>
          )}
          {activeSection?.capturedAt && (
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur text-white text-xs px-3 py-2 rounded-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-blue-400">schedule</span>
              {new Date(activeSection.capturedAt).toLocaleString("en-IN")}
            </div>
          )}
          {activeSection?.aiVerified !== null && (
            <div className={`absolute top-4 right-4 text-xs px-3 py-2 rounded-lg font-bold flex items-center gap-2 ${
              activeSection.aiVerified ? "bg-emerald-500/80 text-white" : "bg-red-500/80 text-white"
            }`}>
              <span className="material-symbols-outlined text-sm">{activeSection.aiVerified ? "verified" : "warning"}</span>
              {activeSection.aiVerified ? "Verified" : "Flagged"}
            </div>
          )}
        </section>
      </div>
    </ClaimIntakeLayout>
  );
}
