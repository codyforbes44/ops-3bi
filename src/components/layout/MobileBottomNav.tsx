import { useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Truck, Route, Map, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Package, BarChart3, Users, Settings, Link2, Boxes, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const primaryTabs = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Fleet", icon: Truck, path: "/fleet" },
  { label: "Routes", icon: Route, path: "/routes" },
  { label: "Deliveries", icon: Map, path: "/deliveries" },
  { label: "More", icon: MoreHorizontal, path: "__more__" },
];

const moreItems = [
  { label: "Shipments", icon: Package, path: "/shipments" },
  { label: "Drivers", icon: Users, path: "/drivers" },
  { label: "CRM", icon: Link2, path: "/crm" },
  { label: "ERP", icon: Boxes, path: "/erp" },
  { label: "Analytics", icon: BarChart3, path: "/analytics" },
  { label: "Violations", icon: ShieldAlert, path: "/violations" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

const MobileBottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showMore, setShowMore] = useState(false);

  const isMoreActive = moreItems.some((i) => location.pathname === i.path);

  return (
    <>
      {/* More menu overlay */}
      <AnimatePresence>
        {showMore && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setShowMore(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-[calc(var(--bottom-nav-height)+0.5rem)] left-3 right-3 z-50 md:hidden rounded-2xl border bg-card shadow-lg p-3"
            >
              <div className="grid grid-cols-3 gap-1">
                {moreItems.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setShowMore(false);
                    }}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-xl p-3 min-h-[60px] transition-colors",
                      location.pathname === item.path
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    <span className="text-[10px] font-medium leading-none">{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t bg-card/95 backdrop-blur-md" style={{ height: "var(--bottom-nav-height)" }}>
        <div className="flex items-stretch h-full max-w-lg mx-auto">
          {primaryTabs.map((tab) => {
            const isMore = tab.path === "__more__";
            const active = isMore ? isMoreActive : location.pathname === tab.path;

            return (
              <button
                key={tab.path}
                onClick={() => {
                  if (isMore) {
                    setShowMore((p) => !p);
                  } else {
                    setShowMore(false);
                    navigate(tab.path);
                  }
                }}
                className={cn(
                  "flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors relative",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                {active && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute top-0 left-1/4 right-1/4 h-0.5 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <tab.icon className="h-5 w-5" />
                <span className="text-[10px] font-medium leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default MobileBottomNav;
