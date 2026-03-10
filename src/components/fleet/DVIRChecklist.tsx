import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ClipboardCheck, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const inspectionItems = [
  { id: "brakes", label: "Brakes", category: "Safety" },
  { id: "lights", label: "Lights & Reflectors", category: "Safety" },
  { id: "tires", label: "Tires & Wheels", category: "Safety" },
  { id: "horn", label: "Horn", category: "Safety" },
  { id: "mirrors", label: "Mirrors", category: "Safety" },
  { id: "windshield", label: "Windshield & Wipers", category: "Safety" },
  { id: "steering", label: "Steering Mechanism", category: "Mechanical" },
  { id: "fluids", label: "Fluid Levels", category: "Mechanical" },
  { id: "exhaust", label: "Exhaust System", category: "Mechanical" },
  { id: "coupling", label: "Coupling Devices", category: "Mechanical" },
  { id: "body", label: "Body & Frame", category: "Exterior" },
  { id: "emergency", label: "Emergency Equipment", category: "Exterior" },
];

type ItemStatus = "pass" | "fail" | "unchecked";

const DVIRChecklist = () => {
  const [tripType, setTripType] = useState<"pre" | "post">("pre");
  const [statuses, setStatuses] = useState<Record<string, ItemStatus>>(
    Object.fromEntries(inspectionItems.map((i) => [i.id, "unchecked"]))
  );

  const toggleStatus = (id: string) => {
    setStatuses((prev) => ({
      ...prev,
      [id]: prev[id] === "unchecked" ? "pass" : prev[id] === "pass" ? "fail" : "unchecked",
    }));
  };

  const allChecked = Object.values(statuses).every((s) => s !== "unchecked");
  const failCount = Object.values(statuses).filter((s) => s === "fail").length;
  const passCount = Object.values(statuses).filter((s) => s === "pass").length;

  const handleSubmit = () => {
    if (!allChecked) {
      toast.error("Complete all inspection items before submitting");
      return;
    }
    toast.success(`DVIR submitted: ${passCount} pass, ${failCount} fail`);
    setStatuses(Object.fromEntries(inspectionItems.map((i) => [i.id, "unchecked"])));
  };

  const categories = [...new Set(inspectionItems.map((i) => i.category))];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-primary" /> DVIR Checklist
          </CardTitle>
          <Select value={tripType} onValueChange={(v) => setTripType(v as "pre" | "post")}>
            <SelectTrigger className="w-[120px] h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pre">Pre-Trip</SelectItem>
              <SelectItem value="post">Post-Trip</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {categories.map((cat) => (
          <div key={cat}>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">{cat}</p>
            <div className="space-y-1">
              {inspectionItems.filter((i) => i.category === cat).map((item) => {
                const status = statuses[item.id];
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleStatus(item.id)}
                    className={cn(
                      "flex items-center justify-between w-full p-2.5 rounded-lg text-xs transition-colors min-h-[44px]",
                      status === "pass" ? "bg-success/10" : status === "fail" ? "bg-destructive/10" : "bg-muted/50 hover:bg-muted"
                    )}
                  >
                    <span className="font-medium">{item.label}</span>
                    {status === "pass" && <CheckCircle2 className="h-4 w-4 text-success" />}
                    {status === "fail" && <XCircle className="h-4 w-4 text-destructive" />}
                    {status === "unchecked" && <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="flex items-center gap-2 text-xs">
          <Badge variant="outline" className="bg-success/10 text-success border-success/20">{passCount} Pass</Badge>
          <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">{failCount} Fail</Badge>
          <Badge variant="outline">{Object.values(statuses).filter((s) => s === "unchecked").length} Remaining</Badge>
        </div>

        <Button onClick={handleSubmit} className="w-full" disabled={!allChecked}>
          Submit {tripType === "pre" ? "Pre-Trip" : "Post-Trip"} Report
        </Button>
      </CardContent>
    </Card>
  );
};

export default DVIRChecklist;
