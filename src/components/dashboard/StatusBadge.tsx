import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  available: "bg-success/10 text-success border-success/20",
  en_route: "bg-primary/10 text-primary border-primary/20",
  on_break: "bg-warning/10 text-warning border-warning/20",
  offline: "bg-muted text-muted-foreground border-border",
  maintenance: "bg-warning/10 text-warning border-warning/20",
  pending: "bg-muted text-muted-foreground border-border",
  confirmed: "bg-info/10 text-info border-info/20",
  in_transit: "bg-primary/10 text-primary border-primary/20",
  delivered: "bg-success/10 text-success border-success/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  failed: "bg-destructive/10 text-destructive border-destructive/20",
  assigned: "bg-info/10 text-info border-info/20",
  picked_up: "bg-primary/10 text-primary border-primary/20",
  draft: "bg-muted text-muted-foreground border-border",
  optimized: "bg-success/10 text-success border-success/20",
  active: "bg-primary/10 text-primary border-primary/20",
  completed: "bg-success/10 text-success border-success/20",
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
