

## KM / Miles Unit Toggle

### Overview
Add a user preference toggle for distance units (Kilometers vs Miles) that persists via user_settings and applies across the entire app wherever distances/speeds are displayed.

### Approach

**1. Create a `useDistanceUnit` hook** (`src/hooks/useDistanceUnit.ts`)
- Reads the `distance_unit` setting from user_settings (default: `"km"`)
- Exposes `unit` (`"km" | "mi"`), `formatDistance(km)`, `formatSpeed(kmh)`, and `toggleUnit()`
- Conversion: 1 km = 0.621371 mi; labels "km" / "mi", "km/h" / "mph"

**2. Add toggle to Settings > Profile tab**
- Place a "Distance Unit" row (similar to Dark Mode row) with a Switch or SegmentedControl showing KM | Miles
- On change, save `distance_unit` setting via `useSaveSettings`

**3. Update display locations** (5 files):
- `VehicleDetailDrawer.tsx` — speed, mileage
- `VehicleListPanel.tsx` — mileage, speed
- `RouteMapSection.tsx` — popup mileage/speed text
- `Routes.tsx` — distance column
- `Fleet.tsx` — mileage column + card

Each location calls `formatDistance()` or `formatSpeed()` from the hook instead of hardcoded `km` strings.

### Files to Create
- `src/hooks/useDistanceUnit.ts`

### Files to Edit
- `src/pages/Settings.tsx` — add unit toggle UI
- `src/components/dashboard/VehicleDetailDrawer.tsx`
- `src/components/dashboard/VehicleListPanel.tsx`
- `src/components/dashboard/RouteMapSection.tsx`
- `src/pages/Routes.tsx`
- `src/pages/Fleet.tsx`

