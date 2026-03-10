import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Sparkles, ChevronDown, Zap, TrendingUp, Fuel, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

interface AIInsight {
  id: string;
  icon: React.ElementType;
  title: string;
  description: string;
  confidence: number;
  impact: "high" | "medium" | "low";
  action: string;
}

const insights: AIInsight[] = [
  {
    id: "1",
    icon: Fuel,
    title: "Route optimization saved 23% fuel this week",
    description: "AI-optimized routes for the downtown corridor reduced average fuel consumption from 18L to 13.9L per route.",
    confidence: 94,
    impact: "high",
    action: "View Details",
  },
  {
    id: "2",
    icon: TrendingUp,
    title: "Predicted 15% demand surge next Tuesday",
    description: "Based on historical patterns and weather data, expect higher delivery volumes in the eastern district.",
    confidence: 87,
    impact: "medium",
    action: "Pre-allocate",
  },
  {
    id: "3",
    icon: Shield,
    title: "2 vehicles approaching maintenance threshold",
    description: "Vehicles V-03 and V-11 are predicted to need brake servicing within 5 days based on mileage patterns.",
    confidence: 91,
    impact: "high",
    action: "Schedule",
  },
  {
    id: "4",
    icon: Zap,
    title: "Driver efficiency up 8% after reassignment",
    description: "Reassigning Mike Chen to Route R-7 improved delivery times by an average of 12 minutes.",
    confidence: 82,
    impact: "medium",
    action: "Apply More",
  },
];

const impactColors = {
  high: "bg-success/10 text-success border-success/30",
  medium: "bg-warning/10 text-warning border-warning/30",
  low: "bg-muted text-muted-foreground border-border",
};

const AIInsightsPanel = () => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
    >
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <Card className="border-border/50 bg-gradient-to-br from-primary/[0.03] to-transparent">
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="font-display text-lg flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  AI Insights
                  <Badge variant="secondary" className="text-[10px] ml-1">
                    {insights.length} new
                  </Badge>
                </CardTitle>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-muted-foreground transition-transform",
                    isOpen && "rotate-180"
                  )}
                />
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0">
              <AnimatePresence>
                <div className="space-y-3">
                  {insights.map((insight, i) => {
                    const Icon = insight.icon;
                    return (
                      <motion.div
                        key={insight.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="flex items-start gap-3 p-3 rounded-lg bg-background/60 border border-border/50"
                      >
                        <div className="mt-0.5 shrink-0 h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <p className="text-sm font-medium leading-snug">{insight.title}</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">{insight.description}</p>
                          <div className="flex items-center gap-3 pt-1">
                            <div className="flex items-center gap-1.5 flex-1 max-w-[140px]">
                              <span className="text-[10px] text-muted-foreground shrink-0">Confidence</span>
                              <Progress value={insight.confidence} className="h-1.5" />
                              <span className="text-[10px] font-medium shrink-0">{insight.confidence}%</span>
                            </div>
                            <Badge
                              variant="outline"
                              className={cn("text-[10px] capitalize", impactColors[insight.impact])}
                            >
                              {insight.impact}
                            </Badge>
                            <Button variant="ghost" size="sm" className="h-6 text-[10px] text-primary ml-auto">
                              {insight.action}
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </AnimatePresence>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </motion.div>
  );
};

export default AIInsightsPanel;
