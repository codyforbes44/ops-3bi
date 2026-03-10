import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface TrackedVehicle {
  id: string;
  name: string;
  driver: string;
  status: "moving" | "idle" | "stopped";
  speed_kmh: number;
  heading: number;
  lng: number;
  lat: number;
  fuel_level: number | null;
  mileage_km: number | null;
  last_maintenance_date: string | null;
  next_maintenance_date: string | null;
}

// Fallback demo vehicles when no DB data has positions
const DEMO_ROUTE_COORDS = {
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
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
}

function calcHeading(from: [number, number], to: [number, number]): number {
  return (Math.atan2(to[0] - from[0], to[1] - from[1]) * 180) / Math.PI;
}

interface SimVehicle extends TrackedVehicle {
  routeIndex: number;
  progress: number;
}

const DEMO_VEHICLES: SimVehicle[] = [
  { id: "demo-v1", name: "Truck A-12", driver: "Mike Chen", status: "moving", speed_kmh: 45, heading: 0, lng: 0, lat: 0, routeIndex: 0, progress: 0.15, fuel_level: 72, mileage_km: 45200, last_maintenance_date: "2026-02-15", next_maintenance_date: "2026-04-15" },
  { id: "demo-v2", name: "Van B-07", driver: "Sarah Lin", status: "moving", speed_kmh: 38, heading: 0, lng: 0, lat: 0, routeIndex: 0, progress: 0.55, fuel_level: 55, mileage_km: 31800, last_maintenance_date: "2026-01-28", next_maintenance_date: "2026-03-28" },
  { id: "demo-v3", name: "Truck C-03", driver: "James Park", status: "moving", speed_kmh: 52, heading: 0, lng: 0, lat: 0, routeIndex: 1, progress: 0.3, fuel_level: 88, mileage_km: 12400, last_maintenance_date: "2026-03-01", next_maintenance_date: null },
  { id: "demo-v4", name: "Van D-19", driver: "Ana Torres", status: "idle", speed_kmh: 0, heading: 0, lng: -87.645, lat: 41.868, routeIndex: -1, progress: 0, fuel_level: 40, mileage_km: 67300, last_maintenance_date: "2025-12-10", next_maintenance_date: "2026-03-12" },
];

function mapTrackingStatus(s: string | null): "moving" | "idle" | "stopped" {
  if (s === "moving" || s === "en_route") return "moving";
  if (s === "idle" || s === "available") return "idle";
  return "stopped";
}

function dbVehicleToTracked(row: Record<string, unknown>): TrackedVehicle | null {
  const lat = row.current_lat as number | null;
  const lng = row.current_lng as number | null;
  if (lat == null || lng == null) return null;

  return {
    id: row.id as string,
    name: row.name as string,
    driver: "",
    status: mapTrackingStatus((row.tracking_status as string) ?? (row.status as string)),
    speed_kmh: (row.speed_kmh as number) ?? 0,
    heading: (row.heading as number) ?? 0,
    lng,
    lat,
    fuel_level: (row.fuel_level as number) ?? null,
    mileage_km: (row.mileage_km as number) ?? null,
    last_maintenance_date: (row.last_maintenance_date as string) ?? null,
    next_maintenance_date: (row.next_maintenance_date as string) ?? null,
  };
}

export function useVehicleTracking(enabled = true) {
  const [dbVehicles, setDbVehicles] = useState<TrackedVehicle[]>([]);
  const [usingDb, setUsingDb] = useState<boolean | null>(null); // null = loading

  // Simulation state (fallback)
  const [simVehicles, setSimVehicles] = useState<TrackedVehicle[]>([]);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const simDataRef = useRef<SimVehicle[]>(
    DEMO_VEHICLES.map((v) => {
      if (v.routeIndex >= 0) {
        const coords = DEMO_ROUTE_COORDS[v.routeIndex as keyof typeof DEMO_ROUTE_COORDS];
        const [lng, lat] = interpolateRoute(coords, v.progress);
        return { ...v, lng, lat };
      }
      return v;
    })
  );

  // Fetch initial DB vehicles with positions
  useEffect(() => {
    if (!enabled) return;

    const load = async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Failed to fetch vehicles for tracking:", error.message);
        setUsingDb(false);
        return;
      }

      const tracked = (data ?? [])
        .map((row) => dbVehicleToTracked(row as unknown as Record<string, unknown>))
        .filter((v): v is TrackedVehicle => v !== null);

      if (tracked.length > 0) {
        setDbVehicles(tracked);
        setUsingDb(true);
      } else {
        setUsingDb(false);
      }
    };

    load();
  }, [enabled]);

  // Subscribe to real-time vehicle position updates
  useEffect(() => {
    if (!enabled || usingDb !== true) return;

    const channel = supabase
      .channel("vehicle-tracking-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "vehicles" },
        (payload) => {
          const row = (payload.new ?? {}) as Record<string, unknown>;
          const tracked = dbVehicleToTracked(row);

          if (payload.eventType === "DELETE") {
            setDbVehicles((prev) => prev.filter((v) => v.id !== (payload.old as Record<string, unknown>).id));
            return;
          }

          if (!tracked) return;

          setDbVehicles((prev) => {
            const idx = prev.findIndex((v) => v.id === tracked.id);
            if (idx >= 0) {
              const next = [...prev];
              next[idx] = tracked;
              return next;
            }
            return [...prev, tracked];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, usingDb]);

  // Simulation fallback tick
  const tick = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const delta = (time - lastTimeRef.current) / 1000;
    lastTimeRef.current = time;

    simDataRef.current = simDataRef.current.map((v) => {
      if (v.status !== "moving" || v.routeIndex < 0) return v;
      const coords = DEMO_ROUTE_COORDS[v.routeIndex as keyof typeof DEMO_ROUTE_COORDS];
      const speed = 0.02 + (v.speed_kmh / 500) * 0.01;
      let newProgress = v.progress + speed * delta;
      if (newProgress >= 1) newProgress = 0;
      const [lng, lat] = interpolateRoute(coords, newProgress);
      const heading = calcHeading([v.lng, v.lat], [lng, lat]);
      return { ...v, progress: newProgress, lng, lat, heading, speed_kmh: 35 + Math.sin(time / 2000) * 15 };
    });

    setSimVehicles(simDataRef.current.map(({ routeIndex, progress, ...rest }) => rest));
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (!enabled || usingDb !== false) return;
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [enabled, usingDb, tick]);

  // Return DB vehicles if available, otherwise simulation
  if (usingDb === true) return dbVehicles;
  if (usingDb === false) return simVehicles;
  return []; // loading
}
