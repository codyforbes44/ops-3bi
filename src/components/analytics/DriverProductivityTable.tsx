import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";

interface DriverProductivity {
  id: string;
  name: string;
  deliveriesPerDay: number;
  onTimePercent: number;
  idleHours: number;
  distanceKm: number;
}

const data: DriverProductivity[] = [
  { id: "1", name: "J. Smith", deliveriesPerDay: 18, onTimePercent: 96, idleHours: 0.8, distanceKm: 145 },
  { id: "2", name: "M. Johnson", deliveriesPerDay: 15, onTimePercent: 92, idleHours: 1.2, distanceKm: 132 },
  { id: "3", name: "K. Williams", deliveriesPerDay: 20, onTimePercent: 98, idleHours: 0.5, distanceKm: 168 },
  { id: "4", name: "A. Davis", deliveriesPerDay: 12, onTimePercent: 88, idleHours: 2.1, distanceKm: 98 },
  { id: "5", name: "R. Garcia", deliveriesPerDay: 16, onTimePercent: 94, idleHours: 1.0, distanceKm: 140 },
];

const columns: Column<DriverProductivity>[] = [
  { header: "Driver", cell: (d) => <span className="font-medium text-sm">{d.name}</span> },
  { header: "Del/Day", cell: (d) => <span className="font-bold">{d.deliveriesPerDay}</span> },
  { header: "On-Time", cell: (d) => (
    <Badge variant={d.onTimePercent >= 95 ? "default" : d.onTimePercent >= 90 ? "secondary" : "destructive"} className="text-[10px]">
      {d.onTimePercent}%
    </Badge>
  )},
  { header: "Idle Hrs", cell: (d) => <span className={d.idleHours > 1.5 ? "text-destructive font-medium" : "text-muted-foreground"}>{d.idleHours}h</span> },
  { header: "Distance", cell: (d) => <span className="text-sm">{d.distanceKm} km</span> },
];

const DriverProductivityTable = () => (
  <Card>
    <CardHeader className="pb-3">
      <CardTitle className="text-base font-display">Driver Productivity</CardTitle>
    </CardHeader>
    <CardContent>
      <ResponsiveTable data={data} columns={columns} keyExtractor={(d) => d.id} />
    </CardContent>
  </Card>
);

export default DriverProductivityTable;
