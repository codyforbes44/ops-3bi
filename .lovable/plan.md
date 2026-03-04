

## Plan: Wire up error state handling in Drivers, Deliveries, Routes, and Dashboard

Apply the same pattern already used in Fleet and Shipments: add `fetchError` state, capture errors in fetch functions, and pass `error`/`onRetry` props to `DataCard`.

### Changes per file

**1. `src/pages/Drivers.tsx`**
- Add `const [fetchError, setFetchError] = useState<string | null>(null);`
- Update `fetchData`: set loading true, clear error, destructure `error`, set error or data
- Add `error={fetchError}` and `onRetry={fetchData}` to `DataCard`

**2. `src/pages/Deliveries.tsx`**
- Add `const [fetchError, setFetchError] = useState<string | null>(null);`
- Update `fetchData`: set loading true, clear error, destructure `error`, set error or data
- Add `error={fetchError}` and `onRetry={fetchData}` to `DataCard`

**3. `src/pages/Routes.tsx`**
- Add `const [fetchError, setFetchError] = useState<string | null>(null);`
- Update `fetchRoutes`: set loading true, clear error, destructure `error`, set error or data
- Add `error={fetchError}` and `onRetry={fetchRoutes}` to `DataCard`

**4. `src/pages/Dashboard.tsx`**
- Add `const [shipmentsError, setShipmentsError] = useState<string | null>(null);`
- Update `fetchRecent`: clear error, destructure `error`, set error or data
- Add `error={shipmentsError}` and `onRetry` (re-fetch recent shipments) to the Recent Shipments `DataCard`

All changes follow the exact same pattern already established in Fleet.tsx and Shipments.tsx.

