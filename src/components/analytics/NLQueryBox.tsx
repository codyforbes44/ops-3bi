import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";

const examples = [
  "What was the total fuel cost last month?",
  "Which driver had the most deliveries this week?",
  "Show me vehicles overdue for maintenance",
  "Compare delivery volume this month vs last month",
];

const mockAnswers: Record<string, string> = {
  fuel: "Total fuel cost last month was $12,450 across 24 vehicles, averaging $518.75/vehicle. This is 3.2% lower than the previous month.",
  driver: "K. Williams led with 420 deliveries this week (avg 84/day), followed by J. Smith with 378 deliveries.",
  maintenance: "3 vehicles are overdue: Van #3 (oil change, 500km overdue), Truck #7 (brake inspection, 2 weeks overdue), Van #1 (tire rotation, 1 week overdue).",
  default: "Based on current data: your fleet operates at 78% utilization with an average cost-per-mile of $0.93. On-time delivery rate is 94.2% this period.",
};

const NLQueryBox = () => {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setAnswer("");
    // Simulate AI response
    await new Promise((r) => setTimeout(r, 1200));
    const q = query.toLowerCase();
    const key = q.includes("fuel") ? "fuel" : q.includes("driver") || q.includes("most") ? "driver" : q.includes("maintenance") ? "maintenance" : "default";
    setAnswer(mockAnswers[key]);
    setLoading(false);
  };

  return (
    <Card className="border-primary/20">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary shrink-0" />
          <p className="text-sm font-medium">Ask about your fleet data</p>
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Ask about your fleet data..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAsk()}
            className="h-9"
          />
          <Button size="sm" className="h-9" onClick={handleAsk} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        {!answer && !loading && (
          <div className="flex flex-wrap gap-1.5">
            {examples.map((ex) => (
              <button
                key={ex}
                className="text-[10px] text-muted-foreground hover:text-primary px-2 py-1 rounded-md border border-border/50 hover:border-primary/30 transition-colors"
                onClick={() => { setQuery(ex); }}
              >
                {ex}
              </button>
            ))}
          </div>
        )}
        {answer && (
          <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
            <p className="text-sm">{answer}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NLQueryBox;
