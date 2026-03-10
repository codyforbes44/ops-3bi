import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Route, UserPlus, FileText, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const actions = [
  { label: "New Route", icon: Route, path: "/routes" },
  { label: "Assign Driver", icon: UserPlus, path: "/drivers" },
  { label: "Report", icon: FileText, path: "/analytics" },
  { label: "AI Optimize", icon: Sparkles, action: true },
];

const QuickActionsBar = () => {
  const navigate = useNavigate();

  const handleClick = (a: (typeof actions)[number]) => {
    if (a.action) {
      toast.info("AI optimization started — routes will update shortly.");
      return;
    }
    if (a.path) navigate(a.path);
  };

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
              className="h-9 gap-1.5 text-xs font-medium"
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
