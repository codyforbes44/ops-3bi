import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

const CRMOrdersWidget = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [converting, setConverting] = useState<string | null>(null);

  const fetchOrders = () => {
    supabase
      .from("crm_orders")
      .select("*")
      .eq("is_test", false)
      .in("status", ["pending", "processing"])
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => { if (data) setOrders(data); });
  };

  useEffect(() => { fetchOrders(); }, []);

  const convertToShipment = async (order: any) => {
    setConverting(order.id);
    try {
      const { error } = await supabase.from("shipments").insert({
        origin_address: "Warehouse",
        destination_address: order.shipping_address || "Address pending",
        priority: order.priority || "normal",
        notes: `From CRM order ${order.order_number || order.external_id}`,
        cargo_type: "general",
      });
      if (error) throw error;

      await supabase.from("crm_orders").update({ status: "processing" }).eq("id", order.id);
      toast.success("Shipment created from CRM order");
      fetchOrders();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setConverting(null);
    }
  };

  if (orders.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-lg flex items-center gap-2">
          <Package className="h-5 w-5" /> CRM Orders
          <Badge variant="secondary" className="ml-auto">{orders.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {orders.map((order) => (
          <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div className="space-y-1 min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{order.order_number || order.external_id || "Order"}</p>
              <p className="text-xs text-muted-foreground truncate">{order.shipping_address || "No address"}</p>
              <div className="flex gap-2">
                <Badge variant="outline" className="text-xs">{order.status}</Badge>
                {order.total_value > 0 && <span className="text-xs text-muted-foreground">${order.total_value}</span>}
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => convertToShipment(order)}
              disabled={converting === order.id}
            >
              {converting === order.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <ArrowRight className="h-3 w-3" />}
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default CRMOrdersWidget;
