import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import ClaimIntakeLayout from "@/layouts/ClaimIntakeLayout";
import { useClaim } from "@/contexts/ClaimContext";
import { supabase } from "@/lib/supabase";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface DBGarage {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  rating: number;
  is_cashless: boolean;
  phone: string;
}

// Fix leaflet default icon
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function GarageSelection() {
  const { updateClaim, activeClaim } = useClaim();
  const navigate = useNavigate();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const [garages, setGarages] = useState<DBGarage[]>([]);
  const [selectedId, setSelectedId] = useState<string>(activeClaim?.selectedGarageId ?? "");
  const [towingRequested, setTowingRequested] = useState(false);
  const [userLat, setUserLat] = useState(19.076);
  const [userLng, setUserLng] = useState(72.8777);
  const [loading, setLoading] = useState(true);
  const [nearestGarageId, setNearestGarageId] = useState<string>("");
  const [showDirections, setShowDirections] = useState(false);
  const [selectedGarageForDirections, setSelectedGarageForDirections] = useState<DBGarage | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Distance calculation function
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  // Get user location
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setUserLat(coords.latitude); setUserLng(coords.longitude); },
      () => {}
    );
  }, []);

  // Load garages from Supabase and sort by distance
  useEffect(() => {
    supabase.from("garages").select("*").then(({ data }) => {
      if (data) {
        // Sort garages by distance from user location
        const sortedGarages = data.sort((a, b) => {
          const distA = calculateDistance(userLat, userLng, a.latitude, a.longitude);
          const distB = calculateDistance(userLat, userLng, b.latitude, b.longitude);
          return distA - distB;
        });
        setGarages(sortedGarages);
        // Set nearest garage
        if (sortedGarages.length > 0) {
          setNearestGarageId(sortedGarages[0].id);
        }
      }
      setLoading(false);
    });
  }, [userLat, userLng]);

  // Init Leaflet map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current).setView([userLat, userLng], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);
    mapInstanceRef.current = map;
    return () => { map.remove(); mapInstanceRef.current = null; };
  }, []);

  // Update map markers when garages load
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || garages.length === 0) return;

    // User marker
    const userIcon = L.divIcon({
      html: `<div style="background:#14b8a6;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
      className: "",
      iconSize: [14, 14],
    });
    L.marker([userLat, userLng], { icon: userIcon }).addTo(map).bindPopup("📍 You are here");

    // Garage markers
    garages.forEach((g) => {
      const icon = L.divIcon({
        html: `<div style="background:${selectedId === g.id ? "#4f46e5" : "#1e293b"};color:white;padding:4px 8px;border-radius:8px;font-size:11px;font-weight:bold;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.3)">${g.name}</div>`,
        className: "",
      });
      L.marker([g.latitude, g.longitude], { icon })
        .addTo(map)
        .bindPopup(`<b>${g.name}</b><br>${g.address}<br>⭐ ${g.rating} ${g.is_cashless ? "· Cashless" : ""}`)
        .on("click", () => setSelectedId(g.id));
    });

    map.setView([userLat, userLng], 12);
  }, [garages, userLat, userLng, selectedId]);

  const getDistance = (g: DBGarage) => {
    return calculateDistance(userLat, userLng, g.latitude, g.longitude).toFixed(1);
  };

  const selectNearestGarage = () => {
    console.log('Selecting nearest garage:', nearestGarageId);
    if (nearestGarageId) {
      setSelectedId(nearestGarageId);
      // Scroll to nearest garage
      setTimeout(() => {
        const element = document.getElementById(`garage-${nearestGarageId}`);
        console.log('Found element:', element);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    } else {
      console.log('No nearest garage found');
    }
  };

  const openGoogleMapsDirections = (garage: DBGarage) => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${garage.latitude},${garage.longitude}&travelmode=driving`;
    window.open(url, '_blank');
  };

  const openGoogleMapsSearch = () => {
    const url = `https://www.google.com/maps/search/car+repair+garage/@${userLat},${userLng},13z`;
    window.open(url, '_blank');
  };

  const callGarage = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const handleContinue = async () => {
    if (isSaving) return;
    setIsSaving(true);

    try {
      updateClaim({ selectedGarageId: selectedId || null, needsTowing: towingRequested });

      if (activeClaim?.id) {
        const selectedGarage = garages.find(g => g.id === selectedId);
        const distance = selectedGarage ? getDistance(selectedGarage) : '0';
        const { data: { user } } = await supabase.auth.getUser();

        await supabase.from("claim_garage").upsert({
          claim_id: activeClaim.id,
          user_id: user?.id,
          garage_id: selectedId || null,
          garage_name: selectedGarage?.name ?? null,
          garage_address: selectedGarage ? `${selectedGarage.address}, ${selectedGarage.city}` : null,
          garage_phone: selectedGarage?.phone ?? null,
          distance_km: selectedId ? parseFloat(distance) : null,
          towing_requested: towingRequested,
        }, { onConflict: 'claim_id' });

        await supabase.from("claims")
          .update({ status: "garage_selected", updated_at: new Date().toISOString() })
          .eq("id", activeClaim.id);
      }

      navigate("/app/claim/analysis");
    } catch (error) {
      console.error('Garage save error:', error);
      // Navigate anyway so user is not blocked
      navigate("/app/claim/analysis");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ClaimIntakeLayout>
      <div className="flex flex-col h-[calc(100vh-112px)] overflow-hidden">
        <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md px-8 py-4 border-b border-slate-100">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Step 5 of 6: Garage Selection</span>
            <span className="text-xs font-bold text-indigo-600">83% Complete</span>
          </div>
          <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full w-5/6 bg-indigo-600 transition-all rounded-full" />
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Leaflet Map */}
          <div className="hidden lg:block w-1/2 relative">
            <div ref={mapRef} className="w-full h-full z-10" />
          </div>

          {/* Garage list */}
          <div className="flex-1 flex flex-col bg-[#f7f9fb] overflow-hidden">
            <div className="bg-amber-50 border-b border-amber-100 px-8 py-3 flex items-center gap-3">
              <span className="material-symbols-outlined text-amber-500">warning</span>
              <span className="text-sm font-medium text-amber-700">Do not begin repairs until your surveyor visits.</span>
            </div>

            <div className="bg-blue-50 border-b border-blue-100 px-4 sm:px-8 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-blue-600">my_location</span>
                <div>
                  <span className="text-sm font-medium text-blue-700">Garages sorted by distance from your current location</span>
                  <p className="text-xs text-blue-600 mt-0.5">Optional: You can skip and select later</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={openGoogleMapsSearch}
                  className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-blue-600 text-blue-600 rounded-lg text-sm font-bold hover:bg-blue-50 transition-all active:scale-95 whitespace-nowrap">
                  <span className="material-symbols-outlined text-lg">search</span>
                  Find on Maps
                </button>
                <button 
                  type="button"
                  onClick={selectNearestGarage}
                  disabled={!nearestGarageId}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap">
                  <span className="material-symbols-outlined text-lg">near_me</span>
                  Locate Nearest
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4">
              {loading ? (
                [1, 2, 3].map((i) => <div key={i} className="h-24 bg-white rounded-xl animate-pulse" />)
              ) : (
                garages.map((garage) => {
                  const isSelected = selectedId === garage.id;
                  const isNearest = nearestGarageId === garage.id;
                  return (
                    <div key={garage.id} id={`garage-${garage.id}`} onClick={() => setSelectedId(garage.id)}
                      className={`bg-white rounded-xl p-5 flex justify-between items-center cursor-pointer transition-all relative ${
                        isSelected ? "border-2 border-teal-500 shadow-lg" : "border border-transparent shadow-sm hover:shadow-md"
                      }`}>
                      {isNearest && (
                        <div className="absolute -top-2 -left-2 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                          <span className="material-symbols-outlined text-xs">location_on</span>
                          NEAREST
                        </div>
                      )}
                      <div className="flex gap-4 items-start flex-1">
                        <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600">
                          <span className="material-symbols-outlined text-3xl">car_repair</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-slate-900">{garage.name}</h3>
                          <p className="text-sm text-slate-500">{garage.address}, {garage.city}</p>
                          <div className="flex items-center gap-3 mt-2 flex-wrap">
                            {garage.is_cashless && (
                              <span className="text-xs font-bold bg-teal-50 text-teal-700 px-2 py-0.5 rounded uppercase tracking-wider">Cashless</span>
                            )}
                            <div className="flex items-center text-xs text-slate-500 font-medium">
                              <span className="material-symbols-outlined text-sm text-amber-400 mr-1" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                              {garage.rating} · {getDistance(garage)} km away
                            </div>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); openGoogleMapsDirections(garage); }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold hover:bg-blue-100 transition-all">
                              <span className="material-symbols-outlined text-sm">directions</span>
                              Get Directions
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); callGarage(garage.phone); }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-all">
                              <span className="material-symbols-outlined text-sm">call</span>
                              Call Now
                            </button>
                          </div>
                        </div>
                      </div>
                      <button className={`px-6 py-2 rounded-lg text-sm font-bold transition-colors flex-shrink-0 ${
                        isSelected ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-700 hover:bg-indigo-100 hover:text-indigo-700"
                      }`}>
                        {isSelected ? "Selected ✓" : "Select"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-slate-200 bg-white">
              <div className="px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="material-symbols-outlined text-indigo-600">local_shipping</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Request towing service</p>
                    <p className="text-xs text-slate-500">Complimentary for comprehensive policies</p>
                  </div>
                </div>
                <button onClick={() => setTowingRequested(!towingRequested)}
                  className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all active:scale-95 ${
                    towingRequested ? "bg-emerald-600 text-white" : "bg-slate-900 text-white hover:opacity-90"
                  }`}>
                  {towingRequested ? "Towing Requested ✓" : "Request Towing"}
                </button>
              </div>
              <div className="px-8 pb-6">
                <button onClick={handleContinue} disabled={isSaving}
                  className="w-full h-14 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                  {isSaving ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {selectedId ? 'Continue to Damage Analysis' : 'Skip & Continue to Analysis'}
                      <span className="material-symbols-outlined">arrow_forward</span>
                    </>
                  )}
                </button>
                {!selectedId && (
                  <p className="text-xs text-slate-500 text-center mt-2">
                    You can select a garage later from your claim dashboard
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ClaimIntakeLayout>
  );
}
