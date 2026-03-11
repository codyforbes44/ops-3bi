import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Route, UserPlus, FileText, Sparkles, Plus, X, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";

const actions = [
  { label: "New Route", icon: Route, path: "/routes" },
  { label: "Add Driver", icon: UserPlus, path: "/drivers" },
  { label: "Delivery", icon: Package, path: "/deliveries" },
  { label: "Report", icon: FileText, path: "/analytics" },
  { label: "AI Optimize", icon: Sparkles, action: true },
];

const QuickActionsBar = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [fabOpen, setFabOpen] = useState(false);

  const handleClick = (a: (typeof actions)[number]) => {
    if (a.action) {
      toast.info("AI optimization started — routes will update shortly.");
      setFabOpen(false);
      return;
    }
    if (a.path) { navigate(a.path); setFabOpen(false); }
  };

  // Mobile: FAB with expanding actions
  if (isMobile) {
    return (
      <>
        <AnimatePresence>
          {fabOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40"
              onClick={() => setFabOpen(false)}
            />
          )}
        </AnimatePresence>
        <div className="fixed bottom-[calc(var(--bottom-nav-height)+4.5rem)] right-4 z-50 flex flex-col items-end gap-2">
          <AnimatePresence>
            {fabOpen && actions.map((a, i) => {
              const Icon = a.icon;
              return (
                <motion.div
                  key={a.label}
                  initial={{ opacity: 0, y: 20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: i * 0.05 } }}
                  exit={{ opacity: 0, y: 10, scale: 0.8 }}
                  className="flex items-center gap-2"
                >
                  <span className="text-xs font-medium bg-card border border-border rounded-lg px-2.5 py-1.5 shadow-md">
                    {a.label}
                  </span>
                  <Button
                    size="icon"
                    variant={a.action ? "default" : "secondary"}
                    className="h-11 w-11 rounded-full shadow-lg active:scale-95 transition-transform"
                    onClick={() => handleClick(a)}
                    aria-label={a.label}
                  >
                    <Icon className="h-5 w-5" />
                  </Button>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-xl active:scale-90 transition-transform"
            onClick={() => setFabOpen(!fabOpen)}
            aria-label={fabOpen ? "Close quick actions" : "Open quick actions"}
          >
            <motion.div animate={{ rotate: fabOpen ? 45 : 0 }} transition={{ type: "spring", stiffness: 300 }}>
              {fabOpen ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
            </motion.div>
          </Button>
        </div>
      </>
    );
  }

  // Desktop: horizontal bar
  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.8, type: "spring", stiffness: 200, damping: 20 }}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40"
    >
      <div className="flex items-center gap-1.5 sm:gap-2 bg-background/95 backdrop-blur-lg border border-border/60 rounded-2xl px-2 sm:px-3 py-2 shadow-xl">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <Button
              key={a.label}
              variant={a.action ? "default" : "ghost"}
              size="sm"
              className="h-9 gap-1.5 text-xs font-medium active:scale-[0.97] transition-transform"
              onClick={() => handleClick(a)}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{a.label}</span>
            </Button>
          );
        })}
      </div>
    </motion.div>
  );
};

export default QuickActionsBar;
