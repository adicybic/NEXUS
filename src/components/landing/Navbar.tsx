import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { ThemeToggler } from "@/components/ui/theme-toggler";

const Navbar = () => {
  const { lang, toggle } = useLanguage();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "How It Works", href: "#how-it-works" },
    { label: "Features", href: "#features" },
    { label: "For Insurers", href: "#trust" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 bg-background border-b border-primary/10 transition-shadow duration-300 ${
        scrolled ? "shadow-md" : ""
      }`}
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-4 lg:px-8">
        <a href="#" className="font-display text-2xl font-bold tracking-tight text-primary">
          NEXUS
        </a>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {l.label}
            </a>
          ))}
          <button
            onClick={toggle}
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            {lang === "en" ? "EN | हिं" : "हिं | EN"}
          </button>
          <ThemeToggler />
          <Button variant="hero-outline" size="sm" onClick={() => navigate("/login?role=company")}>
            Company Login
          </Button>
          <Button variant="hero" size="sm" onClick={() => navigate("/login?role=user")}>
            File a Claim
          </Button>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-primary" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-background border-t border-primary/10 px-4 pb-4 space-y-3">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-medium text-muted-foreground py-2"
            >
              {l.label}
            </a>
          ))}
          <button onClick={toggle} className="block text-sm font-medium text-muted-foreground py-2">
            {lang === "en" ? "EN | हिं" : "हिं | EN"}
          </button>
          <Button variant="hero-outline" size="sm" className="w-full" onClick={() => { navigate("/login?role=company"); setMobileOpen(false); }}>
            Company Login
          </Button>
          <Button variant="hero" size="sm" className="w-full" onClick={() => { navigate("/login?role=user"); setMobileOpen(false); }}>
            File a Claim
          </Button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
