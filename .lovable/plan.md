

## Mapbox GL JS Integration Plan

**Goal**: Replace all map implementations (SVG placeholders + Leaflet) with Mapbox GL JS across the entire app.

### Files to modify

1. **`src/components/dashboard/RouteMapSection.tsx`** — Replace SVG placeholder with a Mapbox GL map showing delivery pins with status-colored markers, animated route lines, and popups on hover. Keep the search/filter bar and legend overlay.

2. **`src/components/demo/DemoTrackingMap.tsx`** — Replace Leaflet with Mapbox GL. Same origin/destination/current-position markers and route polylines, using Mapbox's `addSource`/`addLayer` API.

3. **`src/components/demo/DemoRouteMap.tsx`** — Replace Leaflet with Mapbox GL. Same multi-stop route with circle markers and polyline.

4. **`src/pages/Routes.tsx`** — Replace the static SVG map preview panel with a Mapbox GL map that shows a selected route's visualization.

### Approach

- Install `mapbox-gl` package and import its CSS
- Store the Mapbox public token as a constant in a shared file (`src/lib/mapbox.ts`) since it's a publishable key
- Create a reusable pattern: `useRef` for container + `useEffect` to initialize `mapboxgl.Map` with dark/light style support via `next-themes`
- Use Mapbox's `dark-v11` / `light-v11` styles for automatic dark mode
- Remove `leaflet` and `react-leaflet` dependencies since they'll no longer be used
- Add GeoJSON sources with circle/symbol layers for markers and line layers for routes

### Technical details

- Token stored in `src/lib/mapbox.ts` as `export const MAPBOX_TOKEN = "pk.xxx"`
- Map style: `mapbox://styles/mapbox/dark-v11` (dark) / `mapbox://styles/mapbox/light-v11` (light)
- Markers use `map.addSource()` with GeoJSON + `map.addLayer()` with `circle` type for performance
- Route lines use `line` layer type with dash arrays for in-progress segments
- Popups via `mapboxgl.Popup` on hover events
- All existing filter/search/legend UI preserved as overlays on top of the map

