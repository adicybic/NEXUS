const TestimonialSection = () => (
  <section className="section-light py-16 md:py-24">
    <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
      <div className="border-l-4 border-primary pl-8">
        <blockquote className="font-display text-xl md:text-2xl italic text-primary leading-relaxed mb-4">
          "गाड़ी का एक्सीडेंट हुआ, सर्वेयर 15 दिन नहीं आया। NEXUS पर सब कुछ 2 दिन में हो गया। पैसे सीधे अकाउंट में आ गये।"
        </blockquote>
        <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
          "My car was in an accident and the surveyor didn't come for 15 days. On NEXUS, everything was done in 2 days. The money came directly to my account."
        </p>
        <div>
          <p className="font-semibold text-primary text-sm">Rajesh Kulkarni</p>
          <p className="text-muted-foreground text-xs">Own Damage — Pune, MH</p>
        </div>
      </div>
    </div>
  </section>
);

export default TestimonialSection;
