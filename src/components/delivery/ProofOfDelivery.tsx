import { useState, useRef, useCallback, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PenTool, Camera, FileText, Upload, RotateCcw } from "lucide-react";
import { toast } from "sonner";

const ProofOfDelivery = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [notes, setNotes] = useState("");
  const [photoName, setPhotoName] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "hsl(var(--muted))";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "hsl(var(--muted-foreground))";
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    ctx.setLineDash([]);
    ctx.fillStyle = "hsl(var(--muted-foreground))";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Sign here", canvas.width / 2, canvas.height / 2 + 4);
  }, []);

  const startDraw = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  }, []);

  const draw = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    ctx.strokeStyle = "hsl(var(--foreground))";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  }, [isDrawing]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "hsl(var(--muted))";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <PenTool className="h-4 w-4 text-primary" /> Proof of Delivery
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Signature Pad */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium">Signature</p>
            <Button variant="ghost" size="sm" className="h-6 text-[10px]" onClick={clearCanvas}>
              <RotateCcw className="h-3 w-3 mr-1" /> Clear
            </Button>
          </div>
          <canvas
            ref={canvasRef}
            width={320}
            height={120}
            className="w-full rounded-lg border border-border cursor-crosshair touch-none"
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={() => setIsDrawing(false)}
            onMouseLeave={() => setIsDrawing(false)}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={() => setIsDrawing(false)}
          />
        </div>

        {/* Photo Upload */}
        <div>
          <p className="text-xs font-medium mb-2">Photo</p>
          <label className="flex items-center gap-3 p-3 rounded-lg border-2 border-dashed border-border/60 hover:border-primary/40 cursor-pointer transition-colors">
            {photoName ? (
              <>
                <Camera className="h-5 w-5 text-success" />
                <span className="text-sm">{photoName}</span>
              </>
            ) : (
              <>
                <Upload className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Tap to upload photo</span>
              </>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setPhotoName(file.name);
            }} />
          </label>
        </div>

        {/* Notes */}
        <div>
          <p className="text-xs font-medium mb-2">Delivery Notes</p>
          <Textarea placeholder="Add delivery notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className="h-20 text-sm" />
        </div>

        <Button className="w-full" onClick={() => toast.success("Proof of delivery submitted")}>
          <FileText className="h-4 w-4 mr-2" /> Submit POD
        </Button>
      </CardContent>
    </Card>
  );
};

export default ProofOfDelivery;
