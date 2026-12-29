import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import type { User, UserRole } from "@/types";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const buildUser = (u: { id: string; email?: string; phone?: string; user_metadata?: Record<string, string> }, data: { full_name?: string; email?: string; phone?: string; is_kyc_done?: boolean; role?: string } | null) => ({
      id: u.id,
      name: data?.full_name ?? u.user_metadata?.full_name ?? u.email?.split("@")[0] ?? "",
      email: data?.email ?? u.email ?? "",
      phone: data?.phone ?? u.phone ?? "",
      language: "en" as const,
      isKycDone: data?.is_kyc_done ?? false,
      role: (data?.role ?? u.user_metadata?.role ?? "user") as UserRole,
    });

    const loadUser = async (u: { id: string; email?: string; phone?: string; user_metadata?: Record<string, string> }) => {
      // Check profile
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", u.id).single();

      // If no profile yet (new Google user), check policy_holders by email
      if (!profile) {
        const { data: holder } = await supabase
          .from("policy_holders")
          .select("*")
          .eq("email", u.email ?? "")
          .maybeSingle();

        if (holder) {
          // Create profile from policy holder data
          await supabase.from("profiles").upsert({
            id: u.id,
            full_name: holder.full_name,
            email: holder.email,
            phone: holder.phone_number,
            role: "user",
            is_kyc_done: true,
            phone_verified: true,
            policy_holder_id: holder.id,
          });
          // Link auth user to policy holder
          await supabase.from("policy_holders")
            .update({ auth_user_id: u.id, phone_verified: true, phone_verified_at: new Date().toISOString() })
            .eq("id", holder.id);
        } else {
          // New user not in policy_holders — create basic profile
          await supabase.from("profiles").upsert({
            id: u.id,
            full_name: u.user_metadata?.full_name ?? u.email?.split("@")[0] ?? "",
            email: u.email,
            role: "user",
            is_kyc_done: false,
          });
        }
        const { data: newProfile } = await supabase.from("profiles").select("*").eq("id", u.id).single();
        setUser(buildUser(u, newProfile));
        return;
      }

      setUser(buildUser(u, profile));
    };

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session?.user) { setIsLoading(false); return; }
      loadUser(session.user)
        .catch(() => setUser(buildUser(session.user, null)))
        .finally(() => setIsLoading(false));
    });

    // Listen for auth changes (handles Google OAuth callback)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) { setUser(null); setIsLoading(false); return; }
      loadUser(session.user).catch(() => setUser(buildUser(session.user, null)));
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login: setUser,
      logout: async () => { await supabase.auth.signOut(); setUser(null); },
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
