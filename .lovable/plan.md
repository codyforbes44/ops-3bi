

# CRM Integration Enhancement Plan

## Overview

Add CRM integration capabilities to RouteFlow using a webhook-based approach with Zapier compatibility. Since direct Salesforce/HubSpot/Zoho SDK integrations require external OAuth infrastructure not available in this environment, we'll build a flexible, API-driven CRM connector system that works with any CRM via webhooks and manual configuration -- the standard pattern for serverless B2B SaaS in 2026.

---

## Architecture

```text
+------------------+       +-----------------+       +------------------+
|  Salesforce /    | ----> | Zapier / Make   | ----> | RouteFlow Edge   |
|  HubSpot / Zoho  |       | (Webhook relay) |       | Function (inbound)|
+------------------+       +-----------------+       +------------------+
                                                            |
                                                     crm_contacts,
                                                     crm_orders tables
                                                            |
                                                     +------------------+
                                                     | Dashboard widget |
                                                     | + Auto-routing   |
                                                     +------------------+
```

Users connect their CRM by pasting a Zapier webhook URL (outbound) and receiving data via an inbound webhook edge function. This gives compatibility with Salesforce, HubSpot, Zoho, and 5000+ other apps without building custom OAuth flows for each.

---

## Module 1: CRM Integration Core

### Database (new tables)

**`crm_connections`** -- Stores per-user CRM configuration
- id, user_id, provider (salesforce/hubspot/zoho/other), display_name, webhook_url_outbound, api_key_ref, field_mapping (JSONB), is_active, last_sync_at, created_at
- RLS: users manage own connections; admins view all

**`crm_contacts`** -- Synced customer/contact data from CRM
- id, user_id, crm_connection_id, external_id, name, email, phone, company, address, priority_level (normal/vip/enterprise), metadata (JSONB), synced_at, created_at
- RLS: users see own contacts; admins see all

**`crm_orders`** -- Synced orders/deals from CRM
- id, user_id, crm_connection_id, external_id, contact_id (FK to crm_contacts), order_number, status (pending/processing/shipped/delivered), items (JSONB), total_value, shipping_address, priority, notes, auto_create_shipment (boolean), synced_at, created_at
- RLS: users see own orders; admins see all

**`crm_sync_logs`** -- Audit trail for all CRM data exchanges
- id, user_id, crm_connection_id, direction (inbound/outbound), event_type, payload (JSONB), status (success/error), error_message, created_at
- RLS: users see own logs; admins see all

### Edge Function: `crm-webhook-inbound`

- Receives POST requests from Zapier/Make/direct CRM webhooks
- Validates API key from query param or header against `crm_connections`
- Accepts payload with `event_type` (contact_created, order_created, order_updated)
- Maps fields using the `field_mapping` config from `crm_connections`
- Upserts into `crm_contacts` or `crm_orders`
- Logs every sync to `crm_sync_logs`
- If `auto_create_shipment` is enabled on an order, auto-creates a shipment in the `shipments` table

### Edge Function: `crm-webhook-outbound`

- Called internally when delivery status changes (via the existing audit trigger pattern)
- Sends delivery status updates to the user's configured outbound webhook URL
- Payload includes: shipment reference, status, timestamps, driver info
- Logs to `crm_sync_logs`

### Frontend: CRM Settings Page

New route `/crm` (admin/dispatcher only) with:
- **Connection Setup Card**: Select CRM provider, enter outbound webhook URL, generate inbound webhook URL (with API key), configure field mapping
- **Synced Data Card**: Table showing recent `crm_contacts` and `crm_orders`
- **Sync Logs Card**: Recent sync activity with success/error status

---

## Module 2: Automated Workflows

### Auto-Route on New CRM Orders

- When `crm-webhook-inbound` receives an order with `auto_create_shipment: true`, it creates a shipment and optionally triggers the `optimize-route` edge function
- Configurable in `crm_connections.field_mapping` with an `auto_optimize` flag

### Delivery Status Push to CRM

- `crm-webhook-outbound` edge function fires when deliveries table is updated
- Sends structured payload to the outbound webhook URL
- Handles retries (up to 3 attempts with exponential backoff)

### Custom Rules Engine

- Add `automation_rules` JSONB column to `crm_connections`
- Simple if-then rules stored as JSON: `[{ condition: { field: "priority_level", op: "eq", value: "vip" }, action: { type: "set_priority", value: "urgent" } }]`
- Applied during inbound webhook processing

### Dashboard Widget

- New "CRM Orders" card on Dashboard showing pending CRM orders count and recent orders
- Quick action button to convert CRM order to shipment

---

## Module 3: Security for CRM Data

### Authentication

- Each CRM connection gets a unique API key (generated server-side) for inbound webhooks
- API key validated in edge function before processing any data
- Rate limiting: max 100 requests per minute per connection

### Encryption & Compliance

- Sensitive CRM data (emails, phones, addresses) stored in standard database columns with RLS
- Sync logs retain payloads for 90 days (configurable)
- `crm_sync_logs` integrated with existing `audit_logs` system

### Audit Trail

- Every CRM interaction logged in `crm_sync_logs` with direction, event type, status
- Viewable in the CRM settings page and admin audit log

---

## Module 4: Analytics with CRM Insights

### Combined Reports

- Enhance Analytics page with a "CRM Insights" section
- Show metrics: orders synced, auto-shipments created, delivery success rate per CRM customer
- Cost per customer breakdown using CRM contact data joined with route costs

### AI Predictions

- Enhance existing `analytics-insights` edge function to incorporate CRM order volume trends
- Generate predictions like "Order volume from HubSpot contacts trending up 15% -- consider adding fleet capacity"

---

## Module 5: CRM Onboarding

### Setup Wizard Component

- `src/components/crm/CRMSetupWizard.tsx` -- 4-step modal
  1. Select CRM provider (Salesforce, HubSpot, Zoho, Other)
  2. Configure outbound webhook (paste Zapier webhook URL)
  3. Copy inbound webhook URL (auto-generated with API key)
  4. Test connection (send test payload, verify receipt)

### Testing Mode

- Toggle "Test Mode" on CRM connection
- In test mode, inbound webhooks are processed but data is tagged `is_test: true`
- Test data excluded from production analytics and shipment creation

---

## Technical Details

### New Database Tables
1. `crm_connections` -- CRM provider configs with field mapping
2. `crm_contacts` -- Synced customer data
3. `crm_orders` -- Synced order data
4. `crm_sync_logs` -- Sync audit trail

### New Edge Functions
1. `crm-webhook-inbound` -- Receives data from external CRM/Zapier
2. `crm-webhook-outbound` -- Pushes delivery updates to CRM

### New Frontend Components
- `src/pages/CRM.tsx` -- CRM management page
- `src/components/crm/CRMSetupWizard.tsx` -- Guided connection wizard
- `src/components/crm/CRMConnectionCard.tsx` -- Connection config UI
- `src/components/crm/CRMOrdersWidget.tsx` -- Dashboard widget for CRM orders
- `src/components/crm/CRMSyncLogs.tsx` -- Sync activity viewer

### Modified Files
- `src/App.tsx` -- Add `/crm` route
- `src/components/layout/AppSidebar.tsx` -- Add CRM nav item
- `src/pages/Dashboard.tsx` -- Add CRM orders widget
- `src/pages/Analytics.tsx` -- Add CRM insights section
- `supabase/config.toml` -- Register new edge functions

### New Route
- `/crm` -- Protected route for admin/dispatcher roles

### Implementation Order
1. Database migration (all 4 tables)
2. Edge functions (inbound + outbound webhooks)
3. CRM settings page with setup wizard
4. Dashboard widget for CRM orders
5. Automated workflow triggers
6. Analytics CRM insights integration

