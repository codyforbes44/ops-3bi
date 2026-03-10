import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { GripVertical, MapPin, Clock, Shield, Zap, Trash2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, Reorder } from "framer-motion";

export interface RouteStop {
  id: string;
  address: string;
  label?: string;
  windowStart: string;
  windowEnd: string;
  geofenceAlert: boolean;
  lat?: number;
  lng?: number;
}

const defaultStops: RouteStop[] = [
  { id: "s1", address: "123 Warehouse Blvd", label: "Warehouse", windowStart: "08:00", windowEnd: "09:00", geofenceAlert: true },
  { id: "s2", address: "456 Commerce St", label: "Stop 1", windowStart: "09:30", windowEnd: "11:00", geofenceAlert: false },
  { id: "s3", address: "789 Market Ave", label: "Stop 2", windowStart: "11:30", windowEnd: "13:00", geofenceAlert: false },
  { id: "s4", address: "321 Industrial Pkwy", label: "Stop 3", windowStart: "14:00", windowEnd: "15:30", geofenceAlert: true },
  { id: "s5", address: "654 Delivery Ln", label: "Final Stop", windowStart: "16:00", windowEnd: "17:00", geofenceAlert: false },
];

interface RouteStopListProps {
  onOptimize?: (stops: RouteStop[]) => void;
}

const RouteStopList = ({ onOptimize }: RouteStopListProps) => {
  const [stops, setStops] = useState<RouteStop[]>(defaultStops);

  const toggleGeofence = useCallback((id: string) => {
    setStops((prev) => prev.map((s) => s.id === id ? { ...s, geofenceAlert: !s.geofenceAlert } : s));
  }, []);

  const removeStop = useCallback((id: string) => {
    setStops((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addStop = useCallback(() => {
    const id = `s${Date.now()}`;
    setStops((prev) => [...prev, { id, address: "New Stop Address", label: `Stop ${prev.length}`, windowStart: "09:00", windowEnd: "17:00", geofenceAlert: false }]);
  }, []);

  const handleOptimize = useCallback(() => {
    // Sort by time window start as a simple optimization simulation
    const sorted = [...stops].sort((a, b) => a.windowStart.localeCompare(b.windowStart));
    setStops(sorted);
    onOptimize?.(sorted);
  }, [stops, onOptimize]);

  // Timeline visualization
  const timeToPercent = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return ((h * 60 + m - 480) / (600)) * 100; // 8:00=0%, 18:00=100%
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" /> Multi-Stop Optimizer
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={addStop}>
              <Plus className="h-3 w-3 mr-1" /> Add Stop
            </Button>
            <Button size="sm" className="h-7 text-xs" onClick={handleOptimize}>
              <Zap className="h-3 w-3 mr-1" /> Optimize Order
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Time Window Timeline */}
        <div className="relative h-8 bg-muted/50 rounded-md overflow-hidden mb-4">
          <div className="absolute inset-0 flex items-center justify-between px-2 text-[10px] text-muted-foreground">
            <span>8 AM</span><span>10 AM</span><span>12 PM</span><span>2 PM</span><span>4 PM</span><span>6 PM</span>
          </div>
          {stops.map((stop, i) => {
            const left = Math.max(0, timeToPercent(stop.windowStart));
            const width = Math.max(4, timeToPercent(stop.windowEnd) - left);
            const colors = ["bg-primary", "bg-secondary", "bg-success", "bg-warning", "bg-info"];
            return (
              <div
                key={stop.id}
                className={cn("absolute top-1 h-6 rounded-sm opacity-70", colors[i % colors.length])}
                style={{ left: `${left}%`, width: `${width}%` }}
                title={`${stop.label}: ${stop.windowStart} - ${stop.windowEnd}`}
              />
            );
          })}
        </div>

        {/* Drag-and-drop stop list */}
        <Reorder.Group axis="y" values={stops} onReorder={setStops} className="space-y-2">
          {stops.map((stop, index) => (
            <Reorder.Item key={stop.id} value={stop} className="cursor-grab active:cursor-grabbing">
              <div className="flex items-center gap-2 p-2.5 rounded-lg border border-border/50 bg-card hover:border-primary/30 transition-colors group">
                <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                <Badge variant="outline" className="text-[10px] h-5 w-5 flex items-center justify-center p-0 shrink-0">
                  {index + 1}
                </Badge>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{stop.label || stop.address}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{stop.address}</p>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0">
                  <Clock className="h-3 w-3" />
                  <span>{stop.windowStart}-{stop.windowEnd}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Shield className={cn("h-3 w-3", stop.geofenceAlert ? "text-success" : "text-muted-foreground/40")} />
                  <Switch checked={stop.geofenceAlert} onCheckedChange={() => toggleGeofence(stop.id)} className="scale-75" />
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeStop(stop.id)}>
                  <Trash2 className="h-3 w-3 text-destructive" />
                </Button>
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      </CardContent>
    </Card>
  );
};

export default RouteStopList;
