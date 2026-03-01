
-- ERP Connections table
CREATE TABLE public.erp_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  provider text NOT NULL DEFAULT 'other',
  display_name text NOT NULL DEFAULT '',
  webhook_url_outbound text,
  api_key_ref text NOT NULL DEFAULT encode(extensions.gen_random_bytes(24), 'hex'),
  field_mapping jsonb NOT NULL DEFAULT '{}'::jsonb,
  automation_rules jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  is_test_mode boolean NOT NULL DEFAULT false,
  last_sync_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.erp_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own erp connections" ON public.erp_connections FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can view all erp connections" ON public.erp_connections FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can insert own erp connections" ON public.erp_connections FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own erp connections" ON public.erp_connections FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own erp connections" ON public.erp_connections FOR DELETE USING (user_id = auth.uid());

-- ERP Inventory table
CREATE TABLE public.erp_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  erp_connection_id uuid NOT NULL REFERENCES public.erp_connections(id) ON DELETE CASCADE,
  external_id text,
  sku text NOT NULL DEFAULT '',
  product_name text NOT NULL DEFAULT '',
  quantity_on_hand numeric NOT NULL DEFAULT 0,
  reorder_level numeric NOT NULL DEFAULT 0,
  warehouse_location text,
  unit_cost numeric NOT NULL DEFAULT 0,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_test boolean NOT NULL DEFAULT false,
  synced_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.erp_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own erp inventory" ON public.erp_inventory FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can view all erp inventory" ON public.erp_inventory FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can insert own erp inventory" ON public.erp_inventory FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own erp inventory" ON public.erp_inventory FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own erp inventory" ON public.erp_inventory FOR DELETE USING (user_id = auth.uid());

-- ERP Orders table
CREATE TABLE public.erp_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  erp_connection_id uuid NOT NULL REFERENCES public.erp_connections(id) ON DELETE CASCADE,
  external_id text,
  order_number text,
  order_type text NOT NULL DEFAULT 'sales',
  status text NOT NULL DEFAULT 'pending',
  line_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_value numeric DEFAULT 0,
  shipping_address text,
  priority text NOT NULL DEFAULT 'normal',
  invoice_number text,
  notes text,
  auto_create_shipment boolean NOT NULL DEFAULT false,
  is_test boolean NOT NULL DEFAULT false,
  synced_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.erp_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own erp orders" ON public.erp_orders FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can view all erp orders" ON public.erp_orders FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can insert own erp orders" ON public.erp_orders FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own erp orders" ON public.erp_orders FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own erp orders" ON public.erp_orders FOR DELETE USING (user_id = auth.uid());

-- ERP Sync Logs table
CREATE TABLE public.erp_sync_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  erp_connection_id uuid NOT NULL REFERENCES public.erp_connections(id) ON DELETE CASCADE,
  direction text NOT NULL DEFAULT 'inbound',
  event_type text NOT NULL DEFAULT '',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'success',
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.erp_sync_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own erp sync logs" ON public.erp_sync_logs FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can view all erp sync logs" ON public.erp_sync_logs FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can insert own erp sync logs" ON public.erp_sync_logs FOR INSERT WITH CHECK (user_id = auth.uid());
