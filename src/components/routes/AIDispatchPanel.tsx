import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, User, Truck, Route, ThumbsUp, ThumbsDown } from "lucide-react";
import { toast } from "sonner";

interface Recommendation {
  id: string;
  driver: string;
  vehicle: string;
  route: string;
  score: number;
  reasoning: string;
}

const mockRecommendations: Recommendation[] = [
  { id: "r1", driver: "J. Smith", vehicle: "Van #3", route: "Downtown Loop", score: 94, reasoning: "Best safety score, familiar with area, vehicle has full tank and recent maintenance" },
  { id: "r2", driver: "M. Johnson", vehicle: "Truck #7", route: "Airport Express", score: 88, reasoning: "CDL qualified, truck capacity matches heavy cargo, shortest deadhead distance" },
  { id: "r3", driver: "K. Williams", vehicle: "Van #1", route: "North Circuit", score: 82, reasoning: "Available HOS hours match route duration, eco-driving score reduces fuel cost" },
];

const AIDispatchPanel = () => {
  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" /> AI Dispatch Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {mockRecommendations.map((rec) => (
          <div key={rec.id} className="p-3 rounded-lg border border-border/50 bg-muted/30 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1"><User className="h-3 w-3 text-muted-foreground" /> {rec.driver}</span>
                <span className="flex items-center gap-1"><Truck className="h-3 w-3 text-muted-foreground" /> {rec.vehicle}</span>
                <span className="flex items-center gap-1"><Route className="h-3 w-3 text-muted-foreground" /> {rec.route}</span>
              </div>
              <Badge variant={rec.score >= 90 ? "default" : "secondary"} className="text-[10px]">
                {rec.score}% match
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground">{rec.reasoning}</p>
            <div className="flex gap-2">
              <Button size="sm" className="h-6 text-[10px] flex-1" onClick={() => toast.success(`Assigned ${rec.driver} to ${rec.route}`)}>
                <ThumbsUp className="h-3 w-3 mr-1" /> Accept
              </Button>
              <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => toast.info("Dismissed")}>
                <ThumbsDown className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default AIDispatchPanel;
