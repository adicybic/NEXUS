import { useLanguage } from "@/contexts/LanguageContext";
import { Upload, Zap, CheckCircle2, BarChart3, ArrowRight, ShieldCheck, CreditCard, Sparkles } from "lucide-react";
import { motion } from "motion/react";

const content = {
  en: {
    title: "How Nexus Works",
    subtitle: "The frictionless journey from accident to settlement",
    steps: [
      {
        icon: Upload,
        title: "Swift Intake",
        description: "Upload 360° photos and voice notes. Our AI processes evidence in milliseconds.",
        accent: "from-blue-500 to-cyan-400"
      },
      {
        icon: Zap,
        title: "AI Analysis",
        description: "FNOL-AI extracts damage details conversationally, bypassing hours of manual entry.",
        accent: "from-teal-500 to-emerald-400"
      },
      {
        icon: ShieldCheck,
        title: "Transparent Review",
        description: "Your claim moves through a 7-stage verifiable process with live surveyor tracking.",
        accent: "from-indigo-500 to-purple-400"
      },
      {
        icon: CreditCard,
        title: "Instant Payout",
        description: "Once approved, funds are disbursed via UPI instantly to your linked bank account.",
        accent: "from-pink-500 to-rose-400"
      },
    ],
  },
  hi: {
    title: "नेक्सस कैसे काम करता है",
    subtitle: "दुर्घटना से निपटान तक की सहज यात्रा",
    steps: [
      {
        icon: Upload,
        title: "त्वरित सेवन",
        description: "360° फोटो और वॉयस नोट्स अपलोड करें। हमारा AI मिलीसेकंड में साक्ष्य संसाधित करता है।",
        accent: "from-blue-500 to-cyan-400"
      },
      {
        icon: Zap,
        title: "AI विश्लेषण",
        description: "FNOL-AI बातचीत के माध्यम से क्षति विवरण निकालता है।",
        accent: "from-teal-500 to-emerald-400"
      },
      {
        icon: ShieldCheck,
        title: "पारदर्शी समीक्षा",
        description: "आपका दावा लाइव सर्वेक्षक ट्रैकिंग के साथ 7-चरण की प्रक्रिया से गुजरता है।",
        accent: "from-indigo-500 to-purple-400"
      },
      {
        icon: CreditCard,
        title: "तुरुंत भुगतान",
        description: "मंजूरी मिलने के बाद, धनराशि तुरंत आपके लिंक किए गए बैंक खाते में वितरित कर दी जाती है।",
        accent: "from-pink-500 to-rose-400"
      },
    ],
  },
};

const HowItWorksSection = () => {
  const { lang } = useLanguage();
  const t = content[lang as keyof typeof content] || content.en;

  return (
    <section className="relative py-24 lg:py-40 bg-white overflow-hidden" id="how-it-works">
      {/* Background Decorative Grids */}
      <div className="absolute inset-0 -z-10 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col lg:flex-row justify-between items-end mb-20 gap-8">
           <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-2xl"
           >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-100 mb-4">
                 <Sparkles className="w-4 h-4 text-teal-600" />
                 <span className="text-xs font-bold text-teal-700 uppercase tracking-widest">{lang === 'en' ? "The Process" : "प्रक्रिया"}</span>
              </div>
              <h2 className="text-4xl lg:text-6xl font-black text-zinc-950 font-display leading-[1.1] mb-6">
                 {t.title}
              </h2>
              <p className="text-xl text-zinc-600 font-medium leading-relaxed">
                 {t.subtitle}
              </p>
           </motion.div>
           
           <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
              className="hidden lg:block pb-2"
           >
              <div className="flex items-center gap-4 text-zinc-400 font-semibold uppercase tracking-widest text-sm">
                 <span>Step 01</span>
                 <div className="w-12 h-px bg-zinc-200" />
                 <span>Step 04</span>
              </div>
           </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 relative">
          {t.steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.15, ease: [0.21, 0.47, 0.32, 0.98] }}
                className="group relative h-full"
              >
                {/* Horizontal Connector Line (Large Screens) */}
                {i < t.steps.length - 1 && (
                   <div className="hidden lg:block absolute top-[2.75rem] left-[calc(50%+2rem)] w-full h-[2px] bg-zinc-100 z-0 overflow-hidden">
                      <motion.div 
                         initial={{ x: '-100%' }}
                         whileInView={{ x: '100%' }}
                         viewport={{ once: true }}
                         transition={{ duration: 2, delay: i * 0.3, repeat: Infinity, repeatDelay: 1 }}
                         className={`w-full h-full bg-gradient-to-r from-transparent via-teal-500 to-transparent`}
                      />
                   </div>
                )}

                <div className="relative z-10 bg-white hover:bg-zinc-50 border border-zinc-200 p-8 rounded-[2rem] transition-all duration-500 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] h-full flex flex-col items-center text-center">
                   
                   {/* Step Circle */}
                   <div className={`relative w-20 h-20 rounded-3xl bg-gradient-to-br ${step.accent} p-[1px] mb-8 group-hover:scale-110 transition-transform duration-500 shadow-lg shadow-teal-500/10`}>
                      <div className="w-full h-full rounded-[calc(1.5rem-1px)] bg-white flex items-center justify-center">
                         <Icon className="w-8 h-8 text-zinc-900" />
                      </div>
                      
                      {/* Step Number Badge */}
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-zinc-950 text-white flex items-center justify-center text-xs font-bold border-2 border-white">
                         0{i + 1}
                      </div>
                   </div>

                   <h3 className="text-xl font-black text-zinc-950 mb-4 group-hover:text-teal-600 transition-colors">
                      {step.title}
                   </h3>
                   <p className="text-zinc-500 font-medium leading-relaxed text-sm">
                      {step.description}
                   </p>
                   
                   {/* Decorative detail */}
                   <div className="mt-auto pt-8 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight className="w-5 h-5 text-teal-500 mx-auto" />
                   </div>
                </div>
              </motion.div>
            );
          })}
        </div>
        
        {/* Video Display */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-16 rounded-[2rem] overflow-hidden border border-zinc-200 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] bg-zinc-950"
        >
          <div className="relative w-full aspect-video">
            <video
              className="w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster="/image.jpg"
            >
              <source src="/video3.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-6 left-8">
              <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-1">Live Demo</p>
              <p className="text-white font-black text-lg">{lang === 'en' ? 'Claim & Fraud Detection in Action' : 'दावा और धोखाधड़ी पहचान प्रक्रिया'}</p>
            </div>
          </div>
        </motion.div>

        {/* Visual Background Element */}
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-teal-50 rounded-full blur-[100px] opacity-40 -z-10" />
      </div>
    </section>
  );
};

export default HowItWorksSection;

