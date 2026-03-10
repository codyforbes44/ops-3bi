import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Truck, Package, BarChart3, Zap, ArrowRight, Shield } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const { session, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && session) navigate("/dashboard", { replace: true });
  }, [session, isLoading, navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b">
        <div className="container flex h-14 sm:h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            <span className="font-display text-lg sm:text-xl font-bold">3BI.AI (Sandbox)</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/auth")}>Sign In</Button>
            <Button size="sm" onClick={() => navigate("/dashboard")}>Go to Dashboard</Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="container px-4 sm:px-6 py-12 sm:py-20 text-center space-y-5 sm:space-y-6">
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold leading-tight max-w-3xl mx-auto">
            AI-Powered Logistics <br className="hidden sm:block" />
            <span className="text-primary">Optimized for You</span>
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Reduce delivery costs by 10–20% and improve delivery times by up to 30% with intelligent route optimization, fleet management, and real-time analytics.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Button size="lg" className="w-full sm:w-auto" onClick={() => navigate("/dashboard")}>
              Explore Dashboard <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => navigate("/demo")}>
              <Zap className="mr-2 h-4 w-4" /> View Demo
            </Button>
          </div>
          <p className="text-sm text-muted-foreground pt-2">Trusted by 500+ logistics teams worldwide</p>
        </section>

        {/* Features */}
        <section className="container px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              { icon: Zap, title: "Smart Route Optimization", desc: "AI algorithms optimize multi-stop routes considering time windows, vehicle capacity, and real-time traffic." },
              { icon: Package, title: "Shipment Management", desc: "Create, track, and manage shipments from booking to proof-of-delivery in one unified platform." },
              { icon: BarChart3, title: "Real-Time Analytics", desc: "Track cost savings, delivery performance, fleet utilization, and sustainability metrics." },
            ].map((f) => (
              <div key={f.title} className="p-5 sm:p-6 rounded-xl border bg-card space-y-3">
                <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <f.icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
                <h3 className="font-display text-base sm:text-lg font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className="container px-4 sm:px-6 py-12 sm:py-16 text-center space-y-6 sm:space-y-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">Simple, Transparent Pricing</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6 max-w-4xl mx-auto">
            {[
              { tier: "Free", price: "$0", features: ["50 optimizations/month", "Basic dashboard", "Up to 3 vehicles"] },
              { tier: "Pro", price: "$99", features: ["Unlimited optimizations", "Full analytics", "Up to 10 vehicles", "Priority support"], popular: true },
              { tier: "Enterprise", price: "$999", features: ["Unlimited everything", "Custom integrations", "API access", "Dedicated support", "SLA guarantee"] },
            ].map((p) => (
              <div key={p.tier} className={`p-5 sm:p-6 rounded-xl border bg-card space-y-4 ${p.popular ? "ring-2 ring-primary relative" : ""}`}>
                {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs px-3 py-1 rounded-full font-medium">Most Popular</span>}
                <h3 className="font-display text-xl font-bold">{p.tier}</h3>
                <p className="text-3xl font-display font-bold">{p.price}<span className="text-base font-normal text-muted-foreground">/mo</span></p>
                <ul className="text-sm space-y-2 text-muted-foreground">
                  {p.features.map((f) => <li key={f}>✓ {f}</li>)}
                </ul>
                <Button className="w-full" variant={p.popular ? "default" : "outline"} onClick={() => navigate("/auth")}>Get Started</Button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-6 sm:py-8">
        <div className="container px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4" />
            <span>© 2026 3BI.AI</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="h-4 w-4" />
            <span>Enterprise-grade security</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
