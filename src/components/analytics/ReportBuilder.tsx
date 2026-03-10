import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, FileText, Download, FileSpreadsheet, Printer } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { exportCSV, exportPDF } from "@/lib/export-utils";
import { cn } from "@/lib/utils";

const metricOptions = [
  "Delivery Volume", "Revenue", "Cost Per Mile", "Fleet Utilization",
  "Driver Productivity", "Fuel Consumption", "On-Time Rate", "CO₂ Emissions",
];

const ReportBuilder = () => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(["Delivery Volume", "Revenue"]);
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();
  const [generated, setGenerated] = useState(false);

  const toggleMetric = (m: string) => {
    setSelectedMetrics((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);
  };

  const generate = () => {
    if (selectedMetrics.length === 0) { toast.error("Select at least one metric"); return; }
    setGenerated(true);
    toast.success("Report generated");
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-display flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" /> Report Builder
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Metric Selection */}
        <div>
          <p className="text-xs font-medium mb-2">Select Metrics</p>
          <div className="flex flex-wrap gap-2">
            {metricOptions.map((m) => (
              <Badge
                key={m}
                variant={selectedMetrics.includes(m) ? "default" : "outline"}
                className="cursor-pointer text-xs"
                onClick={() => toggleMetric(m)}
              >
                {m}
              </Badge>
            ))}
          </div>
        </div>

        {/* Date Range */}
        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className={cn("flex-1 justify-start text-left text-xs h-8", !dateFrom && "text-muted-foreground")}>
                <CalendarIcon className="h-3 w-3 mr-1" />
                {dateFrom ? format(dateFrom, "MMM d, yyyy") : "From date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus className="p-3 pointer-events-auto" />
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className={cn("flex-1 justify-start text-left text-xs h-8", !dateTo && "text-muted-foreground")}>
                <CalendarIcon className="h-3 w-3 mr-1" />
                {dateTo ? format(dateTo, "MMM d, yyyy") : "To date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus className="p-3 pointer-events-auto" />
            </PopoverContent>
          </Popover>
        </div>

        <Button className="w-full" size="sm" onClick={generate}>
          <FileText className="h-4 w-4 mr-2" /> Generate Report
        </Button>

        {/* Generated Report Preview */}
        {generated && (
          <div className="space-y-3 pt-2 border-t">
            <div className="rounded-lg border overflow-hidden">
              <table className="w-full text-xs">
                <thead><tr className="bg-muted/50">
                  <th className="text-left p-2 font-medium">Metric</th>
                  <th className="text-right p-2 font-medium">Current</th>
                  <th className="text-right p-2 font-medium">Previous</th>
                  <th className="text-right p-2 font-medium">Change</th>
                </tr></thead>
                <tbody>
                  {selectedMetrics.map((m) => {
                    const curr = Math.floor(100 + Math.random() * 900);
                    const prev = Math.floor(100 + Math.random() * 900);
                    const chg = ((curr - prev) / prev * 100).toFixed(1);
                    return (
                      <tr key={m} className="border-t border-border/50">
                        <td className="p-2">{m}</td>
                        <td className="p-2 text-right font-mono">{curr}</td>
                        <td className="p-2 text-right font-mono text-muted-foreground">{prev}</td>
                        <td className={cn("p-2 text-right font-mono", Number(chg) > 0 ? "text-success" : "text-destructive")}>{Number(chg) > 0 ? "+" : ""}{chg}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Export Buttons */}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => { exportPDF(); toast.success("PDF export started"); }}>
                <Printer className="h-3 w-3 mr-1" /> PDF
              </Button>
              <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => { exportCSV(selectedMetrics.map((m) => ({ metric: m, value: Math.floor(Math.random() * 1000) })), "report"); toast.success("CSV exported"); }}>
                <Download className="h-3 w-3 mr-1" /> CSV
              </Button>
              <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => toast.success("Excel export (simulated)")}>
                <FileSpreadsheet className="h-3 w-3 mr-1" /> Excel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ReportBuilder;
