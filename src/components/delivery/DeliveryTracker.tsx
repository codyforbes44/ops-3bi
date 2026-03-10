import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, Truck, CheckCircle2, MapPin, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeliveryTrackerProps {
  trackingId?: string;
  status?: string;
  recipientName?: string;
  driverName?: string;
  estimatedMinutes?: number;
}

const steps = [
  { key: "placed", label: "Order Placed", icon: Package },
  { key: "picked_up", label: "Picked Up", icon: MapPin },
  { key: "in_transit", label: "In Transit", icon: Truck },
  { key: "out_delivery", label: "Out for Delivery", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

const statusToStep: Record<string, number> = {
  assigned: 0, picked_up: 1, in_transit: 2, out_delivery: 3, delivered: 4, failed: -1,
};

const DeliveryTracker = ({ trackingId = "TRK-482910", status = "in_transit", recipientName = "John Doe", driverName = "J. Smith", estimatedMinutes = 35 }: DeliveryTrackerProps) => {
  const activeStep = statusToStep[status] ?? 0;

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Live Delivery Tracking</CardTitle>
          <Badge variant="outline" className="font-mono text-[10px]">{trackingId}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* ETA Countdown */}
        <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
          <Clock className="h-5 w-5 text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">Estimated Arrival</p>
            <p className="text-lg font-bold">{estimatedMinutes} min</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-muted-foreground">Driver</p>
            <p className="text-sm font-medium">{driverName}</p>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative">
          {steps.map((step, i) => {
            const isActive = i === activeStep;
            const isComplete = i < activeStep;
            const isFailed = status === "failed" && i === 0;
            const Icon = step.icon;

            return (
              <div key={step.key} className="flex items-start gap-3 relative">
                {i < steps.length - 1 && (
                  <div className={cn("absolute left-[15px] top-8 w-0.5 h-6", isComplete ? "bg-success" : "bg-border")} />
                )}
                <div className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all",
                  isComplete ? "bg-success border-success text-success-foreground" :
                  isActive ? "bg-primary border-primary text-primary-foreground animate-pulse" :
                  isFailed ? "bg-destructive border-destructive text-destructive-foreground" :
                  "bg-muted border-border text-muted-foreground"
                )}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className={cn("pb-6", i === steps.length - 1 && "pb-0")}>
                  <p className={cn("text-sm font-medium", isActive && "text-primary", !isActive && !isComplete && "text-muted-foreground")}>{step.label}</p>
                  {isComplete && <p className="text-[10px] text-success">Completed</p>}
                  {isActive && <p className="text-[10px] text-primary">In progress</p>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-xs text-muted-foreground text-center">
          Recipient: <span className="font-medium text-foreground">{recipientName}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default DeliveryTracker;
