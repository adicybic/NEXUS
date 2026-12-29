import { useLanguage } from "@/contexts/LanguageContext";
import { Languages, MapPin, Link2, FileText, HeartHandshake, Lightbulb, Sparkles, ShieldCheck, Zap, ArrowRight, Bot, Fingerprint } from "lucide-react";
import { motion } from "motion/react";

const content = {
  en: {
    badge: "Built for India",
    title: "Intelligence in Every Detail",
    subtitle: "Advanced features designed specifically for the Indian claimant's unique journey.",
    features: [
      {
        icon: Bot,
        title: "Vernacular AI",
        desc: "File claims in Hindi, English, or 10+ regional dialects. Our AI understands cultural nuances.",
      },
      {
        icon: Fingerprint,
        title: "Tamper-Proof Data",
        desc: "Every detail is cryptographically hashed, ensuring 100% auditability and trust.",
      },
      {
        icon: MapPin,
        title: "Live GPS Oversight",
        desc: "Track your claim and your assigned surveyor's location in real-time, just like a ride-share.",
      },
      {
        icon: FileText,
        title: "Plain-Language Engine",
        desc: "No more insurance jargon. Get every decision explained in clear, actionable human language.",
      },
      {
        icon: HeartHandshake,
        title: "Priority Pathways",
        desc: "Expedited processing for senior citizens, frontline workers, and vulnerable demographics.",
      },
      {
        icon: Lightbulb,
        title: "One-Tap Escalation",
        desc: "Direct integration with IRDAI Bima Bharosa if you're not satisfied with the decision.",
      },
    ],
  },
  hi: {
    badge: "भारत के लिए निर्मित",
    title: "हर विवरण में बुद्धिमत्ता",
    subtitle: "भारतीय दावेदार की अनूठी यात्रा के लिए विशेष रूप से डिज़ाइन की गई उन्नत सुविधाएँ।",
    features: [
      {
        icon: Bot,
        title: "स्थानीय AI",
        desc: "हिंदी, अंग्रेजी या 10+ क्षेत्रीय बोलियों में दावे दाखिल करें।",
      },
      {
        icon: Fingerprint,
        title: "टैम्पर-प्रूफ डेटा",
        desc: "हर विवरण सुरक्षित और सत्यापित है।",
      },
      {
        icon: MapPin,
        title: "लाइव GPS ओवरसाइट",
        desc: "अपने दावे और सर्वेक्षक के स्थान को रीयल-टाइम में ट्रैक करें।",
      },
      {
        icon: FileText,
        title: "सादा-भाषा इंजन",
        desc: "कोई और बीमा शब्दजाल नहीं। स्पष्ट भाषा में निर्णय समझें।",
      },
      {
        icon: HeartHandshake,
        title: "प्राथमिकता रास्ते",
        desc: "वरिष्ठ नागरिकों और कमजोर वर्गों के लिए तेजी से प्रसंस्करण।",
      },
      {
        icon: Lightbulb,
        title: "वन-टैप एस्केलेशन",
        desc: "यदि आप संतुष्ट नहीं हैं, तो सीधे IRDAI से संपर्क करें।",
      },
    ],
  },
};

const FeaturesSection = () => {
  const { lang } = useLanguage();
  const t = content[lang as keyof typeof content] || content.en;

  return (
    <section id="features" className="py-24 lg:py-40 bg-white relative overflow-hidden">
      {/* Exquisite Background Decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10">
         <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50 rounded-full blur-[100px] opacity-40 translate-x-1/2 -translate-y-1/2" />
         <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-50 rounded-full blur-[100px] opacity-40 -translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col items-center text-center mb-20">
           <motion.div 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 text-white mb-6"
           >
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">{t.badge}</span>
           </motion.div>
           
           <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl lg:text-6xl font-black text-zinc-950 font-display leading-[1.1] mb-6"
           >
              {t.title}
           </motion.h2>
           
           <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-xl text-zinc-500 font-medium max-w-2xl"
           >
              {t.subtitle}
           </motion.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t.features.map((f, index) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="group relative"
              >
                <div className="h-full bg-white border border-zinc-100 p-10 rounded-[2.5rem] transition-all duration-500 hover:border-zinc-950/10 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.06)] relative overflow-hidden group-hover:-translate-y-2">
                   
                   {/* Card Grainy Background Detail */}
                   <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/natural-paper.png")' }} />
                   
                   {/* Icon Container */}
                   <div className="w-16 h-16 rounded-2xl bg-zinc-50 flex items-center justify-center mb-8 group-hover:bg-zinc-950 transition-colors duration-500">
                      <Icon className="w-8 h-8 text-zinc-900 group-hover:text-white transition-colors duration-500" />
                   </div>

                   <h4 className="text-2xl font-black text-zinc-950 mb-4 tracking-tight">
                      {f.title}
                   </h4>
                   <p className="text-zinc-500 font-medium leading-relaxed">
                      {f.desc}
                   </p>
                   
                   {/* Bottom Indicator */}
                   <div className="absolute bottom-0 left-10 right-10 h-[2px] bg-zinc-100 group-hover:bg-teal-500 transition-colors duration-500 overflow-hidden">
                      <motion.div 
                         initial={{ x: '-100%' }}
                         whileHover={{ x: '0%' }}
                         className="w-full h-full bg-teal-500"
                      />
                   </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;

