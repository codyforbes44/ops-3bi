import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useCRMPendingOrders, useConvertCRMOrder } from "@/hooks/useCRM";
import type { CRMOrder } from "@/types";

const OrderItem = React.memo(({ order, onConvert, converting }: { order: CRMOrder; onConvert: (o: CRMOrder) => void; converting: boolean }) => (
  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
    <div className="space-y-1 min-w-0 flex-1">
      <p className="text-sm font-medium truncate">{order.order_number || order.external_id || "Order"}</p>
      <p className="text-xs text-muted-foreground truncate">{order.shipping_address || "No address"}</p>
      <div className="flex gap-2">
        <Badge variant="outline" className="text-xs">{order.status}</Badge>
        {order.total_value && order.total_value > 0 && <span className="text-xs text-muted-foreground">${order.total_value}</span>}
      </div>
    </div>
    <Button size="sm" variant="outline" onClick={() => onConvert(order)} disabled={converting}>
      {converting ? <Loader2 className="h-3 w-3 animate-spin" /> : <ArrowRight className="h-3 w-3" />}
    </Button>
  </div>
));
OrderItem.displayName = "OrderItem";

const CRMOrdersWidget = () => {
  const { data: orders = [] } = useCRMPendingOrders();
  const convertMutation = useConvertCRMOrder();

  const handleConvert = async (order: CRMOrder) => {
    try {
      await convertMutation.mutateAsync(order);
      toast.success("Shipment created from CRM order");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Conversion failed");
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
          <OrderItem
            key={order.id}
            order={order}
            onConvert={handleConvert}
            converting={convertMutation.isPending && convertMutation.variables?.id === order.id}
          />
        ))}
      </CardContent>
    </Card>
  );
};

export default CRMOrdersWidget;
