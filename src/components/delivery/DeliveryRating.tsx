import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DeliveryRating = () => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submit = () => {
    if (rating === 0) { toast.error("Please select a rating"); return; }
    setSubmitted(true);
    toast.success("Thank you for your feedback!");
  };

  if (submitted) {
    return (
      <Card>
        <CardContent className="py-8 text-center space-y-2">
          <div className="flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} className={cn("h-6 w-6", i <= rating ? "fill-warning text-warning" : "text-muted")} />
            ))}
          </div>
          <p className="text-sm font-medium">Thank you for your feedback!</p>
          <p className="text-xs text-muted-foreground">Your rating helps us improve.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Rate This Delivery</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              className="p-1 transition-transform hover:scale-110"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(i)}
            >
              <Star className={cn("h-8 w-8 transition-colors", (hover || rating) >= i ? "fill-warning text-warning" : "text-muted-foreground/30")} />
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-center">
          {rating === 0 ? "Tap a star to rate" : ["", "Poor", "Fair", "Good", "Very Good", "Excellent"][rating]}
        </p>
        <Textarea placeholder="Tell us more about your experience..." value={feedback} onChange={(e) => setFeedback(e.target.value)} className="h-16 text-sm" />
        <Button className="w-full" onClick={submit}>Submit Rating</Button>
      </CardContent>
    </Card>
  );
};

export default DeliveryRating;
