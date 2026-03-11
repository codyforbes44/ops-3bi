import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Navigation, Truck, PanelRightOpen, PanelRightClose, Shield, Route, Crosshair, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MAPBOX_TOKEN } from "@/lib/mapbox";
import { useVehicleTracking, type TrackedVehicle } from "@/hooks/useVehicleTracking";
import { useDistanceUnit } from "@/hooks/useDistanceUnit";
import { useMapboxStyle } from "@/hooks/useMapboxTheme";
import { useGeofences } from "@/hooks/useGeofences";
import { isInsideCircle, insertViolation } from "@/lib/api/geofences";
import { toast } from "@/hooks/use-toast";
import VehicleListPanel from "./VehicleListPanel";
import GeofencePanel from "./GeofencePanel";
import VehicleDetailDrawer from "./VehicleDetailDrawer";

interface DeliveryPin {
  id: string;
  label: string;
  status: "delivered" | "in_transit" | "pending";
  lng: number;
  lat: number;
}

const pins: DeliveryPin[] = [
  { id: "1", label: "Order #2841", status: "delivered", lng: -87.635, lat: 41.878 },
  { id: "2", label: "Order #2842", status: "in_transit", lng: -87.665, lat: 41.855 },
  { id: "3", label: "Order #2843", status: "in_transit", lng: -87.615, lat: 41.870 },
  { id: "4", label: "Order #2844", status: "pending", lng: -87.590, lat: 41.845 },
  { id: "5", label: "Order #2845", status: "delivered", lng: -87.650, lat: 41.840 },
  { id: "6", label: "Order #2846", status: "pending", lng: -87.575, lat: 41.885 },
  { id: "7", label: "Order #2847", status: "delivered", lng: -87.680, lat: 41.860 },
  { id: "8", label: "Order #2848", status: "in_transit", lng: -87.620, lat: 41.895 },
];

const statusColors: Record<string, string> = {
  delivered: "#22c55e",
  in_transit: "#3b82f6",
  pending: "#f59e0b",
};

const statusLabels: Record<string, string> = {
  delivered: "Delivered",
  in_transit: "In Transit",
  pending: "Pending",
};

const statusBgClasses: Record<string, string> = {
  delivered: "bg-success",
  in_transit: "bg-primary",
  pending: "bg-warning",
};

const RouteMapSection = () => {
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);
  const [panelMode, setPanelMode] = useState<"vehicles" | "geofences">("vehicles");
  const [showTrails, setShowTrails] = useState(true);
  const [followVehicleId, setFollowVehicleId] = useState<string | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [drawerVehicleId, setDrawerVehicleId] = useState<string | null>(null);
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const vehicleMarkersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const geofenceSourcesRef = useRef<string[]>([]);
  const violationTrackerRef = useRef<Set<string>>(new Set());
  const trailsRef = useRef<Map<string, [number, number][]>>(new Map()); // vehicleId -> [[lng,lat],...]
  const trailSourcesRef = useRef<Set<string>>(new Set());
  const mapStyle = useMapboxStyle();
  const vehicles = useVehicleTracking(true);
  const { data: geofences = [], refetch: refetchGeofences } = useGeofences();
  const { formatSpeed: fmtSpeed, formatDistanceShort: fmtDist } = useDistanceUnit();

  // Handle vehicle selection — fly to it and open popup
  const handleSelectVehicle = useCallback((id: string) => {
    setSelectedVehicleId((prev) => (prev === id ? null : id));
    const v = vehicles.find((v) => v.id === id);
    const map = mapRef.current;
    if (!v || !map) return;

    map.flyTo({ center: [v.lng, v.lat], zoom: 14, duration: 800 });

    // Open the popup for the selected vehicle
    const marker = vehicleMarkersRef.current.get(id);
    if (marker) {
      // Close all other popups
      vehicleMarkersRef.current.forEach((m, mId) => {
        if (mId !== id && m.getPopup()?.isOpen()) m.togglePopup();
      });
      if (!marker.getPopup()?.isOpen()) marker.togglePopup();
    }
  }, [vehicles]);

  const filteredPins = pins.filter((p) => {
    if (filter !== "all" && p.status !== filter) return false;
    if (search && !p.label.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: [-87.63, 41.865],
      zoom: 12,
      scrollZoom: false,
      attributionControl: false,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-left");
    map.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update style when theme changes — clear trail sources so they get re-added
  useEffect(() => {
    if (mapRef.current) {
      trailSourcesRef.current.clear();
      mapRef.current.setStyle(mapStyle);
    }
  }, [mapStyle]);

  // Update markers when filter changes
  useEffect(() => {
    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (!mapRef.current) return;

    filteredPins.forEach((pin) => {
      const el = document.createElement("div");
      el.className = "mapbox-pin";
      el.style.width = "14px";
      el.style.height = "14px";
      el.style.borderRadius = "50%";
      el.style.backgroundColor = statusColors[pin.status];
      el.style.border = "2px solid white";
      el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
      el.style.cursor = "pointer";

      const popup = new mapboxgl.Popup({ offset: 12, closeButton: false, className: "mapbox-delivery-popup" })
        .setHTML(`<div style="font-size:13px;font-weight:600;">${pin.label}</div><div style="font-size:11px;color:#888;">${statusLabels[pin.status]}</div>`);

      const marker = new mapboxgl.Marker(el)
        .setLngLat([pin.lng, pin.lat])
        .setPopup(popup)
        .addTo(mapRef.current!);

      el.addEventListener("mouseenter", () => marker.togglePopup());
      el.addEventListener("mouseleave", () => marker.togglePopup());

      markersRef.current.push(marker);
    });
  }, [filteredPins]);

  // Add route lines after style load
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const addRouteLines = () => {
      if (map.getSource("route-1")) return;

      map.addSource("route-1", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: [
              [-87.635, 41.878], [-87.650, 41.862], [-87.665, 41.855], [-87.650, 41.840], [-87.590, 41.845],
            ],
          },
        },
      });

      map.addSource("route-2", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: [
              [-87.680, 41.860], [-87.650, 41.870], [-87.620, 41.895], [-87.575, 41.885],
            ],
          },
        },
      });

      map.addLayer({
        id: "route-line-1",
        type: "line",
        source: "route-1",
        paint: {
          "line-color": "#3b82f6",
          "line-width": 2.5,
          "line-opacity": 0.7,
          "line-dasharray": [3, 2],
        },
      });

      map.addLayer({
        id: "route-line-2",
        type: "line",
        source: "route-2",
        paint: {
          "line-color": "#22c55e",
          "line-width": 2,
          "line-opacity": 0.6,
          "line-dasharray": [3, 2],
        },
      });
    };

    if (map.isStyleLoaded()) {
      addRouteLines();
    }
    map.on("style.load", addRouteLines);

    return () => {
      map.off("style.load", addRouteLines);
    };
  }, []);

  // Update vehicle markers in real-time
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    vehicles.forEach((v) => {
      const existing = vehicleMarkersRef.current.get(v.id);

      if (existing) {
        // Update position smoothly
        existing.setLngLat([v.lng, v.lat]);
        // Update popup content
        const popup = existing.getPopup();
        if (popup) {
          popup.setHTML(vehiclePopupHtml(v, fmtSpeed, fmtDist));
        }
      } else {
        // Create new vehicle marker
        const el = document.createElement("div");
        el.style.width = "22px";
        el.style.height = "22px";
        el.style.borderRadius = "50%";
        el.style.display = "flex";
        el.style.alignItems = "center";
        el.style.justifyContent = "center";
        el.style.cursor = "pointer";
        el.style.transition = "transform 0.3s ease";
        el.style.zIndex = "10";

        if (v.status === "moving") {
          el.style.backgroundColor = "#3b82f6";
          el.style.border = "3px solid white";
          el.className = "vehicle-marker-moving";
        } else if (v.status === "idle") {
          el.style.backgroundColor = "#f59e0b";
          el.style.border = "3px solid white";
          el.className = "vehicle-marker-idle";
        } else {
          el.style.backgroundColor = "#6b7280";
          el.style.border = "3px solid white";
        }

        // Inner truck icon (white dot as simple indicator)
        const inner = document.createElement("div");
        inner.style.width = "8px";
        inner.style.height = "8px";
        inner.style.backgroundColor = "white";
        inner.style.borderRadius = "2px";
        el.appendChild(inner);

        const popup = new mapboxgl.Popup({
          offset: 14,
          closeButton: false,
          className: "mapbox-vehicle-popup",
        }).setHTML(vehiclePopupHtml(v, fmtSpeed, fmtDist));

        const marker = new mapboxgl.Marker(el)
          .setLngLat([v.lng, v.lat])
          .setPopup(popup)
          .addTo(map);

        el.addEventListener("mouseenter", () => {
          if (!marker.getPopup().isOpen()) marker.togglePopup();
        });
        el.addEventListener("mouseleave", () => {
          if (marker.getPopup().isOpen()) marker.togglePopup();
        });

        vehicleMarkersRef.current.set(v.id, marker);
      }
    });
  }, [vehicles, fmtSpeed, fmtDist]);

  // Vehicle trail rendering
  const TRAIL_MAX_POINTS = 80;
  const trailColorsRef = useRef<Record<string, string>>({});
  const TRAIL_PALETTE = ["#3b82f6", "#22c55e", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4", "#ec4899", "#14b8a6"];

  // Always accumulate trail data regardless of visibility
  useEffect(() => {
    vehicles.forEach((v, idx) => {
      if (!trailColorsRef.current[v.id]) {
        trailColorsRef.current[v.id] = TRAIL_PALETTE[idx % TRAIL_PALETTE.length];
      }
      let trail = trailsRef.current.get(v.id);
      if (!trail) {
        trail = [];
        trailsRef.current.set(v.id, trail);
      }
      const last = trail[trail.length - 1];
      if (!last || Math.abs(last[0] - v.lng) > 0.0001 || Math.abs(last[1] - v.lat) > 0.0001) {
        trail.push([v.lng, v.lat]);
        if (trail.length > TRAIL_MAX_POINTS) trail.shift();
      }
    });
  }, [vehicles]);

  // Render / hide trail layers based on showTrails toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    if (!showTrails) {
      // Hide all trail layers
      trailSourcesRef.current.forEach((sourceId) => {
        const layerId = sourceId.replace("trail-", "trail-line-");
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(layerId, "visibility", "none");
        }
      });
      return;
    }

    // Show / create trail layers
    vehicles.forEach((v) => {
      const sourceId = `trail-${v.id}`;
      const layerId = `trail-line-${v.id}`;
      const trail = trailsRef.current.get(v.id) ?? [];
      const geojsonData: GeoJSON.Feature = {
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates: trail },
      };

      if (map.getSource(sourceId)) {
        (map.getSource(sourceId) as mapboxgl.GeoJSONSource).setData(geojsonData);
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(layerId, "visibility", "visible");
        }
      } else {
        map.addSource(sourceId, { type: "geojson", data: geojsonData });
        map.addLayer({
          id: layerId,
          type: "line",
          source: sourceId,
          paint: {
            "line-color": trailColorsRef.current[v.id] ?? "#3b82f6",
            "line-width": 2.5,
            "line-opacity": 0.5,
            "line-blur": 1,
          },
        });
        trailSourcesRef.current.add(sourceId);
      }
    });
  }, [vehicles, showTrails]);

  // Cleanup vehicle markers and trails on unmount
  useEffect(() => {
    return () => {
      vehicleMarkersRef.current.forEach((m) => m.remove());
      vehicleMarkersRef.current.clear();
    };
  }, []);

  // Render geofence circles on the map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const renderGeofences = () => {
      // Remove old geofence layers/sources
      geofenceSourcesRef.current.forEach((sid) => {
        if (map.getLayer(sid + "-fill")) map.removeLayer(sid + "-fill");
        if (map.getLayer(sid + "-line")) map.removeLayer(sid + "-line");
        if (map.getSource(sid)) map.removeSource(sid);
      });
      geofenceSourcesRef.current = [];

      geofences.forEach((g) => {
        if (g.zone_type !== "circle" || g.center_lat == null || g.center_lng == null || !g.radius_km) return;

        const sid = `geofence-${g.id}`;
        // Create circle polygon (64 points)
        const coords: number[][] = [];
        for (let i = 0; i <= 64; i++) {
          const angle = (i / 64) * Math.PI * 2;
          const dx = (g.radius_km / 111.32) * Math.cos(angle);
          const dy = (g.radius_km / (111.32 * Math.cos((g.center_lat * Math.PI) / 180))) * Math.sin(angle);
          coords.push([g.center_lng + dy, g.center_lat + dx]);
        }

        map.addSource(sid, {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: { type: "Polygon", coordinates: [coords] },
          },
        });

        map.addLayer({
          id: sid + "-fill",
          type: "fill",
          source: sid,
          paint: {
            "fill-color": g.color || "#3b82f6",
            "fill-opacity": 0.08,
          },
        });

        map.addLayer({
          id: sid + "-line",
          type: "line",
          source: sid,
          paint: {
            "line-color": g.color || "#3b82f6",
            "line-width": 2,
            "line-opacity": 0.5,
            "line-dasharray": [4, 2],
          },
        });

        geofenceSourcesRef.current.push(sid);
      });
    };

    if (map.isStyleLoaded()) {
      renderGeofences();
    }
    map.on("style.load", renderGeofences);
    return () => {
      map.off("style.load", renderGeofences);
    };
  }, [geofences]);

  // Geofence violation detection
  useEffect(() => {
    if (geofences.length === 0 || vehicles.length === 0) return;

    vehicles.forEach((v) => {
      if (v.status !== "moving") return;

      geofences.forEach((g) => {
        if (g.zone_type !== "circle" || g.center_lat == null || g.center_lng == null || !g.radius_km) return;

        const key = `${v.id}-${g.id}`;
        const inside = isInsideCircle(v.lng, v.lat, g.center_lng, g.center_lat, g.radius_km);

        if (!inside && !violationTrackerRef.current.has(key)) {
          // Vehicle left the geofence
          violationTrackerRef.current.add(key);
          toast({
            title: `⚠️ Geofence Alert`,
            description: `${v.name} left "${g.name}" zone`,
            variant: "destructive",
          });
          // Log to DB (fire-and-forget)
          insertViolation({
            geofence_id: g.id,
            vehicle_id: v.id,
            violation_type: "exit",
            vehicle_lat: v.lat,
            vehicle_lng: v.lng,
            user_id: "00000000-0000-0000-0000-000000000000",
          }).catch(() => {});
        } else if (inside && violationTrackerRef.current.has(key)) {
          // Vehicle re-entered
          violationTrackerRef.current.delete(key);
        }
      });
    });
  }, [vehicles, geofences]);

  // Follow vehicle mode: auto-pan to selected vehicle
  useEffect(() => {
    if (!followVehicleId || !mapRef.current) return;
    const v = vehicles.find((v) => v.id === followVehicleId);
    if (v) {
      mapRef.current.easeTo({ center: [v.lng, v.lat], duration: 600 });
    }
  }, [vehicles, followVehicleId]);

  // Heatmap layer for delivery density
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const addHeatmap = () => {
      if (!map.getSource("delivery-heat")) {
        const features = pins.map((p) => ({
          type: "Feature" as const,
          properties: {},
          geometry: { type: "Point" as const, coordinates: [p.lng, p.lat] },
        }));
        map.addSource("delivery-heat", {
          type: "geojson",
          data: { type: "FeatureCollection", features },
        });
        map.addLayer({
          id: "delivery-heatmap",
          type: "heatmap",
          source: "delivery-heat",
          paint: {
            "heatmap-radius": 30,
            "heatmap-opacity": 0.6,
            "heatmap-intensity": 1,
            "heatmap-color": [
              "interpolate", ["linear"], ["heatmap-density"],
              0, "rgba(0,0,255,0)",
              0.2, "royalblue",
              0.4, "cyan",
              0.6, "lime",
              0.8, "yellow",
              1, "red",
            ],
          },
          layout: { visibility: showHeatmap ? "visible" : "none" },
        });
      } else {
        if (map.getLayer("delivery-heatmap")) {
          map.setLayoutProperty("delivery-heatmap", "visibility", showHeatmap ? "visible" : "none");
        }
      }
    };

    if (map.isStyleLoaded()) addHeatmap();
    map.on("style.load", addHeatmap);
    return () => { map.off("style.load", addHeatmap); };
  }, [showHeatmap]);

  const movingCount = vehicles.filter((v) => v.status === "moving").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <Card className="border-border/50 overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Navigation className="h-5 w-5 text-primary" />
              Live Route Tracker
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-48">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search orders..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-8 text-sm"
                />
              </div>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-[120px] h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="in_transit">In Transit</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex">
            {/* Map */}
            <div className="relative flex-1 h-[280px] sm:h-[360px]">
              <div ref={mapContainer} className="absolute inset-0" />

              {/* Panel toggle buttons */}
              <div className="absolute top-3 right-3 z-20 hidden sm:flex gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className={cn(
                    "h-7 w-7 bg-background/90 backdrop-blur-sm border-border/50 shadow-sm",
                    showTrails && "ring-1 ring-primary"
                  )}
                  onClick={() => setShowTrails((p) => !p)}
                  title={showTrails ? "Hide vehicle trails" : "Show vehicle trails"}
                >
                  <Route className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className={cn(
                    "h-7 w-7 bg-background/90 backdrop-blur-sm border-border/50 shadow-sm",
                    showHeatmap && "ring-1 ring-primary"
                  )}
                  onClick={() => setShowHeatmap((p) => !p)}
                  title={showHeatmap ? "Hide delivery heatmap" : "Show delivery heatmap"}
                >
                  <Flame className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className={cn(
                    "h-7 w-7 bg-background/90 backdrop-blur-sm border-border/50 shadow-sm",
                    !!followVehicleId && "ring-1 ring-primary"
                  )}
                  onClick={() => {
                    if (followVehicleId) {
                      setFollowVehicleId(null);
                    } else if (selectedVehicleId) {
                      setFollowVehicleId(selectedVehicleId);
                    } else if (vehicles.length > 0) {
                      setFollowVehicleId(vehicles[0].id);
                    }
                  }}
                  title={followVehicleId ? "Stop following" : "Follow selected vehicle"}
                >
                  <Crosshair className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className={cn(
                    "h-7 w-7 bg-background/90 backdrop-blur-sm border-border/50 shadow-sm",
                    panelOpen && panelMode === "geofences" && "ring-1 ring-primary"
                  )}
                  onClick={() => {
                    if (panelOpen && panelMode === "geofences") {
                      setPanelOpen(false);
                    } else {
                      setPanelMode("geofences");
                      setPanelOpen(true);
                    }
                  }}
                >
                  <Shield className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 bg-background/90 backdrop-blur-sm border-border/50 shadow-sm"
                  onClick={() => {
                    if (panelOpen && panelMode === "vehicles") {
                      setPanelOpen(false);
                    } else {
                      setPanelMode("vehicles");
                      setPanelOpen(true);
                    }
                  }}
                >
                  {panelOpen && panelMode === "vehicles" ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
                </Button>
              </div>

              {/* Legend */}
              <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-3 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-border/50 shadow-sm z-10">
                {(["delivered", "in_transit", "pending"] as const).map((s) => (
                  <div key={s} className="flex items-center gap-1.5">
                    <div className={cn("h-2 w-2 rounded-full", statusBgClasses[s])} />
                    <span className="text-[10px] font-medium text-muted-foreground">{statusLabels[s]}</span>
                  </div>
                ))}
                <div className="w-px h-3 bg-border" />
                <div className="flex items-center gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-primary vehicle-marker-moving" />
                  <span className="text-[10px] font-medium text-muted-foreground">Vehicle</span>
                </div>
                {geofences.length > 0 && (
                  <>
                    <div className="w-px h-3 bg-border" />
                    <div className="flex items-center gap-1.5">
                      <Shield className="h-3 w-3 text-primary" />
                      <span className="text-[10px] font-medium text-muted-foreground">{geofences.length} zone{geofences.length !== 1 ? "s" : ""}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Stats overlay */}
              <div className={cn(
                "absolute top-3 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-border/50 shadow-sm z-10 space-y-1",
                panelOpen ? "right-3 sm:right-20" : "right-3 sm:right-20"
              )}>
                <div>
                  <p className="text-[10px] text-muted-foreground">Active deliveries</p>
                  <p className="text-lg font-display font-bold">{filteredPins.length}</p>
                </div>
                <div className="border-t border-border/50 pt-1">
                  <div className="flex items-center gap-1">
                    <Truck className="h-3 w-3 text-primary" />
                    <span className="text-[10px] text-muted-foreground">{movingCount} vehicles moving</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Side panel — collapsible, switchable */}
            <AnimatePresence initial={false}>
              {panelOpen && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 220, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className="hidden sm:block border-l border-border/50 h-[360px] overflow-hidden"
                >
                  {panelMode === "vehicles" ? (
                    <VehicleListPanel
                      vehicles={vehicles}
                      selectedId={selectedVehicleId}
                      onSelect={handleSelectVehicle}
                      onOpenDetail={(id) => setDrawerVehicleId(id)}
                    />
                  ) : (
                    <GeofencePanel onGeofenceCreated={() => refetchGeofences()} />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>

      <VehicleDetailDrawer
        vehicle={vehicles.find((v) => v.id === drawerVehicleId) ?? null}
        open={!!drawerVehicleId}
        onClose={() => setDrawerVehicleId(null)}
        trailPoints={drawerVehicleId ? trailsRef.current.get(drawerVehicleId) ?? [] : []}
      />
    </motion.div>
  );
};

function vehiclePopupHtml(v: TrackedVehicle, fmtSpeed?: (kmh: number | null | undefined) => string, fmtDist?: (km: number | null | undefined) => string): string {
  const statusColor = v.status === "moving" ? "#3b82f6" : v.status === "idle" ? "#f59e0b" : "#6b7280";
  const statusLabel = v.status === "moving" ? "In Transit" : v.status === "idle" ? "Idle" : "Stopped";
  const fuelColor = v.fuel_level != null && v.fuel_level < 30 ? "#ef4444" : v.fuel_level != null && v.fuel_level < 60 ? "#f59e0b" : "#22c55e";
  const fuelWidth = v.fuel_level != null ? Math.round(v.fuel_level) : 0;
  const mileage = fmtDist ? fmtDist(v.mileage_km) : (v.mileage_km != null ? `${(v.mileage_km / 1000).toFixed(1)}k km` : "—");
  const speedText = fmtSpeed ? fmtSpeed(v.speed_kmh) : (v.speed_kmh > 0 ? `${Math.round(v.speed_kmh)} km/h` : "");
  const maintenance = v.last_maintenance_date
    ? new Date(v.last_maintenance_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "—";

  return `
    <div style="font-size:13px;font-weight:700;">${v.name}</div>
    ${v.driver ? `<div style="font-size:11px;color:#888;margin-top:2px;">🚛 ${v.driver}</div>` : ""}
    <div style="display:flex;align-items:center;gap:4px;margin-top:4px;">
      <span style="width:6px;height:6px;border-radius:50%;background:${statusColor};display:inline-block;"></span>
      <span style="font-size:11px;color:#666;">${statusLabel}</span>
      ${speedText && speedText !== "Stationary" ? `<span style="font-size:11px;color:#666;margin-left:4px;">${speedText}</span>` : ""}
    </div>
    <div style="margin-top:6px;border-top:1px solid #e5e7eb;padding-top:6px;">
      <div style="display:flex;align-items:center;gap:4px;margin-bottom:4px;">
        <span style="font-size:10px;color:#888;width:32px;">Fuel</span>
        <div style="flex:1;height:6px;background:#e5e7eb;border-radius:3px;overflow:hidden;">
          <div style="width:${fuelWidth}%;height:100%;background:${fuelColor};border-radius:3px;"></div>
        </div>
        <span style="font-size:10px;color:#666;width:28px;text-align:right;">${v.fuel_level != null ? Math.round(v.fuel_level) + "%" : "—"}</span>
      </div>
      <div style="display:flex;gap:12px;font-size:10px;color:#888;">
        <span>🛣️ ${mileage}</span>
        <span>🔧 ${maintenance}</span>
      </div>
    </div>
  `;
}

export default RouteMapSection;
