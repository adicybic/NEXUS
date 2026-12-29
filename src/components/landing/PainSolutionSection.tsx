import { useLanguage } from "@/contexts/LanguageContext";
import { AlertCircle, Clock, Users, FileX, CheckCircle, Zap, ArrowRight, ShieldAlert, BadgeCheck } from "lucide-react";
import { motion } from "motion/react";

const content = {
  en: {
    nightmareTitle: "The Traditional Nightmare",
    nightmareSub: "Why legacy claims fail you every time",
    nexusTitle: "The Nexus Nirvana",
    nexusSub: "A seamless, AI-first claim experience",
    problems: [
      { icon: Clock, title: "3-6 Months Waiting", desc: "Average time to settle a single motor claim." },
      { icon: FileX, title: "Document Hell", desc: "Endless requests for physical paperwork." },
      { icon: Users, title: "Zero Visibility", desc: "No real-time tracking or surveyor updates." },
      { icon: ShieldAlert, title: "Hidden Denials", desc: "Claims rejected without clear reasoning." },
    ],
    solutions: [
      { icon: Zap, title: "48h Settlement", desc: "From filing to payout in less than two days." },
      { icon: BadgeCheck, title: "Smart Uploads", desc: "AI extracts data from photos instantly." },
      { icon: CheckCircle, title: "Live Tracking", desc: "7-stage transparency with surveyor ETA." },
      { icon: BadgeCheck, title: "Plain English", desc: "AI-explained decisions you can trust." },
    ],
  },
  hi: {
    nightmareTitle: "पारंपरिक दुःस्वप्न",
    nightmareSub: "विरासत के दावे हर बार आपको क्यों विफल करते हैं",
    nexusTitle: "नेक्सस निर्वाण",
    nexusSub: "एक निर्बाध, AI-प्रथम दावा अनुभव",
    problems: [
      { icon: Clock, title: "3-6 महीने का इंतजार", desc: "एक मोटर दावे को निपटाने का औसत समय।" },
      { icon: FileX, title: "दस्तावेज़ संकट", desc: "शारीरिक कागजी कार्रवाई के लिए अंतहीन अनुरोध।" },
      { icon: Users, title: "शून्य दृश्यता", desc: "कोई रीयल-टाइम ट्रैकिंग नहीं।" },
      { icon: ShieldAlert, title: "छिपी हुई अस्वीकृति", desc: "बिना स्पष्ट कारण के दावे खारिज।" },
    ],
    solutions: [
      { icon: Zap, title: "48 घंटे में निपटान", desc: "दो दिनों से भी कम समय में भुगतान।" },
      { icon: BadgeCheck, title: "स्मार्ट अपलोड", desc: "AI तुरंत फोटो से डेटा निकालता है।" },
      { icon: CheckCircle, title: "लाइव ट्रैकिंग", desc: "सर्वेक्षक ETA के साथ 7-चरण पारदर्शिता।" },
      { icon: BadgeCheck, title: "सादा भाषा", desc: "AI-समझाए गए निर्णय।" },
    ],
  },
};

const PainSolutionSection = () => {
  const { lang } = useLanguage();
  const t = content[lang as keyof typeof content] || content.en;

  return (
    <section className="relative py-24 lg:py-32 overflow-hidden bg-zinc-950">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-zinc-950 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-1/4 w-[60%] h-[60%] bg-teal-500/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-1/4 w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">
          
          {/* Left: Nightmare Side (The Pain) */}
          <div className="space-y-12">
            <motion.div 
               initial={{ opacity: 0, x: -20 }}
               whileInView={{ opacity: 1, x: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.6 }}
               className="space-y-4"
            >
               <h2 className="text-3xl lg:text-4xl font-black text-zinc-400 font-display uppercase tracking-widest leading-tight">
                  {t.nightmareTitle}
               </h2>
               <p className="text-lg text-zinc-500 font-medium">{t.nightmareSub}</p>
            </motion.div>

            <div className="grid sm:grid-cols-2 gap-6">
              {t.problems.map((problem, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="group relative p-6 rounded-2xl bg-zinc-800/60 border border-zinc-700 hover:border-red-500/40 transition-all duration-500"
                >
                  <div className="w-10 h-10 rounded-lg bg-zinc-700/60 flex items-center justify-center mb-4 group-hover:bg-red-500/10 transition-colors">
                     <problem.icon className="w-5 h-5 text-zinc-500 group-hover:text-red-400 transition-colors" />
                  </div>
                  <h3 className="text-white font-bold mb-2">{problem.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">{problem.desc}</p>
                  
                  {/* Subtle strike-through line decoration */}
                  <div className="absolute top-4 right-4 w-6 h-6 rounded-full border border-zinc-800 flex items-center justify-center text-zinc-700 text-[10px] font-bold group-hover:border-red-500/20 group-hover:text-red-400">
                     ✕
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: Nexus Side (The Nirvana) */}
          <div className="space-y-12 lg:mt-10">
            <motion.div 
               initial={{ opacity: 0, x: 20 }}
               whileInView={{ opacity: 1, x: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.6 }}
               className="space-y-4 lg:text-right"
            >
               <h2 className="text-3xl lg:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-indigo-400 font-display uppercase tracking-widest leading-tight">
                  {t.nexusTitle}
               </h2>
               <p className="text-lg text-zinc-400 font-medium">{t.nexusSub}</p>
            </motion.div>

            <div className="grid sm:grid-cols-2 gap-6">
              {t.solutions.map((sol, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 + 0.2, duration: 0.5 }}
                  className="group relative p-6 rounded-3xl bg-teal-500/10 backdrop-blur-xl border border-teal-500/20 hover:border-teal-400/50 hover:bg-teal-500/15 transition-all duration-500 shadow-[0_20px_50px_rgba(20,184,166,0.08)]"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal-500/25 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(20,184,166,0.2)]">
                     <sol.icon className="w-6 h-6 text-teal-400 group-hover:text-teal-300 transition-colors" />
                  </div>
                  <h3 className="text-white text-lg font-black mb-2">{sol.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed font-medium">{sol.desc}</p>
                  
                  {/* Glowing connector element */}
                  <div className="absolute -top-1 -right-1 w-8 h-8 flex items-center justify-center">
                     <div className="w-2 h-2 rounded-full bg-teal-400 animate-ping opacity-20" />
                     <div className="absolute w-1 h-1 rounded-full bg-teal-400" />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

        </div>

        {/* Powerful Comparison Banner */}
        <motion.div 
           initial={{ opacity: 0, y: 40 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 1, delay: 0.5 }}
           className="mt-20 lg:mt-32 relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 p-8 lg:p-14 text-center"
        >
           <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-20">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-teal-500/20 via-transparent to-transparent" />
           </div>
           
           <div className="max-w-3xl mx-auto space-y-8">
              <h3 className="text-3xl lg:text-5xl font-black text-white leading-tight">
                 {lang === 'en' ? "Stop chasing paperwork, start getting paid." : "कागजी कार्रवाई छोड़ें, भुगतान पाना शुरू करें।"}
              </h3>
              <p className="text-lg text-zinc-400 font-medium">
                 {lang === 'en' 
                    ? "Traditional insurance is designed for the boardrooms. Nexus is designed for you—the person standing by the side of the road." 
                    : "पारंपरिक बीमा बोर्डरूम के लिए डिज़ाइन किया गया है। नेक्सस आपके लिए डिज़ाइन किया गया है।"}
              </p>
              
              <div className="flex flex-wrap justify-center gap-4 lg:gap-12 pt-4">
                 <div className="flex flex-col items-center">
                    <span className="text-4xl font-black text-white">95%</span>
                    <span className="text-xs font-bold text-teal-400 uppercase tracking-widest mt-1">Faster Settlement</span>
                 </div>
                 <div className="flex flex-col items-center">
                    <span className="text-4xl font-black text-white">100%</span>
                    <span className="text-xs font-bold text-teal-400 uppercase tracking-widest mt-1">Digital Journey</span>
                 </div>
                 <div className="flex flex-col items-center">
                    <span className="text-4xl font-black text-white">4.9/5</span>
                    <span className="text-xs font-bold text-teal-400 uppercase tracking-widest mt-1">Claimant Satisfaction</span>
                 </div>
              </div>
           </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PainSolutionSection;

