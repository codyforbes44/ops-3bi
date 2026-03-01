

# View Demo - Complete Interactive Experience

## Problem

The "View Demo" button on the landing page (line 45 of `Index.tsx`) has **no onClick handler** -- it does nothing when clicked. This is a dead button that undermines user trust and wastes a critical conversion opportunity.

## Solution

Build a dedicated `/demo` page that provides a fully interactive, read-only walkthrough of the platform using realistic mock data -- no account required. This lets prospects experience RouteFlow's value before committing to sign up.

## What the Demo Will Include

### Demo Dashboard (main view)
A self-contained page that mirrors the real Dashboard layout with pre-populated mock data:

- **KPI Cards**: 12 active vehicles, 847 total shipments, 1,203 deliveries completed, 34 active routes -- with trend arrows showing growth
- **Cost Savings Chart**: Bar chart with 6 months of sample savings data ($2,400 to $5,100/month)
- **Delivery Performance Chart**: Line chart showing on-time vs late rates trending upward
- **Fleet Utilization Pie Chart**: 65% active, 20% idle, 15% maintenance
- **Recent Shipments Table**: 5 realistic shipments with reference numbers, addresses, statuses, and priorities
- **Quick Stats**: Avg delivery time (2.4 hrs), deliveries/day (47), cost/delivery ($18.40), green score (A+)

### Interactive Feature Tabs
Tabbed sections visitors can click through to explore key modules:

1. **Route Optimization** -- Shows a mock optimized route result with distance, time saved, cost, and CO2 reduction
2. **Shipment Tracking** -- Displays a sample shipment lifecycle from pending through delivered with timeline visualization
3. **Fleet Management** -- Shows a sample vehicle list with predictive maintenance alerts
4. **Analytics & AI** -- Displays sample AI-generated insights (e.g., "Route efficiency improved 12% this quarter")

### Persistent CTA Banner
A sticky bottom bar with "Start Free Trial" button that follows the user as they explore the demo, making conversion seamless.

### Demo Badge
A floating "Demo Mode" badge in the top corner so visitors always know they're viewing sample data.

## Technical Approach

### New File: `src/pages/Demo.tsx`
- Single self-contained page with all mock data defined inline (no database queries)
- Reuses existing UI components: `KPICard`, `StatusBadge`, `ResponsiveTable`, `Card`, `Badge`, `Tabs`
- Reuses existing chart components from recharts (same patterns as Analytics page)
- Fully responsive using the same mobile-first patterns already in the codebase
- No authentication required -- public route

### Modified Files

**`src/pages/Index.tsx`** (1 line change)
- Add `onClick={() => navigate("/demo")}` to the "View Demo" button

**`src/App.tsx`** (2 lines)
- Import Demo page
- Add `<Route path="/demo" element={<Demo />} />` as a public route (no `ProtectedRoute` wrapper)

### No database changes needed
All demo data is hardcoded mock data -- no new tables, migrations, or edge functions required.

## Mock Data Highlights

The demo will feature realistic logistics data to make it feel authentic:
- **Shipments**: "SHP-2026-0847" from "142 Industrial Blvd, Chicago" to "89 Commerce Dr, Milwaukee" -- status "in_transit", priority "high"
- **Vehicles**: "Express Van #7", license plate "RF-4521", type "van", 1500kg capacity, 45,200km mileage
- **Routes**: "Chicago Metro Loop", 127.4 km, 185 min, $342 estimated cost, 8.2 kg CO2 saved
- **AI Insight**: "Consolidating Tuesday/Thursday routes could save $2,100/month and reduce fleet idle time by 18%"

## User Flow

```text
Landing Page --> Click "View Demo" --> /demo page loads
  |
  +--> Browse KPI cards, charts, tables (all mock data)
  +--> Click through tabs: Routes, Tracking, Fleet, Analytics
  +--> See AI insights, maintenance alerts, cost savings
  +--> Click "Start Free Trial" (sticky CTA) --> /auth
```

## Implementation Order
1. Create `src/pages/Demo.tsx` with all mock data and interactive tabs
2. Wire the "View Demo" button in `Index.tsx`
3. Register the `/demo` route in `App.tsx`

