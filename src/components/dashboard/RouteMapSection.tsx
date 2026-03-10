import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Search, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeliveryPin {
  id: string;
  label: string;
  status: "delivered" | "in_transit" | "pending";
  x: number;
  y: number;
}

const pins: DeliveryPin[] = [
  { id: "1", label: "Order #2841", status: "delivered", x: 25, y: 30 },
  { id: "2", label: "Order #2842", status: "in_transit", x: 45, y: 55 },
  { id: "3", label: "Order #2843", status: "in_transit", x: 60, y: 40 },
  { id: "4", label: "Order #2844", status: "pending", x: 75, y: 65 },
  { id: "5", label: "Order #2845", status: "delivered", x: 35, y: 70 },
  { id: "6", label: "Order #2846", status: "pending", x: 80, y: 25 },
  { id: "7", label: "Order #2847", status: "delivered", x: 15, y: 50 },
  { id: "8", label: "Order #2848", status: "in_transit", x: 55, y: 20 },
];

const statusColors = {
  delivered: "bg-success",
  in_transit: "bg-primary",
  pending: "bg-warning",
};

const statusLabels = {
  delivered: "Delivered",
  in_transit: "In Transit",
  pending: "Pending",
};

const RouteMapSection = () => {
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filteredPins = pins.filter((p) => {
    if (filter !== "all" && p.status !== filter) return false;
    if (search && !p.label.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <Card className="border-border/50 overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Navigation className="h-5 w-5 text-primary" />
              Live Route Tracker
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-48">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search orders..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-8 text-sm"
                />
              </div>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-[120px] h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="in_transit">In Transit</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {/* Styled map placeholder */}
          <div className="relative w-full h-[280px] sm:h-[360px] bg-gradient-to-br from-muted/50 to-muted overflow-hidden">
            {/* Grid lines for map feel */}
            <svg className="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>

            {/* Animated route lines */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <motion.path
                d="M 25 30 Q 35 42 45 55 T 60 40 T 75 65"
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="0.4"
                strokeDasharray="2 1"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, ease: "easeInOut" }}
              />
              <motion.path
                d="M 15 50 Q 25 40 35 70 T 55 20 T 80 25"
                fill="none"
                stroke="hsl(var(--secondary))"
                strokeWidth="0.3"
                strokeDasharray="2 1"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2.5, ease: "easeInOut", delay: 0.3 }}
              />
            </svg>

            {/* Delivery pins */}
            {filteredPins.map((pin, i) => (
              <motion.div
                key={pin.id}
                className="absolute group"
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 + i * 0.08, type: "spring", stiffness: 300 }}
              >
                <div className="relative -translate-x-1/2 -translate-y-1/2">
                  <div className={cn("h-3 w-3 rounded-full shadow-lg ring-2 ring-background", statusColors[pin.status])} />
                  <div className={cn("absolute inset-0 h-3 w-3 rounded-full animate-ping opacity-30", statusColors[pin.status])} />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="bg-popover text-popover-foreground text-[10px] font-medium px-2 py-1 rounded shadow-md whitespace-nowrap border border-border/50">
                      {pin.label}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Legend */}
            <div className="absolute bottom-3 left-3 flex items-center gap-3 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-border/50 shadow-sm">
              {(["delivered", "in_transit", "pending"] as const).map((s) => (
                <div key={s} className="flex items-center gap-1.5">
                  <div className={cn("h-2 w-2 rounded-full", statusColors[s])} />
                  <span className="text-[10px] font-medium text-muted-foreground">{statusLabels[s]}</span>
                </div>
              ))}
            </div>

            {/* Stats overlay */}
            <div className="absolute top-3 right-3 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-border/50 shadow-sm">
              <p className="text-[10px] text-muted-foreground">Active deliveries</p>
              <p className="text-lg font-display font-bold">{filteredPins.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default RouteMapSection;
