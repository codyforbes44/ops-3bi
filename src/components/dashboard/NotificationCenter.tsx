import { useState, useMemo, useRef, useEffect } from "react";
import { Bell, Wrench, AlertTriangle, Clock, ShieldAlert, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface Notification {
  id: string;
  type: "maintenance" | "hos" | "delay" | "geofence" | "anomaly";
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const iconMap = {
  maintenance: Wrench,
  hos: Clock,
  delay: AlertTriangle,
  geofence: ShieldAlert,
  anomaly: Zap,
};

const colorMap = {
  maintenance: "text-warning",
  hos: "text-info",
  delay: "text-destructive",
  geofence: "text-destructive",
  anomaly: "text-primary",
};

const mockNotifications: Notification[] = [
  { id: "1", type: "maintenance", title: "Oil Change Due", message: "Van #3 — oil change overdue by 500 km", time: "5m ago", read: false },
  { id: "2", type: "delay", title: "Delivery Delayed", message: "SHP-482910 delayed due to traffic on I-95", time: "12m ago", read: false },
  { id: "3", type: "geofence", title: "Geofence Breach", message: "Truck #7 left warehouse zone at 14:32", time: "25m ago", read: false },
  { id: "4", type: "hos", title: "HOS Warning", message: "Driver J. Smith — 30 min driving time remaining", time: "1h ago", read: true },
  { id: "5", type: "maintenance", title: "Tire Pressure Low", message: "Van #1 — rear left tire at 28 PSI", time: "2h ago", read: true },
  { id: "6", type: "delay", title: "Late Pickup", message: "Route R-14 pickup window missed by 15 min", time: "3h ago", read: true },
  { id: "7", type: "anomaly", title: "Unusual Fuel Consumption", message: "Van #5 consumed 40% more fuel than average on last route", time: "1h ago", read: false },
  { id: "8", type: "anomaly", title: "After-Hours Movement", message: "Truck #2 detected moving at 11:45 PM outside scheduled hours", time: "4h ago", read: false },
  { id: "9", type: "anomaly", title: "Route Deviation", message: "Van #3 deviated 8km from planned route near Industrial Park", time: "2h ago", read: true },
];

const NotificationCenter = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const dismiss = (id: string) => setNotifications((prev) => prev.filter((n) => n.id !== id));

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9 relative"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center px-1">
            {unreadCount}
          </span>
        )}
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-11 w-80 sm:w-96 rounded-xl border bg-card shadow-lg z-50"
          >
            <div className="flex items-center justify-between p-3 border-b">
              <h3 className="font-display font-bold text-sm">Notifications</h3>
              {unreadCount > 0 && (
                <Button variant="ghost" size="sm" className="text-xs h-7" onClick={markAllRead}>
                  Mark all read
                </Button>
              )}
            </div>
            <ScrollArea className="max-h-[360px]">
              {notifications.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No notifications</p>
              ) : (
                <div className="divide-y">
                  {notifications.map((n) => {
                    const Icon = iconMap[n.type];
                    return (
                       <div
                        key={n.id}
                        className={cn(
                          "flex items-start gap-3 p-3 transition-colors hover:bg-muted/50 group",
                          !n.read && "bg-primary/5"
                        )}
                      >
                        <div className={cn("mt-0.5 shrink-0", colorMap[n.type])}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn("text-xs font-medium", !n.read && "font-semibold")}>{n.title}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0 opacity-60 hover:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                          onClick={(e) => { e.stopPropagation(); dismiss(n.id); }}
                          aria-label="Dismiss notification"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationCenter;
