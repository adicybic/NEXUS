import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Play, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

const content = {
  en: {
    headline: "Fast, Fair, Frictionless Insurance Claims",
    subline: "From accident to settlement in days, not months. AI-powered claim processing built for every Indian.",
  },
  hi: {
    headline: "तेज़, न्यायसंगत, सहज बीमा दावे",
    subline: "दुर्घटना से निपटान तक कुछ दिनों में, महीनों में नहीं। हर भारतीय के लिए बना AI-संचालित दावा प्रसंस्करण।",
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (custom: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay: custom * 0.15, ease: [0.21, 0.47, 0.32, 0.98] }
  })
};

const HeroSection = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const t = content[lang as keyof typeof content] || content.en;

  return (
    <section className="relative min-h-[100vh] flex items-center justify-center pt-24 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#fafafa]">
      {/* Animated Gradients Background */}
      <div className="absolute top-0 left-0 w-full h-[100vh] overflow-hidden -z-10 bg-white pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[70%] bg-gradient-to-br from-[#E0F7FA]/80 to-[#B2EBF2]/40 rounded-full blur-[120px] mix-blend-multiply opacity-70 animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute top-[20%] -right-[15%] w-[60%] h-[80%] bg-gradient-to-tl from-[#E8EAF6]/80 to-[#C5CAE9]/40 rounded-full blur-[140px] mix-blend-multiply opacity-60 animate-pulse" style={{ animationDuration: '10s' }} />
        <div className="absolute -bottom-[20%] left-[20%] w-[40%] h-[60%] bg-gradient-to-tr from-[#FFF8E1]/80 to-[#FFECB3]/40 rounded-full blur-[100px] mix-blend-multiply opacity-50 animate-pulse" style={{ animationDuration: '12s' }} />
      </div>

      <div className="container mx-auto max-w-7xl relative z-10 w-full">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-10 items-center">
          
          {/* Left Hero Content */}
          <div className="space-y-8 relative z-20 xl:pr-10 pt-10">
            {/* Typography */}
            <motion.div custom={1} initial="hidden" animate="visible" variants={fadeUp} className="space-y-6">
              <h1 className="text-5xl sm:text-6xl lg:text-[4.5rem] font-black leading-[1.05] tracking-tight font-display">
                {t.headline.split(' ').map((word, i, arr) => (
                  <span key={i} className={i >= arr.length - 2 ? "text-transparent bg-clip-text bg-gradient-to-br from-blue-600 to-zinc-900" : "text-zinc-950"}>
                    {word}{' '}
                  </span>
                ))}
              </h1>
              <p className="text-lg sm:text-xl text-zinc-600 leading-relaxed font-medium max-w-xl">
                {t.subline}
              </p>
            </motion.div>

            {/* Action Buttons */}
            <motion.div custom={2} initial="hidden" animate="visible" variants={fadeUp} className="flex flex-col sm:flex-row gap-4 pt-2">
              <Button
                size="lg"
                className="h-14 px-8 text-base font-semibold text-white bg-zinc-950 border border-zinc-800 hover:bg-zinc-900 rounded-full shadow-[0_0_40px_-10px_rgba(0,0,0,0.4)] transition-all hover:scale-[1.02] active:scale-95 group relative overflow-hidden"
                onClick={() => navigate("/login")}
              >
                <span className="relative z-10 flex items-center gap-2">
                  {lang === "en" ? "Start Claim Journey" : "दावा शुरू करें"}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-14 px-8 text-base font-semibold bg-white/50 backdrop-blur-md hover:bg-white/80 border-black/10 rounded-full transition-all hover:scale-[1.02] active:scale-95 group"
              >
                <Play className="w-5 h-5 mr-2 fill-zinc-950 group-hover:text-blue-600 transition-colors" />
                {lang === "en" ? "Watch Demo" : "डेमो देखें"}
              </Button>
            </motion.div>
          </div>

          {/* Right Image Composition */}
          <motion.div 
            custom={2} initial="hidden" animate="visible" variants={fadeUp}
            className="relative lg:h-[650px] w-full max-w-[600px] mx-auto lg:ml-auto"
          >
            <div className="relative w-full aspect-[4/5] lg:aspect-auto lg:h-full rounded-[2.5rem] bg-white/40 border border-zinc-200 shadow-[0_30px_100px_-20px_rgba(0,0,0,0.12)] p-4 backdrop-blur-2xl">
              <div className="relative w-full h-full rounded-[2rem] overflow-hidden shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)]">
                <img 
                  src="/image.jpg" 
                  alt="Modern claim processing" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/30 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shadow-xl">
                     <div className="flex -space-x-3 mb-3">
                        {[1,2,3,4].map((i) => (
                           <img key={i} src={`https://i.pravatar.cc/100?img=${i+10}`} className="w-10 h-10 rounded-full border-2 border-zinc-800" alt="User" />
                        ))}
                     </div>
                     <p className="text-white text-sm font-medium">Join 50K+ trusted users</p>
                  </div>
                  <div className="h-14 w-14 rounded-full bg-zinc-950 text-white flex items-center justify-center shadow-lg cursor-pointer hover:scale-110 transition-transform border border-zinc-700">
                     <ChevronRight className="w-6 h-6 ml-0.5" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      
    </section>
  );
};

export default HeroSection;
