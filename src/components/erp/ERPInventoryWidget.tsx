import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, AlertTriangle, ArrowRight } from "lucide-react";
import { useERPLowStock, useERPPendingOrderCount } from "@/hooks/useERP";
import type { ERPInventory } from "@/types";
import React from "react";

const LowStockItem = React.memo(({ item }: { item: ERPInventory }) => (
  <div className="flex items-center justify-between p-2 rounded bg-warning/10 text-sm">
    <div>
      <span className="font-medium">{item.product_name}</span>
      <span className="text-muted-foreground ml-2">({item.sku})</span>
    </div>
    <Badge variant="destructive">{item.quantity_on_hand}/{item.reorder_level}</Badge>
  </div>
));
LowStockItem.displayName = "LowStockItem";

const ERPInventoryWidget = () => {
  const { data: lowStock = [] } = useERPLowStock();
  const { data: pendingOrders = 0 } = useERPPendingOrderCount();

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
            {lowStock.slice(0, 5).map((item) => <LowStockItem key={item.id} item={item} />)}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ERPInventoryWidget;
