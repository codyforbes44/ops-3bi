import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, Package, Truck, MapPin, CheckCircle2, AlertCircle, Clock, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeedEvent {
  id: string;
  type: "delivery" | "pickup" | "route" | "alert" | "completed";
  message: string;
  driver: string;
  time: string;
  status: "success" | "info" | "warning";
}

const events: FeedEvent[] = [
  { id: "1", type: "completed", message: "Order #2841 delivered successfully", driver: "Mike Chen", time: "2 min ago", status: "success" },
  { id: "2", type: "pickup", message: "Order #2849 picked up from warehouse", driver: "Sarah Lin", time: "5 min ago", status: "info" },
  { id: "3", type: "route", message: "Route R-14 optimized, saving 12km", driver: "System AI", time: "8 min ago", status: "info" },
  { id: "4", type: "alert", message: "Delivery #2844 running 15min behind", driver: "James Park", time: "12 min ago", status: "warning" },
  { id: "5", type: "delivery", message: "Order #2840 out for delivery", driver: "Ana Torres", time: "18 min ago", status: "info" },
  { id: "6", type: "completed", message: "Order #2838 delivered to Oak St", driver: "Mike Chen", time: "25 min ago", status: "success" },
  { id: "7", type: "pickup", message: "Batch pickup: 3 orders from Hub B", driver: "Sarah Lin", time: "32 min ago", status: "info" },
  { id: "8", type: "alert", message: "Vehicle V-07 maintenance due in 2 days", driver: "Fleet System", time: "45 min ago", status: "warning" },
  { id: "9", type: "completed", message: "Order #2835 delivered with signature", driver: "James Park", time: "1h ago", status: "success" },
  { id: "10", type: "route", message: "3 new routes generated for tomorrow", driver: "System AI", time: "1.5h ago", status: "info" },
];

const typeIcons = {
  delivery: Truck,
  pickup: Package,
  route: MapPin,
  alert: AlertCircle,
  completed: CheckCircle2,
};

const statusStyles = {
  success: "bg-success/10 text-success border-success/20",
  info: "bg-primary/10 text-primary border-primary/20",
  warning: "bg-warning/10 text-warning border-warning/20",
};

const ActivityFeed = () => {
  const [hasNew] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
    >
      <Card className="border-border/50 h-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Live Activity
            </CardTitle>
            {hasNew && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Badge variant="default" className="bg-primary text-primary-foreground text-[10px] gap-1">
                  <ChevronUp className="h-2.5 w-2.5" />
                  New
                </Badge>
              </motion.div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[320px] sm:h-[400px] px-4 pb-4">
            <AnimatePresence>
              <div className="space-y-2">
                {events.map((event, i) => {
                  const Icon = typeIcons[event.type];
                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={cn(
                        "flex items-start gap-3 p-2.5 rounded-lg border transition-colors hover:bg-muted/50",
                        statusStyles[event.status]
                      )}
                    >
                      <div className="mt-0.5 shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <p className="text-xs font-medium leading-snug">{event.message}</p>
                        <div className="flex items-center gap-2 text-[10px] opacity-75">
                          <span>{event.driver}</span>
                          <span>·</span>
                          <span className="flex items-center gap-0.5">
                            <Clock className="h-2.5 w-2.5" />
                            {event.time}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </AnimatePresence>
          </ScrollArea>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ActivityFeed;
