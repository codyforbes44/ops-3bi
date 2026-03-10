import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Wrench, Calendar, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Prediction {
  id: string;
  vehicle: string;
  issue: string;
  milesUntil: number;
  confidence: number;
  urgency: "critical" | "warning" | "normal";
  action: string;
}

const predictions: Prediction[] = [
  { id: "p1", vehicle: "Van #3", issue: "Brake pad replacement needed", milesUntil: 500, confidence: 92, urgency: "critical", action: "Schedule brake service within 2 days" },
  { id: "p2", vehicle: "Truck #7", issue: "Alternator showing degradation", milesUntil: 1200, confidence: 78, urgency: "warning", action: "Monitor voltage output, schedule check in 1 week" },
  { id: "p3", vehicle: "Van #1", issue: "Tire wear uneven — alignment needed", milesUntil: 2000, confidence: 85, urgency: "warning", action: "Schedule wheel alignment" },
  { id: "p4", vehicle: "Van #5", issue: "Oil viscosity declining", milesUntil: 800, confidence: 88, urgency: "normal", action: "Schedule oil change within 5 days" },
];

const urgencyConfig = {
  critical: { color: "text-destructive", bg: "bg-destructive/10 border-destructive/20", badge: "destructive" as const },
  warning: { color: "text-warning", bg: "bg-warning/10 border-warning/20", badge: "secondary" as const },
  normal: { color: "text-primary", bg: "bg-primary/10 border-primary/20", badge: "default" as const },
};

const PredictiveMaintenancePanel = () => (
  <Card className="border-warning/20">
    <CardHeader className="pb-3">
      <CardTitle className="text-sm font-medium flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-warning" /> Predictive Maintenance Alerts
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      {predictions.map((p) => {
        const cfg = urgencyConfig[p.urgency];
        return (
          <div key={p.id} className={cn("p-3 rounded-lg border", cfg.bg)}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <AlertTriangle className={cn("h-4 w-4", cfg.color)} />
                <span className="text-sm font-medium">{p.vehicle}</span>
              </div>
              <Badge variant={cfg.badge} className="text-[10px]">{p.confidence}% confidence</Badge>
            </div>
            <p className="text-sm">{p.issue}</p>
            <p className="text-xs text-muted-foreground mt-1">~{p.milesUntil} miles remaining • {p.action}</p>
            <div className="flex gap-2 mt-2">
              <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => toast.success(`Service scheduled for ${p.vehicle}`)}>
                <Calendar className="h-3 w-3 mr-1" /> Schedule
              </Button>
              <Button size="sm" variant="ghost" className="h-6 text-[10px]" onClick={() => toast.info("Dismissed")}>
                Dismiss
              </Button>
            </div>
          </div>
        );
      })}
    </CardContent>
  </Card>
);

export default PredictiveMaintenancePanel;
