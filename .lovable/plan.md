

# ERP Integration Enhancement Plan

## Overview

Add ERP integration capabilities to RouteFlow following the same proven webhook-based architecture used for the CRM module. Users connect SAP, Oracle, Microsoft Dynamics, NetSuite, or any ERP via webhooks (Zapier/Make compatible). This avoids building custom OAuth flows for each ERP while providing broad compatibility.

## Architecture

```text
+------------------+       +-----------------+       +-------------------+
|  SAP / Oracle /  | ----> | Zapier / Make   | ----> | RouteFlow Edge    |
|  Dynamics /      |       | (Webhook relay) |       | Function (inbound)|
|  NetSuite        |       +-----------------+       +-------------------+
+------------------+                                        |
                                                     erp_inventory,
                                                     erp_orders tables
                                                            |
                                                     +-------------------+
                                                     | Dashboard widget  |
                                                     | + Auto-routing    |
                                                     +-------------------+
```

---

## Module 1: ERP Integration Core

### Database (4 new tables)

**`erp_connections`** -- Per-user ERP provider configuration
- id (uuid, PK), user_id (uuid), provider (text: sap/oracle/dynamics/netsuite/other), display_name, webhook_url_outbound, api_key_ref (auto-generated hex), field_mapping (JSONB), automation_rules (JSONB), is_active (boolean), is_test_mode (boolean), last_sync_at, created_at
- RLS: Users manage own; admins view all

**`erp_inventory`** -- Synced inventory/stock data from ERP
- id (uuid, PK), user_id, erp_connection_id, external_id, sku, product_name, quantity_on_hand (numeric), reorder_level (numeric), warehouse_location, unit_cost (numeric), metadata (JSONB), is_test (boolean), synced_at, created_at
- RLS: Users see own; admins see all

**`erp_orders`** -- Synced purchase/sales orders from ERP
- id (uuid, PK), user_id, erp_connection_id, external_id, order_number, order_type (text: purchase/sales/transfer), status (text: pending/processing/shipped/delivered/invoiced), line_items (JSONB), total_value (numeric), shipping_address, priority, invoice_number, notes, auto_create_shipment (boolean), is_test (boolean), synced_at, created_at
- RLS: Users see own; admins see all

**`erp_sync_logs`** -- Audit trail for all ERP data exchanges
- id (uuid, PK), user_id, erp_connection_id, direction (inbound/outbound), event_type, payload (JSONB), status (success/error), error_message, created_at
- RLS: Users see own logs; admins see all

### Edge Functions

**`erp-webhook-inbound`** -- Receives POST from Zapier/Make/direct ERP webhooks
- Validates API key from query param or header against `erp_connections`
- Handles event types: `inventory_updated`, `order_created`, `order_updated`, `invoice_created`
- Maps fields via `field_mapping` config
- Upserts into `erp_inventory` or `erp_orders`
- Applies automation rules (e.g., auto-priority for low-stock items)
- Auto-creates shipment if `auto_create_shipment` is enabled
- Logs to `erp_sync_logs`

**`erp-webhook-outbound`** -- Pushes delivery/shipment updates to ERP
- Sends delivery confirmations to configured outbound webhook URL
- Payload: shipment ref, status, timestamps, driver info
- 3-attempt retry with exponential backoff
- Logs to `erp_sync_logs`

### Frontend

**New route: `/erp`** (admin/dispatcher only)
- `src/pages/ERP.tsx` -- Main ERP management page with:
  - Connection cards showing active ERP connections
  - Synced inventory table (SKU, product, qty, warehouse)
  - Synced orders table (order number, type, status, value)
  - Sync logs viewer

---

## Module 2: Automated Workflows

### Auto-Route on ERP Orders
- When inbound webhook receives an order with `auto_create_shipment: true`, auto-create shipment
- Optionally trigger route optimization for just-in-time routing

### Priority Routing for Low Stock
- Automation rule: if inventory `quantity_on_hand` drops below `reorder_level`, flag related orders as urgent priority
- Applied during inbound webhook processing

### Delivery Confirmation Push
- Outbound webhook fires on delivery status changes
- Sends structured confirmation payload to ERP system

---

## Module 3: Security

- Each ERP connection gets a unique auto-generated API key for inbound webhooks
- API key validated before processing any data
- All interactions logged in `erp_sync_logs`
- Test mode tags data as `is_test: true` and excludes from production workflows
- RLS on all tables ensures data isolation per user

---

## Module 4: Dashboard Widget

- New `ERPInventoryWidget` component on Dashboard
- Shows low-stock alerts (items below reorder level)
- Pending ERP orders count
- Quick action to convert ERP order to shipment

---

## Module 5: ERP Onboarding

**`ERPSetupWizard`** -- 4-step modal (mirrors CRM wizard pattern)
1. Select ERP provider (SAP, Oracle, Dynamics, NetSuite, Other)
2. Configure outbound webhook URL
3. Copy auto-generated inbound webhook URL with API key
4. Test connection with sample inventory payload

---

## Technical Details

### New Database Tables
1. `erp_connections` -- ERP provider configs
2. `erp_inventory` -- Synced stock/inventory data
3. `erp_orders` -- Synced purchase/sales orders
4. `erp_sync_logs` -- Sync audit trail

### New Edge Functions
1. `erp-webhook-inbound` -- Receives data from external ERP
2. `erp-webhook-outbound` -- Pushes delivery updates to ERP

### New Frontend Components
- `src/pages/ERP.tsx` -- ERP management page
- `src/components/erp/ERPSetupWizard.tsx` -- Guided connection wizard
- `src/components/erp/ERPConnectionCard.tsx` -- Connection config UI
- `src/components/erp/ERPInventoryWidget.tsx` -- Dashboard widget
- `src/components/erp/ERPSyncLogs.tsx` -- Sync activity viewer

### Modified Files
- `src/App.tsx` -- Add `/erp` route
- `src/components/layout/AppSidebar.tsx` -- Add ERP nav item
- `src/pages/Dashboard.tsx` -- Add ERP inventory widget
- `supabase/config.toml` -- Register new edge functions

### Implementation Order
1. Database migration (4 tables with RLS)
2. Edge functions (inbound + outbound webhooks)
3. ERP page with setup wizard and connection management
4. Dashboard inventory widget
5. Sidebar navigation update and route registration

