import { useTheme } from "next-themes";
import { MAPBOX_STYLE_LIGHT, MAPBOX_STYLE_DARK } from "@/lib/mapbox";

export function useMapboxStyle() {
  const { resolvedTheme } = useTheme();
  return resolvedTheme === "dark" ? MAPBOX_STYLE_DARK : MAPBOX_STYLE_LIGHT;
}
