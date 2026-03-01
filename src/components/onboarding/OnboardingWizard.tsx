import { useState, useCallback, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useIsMobile } from "@/hooks/use-mobile";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Package, Zap, BarChart3, CheckCircle2 } from "lucide-react";

const steps = [
  { icon: CheckCircle2, title: "Welcome to RouteFlow!", description: "Let's get you started with a quick tour of the platform. You'll learn how to manage shipments, optimize routes, and track analytics." },
  { icon: LayoutDashboard, title: "Your Dashboard", description: "The dashboard gives you a real-time overview of your fleet, active shipments, and key performance metrics like on-time delivery rate and cost savings." },
  { icon: Package, title: "Create Shipments", description: "Head to Shipments to book new deliveries. Enter origin, destination, cargo details, and time windows. Our system generates a reference number automatically." },
  { icon: Zap, title: "Optimize Routes", description: "Use the Routes page to optimize delivery paths. Toggle eco-friendly routing for sustainability. Our AI engine minimizes distance, time, and emissions." },
  { icon: BarChart3, title: "Track Analytics", description: "The Analytics page shows cost savings trends, delivery performance, fleet utilization, and CO₂ reduction metrics. Export reports as CSV or PDF." },
];

interface OnboardingWizardProps {
  open: boolean;
  onComplete: () => void;
}

const OnboardingWizard = ({ open, onComplete }: OnboardingWizardProps) => {
  const [step, setStep] = useState(0);
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const current = steps[step];
  const isLast = step === steps.length - 1;

  const saveProgress = useCallback(async (completed: boolean) => {
    if (user) {
      await supabase
        .from("profiles")
        .update({ onboarding_progress: { completed, step, completed_at: new Date().toISOString() } })
        .eq("id", user.id);
    }
  }, [user, step]);

  const handleNext = async () => {
    if (isLast) { await saveProgress(true); onComplete(); }
    else setStep((s) => s + 1);
  };

  const handleSkip = async () => { await saveProgress(true); onComplete(); };

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter") handleNext();
      else if (e.key === "ArrowLeft" && step > 0) setStep((s) => s - 1);
      else if (e.key === "Escape") handleSkip();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, step, isLast]);

  const content = (
    <div className="flex flex-col items-center text-center space-y-6 py-4 px-2">
      <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10">
        <current.icon className="h-8 w-8 text-primary" />
      </div>
      <div className="space-y-2">
        <h2 className="font-display text-xl font-bold">{current.title}</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">{current.description}</p>
      </div>
      <div className="flex items-center gap-2" role="status" aria-label={`Step ${step + 1} of ${steps.length}`}>
        {steps.map((_, i) => (
          <div key={i} className={`h-2 rounded-full transition-all ${i === step ? "w-6 bg-primary" : "w-2 bg-muted"}`} />
        ))}
      </div>
      <div className="flex items-center gap-3 w-full">
        <Button variant="ghost" className="flex-1" onClick={handleSkip}>Skip Tour</Button>
        <Button className="flex-1" onClick={handleNext}>{isLast ? "Get Started" : "Next"}</Button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={() => {}}>
        <DrawerContent onInteractOutside={(e) => e.preventDefault()}>
          <div className="px-4 pb-8 pt-2">{content}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default OnboardingWizard;
