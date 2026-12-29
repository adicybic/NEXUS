import { useEffect, useRef, useState } from "react";
import { Shield, Lock, Scale, Award, CheckCircle2, Zap, ShieldCheck, LockIcon, Globe, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

const stats = [
  { base: 50, prefix: "", suffix: "K+", label: "Claims Processed", decimals: 0, tickAmount: 100, tickInterval: 3000 },
  { base: 48, prefix: "", suffix: "h", label: "Avg. Settlement", decimals: 0, tickAmount: 0, tickInterval: 3000 },
  { base: 4.9, prefix: "", suffix: "★", label: "Claimant Rating", decimals: 1, tickAmount: 0, tickInterval: 3000 },
];

const features = [
  { icon: ShieldCheck, title: "IRDAI Certified", desc: "Regulated insurance intermediary platform." },
  { icon: LockIcon, title: "ISO 27001", desc: "Enterprise-grade data security standards." },
  { icon: ShieldAlert, title: "Fair-AI Engine", desc: "Ethical, unbiased claim decision algorithms." },
  { icon: Globe, title: "SOC2 Type II", desc: "Consistently verified privacy controls." },
];

function useLiveCounter(base: number, decimals: number, trigger: boolean, tickAmount: number, tickInterval: number) {
  const [val, setVal] = useState(0);
  const settled = useRef(false);

  useEffect(() => {
    if (!trigger) return;

    let start = 0;
    const step = base / 50;
    const countUp = setInterval(() => {
      start += step;
      if (start >= base) {
        setVal(base);
        clearInterval(countUp);
        settled.current = true;
      } else {
        setVal(parseFloat(start.toFixed(decimals)));
      }
    }, 25);

    return () => clearInterval(countUp);
  }, [trigger, base, decimals]);

  useEffect(() => {
    if (!trigger || tickAmount === 0) return;

    const live = setInterval(() => {
      if (!settled.current) return;
      setVal((prev) => parseFloat((prev + tickAmount).toFixed(decimals)));
    }, tickInterval);

    return () => clearInterval(live);
  }, [trigger, tickAmount, tickInterval, decimals]);

  return val;
}

const StatItem = ({ s, i, visible }: { s: typeof stats[0], i: number, visible: boolean }) => {
  const count = useLiveCounter(s.base, s.decimals, visible, s.tickAmount, s.tickInterval);
  return (
    <motion.div 
       initial={{ opacity: 0, y: 20 }}
       whileInView={{ opacity: 1, y: 0 }}
       viewport={{ once: true }}
       transition={{ delay: i * 0.1 }}
       className="flex flex-col items-center md:items-start"
    >
      <div className="flex items-baseline gap-1 mb-2">
        <span className="text-6xl lg:text-8xl font-black text-zinc-950 tracking-tighter">
          {s.prefix}{count}{s.suffix}
        </span>
        {s.tickAmount > 0 && (
           <div className="relative mb-4">
              <Zap className="w-5 h-5 text-teal-400 animate-pulse absolute -top-10 -right-2" />
           </div>
        )}
      </div>
      <div className="text-zinc-500 font-bold uppercase tracking-[0.2em] text-xs">
         {s.label}
      </div>
      
      {/* Visual indicator bar */}
      <div className="w-12 h-1 bg-zinc-950 mt-6" />
    </motion.div>
  );
};

const TrustSection = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="trust" className="py-24 lg:py-40 bg-zinc-50 relative overflow-hidden" ref={ref}>
      <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-zinc-100 to-transparent -z-10" />
      
      <div className="container mx-auto px-4 max-w-7xl">

        {/* The Security Vault (Trust Badges) */}
        <div className="relative group">
           <div className="absolute -inset-4 bg-gradient-to-br from-zinc-200 via-zinc-100 to-zinc-200 rounded-[3rem] blur-2xl opacity-50 -z-10" />
           
           <motion.div
             className="bg-white rounded-[2.5rem] border border-zinc-300 p-8 lg:p-20 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)]"
             initial={{ opacity: 0, scale: 0.98 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true }}
             transition={{ duration: 0.8 }}
           >
             <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-16 gap-8">
                <div className="space-y-4">
                   <h3 className="text-3xl lg:text-4xl font-black text-zinc-950 font-display">
                      Institutional Trust
                   </h3>
                   <p className="text-lg text-zinc-500 font-medium max-w-md">
                      Your data is protected by the same security protocols used by global financial institutions.
                   </p>
                </div>
                
                <div className="flex items-center gap-4">
                   <div className="flex -space-x-3">
                      {[1,2,3].map(i => (
                         <div key={i} className="w-12 h-12 rounded-full bg-zinc-100 border-2 border-white flex items-center justify-center">
                            <Shield className="w-5 h-5 text-zinc-400" />
                         </div>
                      ))}
                   </div>
                   <div className="text-sm font-black text-zinc-900 border-l border-zinc-200 pl-4">
                      TRUSTED BY<br/>
                      <span className="text-teal-600">LEADERS</span>
                   </div>
                </div>
             </div>

             <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {features.map((f, i) => {
                 const Icon = f.icon;
                 return (
                   <motion.div
                     key={f.title}
                     initial={{ opacity: 0, y: 20 }}
                     whileInView={{ opacity: 1, y: 0 }}
                     viewport={{ once: true }}
                     transition={{ delay: 0.2 + i * 0.1 }}
                     className="group/item"
                   >
                     <div className="w-14 h-14 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center justify-center mb-6 group-hover/item:bg-zinc-950 transition-colors duration-500">
                       <Icon className="w-7 h-7 text-zinc-900 group-hover/item:text-white transition-colors duration-500" />
                     </div>
                     <h4 className="font-black text-zinc-950 text-lg mb-2">{f.title}</h4>
                     <p className="text-sm text-zinc-500 font-medium leading-relaxed">{f.desc}</p>
                   </motion.div>
                 );
               })}
             </div>
           </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;

