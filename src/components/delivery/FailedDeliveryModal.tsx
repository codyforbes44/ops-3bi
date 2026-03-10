import { useState } from "react";
import { AdaptiveDialog } from "@/components/ui/adaptive-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const failReasons = [
  "Not Home",
  "Wrong Address",
  "Refused Delivery",
  "Access Restricted",
  "Damaged Package",
  "Other",
];

interface FailedDeliveryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deliveryId?: string;
}

const FailedDeliveryModal = ({ open, onOpenChange, deliveryId }: FailedDeliveryModalProps) => {
  const [reason, setReason] = useState("Not Home");
  const [notes, setNotes] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState<Date>();

  const handleSubmit = () => {
    toast.success(`Delivery ${deliveryId?.slice(0, 8) || ""} marked as failed. ${rescheduleDate ? `Rescheduled for ${format(rescheduleDate, "MMM d")}` : ""}`);
    onOpenChange(false);
  };

  return (
    <AdaptiveDialog open={open} onOpenChange={onOpenChange} title="Failed Delivery Report" className="max-w-md">
      <div className="space-y-4">
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <p className="text-sm text-destructive">Report why this delivery attempt failed</p>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-medium">Reason</Label>
          <RadioGroup value={reason} onValueChange={setReason} className="grid grid-cols-2 gap-2">
            {failReasons.map((r) => (
              <div key={r} className={cn("flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors", reason === r ? "border-primary bg-primary/5" : "border-border")}>
                <RadioGroupItem value={r} id={r} />
                <Label htmlFor={r} className="text-xs cursor-pointer">{r}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-medium">Reschedule Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("w-full justify-start text-left font-normal h-9 text-sm", !rescheduleDate && "text-muted-foreground")}>
                <CalendarIcon className="h-4 w-4 mr-2" />
                {rescheduleDate ? format(rescheduleDate, "PPP") : "Pick a reschedule date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={rescheduleDate} onSelect={setRescheduleDate} disabled={(d) => d < new Date()} initialFocus className="p-3 pointer-events-auto" />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-medium">Additional Notes</Label>
          <Textarea placeholder="Describe the situation..." value={notes} onChange={(e) => setNotes(e.target.value)} className="h-20 text-sm" />
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="flex-1" onClick={handleSubmit}>Submit Report</Button>
        </div>
      </div>
    </AdaptiveDialog>
  );
};

export default FailedDeliveryModal;
