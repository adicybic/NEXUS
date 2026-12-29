import { useState } from "react";
import DashboardLayout from "@/layouts/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import type { Language } from "@/types";

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "hi", label: "Hindi" },
  { code: "mr", label: "Marathi" },
  { code: "en", label: "English" },
  { code: "ta", label: "Tamil" },
];

const NOTIFICATION_CHANNELS = ["WhatsApp", "SMS", "Email"];
const NOTIFICATION_TYPES = ["Claim updates", "Approvals", "Reminders"];

const LINKED_POLICIES = [
  { icon: "health_and_safety", name: "Family Health Secure", renewal: "12 OCT 2025", status: "Active" },
  { icon: "directions_car", name: "Comprehensive Auto Elite", renewal: "05 JAN 2026", status: "Active" },
];

export default function ProfilePreferences() {
  const { user } = useAuth();
  const [lang, setLang] = useState<Language>(user?.language ?? "en");
  const [notifications, setNotifications] = useState<Record<string, Record<string, boolean>>>({
    WhatsApp: { "Claim updates": true, Approvals: true, Reminders: false },
    SMS: { "Claim updates": false, Approvals: true, Reminders: true },
    Email: { "Claim updates": true, Approvals: true, Reminders: true },
  });
  const [bankAccount, setBankAccount] = useState("XXXX XXXX 8890");
  const [ifsc, setIfsc] = useState("HDFC0001234");
  const [bankName, setBankName] = useState("HDFC Bank - Cyber City Branch");
  const [saved, setSaved] = useState(false);

  const toggleNotif = (channel: string, type: string) => {
    setNotifications((prev) => ({
      ...prev,
      [channel]: { ...prev[channel], [type]: !prev[channel][type] },
    }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left column */}
          <div className="lg:col-span-8 space-y-10">
            {/* Profile header */}
            <section className="flex items-center gap-8">
              <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-2xl font-bold tracking-tight">
                {user?.name?.split(" ").map((n) => n[0]).join("") ?? "TK"}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{user?.name ?? "Tejas Kulkarni"}</h1>
                  {user?.isKycDone && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                      <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                      KYC Verified
                    </span>
                  )}
                </div>
                <p className="text-slate-500 font-medium">{user?.phone ?? "+91 98765 43210"}</p>
              </div>
            </section>

            {/* Language */}
            <section className="bg-white p-8 rounded-xl border border-slate-100 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
              <h2 className="text-lg font-bold text-slate-900 mb-6 tracking-tight">Preferred Language</h2>
              <div className="flex flex-wrap gap-4">
                {LANGUAGES.map(({ code, label }) => (
                  <label key={code} className="flex-1 min-w-[120px] relative cursor-pointer">
                    <input type="radio" name="language" className="peer sr-only" checked={lang === code} onChange={() => setLang(code)} />
                    <div className="p-4 bg-slate-50 rounded-lg peer-checked:bg-indigo-100 peer-checked:text-indigo-900 transition-all text-center font-medium text-slate-700">
                      {label}
                    </div>
                  </label>
                ))}
              </div>
            </section>

            {/* Notifications */}
            <section className="bg-white p-8 rounded-xl border border-slate-100 shadow-[0_12px_32px_rgba(15,23,42,0.06)] overflow-hidden">
              <h2 className="text-lg font-bold text-slate-900 mb-6 tracking-tight">Notification Preferences</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="pb-4 font-medium text-slate-500">Channel</th>
                      {NOTIFICATION_TYPES.map((t) => (
                        <th key={t} className="pb-4 font-medium text-slate-500 text-center">{t}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {NOTIFICATION_CHANNELS.map((channel) => (
                      <tr key={channel}>
                        <td className="py-6 font-semibold text-slate-900">{channel}</td>
                        {NOTIFICATION_TYPES.map((type) => (
                          <td key={type} className="py-6 text-center">
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={notifications[channel][type]}
                                onChange={() => toggleNotif(channel, type)}
                              />
                              <div className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900" />
                            </label>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Bank details */}
            <section className="bg-white p-8 rounded-xl border border-slate-100 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
              <h2 className="text-lg font-bold text-slate-900 mb-6 tracking-tight">Bank Details</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[12px] uppercase font-bold tracking-widest text-slate-400">Account Number</label>
                  <input value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} className="w-full bg-slate-100 rounded-xl border-none focus:ring-2 focus:ring-indigo-300 py-4 px-5 font-medium outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[12px] uppercase font-bold tracking-widest text-slate-400">IFSC Code</label>
                  <input value={ifsc} onChange={(e) => setIfsc(e.target.value)} className="w-full bg-slate-100 rounded-xl border-none focus:ring-2 focus:ring-indigo-300 py-4 px-5 font-medium uppercase outline-none transition-all" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[12px] uppercase font-bold tracking-widest text-slate-400">Bank Name</label>
                  <input value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full bg-slate-100 rounded-xl border-none focus:ring-2 focus:ring-indigo-300 py-4 px-5 font-medium outline-none transition-all" />
                </div>
              </div>
            </section>

            {/* Linked policies */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Linked Policies</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {LINKED_POLICIES.map(({ icon, name, renewal, status }) => (
                  <div key={name} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between h-40 hover:scale-[1.02] transition-transform duration-300">
                    <div className="flex justify-between items-start">
                      <span className="material-symbols-outlined text-indigo-600 text-3xl">{icon}</span>
                      <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded-full">{status}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{name}</h3>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-medium">Renewal:</span>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-bold rounded">{renewal}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Save button */}
            <div className="flex justify-end gap-4 pb-8">
              <button className="px-6 py-3 text-slate-500 font-bold text-sm hover:text-slate-900 transition-colors">Discard Changes</button>
              <button
                onClick={handleSave}
                className={`px-10 py-4 rounded-xl font-bold text-sm tracking-tight transition-all shadow-lg active:scale-[0.98] ${saved ? "bg-emerald-600 text-white" : "bg-slate-900 text-white hover:opacity-90"}`}
              >
                {saved ? "Saved ✓" : "Save Changes"}
              </button>
            </div>
          </div>

          {/* Right sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl sticky top-24">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-indigo-300">security</span>
                <h2 className="text-xl font-bold tracking-tight">Data Privacy</h2>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-8">
                Your data is encrypted using 256-bit AES standards. Only you have access to your personal vault.
              </p>
              <div className="space-y-4">
                {[
                  { label: "Personal Data", value: "Managed" },
                  { label: "Usage Data", value: "Managed" },
                  { label: "Communication Logs", value: "Encrypted" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between p-3 bg-white/5 rounded-lg text-xs">
                    <span className="text-slate-300">{label}</span>
                    <span className="font-bold text-white">{value}</span>
                  </div>
                ))}
                <div className="pt-4 border-t border-white/10">
                  <button className="text-red-400 text-sm font-bold flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <span className="material-symbols-outlined text-[18px]">delete_forever</span>
                    Delete my account
                  </button>
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-50 rounded-2xl border border-slate-100">
              <h3 className="text-xs uppercase font-black tracking-widest text-slate-400 mb-4">Support</h3>
              <div className="space-y-4">
                {[{ icon: "contact_support", label: "Help Center" }, { icon: "description", label: "Privacy Policy" }].map(({ icon, label }) => (
                  <a key={label} href="#" className="flex items-center gap-3 text-sm font-bold text-slate-700 hover:text-indigo-600 transition-colors">
                    <span className="material-symbols-outlined text-xl">{icon}</span>
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
