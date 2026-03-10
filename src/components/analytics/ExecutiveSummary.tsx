import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, TrendingUp, TrendingDown, Package, Percent, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { motion } from "framer-motion";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

const metrics = [
  { label: "Revenue", value: "$62,400", prev: "$54,800", change: 13.9, positive: true, icon: DollarSign, color: "text-success" },
  { label: "Total Costs", value: "$37,200", prev: "$35,100", change: 5.9, positive: false, icon: TrendingDown, color: "text-destructive" },
  { label: "Profit Margin", value: "40.4%", prev: "36.0%", change: 12.2, positive: true, icon: Percent, color: "text-primary" },
  { label: "Deliveries", value: "847", prev: "712", change: 19.0, positive: true, icon: Package, color: "text-info" },
];

const ExecutiveSummary = () => (
  <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
    {metrics.map((m) => (
      <motion.div key={m.label} variants={item}>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{m.label}</p>
                <p className="text-2xl font-bold mt-1">{m.value}</p>
                <div className="flex items-center gap-1 mt-1">
                  {m.positive ? <ArrowUpRight className="h-3 w-3 text-success" /> : <ArrowDownRight className="h-3 w-3 text-destructive" />}
                  <span className={`text-xs ${m.positive ? "text-success" : "text-destructive"}`}>{m.change}%</span>
                  <span className="text-xs text-muted-foreground">vs last month</span>
                </div>
              </div>
              <m.icon className={`h-7 w-7 ${m.color} opacity-60`} />
            </div>
          </CardContent>
        </Card>
      </motion.div>
    ))}
  </motion.div>
);

export default ExecutiveSummary;
