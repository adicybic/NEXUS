import { useLanguage } from "@/contexts/LanguageContext";
import { Mail, Phone, MapPin } from "lucide-react";
import { motion } from "motion/react";

const content = {
  en: {
    about: "Nexus reimagines insurance claims for Indian claimants. Fast. Fair. Transparent.",
    links: [
      { title: "How It Works", href: "#how-it-works" },
      { title: "Features", href: "#features" },
      { title: "For Insurers", href: "#trust" },
      { title: "File a Claim", href: "#cta" },
    ],
    legal: [
      { title: "Privacy Policy", href: "#" },
      { title: "Terms of Service", href: "#" },
      { title: "Contact Us", href: "#" },
    ],
    contact: "Contact: support@nexus.in | +91 1800-NEXUS-01",
    registerDetails: "IRDAI Registration No. IRDA/INT/2024/NEXUS-001",
  },
  hi: {
    about: "नेक्सस भारतीय दावेदारों के लिए बीमा दावों को फिर से परिभाषित करता है।",
    links: [
      { title: "कैसे काम करता है", href: "#how-it-works" },
      { title: "फीचर्स", href: "#features" },
      { title: "बीमाकर्ताओं के लिए", href: "#trust" },
      { title: "दावा दाखिल करें", href: "#cta" },
    ],
    legal: [
      { title: "गोपनीयता नीति", href: "#" },
      { title: "सेवा की शर्तें", href: "#" },
      { title: "हमसे संपर्क करें", href: "#" },
    ],
    contact: "संपर्क: support@nexus.in | +91 1800-NEXUS-01",
    registerDetails: "IRDAI पंजीकरण संख्या IRDA/INT/2024/NEXUS-001",
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const columnVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const Footer = () => {
  const { lang, toggle } = useLanguage();
  const t = content[lang];

  return (
    <footer className="bg-gradient-to-b from-white to-secondary/5 border-t border-border">
      {/* Main footer */}
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <motion.div
          className="grid md:grid-cols-4 gap-12 mb-12"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "0px 0px -50px 0px" }}
        >
          {/* Brand */}
          <motion.div variants={columnVariants} className="space-y-4">
            <a href="#" className="font-display text-2xl font-bold text-primary block">
              NEXUS
            </a>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {t.about}
            </p>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={columnVariants}>
            <h3 className="font-semibold text-foreground mb-4">Quick Links</h3>
            <ul className="space-y-3">
              {t.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Legal */}
          <motion.div variants={columnVariants}>
            <h3 className="font-semibold text-foreground mb-4">Legal</h3>
            <ul className="space-y-3">
              {t.legal.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div variants={columnVariants}>
            <h3 className="font-semibold text-foreground mb-4">
              {lang === "en" ? "Contact" : "संपर्क"}
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2 text-muted-foreground">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
                <a href="mailto:support@nexus.in" className="hover:text-primary transition-colors">
                  support@nexus.in
                </a>
              </li>
              <li className="flex items-start gap-2 text-muted-foreground">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
                <a href="tel:+911800093987" className="hover:text-primary transition-colors">
                  +91 1800-093-987
                </a>
              </li>
            </ul>
          </motion.div>
        </motion.div>

        {/* Divider */}
        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          {/* Company info */}
          <div className="text-xs text-muted-foreground space-y-1">
            <p>{t.registerDetails}</p>
            <p>{lang === "en" ? "Grievance Officer" : "शिकायत अधिकारी"}: Anil Sharma — grievance@nexus.in</p>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            <button
              onClick={toggle}
              className="text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              {lang === "en" ? "हिंदी में देखें" : "View in English"}
            </button>
            <div className="text-xs text-muted-foreground ml-auto">
              © {new Date().getFullYear()} NEXUS Technologies
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
