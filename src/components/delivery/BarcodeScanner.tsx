import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScanLine, Search, Package } from "lucide-react";
import { toast } from "sonner";

const BarcodeScanner = () => {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<{ ref: string; status: string; dest: string } | null>(null);

  const lookup = () => {
    if (!code.trim()) { toast.error("Enter a tracking number"); return; }
    // Simulate lookup
    setResult({
      ref: code.toUpperCase(),
      status: ["pending", "in_transit", "delivered"][Math.floor(Math.random() * 3)],
      dest: "456 Commerce St, Chicago IL",
    });
    toast.success("Shipment found");
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <ScanLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Scan or enter tracking #..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && lookup()}
              className="pl-9 h-9 font-mono"
            />
          </div>
          <Button size="sm" className="h-9" onClick={lookup}>
            <Search className="h-4 w-4" />
          </Button>
        </div>
        {result && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border/50">
            <Package className="h-5 w-5 text-primary" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-mono font-medium">{result.ref}</p>
              <p className="text-[10px] text-muted-foreground truncate">{result.dest}</p>
            </div>
            <span className="text-xs font-medium capitalize px-2 py-0.5 rounded-full bg-primary/10 text-primary">{result.status.replace("_", " ")}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BarcodeScanner;
