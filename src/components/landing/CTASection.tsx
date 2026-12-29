import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, ShieldCheck, Zap, Star } from "lucide-react";
import { motion } from "motion/react";

const content = {
  en: {
    title: "Ready to experience the future of insurance?",
    subtitle: "Join 50,000+ Indians who have already switched to a faster, fairer AI-powered claims process.",
    primaryCTA: "Start Your Claim Now",
    secondaryCTA: "Explore Our Policies",
    guarantee: "IRDAI Regulated • 24/7 Support • Zero Hidden Fees"
  },
  hi: {
    title: "क्या आप बीमा के भविष्य का अनुभव करने के लिए तैयार हैं?",
    subtitle: "उन 50,000+ भारतीयों में शामिल हों जो पहले से ही तेज़, निष्पक्ष AI-संचालित दावों की प्रक्रिया पर स्विच कर चुके हैं।",
    primaryCTA: "अपना दावा शुरू करें",
    secondaryCTA: "हमारी नीतियां देखें",
    guarantee: "IRDAI विनियमित • 24/7 समर्थन • शून्य छिपी हुई फीस"
  },
};

const CTASection = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const t = content[lang as keyof typeof content] || content.en;

  return (
    <section className="relative py-24 lg:py-40 px-4 overflow-hidden bg-white">
      <div className="container mx-auto max-w-7xl">
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           whileInView={{ opacity: 1, scale: 1 }}
           viewport={{ once: true }}
           transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
           className="relative overflow-hidden rounded-[3rem] bg-zinc-950 p-8 lg:p-24 text-center border border-zinc-800 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]"
        >
           {/* Cinematic Background Visuals */}
           <div className="absolute inset-0 -z-10 pointer-events-none">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(20,184,166,0.15),transparent)]" />
              <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_100%,rgba(99,102,241,0.15),transparent)]" />
              
              {/* Animated particles abstraction */}
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
           </div>

           {/* Video Box */}
           <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 aspect-video max-w-3xl mx-auto mb-10"
           >
              <video
                className="w-full h-full object-cover opacity-90"
                autoPlay
                muted
                loop
                playsInline
              >
                <source src="/video2.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/50 to-transparent pointer-events-none" />
           </motion.div>

           <div className="max-w-4xl mx-auto space-y-10 relative z-10">
              <motion.div
                 initial={{ opacity: 0, y: 10 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md"
              >
                 <Sparkles className="w-4 h-4 text-teal-400" />
                 <span className="text-xs font-black text-white uppercase tracking-[0.2em]">{lang === 'en' ? "Get Started" : "शुरू करें"}</span>
              </motion.div>

              <h2 className="text-4xl lg:text-7xl font-black text-white font-display leading-[1.05] tracking-tight">
                 {t.title}
              </h2>
              
              <p className="text-xl text-zinc-400 font-medium leading-relaxed max-w-2xl mx-auto">
                 {t.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
                 <Button
                    size="lg"
                    className="h-16 px-10 text-lg font-black text-zinc-950 bg-white hover:bg-teal-400 rounded-2xl shadow-[0_20px_40px_rgba(255,255,255,0.1)] transition-all hover:scale-105 active:scale-95 group"
                    onClick={() => navigate("/login")}
                 >
                    {t.primaryCTA}
                    <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                 </Button>
                 
                 <Button
                    size="lg"
                    variant="outline"
                    className="h-16 px-10 text-lg font-black text-white border-zinc-700 bg-transparent hover:bg-white/5 rounded-2xl transition-all"
                 >
                    {t.secondaryCTA}
                 </Button>
              </div>

              {/* Trust bar */}
              <div className="pt-12 border-t border-white/5 flex flex-wrap justify-center items-center gap-6 lg:gap-12 opacity-50">
                 <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-white" />
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">IRDAI Regulated</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-white" />
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">Instant Payouts</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-white" />
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">4.9/5 Rating</span>
                 </div>
              </div>
           </div>
           
           {/* Abstract Floating Elements */}
           <motion.div 
              animate={{ y: [-20, 20, -20], rotate: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
              className="absolute -top-10 -left-10 w-40 h-40 bg-teal-500/20 rounded-full blur-[60px]"
           />
           <motion.div 
              animate={{ y: [20, -20, 20], rotate: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
              className="absolute -bottom-10 -right-10 w-60 h-60 bg-indigo-500/20 rounded-full blur-[80px]"
           />
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
