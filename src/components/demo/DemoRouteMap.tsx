import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const routeStops = [
  { name: "Warehouse HQ", lat: 41.8819, lng: -87.6278 },
  { name: "Stop A — Loop District", lat: 41.8827, lng: -87.6233 },
  { name: "Stop B — West Side", lat: 41.8769, lng: -87.6656 },
  { name: "Stop C — Midway", lat: 41.7868, lng: -87.7416 },
  { name: "Stop D — South Shore", lat: 41.7614, lng: -87.5779 },
  { name: "Stop E — Hyde Park", lat: 41.7943, lng: -87.5907 },
  { name: "Return to HQ", lat: 41.8819, lng: -87.6278 },
];

const DemoRouteMap = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: true,
    }).setView([41.83, -87.63], 12);

    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    // Draw route polyline
    const coords: L.LatLngTuple[] = routeStops.map((s) => [s.lat, s.lng]);
    L.polyline(coords, {
      color: "hsl(217, 91%, 60%)",
      weight: 3,
      opacity: 0.8,
      dashArray: "8, 6",
    }).addTo(map);

    // Add markers
    routeStops.forEach((stop, i) => {
      const isTerminal = i === 0 || i === routeStops.length - 1;
      const marker = L.circleMarker([stop.lat, stop.lng], {
        radius: isTerminal ? 8 : 6,
        fillColor: isTerminal ? "hsl(217, 91%, 60%)" : "hsl(142, 71%, 45%)",
        color: "#fff",
        weight: 2,
        fillOpacity: 1,
      }).addTo(map);

      marker.bindPopup(
        `<div style="font-size:13px;font-weight:600;">${stop.name}</div>
         <div style="font-size:11px;color:#666;">Stop ${i === 0 ? "(Start)" : i === routeStops.length - 1 ? "(End)" : i}</div>`
      );
    });

    // Fit bounds
    const bounds = L.latLngBounds(coords);
    map.fitBounds(bounds, { padding: [30, 30] });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return (
    <div
      ref={mapRef}
      className="w-full h-[280px] sm:h-[340px] rounded-lg border overflow-hidden z-0"
    />
  );
};

export default DemoRouteMap;
