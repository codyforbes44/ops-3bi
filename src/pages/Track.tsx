import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Package, Truck, CheckCircle2, MapPin, Clock, ArrowLeft, Share2, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MAPBOX_TOKEN } from "@/lib/mapbox";
import { toast } from "sonner";

interface TrackingData {
  id: string;
  status: string;
  tracking_token: string;
  recipient_name: string | null;
  notes: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  created_at: string;
  proof_of_delivery_url: string | null;
  drivers: { full_name: string } | null;
  shipments: {
    reference_number: string;
    origin_address: string;
    destination_address: string;
    destination_lat: number | null;
    destination_lng: number | null;
  } | null;
}

const statusSteps = [
  { key: "assigned", label: "Order Placed", icon: Package },
  { key: "picked_up", label: "Picked Up", icon: MapPin },
  { key: "in_transit", label: "In Transit", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

const statusProgress: Record<string, number> = {
  assigned: 10,
  picked_up: 35,
  in_transit: 65,
  delivered: 100,
  failed: 0,
};

const Track = () => {
  const { trackingId } = useParams<{ trackingId: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!trackingId) return;
    const load = async () => {
      const { data: d, error: e } = await supabase
        .from("deliveries")
        .select("id, status, tracking_token, recipient_name, notes, picked_up_at, delivered_at, created_at, proof_of_delivery_url, drivers(full_name), shipments(reference_number, origin_address, destination_address, destination_lat, destination_lng)")
        .eq("tracking_token", trackingId)
        .single();

      if (e || !d) {
        setError("Tracking number not found. Please check and try again.");
        setLoading(false);
        return;
      }
      setData(d as unknown as TrackingData);
      setLoading(false);
    };
    load();
  }, [trackingId]);

  // Realtime updates
  useEffect(() => {
    if (!data) return;
    const channel = supabase
      .channel(`track-${data.id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "deliveries", filter: `id=eq.${data.id}` }, (payload) => {
        setData((prev) => prev ? { ...prev, ...payload.new } : prev);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [data?.id]);

  // Mini map
  useEffect(() => {
    if (!mapContainer.current || mapRef.current || !data?.shipments?.destination_lat) return;
    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: [data.shipments.destination_lng!, data.shipments.destination_lat],
      zoom: 13,
      interactive: false,
      attributionControl: false,
    });
    new mapboxgl.Marker({ color: "#3b82f6" })
      .setLngLat([data.shipments.destination_lng!, data.shipments.destination_lat])
      .addTo(map);
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, [data]);

  const currentStepIdx = statusSteps.findIndex((s) => s.key === data?.status);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Tracking link copied!");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <Package className="h-12 w-12 mx-auto text-muted-foreground" />
            <h1 className="text-2xl font-bold">Tracking Not Found</h1>
            <p className="text-muted-foreground">{error}</p>
            <Button onClick={() => navigate("/")}>Go Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-md">
        <div className="container flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              <span className="font-display text-lg font-bold">3BI.AI</span>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-1" /> Share
          </Button>
        </div>
      </header>

      <main className="container max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Tracking Number */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Tracking Number</p>
                  <p className="font-mono text-lg font-bold">{data.shipments?.reference_number || data.tracking_token?.slice(0, 12)}</p>
                </div>
                <Badge
                  variant={data.status === "delivered" ? "default" : data.status === "failed" ? "destructive" : "secondary"}
                  className="capitalize text-sm px-3 py-1"
                >
                  {data.status === "in_transit" ? "In Transit" : data.status}
                </Badge>
              </div>
              <Progress value={statusProgress[data.status] ?? 0} className="h-2" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Timeline */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardContent className="p-6">
              <h2 className="font-display text-lg font-semibold mb-6">Delivery Timeline</h2>
              <div className="space-y-0">
                {statusSteps.map((step, i) => {
                  const isCompleted = i <= currentStepIdx;
                  const isCurrent = i === currentStepIdx;
                  const Icon = step.icon;
                  return (
                    <div key={step.key} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${isCompleted ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/30 text-muted-foreground"} ${isCurrent ? "ring-4 ring-primary/20" : ""}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        {i < statusSteps.length - 1 && (
                          <div className={`w-0.5 h-12 ${isCompleted ? "bg-primary" : "bg-muted-foreground/20"}`} />
                        )}
                      </div>
                      <div className="pt-2 pb-6">
                        <p className={`font-medium ${isCompleted ? "text-foreground" : "text-muted-foreground"}`}>{step.label}</p>
                        {step.key === "assigned" && <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(data.created_at), "MMM d, yyyy 'at' h:mm a")}</p>}
                        {step.key === "picked_up" && data.picked_up_at && <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(data.picked_up_at), "MMM d, yyyy 'at' h:mm a")}</p>}
                        {step.key === "delivered" && data.delivered_at && <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(data.delivered_at), "MMM d, yyyy 'at' h:mm a")}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Details */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold">Delivery Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs uppercase tracking-wider">From</p>
                  <p className="font-medium mt-1">{data.shipments?.origin_address || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs uppercase tracking-wider">To</p>
                  <p className="font-medium mt-1">{data.shipments?.destination_address || "—"}</p>
                </div>
                {data.recipient_name && (
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wider">Recipient</p>
                    <p className="font-medium mt-1">{data.recipient_name}</p>
                  </div>
                )}
                {(data.drivers as any)?.full_name && (
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wider">Driver</p>
                    <p className="font-medium mt-1">{(data.drivers as any).full_name}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Mini Map */}
        {data.shipments?.destination_lat && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="overflow-hidden">
              <div ref={mapContainer} className="h-[200px] w-full" />
            </Card>
          </motion.div>
        )}

        {/* Proof of Delivery */}
        {data.proof_of_delivery_url && (
          <Card>
            <CardContent className="p-6">
              <h2 className="font-display text-lg font-semibold mb-3">Proof of Delivery</h2>
              <img src={data.proof_of_delivery_url} alt="Proof of delivery" className="rounded-lg max-h-48 object-cover" />
            </CardContent>
          </Card>
        )}

        <p className="text-center text-xs text-muted-foreground pb-8">
          Powered by <span className="font-semibold">3BI.AI</span> · Real-time logistics intelligence
        </p>
      </main>
    </div>
  );
};

export default Track;
