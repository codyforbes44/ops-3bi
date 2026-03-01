import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import ERPSetupWizard from "@/components/erp/ERPSetupWizard";
import ERPConnectionCard from "@/components/erp/ERPConnectionCard";
import ERPSyncLogs from "@/components/erp/ERPSyncLogs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Plus, Package, Boxes } from "lucide-react";

const ERP = () => {
  const { user } = useAuth();
  const [connections, setConnections] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [wizardOpen, setWizardOpen] = useState(false);

  const fetchAll = async () => {
    if (!user) return;
    const [c, i, o] = await Promise.all([
      supabase.from("erp_connections").select("*").order("created_at", { ascending: false }),
      supabase.from("erp_inventory").select("*").order("synced_at", { ascending: false }).limit(50),
      supabase.from("erp_orders").select("*").order("synced_at", { ascending: false }).limit(50),
    ]);
    if (c.data) setConnections(c.data);
    if (i.data) setInventory(i.data);
    if (o.data) setOrders(o.data);
  };

  useEffect(() => { fetchAll(); }, [user]);

  const convertToShipment = async (order: any) => {
    try {
      await supabase.from("shipments").insert({
        origin_address: "Warehouse",
        destination_address: order.shipping_address || "TBD",
        cargo_type: "erp_order",
        priority: order.priority,
        notes: `ERP Order: ${order.order_number || order.id}`,
        created_by: user?.id,
      });
      await supabase.from("erp_orders").update({ status: "processing" }).eq("id", order.id);
      toast.success("Shipment created");
      fetchAll();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const inventoryColumns: Column<any>[] = [
    { header: "SKU", cell: (i) => <span className="font-mono text-sm">{i.sku}</span> },
    { header: "Product", accessorKey: "product_name" },
    { header: "Qty", accessorKey: "quantity_on_hand" },
    { header: "Reorder", accessorKey: "reorder_level" },
    { header: "Warehouse", cell: (i) => i.warehouse_location || "—" },
    { header: "Cost", cell: (i) => `$${Number(i.unit_cost).toFixed(2)}` },
    { header: "Status", cell: (i) => i.quantity_on_hand < i.reorder_level && i.reorder_level > 0 ? <Badge variant="destructive">Low Stock</Badge> : <Badge variant="default">In Stock</Badge> },
  ];

  const orderColumns: Column<any>[] = [
    { header: "Order #", cell: (o) => <span className="font-mono text-sm">{o.order_number || o.external_id || "—"}</span> },
    { header: "Type", cell: (o) => <span className="capitalize">{o.order_type}</span> },
    { header: "Status", cell: (o) => <Badge variant={o.status === "pending" ? "secondary" : "default"}>{o.status}</Badge> },
    { header: "Value", cell: (o) => `$${Number(o.total_value).toFixed(2)}` },
    { header: "Priority", cell: (o) => <Badge variant={o.priority === "urgent" ? "destructive" : "secondary"}>{o.priority}</Badge> },
  ];

  return (
    <DashboardLayout>
      <ERPSetupWizard open={wizardOpen} onClose={() => setWizardOpen(false)} onCreated={fetchAll} />
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="ERP Integrations"
          subtitle="Connect SAP, Oracle, Dynamics, NetSuite via webhooks"
          actions={
            <Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Connect ERP</Button>
          }
        />

        {connections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {connections.map((c) => <ERPConnectionCard key={c.id} connection={c} onRefresh={fetchAll} />)}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Boxes className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-display text-lg font-semibold mb-2">No ERP Connections</h3>
              <p className="text-muted-foreground mb-4">Connect your ERP system to sync inventory and orders</p>
              <Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Connect ERP</Button>
            </CardContent>
          </Card>
        )}

        {connections.length > 0 && (
          <Tabs defaultValue="inventory">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="inventory" className="flex-1 sm:flex-initial">Inventory ({inventory.length})</TabsTrigger>
              <TabsTrigger value="orders" className="flex-1 sm:flex-initial">Orders ({orders.length})</TabsTrigger>
              <TabsTrigger value="logs" className="flex-1 sm:flex-initial">Logs</TabsTrigger>
            </TabsList>

            <TabsContent value="inventory">
              <Card>
                <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Boxes className="h-5 w-5" /> Synced Inventory</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveTable data={inventory} columns={inventoryColumns} keyExtractor={(i) => i.id} emptyMessage="No inventory data synced yet" />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orders">
              <Card>
                <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Package className="h-5 w-5" /> Synced Orders</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveTable
                    data={orders}
                    columns={orderColumns}
                    keyExtractor={(o) => o.id}
                    emptyMessage="No orders synced yet"
                    mobileAction={(order) =>
                      order.status === "pending" ? (
                        <Button size="sm" variant="outline" className="w-full" onClick={() => convertToShipment(order)}>
                          → Shipment
                        </Button>
                      ) : null
                    }
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs"><ERPSyncLogs /></TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ERP;
