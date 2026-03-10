import { useState, useCallback } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Plus, Package, Boxes } from "lucide-react";
import { useERPConnections, useERPInventory, useERPOrders, useConvertERPOrder } from "@/hooks/useERP";
import type { ERPInventory, ERPOrder } from "@/types";

const inventoryColumns: Column<ERPInventory>[] = [
  { header: "SKU", cell: (i) => <span className="font-mono text-sm">{i.sku}</span> },
  { header: "Product", accessorKey: "product_name" },
  { header: "Qty", accessorKey: "quantity_on_hand" },
  { header: "Reorder", accessorKey: "reorder_level" },
  { header: "Warehouse", cell: (i) => i.warehouse_location || "—" },
  { header: "Cost", cell: (i) => `$${Number(i.unit_cost).toFixed(2)}` },
  { header: "Status", cell: (i) => i.quantity_on_hand < i.reorder_level && i.reorder_level > 0 ? <Badge variant="destructive">Low Stock</Badge> : <Badge variant="default">In Stock</Badge> },
];

const orderColumns: Column<ERPOrder>[] = [
  { header: "Order #", cell: (o) => <span className="font-mono text-sm">{o.order_number || o.external_id || "—"}</span> },
  { header: "Type", cell: (o) => <span className="capitalize">{o.order_type}</span> },
  { header: "Status", cell: (o) => <Badge variant={o.status === "pending" ? "secondary" : "default"}>{o.status}</Badge> },
  { header: "Value", cell: (o) => `$${Number(o.total_value).toFixed(2)}` },
  { header: "Priority", cell: (o) => <Badge variant={o.priority === "urgent" ? "destructive" : "secondary"}>{o.priority}</Badge> },
];

const ERP = () => {
  const { user } = useAuth();
  const { data: connections = [], refetch: refetchConnections } = useERPConnections();
  const { data: inventory = [] } = useERPInventory();
  const { data: orders = [] } = useERPOrders();
  const convertOrder = useConvertERPOrder();
  const [wizardOpen, setWizardOpen] = useState(false);

  const handleRefresh = useCallback(() => {
    refetchConnections();
  }, [refetchConnections]);

  const handleConvertToShipment = useCallback(async (order: ERPOrder) => {
    try {
      await convertOrder.mutateAsync({ order, userId: user?.id });
      toast.success("Shipment created");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Conversion failed");
    }
  }, [convertOrder, user?.id]);

  return (
    <DashboardLayout>
      <ERPSetupWizard open={wizardOpen} onClose={() => setWizardOpen(false)} onCreated={handleRefresh} />
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="ERP Integrations"
          subtitle="Connect SAP, Oracle, Dynamics, NetSuite via webhooks"
          actions={<Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Connect ERP</Button>}
        />

        {connections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {connections.map((c) => <ERPConnectionCard key={c.id} connection={c} onRefresh={handleRefresh} />)}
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
                        <Button size="sm" variant="outline" className="w-full" onClick={() => handleConvertToShipment(order)}>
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
