import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Standardized status colors: success=green, primary/info=blue, warning=amber, destructive=red, muted=gray
const statusColors: Record<string, string> = {
  // Active/Healthy/Delivered → green (success)
  available: "bg-success/10 text-success border-success/20",
  delivered: "bg-success/10 text-success border-success/20",
  optimized: "bg-success/10 text-success border-success/20",
  completed: "bg-success/10 text-success border-success/20",
  active: "bg-success/10 text-success border-success/20",

  // In-Transit/Processing → blue (info/primary)
  en_route: "bg-info/10 text-info border-info/20",
  in_transit: "bg-info/10 text-info border-info/20",
  confirmed: "bg-info/10 text-info border-info/20",
  assigned: "bg-info/10 text-info border-info/20",
  picked_up: "bg-info/10 text-info border-info/20",

  // Warning/Pending → amber (warning)
  pending: "bg-warning/10 text-warning border-warning/20",
  on_break: "bg-warning/10 text-warning border-warning/20",
  maintenance: "bg-warning/10 text-warning border-warning/20",
  normal: "bg-warning/10 text-warning border-warning/20",

  // Critical/Overdue/Expired → red (destructive)
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  failed: "bg-destructive/10 text-destructive border-destructive/20",
  urgent: "bg-destructive/10 text-destructive border-destructive/20",
  high: "bg-destructive/10 text-destructive border-destructive/20",

  // Inactive/Idle → gray (muted)
  offline: "bg-muted text-muted-foreground border-border",
  draft: "bg-muted text-muted-foreground border-border",
  low: "bg-muted text-muted-foreground border-border",
};

const StatusBadge = ({ status }: { status: string }) => {
  const label = status.replace(/_/g, " ");
  return (
    <Badge variant="outline" className={cn("capitalize text-xs", statusColors[status] || "")}>
      {label}
    </Badge>
  );
};

export default StatusBadge;
