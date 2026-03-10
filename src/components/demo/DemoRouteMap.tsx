import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MAPBOX_TOKEN } from "@/lib/mapbox";
import { useMapboxStyle } from "@/hooks/useMapboxTheme";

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
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const mapStyle = useMapboxStyle();

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: [-87.63, 41.83],
      zoom: 11,
      scrollZoom: false,
      attributionControl: false,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-left");
    mapRef.current = map;

    const addLayers = () => {
      const coordinates = routeStops.map((s) => [s.lng, s.lat]);

      map.addSource("route", {
        type: "geojson",
        data: {
          type: "Feature", properties: {},
          geometry: { type: "LineString", coordinates },
        },
      });

      map.addLayer({
        id: "route-line", type: "line", source: "route",
        paint: { "line-color": "#3b82f6", "line-width": 3, "line-opacity": 0.8, "line-dasharray": [3, 2] },
      });
    };

    map.on("style.load", addLayers);

    // Markers
    routeStops.forEach((stop, i) => {
      const isTerminal = i === 0 || i === routeStops.length - 1;
      const el = document.createElement("div");
      const size = isTerminal ? 16 : 12;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.borderRadius = "50%";
      el.style.backgroundColor = isTerminal ? "#3b82f6" : "#22c55e";
      el.style.border = "2px solid white";
      el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";

      const stopLabel = i === 0 ? "(Start)" : i === routeStops.length - 1 ? "(End)" : `${i}`;

      new mapboxgl.Marker(el)
        .setLngLat([stop.lng, stop.lat])
        .setPopup(
          new mapboxgl.Popup({ offset: 10, closeButton: false })
            .setHTML(`<div style="font-size:13px;font-weight:600;">${stop.name}</div><div style="font-size:11px;color:#888;">Stop ${stopLabel}</div>`)
        )
        .addTo(map);
    });

    // Fit bounds
    const bounds = new mapboxgl.LngLatBounds();
    routeStops.forEach((s) => bounds.extend([s.lng, s.lat]));
    map.fitBounds(bounds, { padding: 40 });

    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    if (mapRef.current) mapRef.current.setStyle(mapStyle);
  }, [mapStyle]);

  return (
    <div ref={mapContainer} className="w-full h-[280px] sm:h-[340px] rounded-lg border overflow-hidden z-0" />
  );
};

export default DemoRouteMap;
