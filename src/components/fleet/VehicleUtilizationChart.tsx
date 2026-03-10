import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Clock } from "lucide-react";
import type { Vehicle } from "@/types";

interface Props { vehicles: Vehicle[] }

const VehicleUtilizationChart = ({ vehicles }: Props) => {
  const data = useMemo(() => {
    return vehicles.slice(0, 8).map((v) => {
      const seed = v.id.charCodeAt(0);
      const active = v.status === "en_route" ? 10 + (seed % 8) : v.status === "available" ? 4 + (seed % 6) : 1 + (seed % 3);
      const idle = 24 - active;
      return {
        name: v.name.length > 10 ? v.name.slice(0, 10) + "…" : v.name,
        active,
        idle,
      };
    });
  }, [vehicles]);

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" /> Daily Active vs Idle Hours
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis domain={[0, 24]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "hsl(var(--popover-foreground))",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Bar dataKey="active" stackId="a" fill="hsl(var(--primary))" radius={[0, 0, 0, 0]} name="Active" />
              <Bar dataKey="idle" stackId="a" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} name="Idle" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default VehicleUtilizationChart;
