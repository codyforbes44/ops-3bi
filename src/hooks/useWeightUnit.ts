import { useCallback, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserSettings, useSaveSettings } from "@/hooks/useSettings";

type WeightUnit = "kg" | "lbs";

const KG_TO_LBS = 2.20462;

export function useWeightUnit() {
  const { user } = useAuth();
  const { data: settings = [] } = useUserSettings(user?.id);
  const saveSettings = useSaveSettings();

  const unit: WeightUnit = useMemo(() => {
    const setting = settings.find((s) => s.setting_key === "weight_unit");
    return setting?.setting_value === "lbs" ? "lbs" : "kg";
  }, [settings]);

  const setUnit = useCallback(
    (newUnit: WeightUnit) => {
      if (!user) return;
      saveSettings.mutate({
        userId: user.id,
        settings: [{ key: "weight_unit", value: newUnit }],
      });
    },
    [user, saveSettings],
  );

  const formatWeight = useCallback(
    (kg: number | null | undefined): string => {
      if (kg == null) return "—";
      if (unit === "lbs") return `${Math.round(kg * KG_TO_LBS)} lbs`;
      return `${kg} kg`;
    },
    [unit],
  );

  const weightLabel = unit === "kg" ? "kg" : "lbs";

  return { unit, setUnit, formatWeight, weightLabel };
}
