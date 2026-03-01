import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const origin = { name: "Chicago, IL (Origin)", lat: 41.8781, lng: -87.6298 };
const destination = { name: "Milwaukee, WI (Destination)", lat: 43.0389, lng: -87.9065 };
const currentPos = { name: "Current Position — In Transit", lat: 42.5195, lng: -87.8295 };

const DemoTrackingMap = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: true,
    }).setView([42.46, -87.77], 9);

    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    // Completed segment (origin → current)
    L.polyline(
      [[origin.lat, origin.lng], [currentPos.lat, currentPos.lng]],
      { color: "hsl(142, 71%, 45%)", weight: 4, opacity: 0.9 }
    ).addTo(map);

    // Remaining segment (current → destination)
    L.polyline(
      [[currentPos.lat, currentPos.lng], [destination.lat, destination.lng]],
      { color: "hsl(217, 91%, 60%)", weight: 3, opacity: 0.7, dashArray: "8, 6" }
    ).addTo(map);

    // Origin marker
    L.circleMarker([origin.lat, origin.lng], {
      radius: 8, fillColor: "hsl(142, 71%, 45%)", color: "#fff", weight: 2, fillOpacity: 1,
    }).addTo(map).bindPopup(`<div style="font-size:13px;font-weight:600">${origin.name}</div><div style="font-size:11px;color:#666">Departed 08:00 AM</div>`);

    // Current position marker (pulsing effect via larger radius)
    L.circleMarker([currentPos.lat, currentPos.lng], {
      radius: 9, fillColor: "hsl(217, 91%, 60%)", color: "hsl(217, 91%, 80%)", weight: 4, fillOpacity: 1,
    }).addTo(map).bindPopup(`<div style="font-size:13px;font-weight:600">${currentPos.name}</div><div style="font-size:11px;color:#666">ETA: 1h 45min</div>`);

    // Destination marker
    L.circleMarker([destination.lat, destination.lng], {
      radius: 8, fillColor: "hsl(0, 0%, 55%)", color: "#fff", weight: 2, fillOpacity: 1,
    }).addTo(map).bindPopup(`<div style="font-size:13px;font-weight:600">${destination.name}</div><div style="font-size:11px;color:#666">Expected 12:30 PM</div>`);

    // Fit bounds
    const bounds = L.latLngBounds([
      [origin.lat, origin.lng],
      [destination.lat, destination.lng],
    ]);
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

export default DemoTrackingMap;
