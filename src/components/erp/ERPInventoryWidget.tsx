import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Package, AlertTriangle, ArrowRight } from "lucide-react";

const ERPInventoryWidget = () => {
  const { user } = useAuth();
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [pendingOrders, setPendingOrders] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const { data: inventory } = await supabase
        .from("erp_inventory")
        .select("*")
        .eq("is_test", false)
        .order("synced_at", { ascending: false })
        .limit(100);

      if (inventory) {
        setLowStock(inventory.filter((i) => i.quantity_on_hand < i.reorder_level && i.reorder_level > 0));
      }

      const { count } = await supabase
        .from("erp_orders")
        .select("id", { count: "exact", head: true })
        .eq("is_test", false)
        .eq("status", "pending");

      setPendingOrders(count || 0);
    };

    fetchData();
  }, [user]);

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
      toast.success("Shipment created from ERP order");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  if (lowStock.length === 0 && pendingOrders === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-lg flex items-center gap-2">
          <Package className="h-5 w-5" /> ERP Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {pendingOrders > 0 && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10">
            <span className="text-sm font-medium">{pendingOrders} pending ERP orders</span>
            <Button size="sm" variant="outline" onClick={() => window.location.href = "/erp"}>
              View <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
        )}
        {lowStock.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium flex items-center gap-1 text-warning">
              <AlertTriangle className="h-4 w-4" /> Low Stock Alerts
            </p>
            {lowStock.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-center justify-between p-2 rounded bg-warning/10 text-sm">
                <div>
                  <span className="font-medium">{item.product_name}</span>
                  <span className="text-muted-foreground ml-2">({item.sku})</span>
                </div>
                <Badge variant="destructive">{item.quantity_on_hand}/{item.reorder_level}</Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ERPInventoryWidget;
