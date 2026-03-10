import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MAPBOX_TOKEN } from "@/lib/mapbox";
import { useMapboxStyle } from "@/hooks/useMapboxTheme";

const origin = { name: "Chicago, IL (Origin)", lat: 41.8781, lng: -87.6298 };
const destination = { name: "Milwaukee, WI (Destination)", lat: 43.0389, lng: -87.9065 };
const currentPos = { name: "Current Position — In Transit", lat: 42.5195, lng: -87.8295 };

const DemoTrackingMap = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const mapStyle = useMapboxStyle();

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: [-87.77, 42.46],
      zoom: 8,
      scrollZoom: false,
      attributionControl: false,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-left");
    mapRef.current = map;

    const addLayers = () => {
      // Completed segment
      map.addSource("completed", {
        type: "geojson",
        data: {
          type: "Feature", properties: {},
          geometry: { type: "LineString", coordinates: [[origin.lng, origin.lat], [currentPos.lng, currentPos.lat]] },
        },
      });
      map.addLayer({
        id: "completed-line", type: "line", source: "completed",
        paint: { "line-color": "#22c55e", "line-width": 4, "line-opacity": 0.9 },
      });

      // Remaining segment
      map.addSource("remaining", {
        type: "geojson",
        data: {
          type: "Feature", properties: {},
          geometry: { type: "LineString", coordinates: [[currentPos.lng, currentPos.lat], [destination.lng, destination.lat]] },
        },
      });
      map.addLayer({
        id: "remaining-line", type: "line", source: "remaining",
        paint: { "line-color": "#3b82f6", "line-width": 3, "line-opacity": 0.7, "line-dasharray": [3, 2] },
      });
    };

    map.on("style.load", addLayers);

    // Markers
    const createMarker = (color: string, size: number, lngLat: [number, number], popupHtml: string) => {
      const el = document.createElement("div");
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.borderRadius = "50%";
      el.style.backgroundColor = color;
      el.style.border = "2px solid white";
      el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";

      new mapboxgl.Marker(el)
        .setLngLat(lngLat)
        .setPopup(new mapboxgl.Popup({ offset: 12, closeButton: false }).setHTML(popupHtml))
        .addTo(map);
    };

    createMarker("#22c55e", 16, [origin.lng, origin.lat],
      `<div style="font-size:13px;font-weight:600">${origin.name}</div><div style="font-size:11px;color:#888">Departed 08:00 AM</div>`);
    createMarker("#3b82f6", 18, [currentPos.lng, currentPos.lat],
      `<div style="font-size:13px;font-weight:600">${currentPos.name}</div><div style="font-size:11px;color:#888">ETA: 1h 45min</div>`);
    createMarker("#888888", 16, [destination.lng, destination.lat],
      `<div style="font-size:13px;font-weight:600">${destination.name}</div><div style="font-size:11px;color:#888">Expected 12:30 PM</div>`);

    // Fit bounds
    const bounds = new mapboxgl.LngLatBounds()
      .extend([origin.lng, origin.lat])
      .extend([destination.lng, destination.lat]);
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

export default DemoTrackingMap;
