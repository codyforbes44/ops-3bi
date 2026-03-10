import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { ResponsiveTable, Column } from "@/components/ui/responsive-table";
import { DataCard } from "@/components/ui/data-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Route as RouteIcon, Zap, Leaf, Loader2, Search, Plus,
  Navigation, Sparkles, Archive, UserPlus, Clock, Gauge,
} from "lucide-react";
import { useRoutes, useOptimizeRoute } from "@/hooks/useRoutes";
import { usePendingShipments } from "@/hooks/useShipments";
import type { Route } from "@/types";
import { cn } from "@/lib/utils";
import { MAPBOX_TOKEN } from "@/lib/mapbox";
import { useMapboxStyle } from "@/hooks/useMapboxTheme";
import { useDistanceUnit } from "@/hooks/useDistanceUnit";

const statusFilters = ["all", "draft", "optimized", "active", "completed", "cancelled"] as const;

const efficiencyScore = (r: Route) => {
  if (!r.total_distance_km || !r.co2_saved_kg) return null;
  return Math.min(99, Math.round(70 + (r.co2_saved_kg / r.total_distance_km) * 100));
};

const makeColumns = (formatDistance: (km: number | null | undefined) => string): Column<Route>[] => [
  { header: "Route", cell: (r) => (
    <div className="flex items-center gap-2">
      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <Navigation className="h-4 w-4 text-primary" />
      </div>
      <div>
        <p className="font-medium text-sm">{r.name || "Unnamed Route"}</p>
        <p className="text-[10px] text-muted-foreground font-mono">{r.id.slice(0, 8)}</p>
      </div>
    </div>
  )},
  { header: "Distance", cell: (r) => r.total_distance_km ? formatDistance(Number(r.total_distance_km)) : "—" },
  { header: "Duration", cell: (r) => r.estimated_duration_minutes ? `${r.estimated_duration_minutes} min` : "—" },
  { header: "Cost", cell: (r) => r.estimated_cost ? `$${r.estimated_cost}` : "—" },
  { header: "CO₂ Saved", cell: (r) => r.co2_saved_kg ? <span className="text-success font-medium">{r.co2_saved_kg} kg</span> : "—" },
  { header: "Efficiency", cell: (r) => {
    const score = efficiencyScore(r);
    if (!score) return "—";
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-12 h-1.5 rounded-full bg-muted overflow-hidden">
          <div className={cn("h-full rounded-full", score >= 85 ? "bg-success" : score >= 70 ? "bg-warning" : "bg-destructive")} style={{ width: `${score}%` }} />
        </div>
        <span className="text-xs font-medium">{score}%</span>
      </div>
    );
  }},
  { header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
];

const Routes = () => {
  const { data: routes = [], isLoading, error, refetch } = useRoutes();
  const { data: pendingShipments = [] } = usePendingShipments();
  const optimizeRoute = useOptimizeRoute();
  const { formatDistance } = useDistanceUnit();
  const columns = useMemo(() => makeColumns(formatDistance), [formatDistance]);
  const [greenRouting, setGreenRouting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRoutes, setSelectedRoutes] = useState<Set<string>>(new Set());
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const mapStyle = useMapboxStyle();

  const filteredRoutes = useMemo(() => {
    return routes.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (r.name?.toLowerCase().includes(q) || r.id.toLowerCase().includes(q));
      }
      return true;
    });
  }, [routes, search, statusFilter]);

  const handleOptimize = useCallback(async () => {
    if (pendingShipments.length === 0) { toast.info("No pending shipments to optimize."); return; }
    try {
      const data = await optimizeRoute.mutateAsync({
        shipmentIds: pendingShipments.map((s) => s.id),
        greenRouting,
      });
      toast.success(`Route optimized! ${data?.optimization_notes || ""}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Optimization failed");
    }
  }, [pendingShipments, greenRouting, optimizeRoute]);

  const toggleSelect = (id: string) => {
    setSelectedRoutes((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: [-87.63, 41.87],
      zoom: 10,
      scrollZoom: false,
      attributionControl: false,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-left");
    mapRef.current = map;

    return () => { map.remove(); mapRef.current = null; };
  }, []);

  // Update theme
  useEffect(() => {
    if (mapRef.current) mapRef.current.setStyle(mapStyle);
  }, [mapStyle]);

  // Show selected route waypoints on map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const renderRoute = () => {
      // Clean up old layers/sources
      if (map.getLayer("selected-route-line")) map.removeLayer("selected-route-line");
      if (map.getSource("selected-route")) map.removeSource("selected-route");

      if (!selectedRoute?.waypoints) return;

      const waypoints = selectedRoute.waypoints as Array<{ lat: number; lng: number; label?: string }>;
      if (!Array.isArray(waypoints) || waypoints.length < 2) return;

      const coordinates = waypoints.map((w) => [w.lng, w.lat]);

      map.addSource("selected-route", {
        type: "geojson",
        data: {
          type: "Feature", properties: {},
          geometry: { type: "LineString", coordinates },
        },
      });

      map.addLayer({
        id: "selected-route-line", type: "line", source: "selected-route",
        paint: { "line-color": "#3b82f6", "line-width": 3, "line-opacity": 0.8 },
      });

      const bounds = new mapboxgl.LngLatBounds();
      coordinates.forEach((c) => bounds.extend(c as [number, number]));
      map.fitBounds(bounds, { padding: 40 });
    };

    if (map.isStyleLoaded()) renderRoute();
    map.on("style.load", renderRoute);

    return () => { map.off("style.load", renderRoute); };
  }, [selectedRoute]);

  return (
    <DashboardLayout>
      <div className="space-y-5 sm:space-y-6">
        <PageHeader
          title="Route Optimization"
          subtitle="Plan and optimize delivery routes"
          actions={
            <>
              <div className="flex items-center gap-2">
                <Switch id="green-routing" checked={greenRouting} onCheckedChange={setGreenRouting} />
                <Label htmlFor="green-routing" className="flex items-center gap-1 text-sm cursor-pointer">
                  <Leaf className="h-4 w-4 text-secondary" /> <span className="hidden sm:inline">Eco</span>
                </Label>
              </div>
              <Button variant="outline" size="sm" onClick={() => toast.info("Create route wizard coming soon")}>
                <Plus className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">New Route</span>
              </Button>
              <Button size="sm" onClick={handleOptimize} disabled={optimizeRoute.isPending}>
                {optimizeRoute.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Zap className="h-4 w-4 mr-1" />}
                Optimize
              </Button>
            </>
          }
        />

        {/* Search & Filters */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search routes..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {statusFilters.map((s) => (
              <Button
                key={s}
                variant={statusFilter === s ? "default" : "outline"}
                size="sm"
                className="h-9 capitalize text-xs shrink-0"
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Bulk Actions */}
        <AnimatePresence>
          {selectedRoutes.size > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="py-2.5 px-4 flex items-center justify-between">
                  <span className="text-sm font-medium">{selectedRoutes.size} selected</span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="h-7 text-xs"><UserPlus className="h-3 w-3 mr-1" />Assign</Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs"><Zap className="h-3 w-3 mr-1" />Optimize</Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs"><Archive className="h-3 w-3 mr-1" />Archive</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map + Route Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Map Preview */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2">
            <Card className="overflow-hidden">
              <div className="relative h-48 sm:h-64">
                <div ref={mapContainer} className="absolute inset-0" />
                {!selectedRoute && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 px-4 pointer-events-none z-10">
                    <div className="h-12 w-12 rounded-xl bg-background/80 backdrop-blur-sm flex items-center justify-center border border-border/50">
                      <RouteIcon className="h-6 w-6 text-primary" />
                    </div>
                    <p className="font-display font-semibold text-sm">Route Visualization</p>
                    <p className="text-muted-foreground text-xs text-center max-w-xs">Select a route to preview, or run optimization to generate new routes.</p>
                  </div>
                )}
              </div>
            </Card>
          </motion.div>

          {/* Route Detail / Stats */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-primary" /> Route Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "Total Routes", value: routes.length },
                  { label: "Active", value: routes.filter((r) => r.status === "active").length },
                  { label: "Optimized", value: routes.filter((r) => r.status === "optimized").length },
                  { label: "Pending Shipments", value: pendingShipments.length },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                    <span className="text-xs text-muted-foreground">{stat.label}</span>
                    <span className="text-sm font-bold">{stat.value}</span>
                  </div>
                ))}
                {routes.some((r) => r.co2_saved_kg) && (
                  <div className="pt-2 p-3 rounded-lg bg-success/10 border border-success/20">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-success" />
                      <span className="text-xs font-medium text-success">AI Insight</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Route optimization has saved {routes.reduce((sum, r) => sum + (r.co2_saved_kg || 0), 0)} kg CO₂ total.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Pending shipments info */}
        {pendingShipments.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card className="border-warning/30 bg-warning/5">
              <CardContent className="py-3 flex items-center gap-3">
                <Clock className="h-4 w-4 text-warning shrink-0" />
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{pendingShipments.length}</span> pending shipments ready for optimization
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Route Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <DataCard
            icon={RouteIcon}
            title="Routes"
            count={filteredRoutes.length}
            loading={isLoading}
            isEmpty={filteredRoutes.length === 0}
            error={error?.message ?? null}
            onRetry={() => refetch()}
            emptyTitle="No routes found"
            emptyDescription={search || statusFilter !== "all" ? "Try adjusting your filters." : "Create shipments and optimize routes to get started."}
          >
            <ResponsiveTable data={filteredRoutes} columns={columns} keyExtractor={(r) => r.id} />
          </DataCard>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Routes;
