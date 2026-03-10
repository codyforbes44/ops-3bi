import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion, useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";
import {
  Truck, Package, BarChart3, Zap, ArrowRight, Shield, MapPin, Brain, Gauge, Code2,
  Play, CheckCircle2, Star, ChevronRight, Mail, Twitter, Linkedin, Github,
  Lock, Clock, Users, Globe,
} from "lucide-react";

/* ─── data ─── */
const stats = [
  { value: "50K+", label: "Routes Optimized" },
  { value: "98%", label: "On-Time Rate" },
  { value: "35%", label: "Cost Reduction" },
  { value: "500+", label: "Companies" },
];

const features = [
  { icon: Zap, title: "Route Optimization", desc: "AI algorithms optimize multi-stop routes with real-time traffic and constraints." },
  { icon: MapPin, title: "Real-Time Tracking", desc: "Live GPS tracking with ETA updates and delivery status notifications." },
  { icon: Truck, title: "Fleet Management", desc: "Monitor vehicle health, maintenance schedules, and driver performance." },
  { icon: Brain, title: "AI Predictions", desc: "Predict demand, maintenance needs, and delivery delays before they happen." },
  { icon: Gauge, title: "Analytics Dashboard", desc: "Comprehensive metrics on cost, efficiency, and sustainability." },
  { icon: Code2, title: "API Integration", desc: "Connect with CRM, ERP, and e-commerce platforms via REST APIs." },
];

const steps = [
  { step: "01", title: "Connect Your Fleet", desc: "Import your vehicles, drivers, and delivery data in minutes." },
  { step: "02", title: "AI Optimizes Routes", desc: "Our engine calculates the most efficient routes considering all constraints." },
  { step: "03", title: "Track & Deliver", desc: "Monitor deliveries in real-time and collect proof of delivery." },
];

const testimonials = [
  { name: "Sarah Chen", role: "VP Operations, FastFreight", quote: "Reduced our delivery costs by 28% in just 3 months. The AI route optimization is game-changing.", rating: 5 },
  { name: "Marcus Johnson", role: "CEO, MetroLogistics", quote: "The real-time tracking alone justified the investment. Our customers love the delivery visibility.", rating: 5 },
  { name: "Elena Rodriguez", role: "Fleet Manager, GreenShip", quote: "We've cut our carbon footprint by 30%. The sustainability metrics are incredibly valuable.", rating: 5 },
];

const pricingTiers = [
  { name: "Starter", price: "$49", period: "/mo", desc: "For small fleets getting started", features: ["Up to 10 vehicles", "100 route optimizations/mo", "Basic analytics", "Email support"], popular: false },
  { name: "Professional", price: "$149", period: "/mo", desc: "For growing logistics teams", features: ["Up to 50 vehicles", "Unlimited optimizations", "Advanced analytics & AI", "Priority support", "API access", "CRM integration"], popular: true },
  { name: "Enterprise", price: "Custom", period: "", desc: "For large-scale operations", features: ["Unlimited vehicles", "Custom AI models", "Dedicated account manager", "SLA guarantee", "On-premise option", "Custom integrations"], popular: false },
];

const footerLinks = {
  Product: ["Features", "Pricing", "API Docs", "Changelog"],
  Company: ["About", "Careers", "Blog", "Press"],
  Resources: ["Documentation", "Help Center", "Community", "Status"],
  Legal: ["Privacy", "Terms", "Security", "GDPR"],
};

/* ─── animation variants ─── */
const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

function AnimatedSection({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div ref={ref} initial="hidden" animate={inView ? "visible" : "hidden"} variants={stagger} className={className}>
      {children}
    </motion.div>
  );
}

/* ─── counter animation ─── */
function AnimatedCounter({ value }: { value: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return <span ref={ref} className="font-display text-3xl sm:text-4xl font-bold">{inView ? value : "0"}</span>;
}

const Index = () => {
  const navigate = useNavigate();
  const { session, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && session) navigate("/dashboard", { replace: true });
  }, [session, isLoading, navigate]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* ─── Nav ─── */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
        <div className="container flex h-14 sm:h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            <span className="font-display text-lg sm:text-xl font-bold">Logistics Platform</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onClick={() => navigate("/demo")}>Demo</Button>
            <Button size="sm" onClick={() => navigate("/auth")}>Get Started</Button>
          </div>
        </div>
      </header>

      <main>
        {/* ─── Hero ─── */}
        <section className="relative py-16 sm:py-24 overflow-hidden">
          {/* Gradient mesh */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
          <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px]" />

          <div className="container relative px-4 sm:px-6 text-center space-y-6 sm:space-y-8">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs font-medium">
                <Zap className="h-3 w-3 mr-1" /> Now with AI-Powered Predictions
              </Badge>
              <h1 className="font-display text-4xl sm:text-5xl md:text-7xl font-bold leading-[1.1] max-w-4xl mx-auto tracking-tight">
                AI-Powered Route{" "}
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Optimization
                </span>
              </h1>
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            >
              Reduce delivery costs by up to 35% and improve on-time rates to 98% with intelligent route optimization, fleet management, and real-time analytics.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4"
            >
              <Button size="lg" className="w-full sm:w-auto text-base px-8 h-12 hover:scale-[1.02] transition-transform" onClick={() => navigate("/auth")}>
                Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-8 h-12 hover:scale-[1.02] transition-transform" onClick={() => navigate("/demo")}>
                <Play className="mr-2 h-4 w-4" /> Watch Demo
              </Button>
            </motion.div>
          </div>
        </section>

        {/* ─── Stats ─── */}
        <section className="border-y bg-muted/30">
          <div className="container px-4 sm:px-6 py-10 sm:py-14">
            <AnimatedSection className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
              {stats.map((s) => (
                <motion.div key={s.label} variants={fadeUp} className="space-y-1">
                  <AnimatedCounter value={s.value} />
                  <p className="text-sm text-muted-foreground font-medium">{s.label}</p>
                </motion.div>
              ))}
            </AnimatedSection>
          </div>
        </section>

        {/* ─── Features ─── */}
        <section className="container px-4 sm:px-6 py-16 sm:py-24">
          <AnimatedSection className="text-center mb-12 sm:mb-16">
            <motion.div variants={fadeUp}>
              <Badge variant="outline" className="mb-3">Features</Badge>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">Everything you need to optimize logistics</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Powerful tools designed for modern logistics teams, from route planning to last-mile delivery.</p>
            </motion.div>
          </AnimatedSection>
          <AnimatedSection className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {features.map((f) => (
              <motion.div key={f.title} variants={fadeUp}>
                <Card className="border-border/50 h-full hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                  <CardContent className="p-6 space-y-3">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <f.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatedSection>
        </section>

        {/* ─── How It Works ─── */}
        <section className="bg-muted/30 py-16 sm:py-24">
          <div className="container px-4 sm:px-6">
            <AnimatedSection className="text-center mb-12 sm:mb-16">
              <motion.div variants={fadeUp}>
                <Badge variant="outline" className="mb-3">How It Works</Badge>
                <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">Get started in 3 simple steps</h2>
              </motion.div>
            </AnimatedSection>
            <AnimatedSection className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Timeline connector (desktop) */}
              <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />
              {steps.map((s, i) => (
                <motion.div key={s.step} variants={fadeUp} className="relative text-center space-y-4">
                  <div className="mx-auto h-14 w-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-display text-xl font-bold shadow-lg relative z-10">
                    {s.step}
                  </div>
                  <h3 className="font-display text-lg font-semibold">{s.title}</h3>
                  <p className="text-sm text-muted-foreground max-w-xs mx-auto">{s.desc}</p>
                </motion.div>
              ))}
            </AnimatedSection>
          </div>
        </section>

        {/* ─── Testimonials ─── */}
        <section className="container px-4 sm:px-6 py-16 sm:py-24">
          <AnimatedSection className="text-center mb-12">
            <motion.div variants={fadeUp}>
              <Badge variant="outline" className="mb-3">Testimonials</Badge>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">Trusted by logistics leaders</h2>
            </motion.div>
          </AnimatedSection>
          <AnimatedSection className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={fadeUp}>
                <Card className="border-border/50 h-full">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex gap-0.5">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-warning text-warning" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed italic text-muted-foreground">"{t.quote}"</p>
                    <div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatedSection>
        </section>

        {/* ─── Pricing ─── */}
        <section className="bg-muted/30 py-16 sm:py-24">
          <div className="container px-4 sm:px-6">
            <AnimatedSection className="text-center mb-12">
              <motion.div variants={fadeUp}>
                <Badge variant="outline" className="mb-3">Pricing</Badge>
                <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">Plans for every fleet size</h2>
                <p className="text-muted-foreground">Start free, scale as you grow. No credit card required.</p>
              </motion.div>
            </AnimatedSection>
            <AnimatedSection className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {pricingTiers.map((tier) => (
                <motion.div key={tier.name} variants={fadeUp}>
                  <Card className={cn(
                    "border-border/50 h-full relative",
                    tier.popular && "border-primary shadow-lg ring-1 ring-primary/20 scale-[1.02]"
                  )}>
                    {tier.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge className="bg-primary text-primary-foreground shadow-sm">Most Popular</Badge>
                      </div>
                    )}
                    <CardContent className="p-6 space-y-5">
                      <div>
                        <h3 className="font-display text-xl font-bold">{tier.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{tier.desc}</p>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="font-display text-4xl font-bold">{tier.price}</span>
                        {tier.period && <span className="text-muted-foreground text-sm">{tier.period}</span>}
                      </div>
                      <ul className="space-y-2.5">
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      <Button
                        className="w-full"
                        variant={tier.popular ? "default" : "outline"}
                        onClick={() => navigate("/auth")}
                      >
                        {tier.price === "Custom" ? "Contact Sales" : "Get Started"}
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatedSection>
          </div>
        </section>

        {/* ─── CTA Banner ─── */}
        <section className="relative py-16 sm:py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,hsl(var(--background)/0.1))]" />
          <div className="container relative px-4 sm:px-6 text-center space-y-6">
            <AnimatedSection>
              <motion.h2 variants={fadeUp} className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground">
                Ready to optimize your logistics?
              </motion.h2>
              <motion.p variants={fadeUp} className="text-primary-foreground/80 max-w-xl mx-auto">
                Join 500+ companies saving time and money with AI-powered route optimization.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto hover:scale-[1.02] transition-transform" onClick={() => navigate("/auth")}>
                  Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" onClick={() => navigate("/demo")}>
                  Book a Demo
                </Button>
              </motion.div>
            </AnimatedSection>
          </div>
        </section>
      </main>

      {/* ─── Footer ─── */}
      <footer className="border-t bg-background py-12 sm:py-16">
        <div className="container px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-10">
            {/* Brand */}
            <div className="col-span-2 space-y-4">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" />
                <span className="font-display text-lg font-bold">Logistics Platform</span>
              </div>
              <p className="text-sm text-muted-foreground max-w-xs">
                AI-powered logistics optimization for modern delivery teams.
              </p>
              {/* Newsletter */}
              <div className="flex gap-2 max-w-xs">
                <Input placeholder="Your email" className="h-9 text-sm" />
                <Button size="sm" className="h-9 shrink-0"><Mail className="h-3.5 w-3.5" /></Button>
              </div>
              {/* Social */}
              <div className="flex gap-3">
                {[Twitter, Linkedin, Github].map((Icon, i) => (
                  <button key={i} className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors">
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
            {/* Links */}
            {Object.entries(footerLinks).map(([heading, links]) => (
              <div key={heading} className="space-y-3">
                <h4 className="text-sm font-semibold">{heading}</h4>
                <ul className="space-y-2">
                  {links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {/* Bottom bar */}
          <div className="border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>© 2026 Logistics Platform. All rights reserved.</span>
            <div className="flex items-center gap-4">
              {[{ icon: Shield, label: "SOC 2" }, { icon: Lock, label: "256-bit SSL" }, { icon: Globe, label: "GDPR" }].map((b) => (
                <div key={b.label} className="flex items-center gap-1">
                  <b.icon className="h-3 w-3" />
                  <span>{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
