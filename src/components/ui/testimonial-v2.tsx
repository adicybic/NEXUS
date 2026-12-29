import React from "react";
import { motion } from "framer-motion";

interface Testimonial {
  text: string;
  image: string;
  name: string;
  role: string;
}

const testimonials: Testimonial[] = [
  {
    text: "गाड़ी का एक्सीडेंट हुआ, सर्वेयर 15 दिन नहीं आया। NEXUS पर सब कुछ 2 दिन में हो गया। पैसे सीधे अकाउंट में आ गये।",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150",
    name: "Rajesh Kulkarni",
    role: "Own Damage Claim — Pune, MH",
  },
  {
    text: "I uploaded my FIR and photos at 9 PM. By next morning, the AI had already assessed the damage and sent me a settlement figure. No calls, no waiting.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150&h=150",
    name: "Amit Sharma",
    role: "Third-Party Claim — Delhi, DL",
  },
  {
    text: "मेरी बाइक चोरी हो गई थी। पहले इंश्योरेंस कंपनी ने 3 महीने लगाए। NEXUS से 6 दिन में क्लेम सेटल हो गया।",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150",
    name: "Suresh Yadav",
    role: "Theft Claim — Jaipur, RJ",
  },
  {
    text: "The live tracking feature is a game changer. I knew exactly where my claim was at every step — no more calling the insurer 10 times a day.",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150",
    name: "Priya Nair",
    role: "Comprehensive Claim — Kochi, KL",
  },
  {
    text: "As a fleet owner with 12 vehicles, managing claims was a nightmare. NEXUS handles everything in one dashboard. Saved us lakhs in delays.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150",
    name: "Meena Agarwal",
    role: "Fleet Manager — Surat, GJ",
  },
  {
    text: "पहले क्लेम फॉर्म भरने में ही डर लगता था। NEXUS का guided process इतना simple है कि मेरी माँ ने खुद फाइल किया।",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150",
    name: "Kavita Desai",
    role: "Own Damage Claim — Nagpur, MH",
  },
  {
    text: "The AI review caught a discrepancy in my policy that would have reduced my payout. NEXUS actually fought for the correct amount on my behalf.",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150&h=150",
    name: "Vikram Singh",
    role: "Comprehensive Claim — Chandigarh, PB",
  },
  {
    text: "48 घंटे में ₹1.2 लाख का सेटलमेंट। यह पहले सोच भी नहीं सकते थे। NEXUS ने सच में insurance को आसान बना दिया।",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150&h=150",
    name: "Rohit Mehta",
    role: "Own Damage Claim — Ahmedabad, GJ",
  },
  {
    text: "I was skeptical about AI handling my claim, but the surveyor approval came within 18 hours. Transparent, fast, and no hidden deductions.",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150&h=150",
    name: "Ananya Krishnan",
    role: "Third-Party Claim — Chennai, TN",
  },
];

const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

const TestimonialsColumn = ({
  className,
  testimonials,
  duration = 10,
}: {
  className?: string;
  testimonials: Testimonial[];
  duration?: number;
}) => (
  <div className={className}>
    <motion.ul
      animate={{ translateY: "-50%" }}
      transition={{ duration, repeat: Infinity, ease: "linear", repeatType: "loop" }}
      className="flex flex-col gap-6 pb-6 list-none m-0 p-0"
    >
      {[...Array(2)].map((_, index) => (
        <React.Fragment key={index}>
          {testimonials.map(({ text, image, name, role }, i) => (
            <motion.li
              key={`${index}-${i}`}
              aria-hidden={index === 1 ? "true" : "false"}
              whileHover={{
                scale: 1.03,
                y: -8,
                transition: { type: "spring", stiffness: 400, damping: 17 },
              }}
              className="p-8 rounded-3xl border border-border shadow-sm max-w-xs w-full bg-card cursor-default select-none"
            >
              <blockquote className="m-0 p-0">
                <p className="text-muted-foreground leading-relaxed font-normal m-0 text-sm">
                  {text}
                </p>
                <footer className="flex items-center gap-3 mt-5">
                  <img
                    width={40}
                    height={40}
                    src={image}
                    alt={`Avatar of ${name}`}
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-border"
                  />
                  <div className="flex flex-col">
                    <cite className="font-semibold not-italic tracking-tight leading-5 text-foreground text-sm">
                      {name}
                    </cite>
                    <span className="text-xs leading-5 tracking-tight text-muted-foreground mt-0.5">
                      {role}
                    </span>
                  </div>
                </footer>
              </blockquote>
            </motion.li>
          ))}
        </React.Fragment>
      ))}
    </motion.ul>
  </div>
);

export default function TestimonialV2() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="py-16 md:py-24 relative overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="container px-4 mx-auto"
      >
        <div className="flex flex-col items-center max-w-[540px] mx-auto mb-14 text-center">
          <div className="border border-border py-1 px-4 rounded-full text-xs font-semibold tracking-wide uppercase text-muted-foreground bg-muted/50 mb-5">
            Real Claimants
          </div>
          <h2 id="testimonials-heading" className="font-display text-3xl md:text-4xl font-bold text-primary tracking-tight">
            What claimants say about NEXUS
          </h2>
          <p className="mt-4 text-muted-foreground text-base leading-relaxed">
            Thousands of vehicle owners across India have settled claims faster, fairer, and without the usual chaos.
          </p>
        </div>

        <div
          className="flex justify-center gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)] max-h-[740px] overflow-hidden"
          role="region"
          aria-label="Scrolling Testimonials"
        >
          <TestimonialsColumn testimonials={firstColumn} duration={18} />
          <TestimonialsColumn testimonials={secondColumn} className="hidden md:block" duration={22} />
          <TestimonialsColumn testimonials={thirdColumn} className="hidden lg:block" duration={20} />
        </div>
      </motion.div>
    </section>
  );
}
