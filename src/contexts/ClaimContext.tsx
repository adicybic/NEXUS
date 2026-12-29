import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { Claim, Policy } from "@/types";

interface ClaimContextType {
  activeClaim: Partial<Claim> | null;
  activePolicy: Policy | null;
  setActivePolicy: (p: Policy) => void;
  updateClaim: (data: Partial<Claim>) => void;
  resetClaim: () => void;
}

const ClaimContext = createContext<ClaimContextType | null>(null);

export function ClaimProvider({ children }: { children: ReactNode }) {
  const [activeClaim, setActiveClaim] = useState<Partial<Claim> | null>(() => {
    try {
      const saved = localStorage.getItem("activeClaim");
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  const [activePolicy, setActivePolicy] = useState<Policy | null>(() => {
    try {
      const saved = localStorage.getItem("activePolicy");
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  const updateClaim = (data: Partial<Claim>) => {
    setActiveClaim((prev) => {
      const updated = { ...prev, ...data };
      try { localStorage.setItem("activeClaim", JSON.stringify(updated)); } catch {}
      return updated;
    });
  };

  const setActivePolicyWithPersist = (p: Policy) => {
    setActivePolicy(p);
    try { localStorage.setItem("activePolicy", JSON.stringify(p)); } catch {}
  };

  const resetClaim = () => {
    setActiveClaim(null);
    setActivePolicy(null);
    try { localStorage.removeItem("activeClaim"); localStorage.removeItem("activePolicy"); } catch {}
  };

  return (
    <ClaimContext.Provider value={{ activeClaim, activePolicy, setActivePolicy: setActivePolicyWithPersist, updateClaim, resetClaim }}>
      {children}
    </ClaimContext.Provider>
  );
}

export function useClaim() {
  const ctx = useContext(ClaimContext);
  if (!ctx) throw new Error("useClaim must be used within ClaimProvider");
  return ctx;
}
