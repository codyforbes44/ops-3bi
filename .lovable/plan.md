

# RouteFlow Platform Refinement Plan

## Scope Assessment

This is a large multi-module enhancement. Some requests (Redis caching, AR overlays, Hugging Face fine-tuning, IoT sensor APIs) fall outside Lovable's capabilities. This plan focuses on what can be built now, with hooks for external services where needed.

---

## Phase 1: Onboarding + Dark Mode (Module 1 + UX)

### 1A. Guided Tour Wizard
- Create `src/components/onboarding/OnboardingWizard.tsx` -- a multi-step modal that appears on first login
- Steps: Welcome, Dashboard Overview, Create Shipment, Optimize Routes, View Analytics
- Each step shows a highlight/tooltip pointing at the relevant sidebar item or dashboard section
- Track completion in a new `onboarding_progress` column on `profiles` table (JSONB storing `{completed: boolean, step: number, completed_at: timestamp}`)
- Database migration: `ALTER TABLE profiles ADD COLUMN onboarding_progress jsonb DEFAULT '{"completed": false, "step": 0}'`

### 1B. Dark Mode Toggle
- Add dark mode toggle in sidebar footer and Settings page
- Use `next-themes` (already installed) ThemeProvider wrapping the app
- Persist preference in localStorage

### 1C. API Key Self-Service (Settings Page)
- Add a new "Integrations" card in Settings with fields for Google Maps API Key, Webhook URL
- Store in a new `user_settings` table (user_id, setting_key, setting_value) with RLS
- Database migration for `user_settings` table

---

## Phase 2: Green Routing + AI Insights (Module 2.1 + 5)

### 2A. Green Routing Toggle
- Add `green_routing_enabled` boolean to `profiles` or `user_settings`
- On Routes page, add a toggle switch "Eco-Friendly Routing"
- When enabled, the route optimization edge function factors in emissions data
- Add `emissions_kg` column to `routes` table
- Create edge function `supabase/functions/optimize-route/index.ts` that:
  - Accepts shipment IDs, vehicle constraints, green_routing flag
  - Uses Lovable AI (gemini-3-flash-preview) to generate mock-optimized route data with CO2 estimates
  - Returns waypoints, distance, duration, cost, and emissions
  - Structured to plug in an external VRP solver later

### 2B. AI-Driven Analytics Insights
- Create edge function `supabase/functions/analytics-insights/index.ts` using Lovable AI
- Analyzes shipment/delivery/route data and returns natural language insights like "Top cost-saving opportunities" and "Underutilized vehicles"
- Add an "AI Insights" card on the Analytics page that calls this function
- Show insights in a collapsible card with bullet points

### 2C. Export Reports (CSV/PDF)
- Add "Export CSV" and "Export PDF" buttons to Analytics page
- CSV: Client-side generation from current chart data using a utility function
- PDF: Use browser print-to-PDF with a print-optimized layout, or generate via an edge function

---

## Phase 3: Real-Time Fleet Updates + Audit Logs (Module 3 + 7)

### 3A. WebSocket Real-Time Updates
- Enable Supabase Realtime on `vehicles`, `deliveries`, and `shipments` tables
- Add realtime subscriptions on Dashboard and Fleet pages so status changes appear instantly
- Migration: `ALTER PUBLICATION supabase_realtime ADD TABLE vehicles, deliveries, shipments;`

### 3B. Automated Audit Logs
- Create `audit_logs` table (id, user_id, action, table_name, record_id, old_data, new_data, created_at)
- Create database trigger functions that log INSERT/UPDATE/DELETE on key tables (shipments, routes, vehicles, deliveries)
- Add an "Audit Log" section in Settings (admin only) showing recent actions
- RLS: Only admins can read audit logs

### 3C. Usage Tracking + Free Tier Enforcement
- Create `usage_tracking` table (user_id, month, optimization_count, created_at)
- Increment counter each time optimize-route is called
- Edge function checks count before processing; returns 403 with upgrade prompt if limit exceeded
- Free tier: 50 optimizations/month (updated from 5 in the landing page)

---

## Phase 4: Monetization + Stripe (Module 4)

### 4A. Stripe Integration
- Enable Stripe integration (using the Lovable Stripe tool)
- Create 3 products/prices: Free ($0), Pro ($99/mo), Enterprise ($999/mo)
- Edge function for checkout session creation and webhook handling
- Settings page "Subscription" card shows current plan with Upgrade/Manage buttons
- Link subscription tier to usage limits in `usage_tracking`

### 4B. In-App Upgrade Prompts
- When free tier limit is approached (40/50 optimizations), show a toast: "You've used 80% of your monthly optimizations. Upgrade to Pro for unlimited."
- When green routing is toggled by a free user, show upgrade dialog
- When analytics export is attempted by a free user, show upgrade dialog

---

## Phase 5: Predictive Maintenance + Fleet Enhancements (Module 2.2)

### 5A. Vehicle Maintenance Tracking
- Add columns to `vehicles`: `last_maintenance_date`, `next_maintenance_date`, `mileage_km`, `maintenance_notes`
- Database migration for new columns
- Add maintenance section in Fleet page with upcoming maintenance alerts
- Dashboard widget showing vehicles due for maintenance

### 5B. Predictive Maintenance Edge Function
- Create `supabase/functions/predict-maintenance/index.ts` using Lovable AI
- Takes vehicle mileage, age, type, last maintenance date
- Returns predicted maintenance needs and urgency score
- Display as a card on Fleet page with color-coded alerts

---

## Phase 6: Analytics + Mobile (Module 5 + 6)

### 6A. Customizable Analytics Dashboard
- Add date range picker (using react-day-picker, already installed) to filter analytics
- Pull real data from database instead of mock data
- Aggregate queries via database functions for performance

### 6B. PWA Setup
- Install vite-plugin-pwa, configure manifest with RouteFlow branding
- Add mobile meta tags, PWA icons
- Create `/install` page with install instructions
- Service worker with navigateFallbackDenylist for `/~oauth`

---

## Database Migrations Summary

1. `profiles` -- add `onboarding_progress` JSONB column
2. New `user_settings` table with RLS
3. `routes` -- add `emissions_kg` numeric column
4. New `audit_logs` table with trigger functions
5. New `usage_tracking` table with RLS
6. `vehicles` -- add maintenance columns
7. Enable Realtime on vehicles, deliveries, shipments

## New Edge Functions

1. `optimize-route` -- AI-powered route optimization (Lovable AI)
2. `analytics-insights` -- AI-driven analytics insights (Lovable AI)
3. `predict-maintenance` -- Predictive maintenance (Lovable AI)

## New/Modified Pages

- `OnboardingWizard` component (new)
- `Dashboard.tsx` (add realtime, maintenance widget, onboarding trigger)
- `Routes.tsx` (green routing toggle, optimize button calls edge function)
- `Analytics.tsx` (real data, AI insights card, export buttons, date filter)
- `Fleet.tsx` (maintenance section, predictive alerts)
- `Settings.tsx` (dark mode, integrations card, audit log, subscription management)
- `Index.tsx` (update pricing to 50 optimizations free tier)

## Out of Scope (Needs External Services)
- Redis caching (not available in Lovable Cloud)
- AR overlays (requires native AR SDKs)
- Voice-activated updates (requires speech-to-text SDK)
- IoT sensor API integration (external hardware dependency)
- Hugging Face model fine-tuning (requires ML infrastructure)
- Multi-modal transport drone simulations (specialized solver)
- MFA (would need Supabase Auth config changes not available via current tools)

## Implementation Order
1. Phase 1 (Onboarding + Dark Mode) -- immediate user experience wins
2. Phase 2 (Green Routing + AI Insights) -- core AI value proposition
3. Phase 3 (Realtime + Audit Logs + Usage Tracking) -- scalability foundation
4. Phase 4 (Stripe Monetization) -- revenue enablement
5. Phase 5 (Predictive Maintenance) -- advanced AI features
6. Phase 6 (Analytics + PWA) -- polish and mobile

