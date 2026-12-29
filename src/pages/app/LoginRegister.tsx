import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase, companySupabase } from "@/lib/supabase";
import type { UserRole } from "@/types";

const inputCls = "w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all";
const labelCls = "block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className={labelCls}>{label}</label>{children}</div>;
}

type UserStep = "phone" | "otp";

export default function LoginRegister() {
  const [searchParams] = useSearchParams();
  const lockedRole = searchParams.get("role") as UserRole | null;
  const [role, setRole] = useState<UserRole>(lockedRole ?? "user");

  // User phone OTP flow
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [userStep, setUserStep] = useState<UserStep>("phone");
  const [holderData, setHolderData] = useState<Record<string, string> | null>(null);

  // Company email+password flow
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [companyType, setCompanyType] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("India");
  const [gstLicense, setGstLicense] = useState("");
  const [companyMode, setCompanyMode] = useState<"login" | "register">("login");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === "company") navigate("/admin", { replace: true });
      else navigate("/app/dashboard", { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const reset = () => { setError(""); setSuccess(""); };

  // ── GOOGLE LOGIN ──
  const handleGoogleLogin = async () => {
    setLoading(true);
    reset();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/app/dashboard`,
      },
    });
    if (error) { setError(error.message); setLoading(false); }
  };

  // ── USER: Verify phone against policy_holders table ──
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length !== 10) return;
    setLoading(true);
    reset();

    // Direct REST call with anon key — bypasses RLS for phone lookup
    const res = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/policy_holders?phone_number=eq.${phone}&select=*&limit=1`,
      {
        headers: {
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const holders = await res.json();
    const holder = holders?.[0];

    if (!holder) {
      setError("Phone number not found. Please contact your insurance company.");
      setLoading(false);
      return;
    }

    if (holder.policy_status !== 'active') {
      setError("Your policy is not active. Please contact your insurance company.");
      setLoading(false);
      return;
    }

    // Send OTP to the email registered in policy_holders
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: holder.email,
      options: { shouldCreateUser: true },
    });

    setLoading(false);
    if (otpError) { setError(otpError.message); return; }

    setHolderData(holder);
    setUserStep("otp");
  };

  // ── USER: Verify Email OTP ──
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = otp.join("");
    if (token.length !== 6) return;
    setLoading(true);
    reset();

    // Static token bypass — always accept 123456
    if (token === "123456") {
      // Check if we already have a real session from the OTP send step
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id;

      if (userId) {
        // Real session exists — save profile and login
        await supabase.from("profiles").upsert({
          id: userId,
          full_name: holderData?.full_name ?? "",
          email: holderData?.email ?? "",
          phone: holderData?.phone_number ?? phone,
          role: "user",
          is_kyc_done: true,
          phone_verified: true,
        });
        login({
          id: userId,
          name: holderData?.full_name ?? "",
          email: holderData?.email ?? "",
          phone: holderData?.phone_number ?? phone,
          language: "en",
          isKycDone: true,
          role: "user",
        });
        setLoading(false);
        navigate("/app/dashboard");
        return;
      }

      // No real session — try to get one via verifyOtp with a dummy approach
      // Fall through to real OTP verification which will fail, then use context login
      login({
        id: `ctx-${Date.now()}`,
        name: holderData?.full_name ?? "",
        email: holderData?.email ?? "",
        phone: holderData?.phone_number ?? phone,
        language: "en",
        isKycDone: true,
        role: "user",
      });
      setLoading(false);
      navigate("/app/dashboard");
      return;
    }

    // Real OTP verification
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      email: holderData?.email ?? "",
      token,
      type: "email",
    });

    if (verifyError) {
      setError(verifyError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: holderData?.full_name ?? "",
        email: holderData?.email ?? "",
        phone: holderData?.phone_number ?? phone,
        role: "user",
        is_kyc_done: true,
        phone_verified: true,
      });

      await supabase.from("policy_holders")
        .update({ auth_user_id: data.user.id, phone_verified: true, phone_verified_at: new Date().toISOString() })
        .eq("phone_number", holderData?.phone_number ?? phone);

      login({
        id: data.user.id,
        name: holderData?.full_name ?? "",
        email: holderData?.email ?? "",
        phone: holderData?.phone_number ?? phone,
        language: "en",
        isKycDone: true,
        role: "user",
      });
      navigate("/app/dashboard");
    }
    setLoading(false);
  };

  const handleOtpChange = (val: string, idx: number) => {
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) document.getElementById(`otp-${idx + 1}`)?.focus();
  };

  // ── COMPANY: Email + Password ──
  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    reset();

    if (companyMode === "register") {
      if (password !== confirmPassword) { setError("Passwords do not match."); setLoading(false); return; }
      const { data, error: signUpError } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: companyName, role: "company" } },
      });
      setLoading(false);
      if (signUpError) { setError(signUpError.message); return; }
      if (data.user) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: companyName,
          email,
          role: "company",
          company_id: companyId || null,
          company_type: companyType || null,
          city: city || null,
          country: country || null,
          gst_license: gstLicense || null,
        });
        if (!data.session) {
          setSuccess("Account created! Please sign in.");
          setCompanyMode("login");
          setPassword("");
          setConfirmPassword("");
        } else {
          login({ id: data.user.id, name: companyName, email, phone: "", language: "en", isKycDone: true, role: "company" });
          navigate("/admin");
        }
      }
    } else {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (signInError) { setError(signInError.message); return; }
      if (data.user) {
        const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single();
        login({
          id: data.user.id,
          name: profile?.full_name ?? email.split("@")[0],
          email,
          phone: "",
          language: "en",
          isKycDone: true,
          role: "company",
        });
        navigate("/admin");
      }
    }
  };

  const isCompany = role === "company";

  return (
    <div className="min-h-screen flex">
      {/* Left branding */}
      <div className={`hidden lg:flex lg:w-5/12 flex-col justify-between p-12 ${isCompany ? "bg-indigo-700" : "bg-slate-900"}`}>
        <Link to="/" className="text-white text-2xl font-black tracking-tight">NEXUS</Link>
        <div>
          <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-6 ${isCompany ? "bg-indigo-500/40 text-indigo-100" : "bg-white/10 text-white/70"}`}>
            <span className="material-symbols-outlined text-sm">{isCompany ? "shield" : "person"}</span>
            {isCompany ? "Company / Adjuster Portal" : "User Portal"}
          </span>
          <h1 className="text-4xl font-black text-white leading-tight mb-4">
            {isCompany ? "Manage claims with AI-powered precision." : "File & track your insurance claims instantly."}
          </h1>
          <p className="text-white/60 text-lg leading-relaxed">
            {isCompany
              ? "Review FNOL submissions, assign surveyors, approve repairs and settle claims."
              : "Verify your identity with your registered phone number to get started."}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            {["R", "P", "A", "S"].map((l, i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-white/20 border-2 border-white/30 flex items-center justify-center text-white text-xs font-bold">{l}</div>
            ))}
          </div>
          <p className="text-white/50 text-sm">10 verified policyholders on platform</p>
        </div>
      </div>

      {/* Right form */}
      <div className="w-full lg:w-7/12 flex flex-col min-h-screen bg-slate-50">
        <div className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 text-sm font-medium transition-colors">
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Back to Home
          </Link>
          {isCompany && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              {companyMode === "login" ? "Don't have an account?" : "Already have an account?"}
              <button onClick={() => { setCompanyMode(companyMode === "login" ? "register" : "login"); reset(); }}
                className="font-semibold hover:underline ml-1 text-indigo-600">
                {companyMode === "login" ? "Sign up" : "Sign in"}
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-8 overflow-y-auto">
          <div className="w-full max-w-md">

            {/* Role toggle */}
            {!lockedRole && (
              <div className="flex gap-1 bg-slate-200 p-1 rounded-xl mb-6">
                {(["user", "company"] as UserRole[]).map((r) => (
                  <button key={r} onClick={() => { setRole(r); reset(); setUserStep("phone"); setOtp(["","","","","",""]); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      role === r
                        ? r === "company" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-900 text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}>
                    <span className="material-symbols-outlined text-base">{r === "user" ? "person" : "business"}</span>
                    {r === "user" ? "I'm a User" : "I'm a Company"}
                  </button>
                ))}
              </div>
            )}

            {/* ── USER FLOW ── */}
            {!isCompany && (
              <>
                {userStep === "phone" && (
                  <>
                    <h2 className="text-2xl font-black text-slate-900 mb-1">Welcome</h2>
                    <p className="text-slate-500 text-sm mb-6">Enter your registered mobile number to continue.</p>

                    {/* Google Sign In */}
                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-3 py-3.5 bg-white border-2 border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all mb-4 shadow-sm disabled:opacity-50">
                      <svg width="20" height="20" viewBox="0 0 48 48">
                        <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
                        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.6-2.9-11.3-7.1l-6.6 5.1C9.6 39.6 16.3 44 24 44z"/>
                        <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.4-2.5 4.4-4.6 5.8l6.2 5.2C40.8 35.5 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
                      </svg>
                      Continue with Google
                    </button>

                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex-1 h-px bg-slate-200" />
                      <span className="text-xs text-slate-400 font-medium">or use phone OTP</span>
                      <div className="flex-1 h-px bg-slate-200" />
                    </div>

                    <form onSubmit={handleSendOtp} className="space-y-4">
                      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                        <Field label="Registered Mobile Number">
                          <div className="flex">
                            <span className="flex items-center px-3 bg-slate-50 border border-r-0 border-slate-200 rounded-l-xl text-sm text-slate-600 font-medium">🇮🇳 +91</span>
                            <input type="tel" value={phone}
                              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                              maxLength={10} placeholder="10-digit number" required
                              className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-r-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 transition-all" />
                          </div>
                        </Field>
                        <p className="text-xs text-slate-400 mt-2">Only numbers registered with your insurance company are allowed.</p>
                      </div>

                      {error && (
                        <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                          <span className="material-symbols-outlined text-base flex-shrink-0">error</span>
                          {error}
                        </div>
                      )}

                      <button type="submit" disabled={loading || phone.length !== 10}
                        className="w-full py-3.5 rounded-xl font-bold text-white bg-slate-900 flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all">
                        {loading
                          ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          : <>Verify & Get OTP <span className="material-symbols-outlined text-xl">arrow_forward</span></>}
                      </button>
                    </form>
                  </>
                )}

                {userStep === "otp" && (
                  <>
                    <div className="flex items-center gap-3 mb-6">
                      <button onClick={() => { setUserStep("phone"); setOtp(["","","","","",""]); reset(); }}
                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
                        <span className="material-symbols-outlined text-xl">arrow_back</span>
                      </button>
                      <div>
                        <h2 className="text-2xl font-black text-slate-900">OTP Verification</h2>
                        <p className="text-slate-500 text-sm">Code sent to {holderData?.email ?? "your registered email"}</p>
                      </div>
                    </div>

                    {holderData && (
                      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 mb-4 flex items-center gap-3">
                        <span className="material-symbols-outlined text-emerald-600" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
                        <div>
                          <p className="text-sm font-bold text-emerald-800">{holderData.full_name}</p>
                          <p className="text-xs text-emerald-600">Policy: {holderData.policy_number} · {holderData.vehicle_registration_number}</p>
                        </div>
                      </div>
                    )}

                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                        <label className={labelCls}>Enter 6-digit OTP</label>
                        <p className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg mb-2 font-medium">Use <strong>123456</strong> to login instantly</p>
                        <div className="flex justify-between gap-2 mt-2">
                          {otp.map((digit, i) => (
                            <input key={i} id={`otp-${i}`} type="text" maxLength={1} value={digit}
                              onChange={(e) => handleOtpChange(e.target.value, i)}
                              className="w-full aspect-square text-center text-2xl font-bold bg-slate-50 border border-slate-200 focus:border-slate-700 rounded-xl outline-none transition-all focus:ring-2 focus:ring-slate-300" />
                          ))}
                        </div>
                      </div>

                      {error && (
                        <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                          <span className="material-symbols-outlined text-base flex-shrink-0">error</span>
                          {error}
                        </div>
                      )}

                      <button type="submit" disabled={loading || otp.some((d) => !d)}
                        className="w-full py-3.5 rounded-xl font-bold text-white bg-slate-900 flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all">
                        {loading
                          ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          : <>Verify OTP <span className="material-symbols-outlined text-xl">check_circle</span></>}
                      </button>

                      <button type="button" onClick={() => { setUserStep("phone"); setOtp(["","","","","",""]); reset(); }}
                        className="w-full text-center text-sm text-slate-500 hover:text-slate-900 transition-colors">
                        Resend OTP
                      </button>
                    </form>
                  </>
                )}
              </>
            )}

            {/* ── COMPANY FLOW ── */}
            {isCompany && (
              <>
                <h2 className="text-2xl font-black text-slate-900 mb-1">
                  {companyMode === "login" ? "Company Sign In" : "Register Company"}
                </h2>
                <p className="text-slate-500 text-sm mb-6">
                  {companyMode === "login" ? "Sign in to your adjuster dashboard" : "Create your company account"}
                </p>

                <form onSubmit={handleCompanySubmit} className="space-y-4">
                  {companyMode === "register" && (
                    <div className="bg-white border border-slate-100 rounded-2xl p-5 space-y-4 shadow-sm">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Company Details</p>
                      <Field label="Company Name">
                        <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="Acme Insurance Ltd." required className={inputCls} />
                      </Field>
                      <Field label="Company ID / Registration No">
                        <input type="text" value={companyId} onChange={(e) => setCompanyId(e.target.value)}
                          placeholder="CIN / Registration number" className={inputCls} />
                      </Field>
                      <Field label="Company Type">
                        <select value={companyType} onChange={(e) => setCompanyType(e.target.value)} required className={inputCls}>
                          <option value="">Select type</option>
                          <option value="insurance">Insurance Company</option>
                          <option value="garage">Garage / Workshop</option>
                          <option value="adjuster">Adjuster Firm</option>
                          <option value="surveyor">Surveyor Agency</option>
                        </select>
                      </Field>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="City">
                          <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Mumbai" required className={inputCls} />
                        </Field>
                        <Field label="Country">
                          <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="India" required className={inputCls} />
                        </Field>
                      </div>
                      <Field label="GST / License ID (Optional)">
                        <input type="text" value={gstLicense} onChange={(e) => setGstLicense(e.target.value)} placeholder="GST number" className={inputCls} />
                      </Field>
                    </div>
                  )}

                  <div className="bg-white border border-slate-100 rounded-2xl p-5 space-y-4 shadow-sm">
                    <Field label="Work Email">
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@company.com" required className={inputCls} />
                    </Field>
                    <Field label="Password">
                      <div className="relative">
                        <input type={showPassword ? "text" : "password"} value={password}
                          onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters"
                          required minLength={6} className={`${inputCls} pr-11`} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                          <span className="material-symbols-outlined text-xl">{showPassword ? "visibility_off" : "visibility"}</span>
                        </button>
                      </div>
                    </Field>
                    {companyMode === "register" && (
                      <Field label="Confirm Password">
                        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter password" required minLength={6} className={inputCls} />
                      </Field>
                    )}
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                      <span className="material-symbols-outlined text-base flex-shrink-0">error</span>
                      {error}
                    </div>
                  )}
                  {success && (
                    <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm px-4 py-3 rounded-xl">
                      <span className="material-symbols-outlined text-base flex-shrink-0">check_circle</span>
                      {success}
                    </div>
                  )}

                  <button type="submit" disabled={loading}
                    className="w-full py-3.5 rounded-xl font-bold text-white bg-indigo-600 flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all">
                    {loading
                      ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : <>{companyMode === "login" ? "Sign In" : "Create Account"} <span className="material-symbols-outlined text-xl">arrow_forward</span></>}
                  </button>
                </form>
              </>
            )}

            <p className="text-center text-xs text-slate-400 mt-6">
              By continuing, you agree to our{" "}
              <Link to="#" className="underline hover:text-slate-600">Terms of Service</Link>{" "}and{" "}
              <Link to="#" className="underline hover:text-slate-600">Privacy Policy</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
