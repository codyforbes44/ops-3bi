import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Map } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import { format } from "date-fns";

const Deliveries = () => {
  const [deliveries, setDeliveries] = useState<Tables<"deliveries">[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("deliveries").select("*").order("created_at", { ascending: false });
      if (data) setDeliveries(data);
    };
    fetch();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Deliveries</h1>
          <p className="text-muted-foreground">Track and manage all deliveries</p>
        </div>

        <Card>
          <CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><Map className="h-5 w-5" /> All Deliveries ({deliveries.length})</CardTitle></CardHeader>
          <CardContent>
            {deliveries.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No deliveries yet. Deliveries will appear here once routes are assigned.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Picked Up</TableHead>
                    <TableHead>Delivered</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Proof</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveries.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="font-mono text-sm">{d.id.slice(0, 8)}</TableCell>
                      <TableCell><StatusBadge status={d.status} /></TableCell>
                      <TableCell>{d.picked_up_at ? format(new Date(d.picked_up_at), "MMM d, HH:mm") : "—"}</TableCell>
                      <TableCell>{d.delivered_at ? format(new Date(d.delivered_at), "MMM d, HH:mm") : "—"}</TableCell>
                      <TableCell>{d.recipient_name || "—"}</TableCell>
                      <TableCell>{d.proof_of_delivery_url ? "✓" : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Deliveries;
