import { useCallback, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserSettings, useSaveSettings } from "@/hooks/useSettings";

type DistanceUnit = "km" | "mi";

const KM_TO_MI = 0.621371;

export function useDistanceUnit() {
  const { user } = useAuth();
  const { data: settings = [] } = useUserSettings(user?.id);
  const saveSettings = useSaveSettings();

  const unit: DistanceUnit = useMemo(() => {
    const setting = settings.find((s) => s.setting_key === "distance_unit");
    return setting?.setting_value === "mi" ? "mi" : "km";
  }, [settings]);

  const toggleUnit = useCallback(() => {
    if (!user) return;
    const newUnit = unit === "km" ? "mi" : "km";
    saveSettings.mutate({
      userId: user.id,
      settings: [{ key: "distance_unit", value: newUnit }],
    });
  }, [user, unit, saveSettings]);

  const setUnit = useCallback(
    (newUnit: DistanceUnit) => {
      if (!user) return;
      saveSettings.mutate({
        userId: user.id,
        settings: [{ key: "distance_unit", value: newUnit }],
      });
    },
    [user, saveSettings],
  );

  const formatDistance = useCallback(
    (km: number | null | undefined): string => {
      if (km == null) return "—";
      if (unit === "mi") return `${(km * KM_TO_MI).toFixed(1)} mi`;
      return `${km.toFixed(1)} km`;
    },
    [unit],
  );

  const formatDistanceShort = useCallback(
    (km: number | null | undefined): string => {
      if (km == null) return "—";
      if (unit === "mi") {
        const mi = km * KM_TO_MI;
        return mi >= 1000 ? `${(mi / 1000).toFixed(1)}k mi` : `${Math.round(mi)} mi`;
      }
      return km >= 1000 ? `${(km / 1000).toFixed(1)}k km` : `${Math.round(km)} km`;
    },
    [unit],
  );

  const formatSpeed = useCallback(
    (kmh: number | null | undefined): string => {
      if (kmh == null || kmh === 0) return "Stationary";
      if (unit === "mi") return `${Math.round(kmh * KM_TO_MI)} mph`;
      return `${Math.round(kmh)} km/h`;
    },
    [unit],
  );

  const distanceLabel = unit === "km" ? "km" : "mi";
  const speedLabel = unit === "km" ? "km/h" : "mph";

  return { unit, toggleUnit, setUnit, formatDistance, formatDistanceShort, formatSpeed, distanceLabel, speedLabel };
}
