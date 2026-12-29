import { motion } from "motion/react";
import { useTheme } from "@/contexts/ThemeContext";
import { useEffect, useState } from "react";

export function ThemeSweepOverlay() {
  const { theme } = useTheme();
  const [showSweep, setShowSweep] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    // Trigger sweep animation immediately when theme changes
    setShowSweep(true);
    setAnimationKey(prev => prev + 1);
    
    // Only hide after animation completes
    const timer = setTimeout(() => {
      setShowSweep(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [theme]);

  const isSwitchingToDark = theme === "dark";
  const overlayBgColor = isSwitchingToDark 
    ? "from-slate-950 to-slate-900"
    : "from-white to-slate-50";

  return (
    <>
      {showSweep && (
        <>
          {/* Clean single sweep overlay - no flashing */}
          <motion.div
            key={`sweep-${animationKey}`}
            className={`fixed inset-y-0 pointer-events-none z-[9999] w-72 bg-gradient-to-r ${overlayBgColor}`}
            initial={{ x: "-100vw" }}
            animate={{ x: "100vw" }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            onAnimationComplete={() => setShowSweep(false)}
          />
        </>
      )}
    </>
  );
}
