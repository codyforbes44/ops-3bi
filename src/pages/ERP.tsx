import { useState, useCallback, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import ERPSetupWizard from "@/components/erp/ERPSetupWizard";
import ERPConnectionCard from "@/components/erp/ERPConnectionCard";
import ERPSyncLogs from "@/components/erp/ERPSyncLogs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Boxes, Package, Search, AlertTriangle, TrendingUp, DollarSign, Warehouse, Bell, BarChart3, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useERPConnections, useERPInventory, useERPOrders, useConvertERPOrder } from "@/hooks/useERP";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import type { ERPInventory, ERPOrder } from "@/types";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

const revenueData = [
  { month: "Jan", revenue: 42000, costs: 28000 },
  { month: "Feb", revenue: 48000, costs: 31000 },
  { month: "Mar", revenue: 45000, costs: 29000 },
  { month: "Apr", revenue: 53000, costs: 33000 },
  { month: "May", revenue: 58000, costs: 35000 },
  { month: "Jun", revenue: 62000, costs: 37000 },
];

const allocationData = [
  { name: "Warehouse A", value: 40, color: "hsl(var(--primary))" },
  { name: "Warehouse B", value: 30, color: "hsl(var(--destructive))" },
  { name: "In Transit", value: 20, color: "hsl(var(--muted-foreground))" },
  { name: "Returns", value: 10, color: "hsl(var(--accent-foreground))" },
];

const ERP = () => {
  const { user } = useAuth();
  const { data: connections = [], refetch: refetchConnections } = useERPConnections();
  const { data: inventory = [] } = useERPInventory();
  const { data: orders = [] } = useERPOrders();
  const convertOrder = useConvertERPOrder();
  const [wizardOpen, setWizardOpen] = useState(false);
  const [searchInv, setSearchInv] = useState("");
  const [filterStock, setFilterStock] = useState("all");

  const handleRefresh = useCallback(() => { refetchConnections(); }, [refetchConnections]);

  const handleConvertToShipment = useCallback(async (order: ERPOrder) => {
    try {
      await convertOrder.mutateAsync({ order, userId: user?.id });
      toast.success("Shipment created");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Conversion failed");
    }
  }, [convertOrder, user?.id]);

  const filteredInv = useMemo(() => {
    return inventory.filter((i) => {
      if (searchInv && !i.product_name.toLowerCase().includes(searchInv.toLowerCase()) && !i.sku.toLowerCase().includes(searchInv.toLowerCase())) return false;
      if (filterStock === "low" && i.quantity_on_hand >= i.reorder_level) return false;
      if (filterStock === "ok" && i.quantity_on_hand < i.reorder_level) return false;
      return true;
    });
  }, [inventory, searchInv, filterStock]);

  const stats = useMemo(() => {
    const totalItems = inventory.length;
    const lowStock = inventory.filter((i) => i.quantity_on_hand < i.reorder_level && i.reorder_level > 0).length;
    const totalValue = inventory.reduce((sum, i) => sum + i.quantity_on_hand * Number(i.unit_cost), 0);
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    return { totalItems, lowStock, totalValue, pendingOrders };
  }, [inventory, orders]);

  const inventoryColumns: Column<ERPInventory>[] = [
    { header: "SKU", cell: (i) => <span className="font-mono text-xs">{i.sku}</span> },
    { header: "Product", cell: (i) => <span className="font-medium text-sm">{i.product_name}</span> },
    { header: "Stock", cell: (i) => (
      <div className="flex items-center gap-2">
        <span className="text-sm">{i.quantity_on_hand}</span>
        {i.quantity_on_hand < i.reorder_level && i.reorder_level > 0 && <AlertTriangle className="h-3 w-3 text-destructive" />}
      </div>
    )},
    { header: "Level", cell: (i) => {
      const pct = i.reorder_level > 0 ? Math.min(100, (i.quantity_on_hand / (i.reorder_level * 2)) * 100) : 100;
      return <Progress value={pct} className={`h-1.5 w-16 ${pct < 30 ? "[&>div]:bg-destructive" : pct < 60 ? "[&>div]:bg-amber-500" : ""}`} />;
    }},
    { header: "Reorder", cell: (i) => i.reorder_level },
    { header: "Location", cell: (i) => i.warehouse_location || "—" },
    { header: "Unit Cost", cell: (i) => `$${Number(i.unit_cost).toFixed(2)}` },
    { header: "Status", cell: (i) => i.quantity_on_hand < i.reorder_level && i.reorder_level > 0 ? <Badge variant="destructive" className="text-xs">Low</Badge> : <Badge variant="secondary" className="text-xs">OK</Badge> },
  ];

  const orderColumns: Column<ERPOrder>[] = [
    { header: "Order #", cell: (o) => <span className="font-mono text-xs">{o.order_number || o.external_id || "—"}</span> },
    { header: "Type", cell: (o) => <span className="capitalize text-sm">{o.order_type}</span> },
    { header: "Status", cell: (o) => <Badge variant={o.status === "pending" ? "secondary" : "default"}>{o.status}</Badge> },
    { header: "Value", cell: (o) => `$${Number(o.total_value).toFixed(2)}` },
    { header: "Priority", cell: (o) => <Badge variant={o.priority === "urgent" ? "destructive" : "secondary"}>{o.priority}</Badge> },
    { header: "Action", cell: (o) => o.status === "pending" ? <Button size="sm" variant="outline" onClick={() => handleConvertToShipment(o)}>→ Ship</Button> : null },
  ];

  return (
    <DashboardLayout>
      <ERPSetupWizard open={wizardOpen} onClose={() => setWizardOpen(false)} onCreated={handleRefresh} />
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="ERP & Resources"
          subtitle="Inventory, orders, and resource management"
          actions={<Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Connect ERP</Button>}
        />

        {/* Overview Cards */}
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Inventory Items", value: stats.totalItems, icon: Boxes, color: "text-primary", trend: null },
            { label: "Low Stock Alerts", value: stats.lowStock, icon: AlertTriangle, color: "text-destructive", trend: stats.lowStock > 0 ? "warning" : null },
            { label: "Inventory Value", value: `$${stats.totalValue.toLocaleString()}`, icon: DollarSign, color: "text-emerald-500", trend: "up" },
            { label: "Pending Orders", value: stats.pendingOrders, icon: Package, color: "text-amber-500", trend: null },
          ].map((s) => (
            <motion.div key={s.label} variants={item}>
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                      <p className="text-2xl font-bold mt-1">{s.value}</p>
                      {s.trend === "up" && <p className="text-xs text-emerald-500 flex items-center gap-0.5 mt-1"><ArrowUpRight className="h-3 w-3" />+12%</p>}
                      {s.trend === "warning" && <p className="text-xs text-destructive flex items-center gap-0.5 mt-1"><ArrowDownRight className="h-3 w-3" />Needs attention</p>}
                    </div>
                    <s.icon className={`h-8 w-8 ${s.color} opacity-60`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Connections */}
        {connections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {connections.map((c) => <ERPConnectionCard key={c.id} connection={c} onRefresh={handleRefresh} />)}
          </div>
        ) : (
          <Card>
            <CardContent className="py-10 text-center">
              <Boxes className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-display text-lg font-semibold mb-2">No ERP Connections</h3>
              <p className="text-muted-foreground mb-4">Connect your ERP system to sync inventory and orders</p>
              <Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Connect ERP</Button>
            </CardContent>
          </Card>
        )}

        {/* Main Tabs */}
        <Tabs defaultValue="inventory">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="inventory" className="flex-1 sm:flex-initial">Inventory ({inventory.length})</TabsTrigger>
            <TabsTrigger value="orders" className="flex-1 sm:flex-initial">Orders ({orders.length})</TabsTrigger>
            <TabsTrigger value="analytics" className="flex-1 sm:flex-initial">Analytics</TabsTrigger>
            <TabsTrigger value="logs" className="flex-1 sm:flex-initial">Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="space-y-3 mt-3">
            <Card className="border-border/50">
              <CardContent className="p-3 flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search products or SKU..." className="pl-9" value={searchInv} onChange={(e) => setSearchInv(e.target.value)} />
                </div>
                <Select value={filterStock} onValueChange={setFilterStock}>
                  <SelectTrigger className="w-[130px]"><SelectValue placeholder="Stock" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stock</SelectItem>
                    <SelectItem value="low">Low Stock</SelectItem>
                    <SelectItem value="ok">In Stock</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="pt-4">
                <ResponsiveTable data={filteredInv} columns={inventoryColumns} keyExtractor={(i) => i.id} emptyMessage="No inventory data" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="mt-3">
            <Card className="border-border/50">
              <CardHeader><CardTitle className="text-lg font-display flex items-center gap-2"><Package className="h-5 w-5" /> Orders</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveTable data={orders} columns={orderColumns} keyExtractor={(o) => o.id} emptyMessage="No orders synced" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="mt-3 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="border-border/50">
                <CardHeader><CardTitle className="text-sm font-display">Revenue vs Costs</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="month" fontSize={12} stroke="hsl(var(--muted-foreground))" />
                      <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                      <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4,4,0,0]} name="Revenue" />
                      <Bar dataKey="costs" fill="hsl(var(--muted-foreground))" radius={[4,4,0,0]} name="Costs" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardHeader><CardTitle className="text-sm font-display">Resource Allocation</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={allocationData} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={70} strokeWidth={0}>
                        {allocationData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-1 mt-2">
                    {allocationData.map((a) => (
                      <div key={a.name} className="flex items-center gap-1.5 text-xs">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color }} />
                        <span className="text-muted-foreground">{a.name} ({a.value}%)</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Alerts Panel */}
            <Card className="border-border/50">
              <CardHeader><CardTitle className="text-sm font-display flex items-center gap-2"><Bell className="h-4 w-4" /> Critical Alerts</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {stats.lowStock > 0 ? (
                  inventory.filter((i) => i.quantity_on_hand < i.reorder_level && i.reorder_level > 0).slice(0, 5).map((i) => (
                    <div key={i.id} className="flex items-center gap-3 p-2 rounded-md border border-destructive/20 bg-destructive/5">
                      <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{i.product_name}</p>
                        <p className="text-xs text-muted-foreground">Stock: {i.quantity_on_hand} / Reorder: {i.reorder_level}</p>
                      </div>
                      <Button size="sm" variant="outline">Reorder</Button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No critical alerts</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs" className="mt-3"><ERPSyncLogs /></TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default ERP;
