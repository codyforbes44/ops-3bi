import { useState, useEffect, useRef, useCallback } from "react";

export interface TrackedVehicle {
  id: string;
  name: string;
  driver: string;
  status: "moving" | "idle" | "stopped";
  speed_kmh: number;
  heading: number;
  lng: number;
  lat: number;
  routeIndex: number; // which route the vehicle is on
  progress: number;   // 0-1 along the route
}

const ROUTE_COORDS = {
  0: [
    [-87.635, 41.878],
    [-87.650, 41.862],
    [-87.665, 41.855],
    [-87.650, 41.840],
    [-87.590, 41.845],
  ],
  1: [
    [-87.680, 41.860],
    [-87.650, 41.870],
    [-87.620, 41.895],
    [-87.575, 41.885],
  ],
} as const;

function interpolateRoute(coords: readonly (readonly number[])[], progress: number): [number, number] {
  const totalSegments = coords.length - 1;
  const segProgress = progress * totalSegments;
  const segIndex = Math.min(Math.floor(segProgress), totalSegments - 1);
  const t = segProgress - segIndex;

  const from = coords[segIndex];
  const to = coords[Math.min(segIndex + 1, totalSegments)];

  return [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
  ];
}

function calcHeading(from: [number, number], to: [number, number]): number {
  const dLng = to[0] - from[0];
  const dLat = to[1] - from[1];
  return (Math.atan2(dLng, dLat) * 180) / Math.PI;
}

const INITIAL_VEHICLES: TrackedVehicle[] = [
  { id: "v1", name: "Truck A-12", driver: "Mike Chen", status: "moving", speed_kmh: 45, heading: 0, lng: 0, lat: 0, routeIndex: 0, progress: 0.15 },
  { id: "v2", name: "Van B-07", driver: "Sarah Lin", status: "moving", speed_kmh: 38, heading: 0, lng: 0, lat: 0, routeIndex: 0, progress: 0.55 },
  { id: "v3", name: "Truck C-03", driver: "James Park", status: "moving", speed_kmh: 52, heading: 0, lng: 0, lat: 0, routeIndex: 1, progress: 0.3 },
  { id: "v4", name: "Van D-19", driver: "Ana Torres", status: "idle", speed_kmh: 0, heading: 0, lng: -87.645, lat: 41.868, routeIndex: -1, progress: 0 },
];

export function useVehicleTracking(enabled = true) {
  const [vehicles, setVehicles] = useState<TrackedVehicle[]>(() => {
    return INITIAL_VEHICLES.map((v) => {
      if (v.routeIndex >= 0) {
        const coords = ROUTE_COORDS[v.routeIndex as keyof typeof ROUTE_COORDS];
        const [lng, lat] = interpolateRoute(coords, v.progress);
        return { ...v, lng, lat };
      }
      return v;
    });
  });

  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const tick = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const delta = (time - lastTimeRef.current) / 1000; // seconds
    lastTimeRef.current = time;

    setVehicles((prev) =>
      prev.map((v) => {
        if (v.status !== "moving" || v.routeIndex < 0) return v;

        const coords = ROUTE_COORDS[v.routeIndex as keyof typeof ROUTE_COORDS];
        // Speed factor: move ~2% per second for visible animation
        const speed = 0.02 + (v.speed_kmh / 500) * 0.01;
        let newProgress = v.progress + speed * delta;

        // Bounce back when reaching end
        if (newProgress >= 1) newProgress = 0;

        const [lng, lat] = interpolateRoute(coords, newProgress);
        const prevPos: [number, number] = [v.lng, v.lat];
        const heading = calcHeading(prevPos, [lng, lat]);

        return { ...v, progress: newProgress, lng, lat, heading, speed_kmh: 35 + Math.sin(time / 2000) * 15 };
      })
    );

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [enabled, tick]);

  return vehicles;
}
