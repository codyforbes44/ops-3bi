import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import DemoRouteMap from "@/components/demo/DemoRouteMap";
import DemoTrackingMap from "@/components/demo/DemoTrackingMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import KPICard from "@/components/dashboard/KPICard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import {
  Truck, Package, BarChart3, Route, MapPin, Clock, DollarSign, Leaf,
  ArrowRight, TrendingUp, AlertTriangle, Zap, Eye, Shield, Timer,
  CheckCircle2, Circle, ArrowLeft,
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

// ── Animation Variants ─────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0, 0, 0.2, 1] as const } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0, 0, 0.2, 1] as const } },
};

const viewportOnce = { once: true, margin: "-60px" as any };

// ── Mock Data ──────────────────────────────────────────────

const costSavingsData = [
  { month: "Sep", savings: 2400 },
  { month: "Oct", savings: 3100 },
  { month: "Nov", savings: 2800 },
  { month: "Dec", savings: 4200 },
  { month: "Jan", savings: 4700 },
  { month: "Feb", savings: 5100 },
];

const deliveryPerformanceData = [
  { week: "W1", onTime: 88, late: 12 },
  { week: "W2", onTime: 91, late: 9 },
  { week: "W3", onTime: 89, late: 11 },
  { week: "W4", onTime: 93, late: 7 },
  { week: "W5", onTime: 95, late: 5 },
  { week: "W6", onTime: 94, late: 6 },
  { week: "W7", onTime: 96, late: 4 },
  { week: "W8", onTime: 97, late: 3 },
];

const fleetUtilData = [
  { name: "Active", value: 65, color: "hsl(var(--primary))" },
  { name: "Idle", value: 20, color: "hsl(var(--muted-foreground))" },
  { name: "Maintenance", value: 15, color: "hsl(var(--warning))" },
];

interface MockShipment {
  ref: string;
  origin: string;
  destination: string;
  status: string;
  priority: string;
  weight: string;
}

const mockShipments: MockShipment[] = [
  { ref: "SHP-2026-0847", origin: "142 Industrial Blvd, Chicago", destination: "89 Commerce Dr, Milwaukee", status: "in_transit", priority: "high", weight: "420 kg" },
  { ref: "SHP-2026-0848", origin: "55 Harbor Rd, Detroit", destination: "200 Main St, Cleveland", status: "confirmed", priority: "medium", weight: "185 kg" },
  { ref: "SHP-2026-0849", origin: "12 Warehouse Ln, Indianapolis", destination: "77 Oak Ave, Cincinnati", status: "delivered", priority: "low", weight: "310 kg" },
  { ref: "SHP-2026-0850", origin: "330 Freight Way, Minneapolis", destination: "45 River Rd, Des Moines", status: "pending", priority: "high", weight: "520 kg" },
  { ref: "SHP-2026-0851", origin: "8 Terminal Dr, St. Louis", destination: "162 Park Blvd, Kansas City", status: "in_transit", priority: "medium", weight: "275 kg" },
];

const shipmentColumns: Column<MockShipment>[] = [
  { header: "Reference", accessorKey: "ref", mobileLabel: "Ref" },
  { header: "Origin", accessorKey: "origin", hideOnMobile: true },
  { header: "Destination", accessorKey: "destination" },
  { header: "Status", cell: (row) => <StatusBadge status={row.status} />, mobileLabel: "Status" },
  { header: "Priority", cell: (row) => <Badge variant={row.priority === "high" ? "destructive" : "outline"} className="capitalize text-xs">{row.priority}</Badge>, mobileLabel: "Priority" },
  { header: "Weight", accessorKey: "weight", hideOnMobile: true },
];

interface MockVehicle {
  name: string;
  plate: string;
  type: string;
  capacity: string;
  mileage: string;
  status: string;
  alert?: string;
}

const mockVehicles: MockVehicle[] = [
  { name: "Express Van #7", plate: "RF-4521", type: "Van", capacity: "1,500 kg", mileage: "45,200 km", status: "en_route" },
  { name: "Heavy Hauler #3", plate: "RF-2289", type: "Truck", capacity: "8,000 kg", mileage: "112,400 km", status: "available", alert: "Oil change due in 800 km" },
  { name: "City Runner #12", plate: "RF-7834", type: "Van", capacity: "1,200 kg", mileage: "28,100 km", status: "available" },
  { name: "Cargo Master #1", plate: "RF-1055", type: "Truck", capacity: "12,000 kg", mileage: "89,600 km", status: "maintenance", alert: "Brake inspection scheduled" },
  { name: "Sprint Delivery #9", plate: "RF-6190", type: "Van", capacity: "1,500 kg", mileage: "61,300 km", status: "en_route" },
];

const vehicleColumns: Column<MockVehicle>[] = [
  { header: "Vehicle", accessorKey: "name" },
  { header: "Plate", accessorKey: "plate", hideOnMobile: true },
  { header: "Type", accessorKey: "type", mobileLabel: "Type" },
  { header: "Capacity", accessorKey: "capacity", hideOnMobile: true },
  { header: "Mileage", accessorKey: "mileage", hideOnMobile: true },
  { header: "Status", cell: (row) => <StatusBadge status={row.status} />, mobileLabel: "Status" },
];

const trackingSteps = [
  { label: "Order Created", time: "Feb 26, 09:14 AM", done: true },
  { label: "Confirmed", time: "Feb 26, 09:42 AM", done: true },
  { label: "Picked Up", time: "Feb 26, 11:05 AM", done: true },
  { label: "In Transit", time: "Feb 26, 11:32 AM", done: true },
  { label: "Out for Delivery", time: "Feb 26, 02:15 PM", done: false },
  { label: "Delivered", time: "—", done: false },
];

const aiInsights = [
  { icon: TrendingUp, text: "Route efficiency improved 12% this quarter, saving an estimated $8,400 in fuel costs.", type: "success" as const },
  { icon: Zap, text: "Consolidating Tuesday/Thursday routes could save $2,100/month and reduce fleet idle time by 18%.", type: "primary" as const },
  { icon: AlertTriangle, text: "Vehicle RF-2289 is approaching a maintenance milestone. Schedule service within 2 weeks to avoid downtime.", type: "warning" as const },
  { icon: Leaf, text: "Your fleet reduced CO₂ emissions by 14% compared to last quarter — equivalent to planting 42 trees.", type: "success" as const },
];

// ── Component ──────────────────────────────────────────────

const Demo = () => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const bgY1 = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const bgY2 = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      {/* Demo Badge */}
      <motion.div
        className="fixed top-16 right-3 sm:right-4 z-50"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <Badge className="bg-warning text-warning-foreground shadow-lg px-3 py-1.5 text-xs font-semibold">
          <Eye className="h-3 w-3 mr-1.5" /> Demo Mode
        </Badge>
      </motion.div>

      {/* Header */}
      <motion.header
        className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="container flex h-14 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => navigate("/")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              <span className="font-display text-lg font-bold">Logistics Platform</span>
            </div>
          </div>
          <Button size="sm" onClick={() => navigate("/dashboard")}>
            Get Started <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </motion.header>

      <main className="container px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8 pb-24">
        {/* Parallax Hero Section */}
        <div ref={heroRef} className="relative">
          <motion.div
            className="absolute -top-10 -left-20 w-72 h-72 rounded-full bg-primary/5 blur-3xl pointer-events-none"
            style={{ scale: bgScale, y: bgY1 }}
          />
          <motion.div
            className="absolute -top-6 -right-16 w-56 h-56 rounded-full bg-accent/10 blur-3xl pointer-events-none"
            style={{ scale: bgScale, y: bgY2 }}
          />
          <motion.div
            className="space-y-1 relative"
            style={{ y: heroY, opacity: heroOpacity }}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h1 className="font-display text-2xl sm:text-3xl font-bold">Interactive Demo</h1>
            <p className="text-sm text-muted-foreground">Explore the platform with realistic sample data — no account needed.</p>
          </motion.div>
        </div>

        {/* KPI Cards */}
        <motion.div
          className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible snap-x"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {[
            { title: "Active Vehicles", value: 12, icon: Truck, variant: "primary" as const, trend: { value: 8, isPositive: true } },
            { title: "Total Shipments", value: 847, icon: Package, variant: "success" as const, trend: { value: 15, isPositive: true } },
            { title: "Deliveries Completed", value: "1,203", icon: CheckCircle2, variant: "success" as const, trend: { value: 12, isPositive: true } },
            { title: "Active Routes", value: 34, icon: Route, variant: "primary" as const, trend: { value: 5, isPositive: true } },
          ].map((kpi) => (
            <motion.div key={kpi.title} className="min-w-[200px] sm:min-w-0 snap-start" variants={staggerItem}>
              <KPICard {...kpi} />
            </motion.div>
          ))}
        </motion.div>

        {/* Charts Row */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          {/* Cost Savings */}
          <motion.div variants={staggerItem}>
            <Card className="lg:col-span-1">
              <CardHeader className="p-4 sm:p-6 pb-2">
                <CardTitle className="text-base font-semibold">Monthly Cost Savings</CardTitle>
                <CardDescription className="text-xs">AI-optimized route savings over 6 months</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={costSavingsData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" className="text-xs fill-muted-foreground" tick={{ fontSize: 12 }} />
                    <YAxis className="text-xs fill-muted-foreground" tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v / 1000}k`} />
                    <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, "Savings"]} />
                    <Bar dataKey="savings" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Delivery Performance */}
          <motion.div variants={staggerItem}>
            <Card className="lg:col-span-1">
              <CardHeader className="p-4 sm:p-6 pb-2">
                <CardTitle className="text-base font-semibold">Delivery Performance</CardTitle>
                <CardDescription className="text-xs">On-time vs late delivery rates</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0">
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={deliveryPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="week" tick={{ fontSize: 12 }} className="fill-muted-foreground" />
                    <YAxis tick={{ fontSize: 12 }} className="fill-muted-foreground" unit="%" />
                    <Tooltip />
                    <Line type="monotone" dataKey="onTime" stroke="hsl(var(--success))" strokeWidth={2} name="On Time" dot={false} />
                    <Line type="monotone" dataKey="late" stroke="hsl(var(--destructive))" strokeWidth={2} name="Late" dot={false} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Fleet Utilization */}
          <motion.div variants={staggerItem}>
            <Card className="lg:col-span-1">
              <CardHeader className="p-4 sm:p-6 pb-2">
                <CardTitle className="text-base font-semibold">Fleet Utilization</CardTitle>
                <CardDescription className="text-xs">Current vehicle status breakdown</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 flex items-center justify-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={fleetUtilData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name} ${value}%`}>
                      {fleetUtilData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => [`${v}%`, ""]} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          {[
            { icon: Timer, label: "Avg Delivery Time", value: "2.4 hrs" },
            { icon: Package, label: "Deliveries / Day", value: "47" },
            { icon: DollarSign, label: "Cost / Delivery", value: "$18.40" },
            { icon: Leaf, label: "Green Score", value: "A+" },
          ].map((s) => (
            <motion.div key={s.label} variants={staggerItem}>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <s.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground truncate">{s.label}</p>
                    <p className="text-lg font-display font-bold">{s.value}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Recent Shipments */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={scaleIn}
        >
          <Card>
            <CardHeader className="p-4 sm:p-6 pb-2">
              <CardTitle className="text-base font-semibold">Recent Shipments</CardTitle>
              <CardDescription className="text-xs">Latest shipments across your network</CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-2">
              <ResponsiveTable data={mockShipments} columns={shipmentColumns} keyExtractor={(r) => r.ref} />
            </CardContent>
          </Card>
        </motion.div>

        {/* Feature Tabs */}
        <motion.div
          className="space-y-2"
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={fadeUp}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-display text-xl sm:text-2xl font-bold">Explore Features</h2>
          <p className="text-sm text-muted-foreground">Click each tab to see the platform's core modules in action.</p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={scaleIn}
        >
          <Tabs defaultValue="routes" className="space-y-4">
            <TabsList className="w-full flex overflow-x-auto">
              <TabsTrigger value="routes" className="flex-1 min-w-0 text-xs sm:text-sm"><MapPin className="h-3.5 w-3.5 mr-1.5 shrink-0 hidden sm:inline" />Routes</TabsTrigger>
              <TabsTrigger value="tracking" className="flex-1 min-w-0 text-xs sm:text-sm"><Package className="h-3.5 w-3.5 mr-1.5 shrink-0 hidden sm:inline" />Tracking</TabsTrigger>
              <TabsTrigger value="fleet" className="flex-1 min-w-0 text-xs sm:text-sm"><Truck className="h-3.5 w-3.5 mr-1.5 shrink-0 hidden sm:inline" />Fleet</TabsTrigger>
              <TabsTrigger value="analytics" className="flex-1 min-w-0 text-xs sm:text-sm"><BarChart3 className="h-3.5 w-3.5 mr-1.5 shrink-0 hidden sm:inline" />AI Insights</TabsTrigger>
            </TabsList>

            {/* Route Optimization Tab */}
            <TabsContent value="routes">
              <Card>
                <CardHeader className="p-4 sm:p-6 pb-2">
                  <CardTitle className="text-base font-semibold">Route Optimization Result</CardTitle>
                  <CardDescription className="text-xs">AI-optimized "Chicago Metro Loop" route</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-2 space-y-4">
                  <motion.div
                    className="grid grid-cols-2 sm:grid-cols-4 gap-4"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                  >
                    {[
                      { icon: MapPin, label: "Total Distance", value: "127.4 km", sub: "vs 168.2 km unoptimized" },
                      { icon: Clock, label: "Est. Duration", value: "185 min", sub: "43 min saved" },
                      { icon: DollarSign, label: "Est. Cost", value: "$342", sub: "$127 saved" },
                      { icon: Leaf, label: "CO₂ Reduced", value: "8.2 kg", sub: "23% reduction" },
                    ].map((m) => (
                      <motion.div key={m.label} className="space-y-1 p-3 rounded-lg border bg-card" variants={staggerItem}>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <m.icon className="h-4 w-4" />
                          <span className="text-xs font-medium">{m.label}</span>
                        </div>
                        <p className="text-xl font-display font-bold">{m.value}</p>
                        <p className="text-xs text-success font-medium">{m.sub}</p>
                      </motion.div>
                    ))}
                  </motion.div>

                  {/* Interactive Map */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                  >
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Optimized Route Map</p>
                    <DemoRouteMap />
                  </motion.div>

                  <motion.div
                    className="p-3 rounded-lg border bg-muted/50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.4 }}
                  >
                    <p className="text-xs text-muted-foreground mb-1 font-medium">Optimized Stop Order</p>
                    <div className="flex flex-wrap items-center gap-1 text-xs">
                      {["Warehouse HQ", "Stop A — Loop District", "Stop B — West Side", "Stop C — Midway", "Stop D — South Shore", "Stop E — Hyde Park", "Return to HQ"].map((stop, i, arr) => (
                        <motion.span
                          key={stop}
                          className="flex items-center gap-1"
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6 + i * 0.08, duration: 0.3 }}
                        >
                          <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">{stop}</span>
                          {i < arr.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
                        </motion.span>
                      ))}
                    </div>
                  </motion.div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Shipment Tracking Tab */}
            <TabsContent value="tracking">
              <Card>
                <CardHeader className="p-4 sm:p-6 pb-2">
                  <CardTitle className="text-base font-semibold">Shipment SHP-2026-0847</CardTitle>
                  <CardDescription className="text-xs">Chicago → Milwaukee · 420 kg · High Priority</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-2 space-y-4">
                  <div className="space-y-0">
                    {trackingSteps.map((step, i) => (
                      <motion.div
                        key={step.label}
                        className="flex gap-3 items-start"
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.12, duration: 0.35, ease: "easeOut" }}
                      >
                        <div className="flex flex-col items-center">
                          {step.done ? (
                            <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                          ) : (
                            <Circle className="h-5 w-5 text-muted-foreground/40 shrink-0" />
                          )}
                          {i < trackingSteps.length - 1 && (
                            <div className={`w-0.5 h-8 ${step.done ? "bg-success" : "bg-border"}`} />
                          )}
                        </div>
                        <div className="pb-6">
                          <p className={`text-sm font-medium ${step.done ? "text-foreground" : "text-muted-foreground"}`}>{step.label}</p>
                          <p className="text-xs text-muted-foreground">{step.time}</p>
                        </div>
                      </motion.div>
                    ))}
                    </div>

                  {/* Tracking Map */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                  >
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Live Shipment Tracking</p>
                    <DemoTrackingMap />
                  </motion.div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Fleet Management Tab */}
            <TabsContent value="fleet">
              <Card>
                <CardHeader className="p-4 sm:p-6 pb-2">
                  <CardTitle className="text-base font-semibold">Fleet Overview</CardTitle>
                  <CardDescription className="text-xs">Vehicles with predictive maintenance alerts</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-2 space-y-4">
                  <ResponsiveTable data={mockVehicles} columns={vehicleColumns} keyExtractor={(r) => r.plate} />
                  {/* Maintenance Alerts */}
                  <motion.div
                    className="space-y-2 pt-2"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                  >
                    <p className="text-sm font-semibold flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-warning" /> Predictive Maintenance Alerts
                    </p>
                    {mockVehicles.filter((v) => v.alert).map((v) => (
                      <motion.div
                        key={v.plate}
                        className="flex items-center gap-3 p-3 rounded-lg border bg-warning/5 border-warning/20"
                        variants={staggerItem}
                      >
                        <Truck className="h-4 w-4 text-warning shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{v.name} <span className="text-muted-foreground">({v.plate})</span></p>
                          <p className="text-xs text-muted-foreground">{v.alert}</p>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics & AI Tab */}
            <TabsContent value="analytics">
              <Card>
                <CardHeader className="p-4 sm:p-6 pb-2">
                  <CardTitle className="text-base font-semibold">AI-Powered Insights</CardTitle>
                  <CardDescription className="text-xs">Actionable recommendations from your logistics data</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-2 space-y-3">
                  {aiInsights.map((insight, i) => {
                    const colors = {
                      success: "bg-success/5 border-success/20",
                      primary: "bg-primary/5 border-primary/20",
                      warning: "bg-warning/5 border-warning/20",
                    };
                    const iconColors = {
                      success: "text-success",
                      primary: "text-primary",
                      warning: "text-warning",
                    };
                    return (
                      <motion.div
                        key={i}
                        className={`flex gap-3 p-3 sm:p-4 rounded-lg border ${colors[insight.type]}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.12, duration: 0.35 }}
                      >
                        <insight.icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColors[insight.type]}`} />
                        <p className="text-sm">{insight.text}</p>
                      </motion.div>
                    );
                  })}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>

      {/* Sticky CTA Banner */}
      <motion.div
        className="fixed bottom-0 inset-x-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.5, ease: "easeOut" }}
      >
        <div className="container flex items-center justify-between gap-4 px-4 sm:px-6 py-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">Ready to optimize your logistics?</p>
            <p className="text-xs text-muted-foreground hidden sm:block">Start your free trial — no credit card required.</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" className="hidden sm:inline-flex" onClick={() => navigate("/")}>
              Back to Home
            </Button>
            <Button size="sm" onClick={() => navigate("/auth")}>
              Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Demo;
