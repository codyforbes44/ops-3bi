import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ERPSetupWizard from "@/components/erp/ERPSetupWizard";
import ERPConnectionCard from "@/components/erp/ERPConnectionCard";
import ERPSyncLogs from "@/components/erp/ERPSyncLogs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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

  return (
    <DashboardLayout>
      <ERPSetupWizard open={wizardOpen} onClose={() => setWizardOpen(false)} onCreated={fetchAll} />
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">ERP Integrations</h1>
            <p className="text-muted-foreground">Connect SAP, Oracle, Dynamics, NetSuite via webhooks</p>
          </div>
          <Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Connect ERP</Button>
        </div>

        {/* Connection Cards */}
        {connections.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {connections.map((c) => (
              <ERPConnectionCard key={c.id} connection={c} onRefresh={fetchAll} />
            ))}
          </div>
        )}

        {connections.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Boxes className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-display text-lg font-semibold mb-2">No ERP Connections</h3>
              <p className="text-muted-foreground mb-4">Connect your ERP system to sync inventory and orders</p>
              <Button onClick={() => setWizardOpen(true)}><Plus className="h-4 w-4 mr-1" /> Connect ERP</Button>
            </CardContent>
          </Card>
        )}

        {/* Data Tabs */}
        {connections.length > 0 && (
          <Tabs defaultValue="inventory">
            <TabsList>
              <TabsTrigger value="inventory">Inventory ({inventory.length})</TabsTrigger>
              <TabsTrigger value="orders">Orders ({orders.length})</TabsTrigger>
              <TabsTrigger value="logs">Sync Logs</TabsTrigger>
            </TabsList>

            <TabsContent value="inventory">
              <Card>
                <CardHeader>
                  <CardTitle className="font-display text-lg flex items-center gap-2">
                    <Boxes className="h-5 w-5" /> Synced Inventory
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {inventory.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No inventory data synced yet</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>SKU</TableHead>
                          <TableHead>Product</TableHead>
                          <TableHead>Qty</TableHead>
                          <TableHead>Reorder Level</TableHead>
                          <TableHead>Warehouse</TableHead>
                          <TableHead>Cost</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {inventory.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-mono text-sm">{item.sku}</TableCell>
                            <TableCell>{item.product_name}</TableCell>
                            <TableCell>{item.quantity_on_hand}</TableCell>
                            <TableCell>{item.reorder_level}</TableCell>
                            <TableCell>{item.warehouse_location || "—"}</TableCell>
                            <TableCell>${Number(item.unit_cost).toFixed(2)}</TableCell>
                            <TableCell>
                              {item.quantity_on_hand < item.reorder_level && item.reorder_level > 0 ? (
                                <Badge variant="destructive">Low Stock</Badge>
                              ) : (
                                <Badge variant="default">In Stock</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orders">
              <Card>
                <CardHeader>
                  <CardTitle className="font-display text-lg flex items-center gap-2">
                    <Package className="h-5 w-5" /> Synced Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {orders.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No orders synced yet</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order #</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Value</TableHead>
                          <TableHead>Priority</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-mono text-sm">{order.order_number || order.external_id || "—"}</TableCell>
                            <TableCell className="capitalize">{order.order_type}</TableCell>
                            <TableCell><Badge variant={order.status === "pending" ? "secondary" : "default"}>{order.status}</Badge></TableCell>
                            <TableCell>${Number(order.total_value).toFixed(2)}</TableCell>
                            <TableCell><Badge variant={order.priority === "urgent" ? "destructive" : "secondary"}>{order.priority}</Badge></TableCell>
                            <TableCell>
                              {order.status === "pending" && (
                                <Button size="sm" variant="outline" onClick={() => convertToShipment(order)}>
                                  → Shipment
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs">
              <ERPSyncLogs />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ERP;
