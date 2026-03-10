import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Package, Map, Clock, DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

interface HeroKPI {
  title: string;
  value: string | number;
  change: number;
  icon: React.ElementType;
  sparkData: number[];
  gradient: { from: string; to: string };
}

const generateSparkPoints = (data: number[]) =>
  data.map((v, i) => ({ x: i, y: v }));

const kpis: HeroKPI[] = [
  {
    title: "Total Deliveries",
    value: "2,847",
    change: 12.5,
    icon: Package,
    sparkData: [30, 45, 35, 55, 48, 62, 58, 72, 65, 80],
    gradient: { from: "from-primary/10", to: "to-primary/5" },
  },
  {
    title: "Active Routes",
    value: "24",
    change: 8.3,
    icon: Map,
    sparkData: [12, 18, 15, 22, 20, 25, 23, 28, 24, 30],
    gradient: { from: "from-secondary/10", to: "to-secondary/5" },
  },
  {
    title: "On-Time Rate",
    value: "94.2%",
    change: 2.1,
    icon: Clock,
    sparkData: [88, 90, 87, 92, 91, 93, 90, 94, 93, 95],
    gradient: { from: "from-info/10", to: "to-info/5" },
  },
  {
    title: "Cost Savings",
    value: "$12,450",
    change: 18.7,
    icon: DollarSign,
    sparkData: [5000, 6200, 5800, 7400, 8100, 9200, 8800, 10500, 11200, 12450],
    gradient: { from: "from-success/10", to: "to-success/5" },
  },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

const HeroKPICards = () => (
  <motion.div
    variants={container}
    initial="hidden"
    animate="show"
    className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
  >
    {kpis.map((kpi) => {
      const Icon = kpi.icon;
      const isPositive = kpi.change >= 0;
      const sparkPoints = generateSparkPoints(kpi.sparkData);
      return (
        <motion.div key={kpi.title} variants={item}>
          <Card
            className={cn(
              "relative overflow-hidden border-border/50 bg-gradient-to-br backdrop-blur-sm",
              kpi.gradient.from,
              kpi.gradient.to
            )}
          >
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background/80 shadow-sm">
                  <Icon className="h-4 w-4 text-foreground" />
                </div>
                <div
                  className={cn(
                    "flex items-center gap-0.5 text-xs font-semibold rounded-full px-2 py-0.5",
                    isPositive
                      ? "text-success bg-success/10"
                      : "text-destructive bg-destructive/10"
                  )}
                >
                  {isPositive ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {Math.abs(kpi.change)}%
                </div>
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-0.5">
                {kpi.title}
              </p>
              <p className="text-xl sm:text-2xl font-display font-bold tracking-tight">
                {kpi.value}
              </p>
              <div className="h-10 mt-2 -mx-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparkPoints}>
                    <defs>
                      <linearGradient id={`spark-${kpi.title}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="y"
                      stroke="hsl(var(--primary))"
                      strokeWidth={1.5}
                      fill={`url(#spark-${kpi.title})`}
                      dot={false}
                      isAnimationActive={true}
                      animationDuration={1200}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      );
    })}
  </motion.div>
);

export default HeroKPICards;
