import { useLanguage } from "@/contexts/LanguageContext";
import { CheckCircle2, Upload, Zap, BarChart3 } from "lucide-react";

const content = {
  en: {
    title: "How Nexus Works",
    subtitle: "4 simple steps to settlement",
    steps: [
      {
        icon: Upload,
        number: "1",
        title: "File Your Claim",
        description: "Tell us what happened. Upload photos and documents in minutes using the mobile app.",
      },
      {
        icon: Zap,
        number: "2",
        title: "AI-Powered Review",
        description: "Our AI instantly verifies your claim using the FNOL chat, extracting key details conversationally.",
      },
      {
        icon: CheckCircle2,
        number: "3",
        title: "Real-Time Tracking",
        description: "Watch your claim progress through 7 stages. Know your surveyor's ETA, get instant updates.",
      },
      {
        icon: BarChart3,
        number: "4",
        title: "Settlement & Payment",
        description: "Claim approved? Get the decision explained in plain language. Payment to your UPI account instantly.",
      },
    ],
  },
  hi: {
    title: "नेक्सस कैसे काम करता है",
    subtitle: "निपटान के लिए 4 सरल चरण",
    steps: [
      {
        icon: Upload,
        number: "1",
        title: "अपना दावा दाखिल करें",
        description: "हमें बताएं कि क्या हुआ। मोबाइल ऐप का उपयोग करके कुछ मिनटों में फ़ोटो और दस्तावेज़ अपलोड करें।",
      },
      {
        icon: Zap,
        number: "2",
        title: "AI-संचालित समीक्षा",
        description: "हमारा AI तुरंत FNOL चैट का उपयोग करके आपके दावे को सत्यापित करता है।",
      },
      {
        icon: CheckCircle2,
        number: "3",
        title: "रीयल-टाइम ट्रैकिंग",
        description: "अपने दावे की प्रगति को 7 चरणों के माध्यम से देखें। सर्वेक्षक का ETA जानें।",
      },
      {
        icon: BarChart3,
        number: "4",
        title: "निपटान और भुगतान",
        description: "दावा स्वीकृत? निर्णय सादे भाषा में समझाया गया। तुरंत UPI को भुगतान।",
      },
    ],
  },
};

const HowItWorksSection = () => {
  const { lang } = useLanguage();
  const t = content[lang];

  return (
    <section className="py-20 px-4 lg:px-8 bg-white" id="how-it-works">
      <div className="container mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl lg:text-5xl font-display font-bold mb-4 text-foreground">
            {t.title}
          </h2>
          <p className="text-lg text-muted-foreground">{t.subtitle}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {t.steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="relative">
                {/* Connecting line */}
                {i < t.steps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-[50%] w-full h-px bg-gradient-to-r from-primary/30 to-transparent" />
                )}

                <div className="relative bg-white rounded-lg border border-border p-8 hover:shadow-lg transition-all">
                  {/* Step number circle */}
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6 border-2 border-primary/20">
                    <Icon className="w-7 h-7 text-primary" />
                  </div>

                  <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
