
-- CRM Connections table
CREATE TABLE public.crm_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  provider text NOT NULL DEFAULT 'other',
  display_name text NOT NULL DEFAULT '',
  webhook_url_outbound text,
  api_key_ref text NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex'),
  field_mapping jsonb NOT NULL DEFAULT '{}'::jsonb,
  automation_rules jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  is_test_mode boolean NOT NULL DEFAULT false,
  last_sync_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.crm_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own connections" ON public.crm_connections FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can view all connections" ON public.crm_connections FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can insert own connections" ON public.crm_connections FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own connections" ON public.crm_connections FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own connections" ON public.crm_connections FOR DELETE USING (user_id = auth.uid());

-- CRM Contacts table
CREATE TABLE public.crm_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  crm_connection_id uuid NOT NULL REFERENCES public.crm_connections(id) ON DELETE CASCADE,
  external_id text,
  name text NOT NULL DEFAULT '',
  email text,
  phone text,
  company text,
  address text,
  priority_level text NOT NULL DEFAULT 'normal',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_test boolean NOT NULL DEFAULT false,
  synced_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.crm_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own contacts" ON public.crm_contacts FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can view all contacts" ON public.crm_contacts FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can insert own contacts" ON public.crm_contacts FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own contacts" ON public.crm_contacts FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own contacts" ON public.crm_contacts FOR DELETE USING (user_id = auth.uid());

-- CRM Orders table
CREATE TABLE public.crm_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  crm_connection_id uuid NOT NULL REFERENCES public.crm_connections(id) ON DELETE CASCADE,
  external_id text,
  contact_id uuid REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
  order_number text,
  status text NOT NULL DEFAULT 'pending',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_value numeric DEFAULT 0,
  shipping_address text,
  priority text NOT NULL DEFAULT 'normal',
  notes text,
  auto_create_shipment boolean NOT NULL DEFAULT false,
  is_test boolean NOT NULL DEFAULT false,
  synced_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.crm_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own orders" ON public.crm_orders FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can view all orders" ON public.crm_orders FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can insert own orders" ON public.crm_orders FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own orders" ON public.crm_orders FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own orders" ON public.crm_orders FOR DELETE USING (user_id = auth.uid());

-- CRM Sync Logs table
CREATE TABLE public.crm_sync_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  crm_connection_id uuid NOT NULL REFERENCES public.crm_connections(id) ON DELETE CASCADE,
  direction text NOT NULL DEFAULT 'inbound',
  event_type text NOT NULL DEFAULT '',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'success',
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.crm_sync_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sync logs" ON public.crm_sync_logs FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can view all sync logs" ON public.crm_sync_logs FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can insert own sync logs" ON public.crm_sync_logs FOR INSERT WITH CHECK (user_id = auth.uid());

-- Indexes
CREATE INDEX idx_crm_contacts_connection ON public.crm_contacts(crm_connection_id);
CREATE INDEX idx_crm_contacts_external ON public.crm_contacts(external_id);
CREATE INDEX idx_crm_orders_connection ON public.crm_orders(crm_connection_id);
CREATE INDEX idx_crm_orders_external ON public.crm_orders(external_id);
CREATE INDEX idx_crm_orders_status ON public.crm_orders(status);
CREATE INDEX idx_crm_sync_logs_connection ON public.crm_sync_logs(crm_connection_id);
CREATE INDEX idx_crm_sync_logs_created ON public.crm_sync_logs(created_at DESC);
