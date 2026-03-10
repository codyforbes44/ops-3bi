
-- Public read access for demo mode (anon users)

-- Core operational tables
CREATE POLICY "Public read access for demo" ON public.vehicles FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.shipments FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.deliveries FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.drivers FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.routes FOR SELECT TO anon USING (true);

-- Analytics & logs
CREATE POLICY "Public read access for demo" ON public.analytics_logs FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.audit_logs FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.engagement_events FOR SELECT TO anon USING (true);

-- CRM tables
CREATE POLICY "Public read access for demo" ON public.crm_connections FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.crm_contacts FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.crm_orders FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.crm_sync_logs FOR SELECT TO anon USING (true);

-- ERP tables
CREATE POLICY "Public read access for demo" ON public.erp_connections FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.erp_inventory FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.erp_orders FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.erp_sync_logs FOR SELECT TO anon USING (true);

-- User-related tables
CREATE POLICY "Public read access for demo" ON public.profiles FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.user_roles FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.user_settings FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.usage_tracking FOR SELECT TO anon USING (true);

-- Referrals
CREATE POLICY "Public read access for demo" ON public.referrals FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.referral_credits FOR SELECT TO anon USING (true);

-- Chat
CREATE POLICY "Public read access for demo" ON public.chat_conversations FOR SELECT TO anon USING (true);
CREATE POLICY "Public read access for demo" ON public.chat_messages FOR SELECT TO anon USING (true);
