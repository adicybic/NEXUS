import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ClaimIntakeLayout from "@/layouts/ClaimIntakeLayout";
import { useClaim } from "@/contexts/ClaimContext";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { ClaimType } from "@/types";

const CLAIM_TYPES: { type: ClaimType; icon: string; label: string }[] = [
  { type: "accident", icon: "car_crash", label: "Accident" },
  { type: "theft", icon: "masks", label: "Theft" },
  { type: "flood", icon: "water_drop", label: "Flood" },
  { type: "fire", icon: "local_fire_department", label: "Fire" },
];

export default function AccidentDetails() {
  const { updateClaim, activeClaim, activePolicy } = useClaim();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [claimType, setClaimType] = useState<ClaimType>(activeClaim?.type ?? "accident");
  const [date, setDate] = useState(activeClaim?.incidentDate ?? "");
  const [time, setTime] = useState(activeClaim?.incidentTime ?? "");
  const [location, setLocation] = useState(activeClaim?.location ?? "");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [description, setDescription] = useState(activeClaim?.description ?? "");
  const [hasInjury, setHasInjury] = useState(activeClaim?.hasInjury ?? false);
  const [hasThirdParty, setHasThirdParty] = useState(activeClaim?.hasThirdParty ?? false);
  const [needsTowing, setNeedsTowing] = useState(activeClaim?.needsTowing ?? false);
  const [saving, setSaving] = useState(false);

  const [locating, setLocating] = useState(false);

  const useMyLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        setLat(coords.latitude);
        setLng(coords.longitude);
        // Reverse geocode to get human-readable address
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json`
          );
          const data = await res.json();
          const address = data.display_name ?? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
          setLocation(address);
        } catch {
          setLocation(`${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
        }
        setLocating(false);
      },
      () => {
        setLocating(false);
        alert("Location access denied. Please enter manually.");
      },
      { enableHighAccuracy: true }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    const claimNumber = `NX-${Date.now().toString().slice(-5)}`;

    // Step 1: Create master claim record
    const { data: claimRow, error: claimErr } = activeClaim?.id
      ? await supabase.from("claims").update({ status: "submitted", type: claimType, location, incident_date: date, updated_at: new Date().toISOString() }).eq("id", activeClaim.id).select().single()
      : await supabase.from("claims").insert({ user_id: user.id, claim_number: claimNumber, status: "submitted", type: claimType, location, incident_date: date }).select().single();

    if (claimErr || !claimRow) {
      console.error("claims insert error:", claimErr);
      setSaving(false);
      updateClaim({ claimNumber, type: claimType, incidentDate: date, incidentTime: time, location, description, hasInjury, hasThirdParty, needsTowing });
      navigate("/app/claim/interview");
      return;
    }

    const claimId = claimRow.id;

    // Step 2: Save policy info to claim_policy table
    await supabase.from("claim_policy").upsert({
      claim_id: claimId,
      user_id: user.id,
      policy_number: activePolicy?.policyNumber ?? null,
      policy_type: activePolicy?.type ?? null,
      policy_status: activePolicy?.status ?? null,
      vehicle_name: activePolicy?.vehicleName ?? null,
      vehicle_reg: activePolicy?.vehicleReg ?? null,
      covered: activePolicy?.covered ?? [],
      not_covered: activePolicy?.notCovered ?? [],
    });

    // Step 3: Save accident details to claim_accident table
    await supabase.from("claim_accident").upsert({
      claim_id: claimId,
      user_id: user.id,
      claim_number: claimRow.claim_number,
      claim_type: claimType,
      incident_date: date,
      incident_time: time,
      location,
      latitude: lat,
      longitude: lng,
      description,
      has_injury: hasInjury,
      has_third_party: hasThirdParty,
      needs_towing: needsTowing,
      status: "submitted",
    });

    setSaving(false);
    updateClaim({ id: claimId, claimNumber: claimRow.claim_number, type: claimType, incidentDate: date, incidentTime: time, location, description, hasInjury, hasThirdParty, needsTowing });
    navigate("/app/claim/interview");
  };

  return (
    <ClaimIntakeLayout>
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <span className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">Step 2 of 6</span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">Accident Details</h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-10">
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-10">
            {/* Claim Type */}
            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Select Claim Type</h3>
              <div className="grid grid-cols-2 gap-4">
                {CLAIM_TYPES.map(({ type, icon, label }) => (
                  <button key={type} type="button" onClick={() => setClaimType(type)}
                    className={`p-6 rounded-2xl border-2 text-left transition-all active:scale-[0.98] ${
                      claimType === type ? "border-slate-900 bg-slate-50 shadow-md" : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${claimType === type ? "bg-indigo-100" : "bg-slate-100"}`}>
                      <span className={`material-symbols-outlined text-3xl ${claimType === type ? "text-indigo-700" : "text-slate-500"}`}>{icon}</span>
                    </div>
                    <span className="font-bold text-slate-900">{label}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Date & Time */}
            <section className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500">Incident Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required
                  className="w-full h-14 px-4 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-300 outline-none font-medium text-slate-900" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500">Incident Time</label>
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required
                  className="w-full h-14 px-4 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-300 outline-none font-medium text-slate-900" />
              </div>
            </section>

            {/* Location */}
            <section className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-500">Incident Location</label>
                <button type="button" onClick={useMyLocation} disabled={locating}
                  className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline disabled:opacity-50">
                  {locating
                    ? <><span className="w-3 h-3 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" /> Locating...</>
                    : <><span className="material-symbols-outlined text-sm">my_location</span> Use my location</>}
                </button>
              </div>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-slate-400">location_on</span>
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter street address or landmarks" required
                  className="w-full h-14 pl-12 pr-4 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-300 outline-none font-medium text-slate-900" />
              </div>
              {lat && lng && (
                <div className="flex items-center justify-between">
                  <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">gps_fixed</span>
                    GPS: {lat.toFixed(5)}, {lng.toFixed(5)}
                  </p>
                  <a href={`https://maps.google.com/?q=${lat},${lng}`} target="_blank" rel="noreferrer"
                    className="text-xs text-indigo-600 font-medium hover:underline flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                    View on map
                  </a>
                </div>
              )}
            </section>

            {/* Description */}
            <section className="space-y-2">
              <label className="text-sm font-bold text-slate-500">What happened?</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the incident in your own words..." rows={4} required
                className="w-full p-4 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-300 outline-none font-medium text-slate-900 resize-none" />
            </section>

            {/* Toggles */}
            <section className="space-y-4">
              {[
                { label: "Anyone injured?", icon: "person_off", value: hasInjury, set: setHasInjury },
                { label: "Third party involved?", icon: "groups", value: hasThirdParty, set: setHasThirdParty },
                { label: "Vehicle needs towing?", icon: "auto_towing", value: needsTowing, set: setNeedsTowing },
              ].map(({ label, icon, value, set }) => (
                <div key={label} className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-slate-500">{icon}</span>
                    <span className="font-semibold text-slate-900">{label}</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={value} onChange={(e) => set(e.target.checked)} />
                    <div className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900" />
                  </label>
                </div>
              ))}
              {hasThirdParty && (
                <div className="p-5 rounded-xl bg-amber-50 border-l-4 border-amber-400 flex gap-4">
                  <span className="material-symbols-outlined text-amber-600 mt-1">info</span>
                  <div>
                    <p className="font-bold text-amber-900 mb-1">FIR Required</p>
                    <p className="text-amber-800 text-sm">Since a third party is involved, an FIR is required to process liability coverage.</p>
                  </div>
                </div>
              )}
            </section>

            <button type="submit" disabled={saving}
              className="w-full h-16 bg-slate-900 text-white font-bold rounded-xl text-lg flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-lg disabled:opacity-50">
              {saving ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Continue to Interview <span className="material-symbols-outlined">arrow_forward</span></>}
            </button>
          </form>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="p-8 rounded-2xl bg-white shadow-[0_12px_32px_rgba(15,23,42,0.06)] border border-slate-100">
              <h3 className="text-lg font-black text-slate-900 mb-4">Claim Summary</h3>
              <div className="space-y-4">
                {[
                  { label: "Policy Number", value: activePolicy?.policyNumber ?? "—" },
                  { label: "Vehicle", value: activePolicy?.vehicleName ?? "—" },
                  { label: "Reg No.", value: activePolicy?.vehicleReg ?? "—" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between py-3 border-b border-slate-100">
                    <span className="text-slate-500 text-sm">{label}</span>
                    <span className="font-bold text-slate-900 text-sm">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </ClaimIntakeLayout>
  );
}
