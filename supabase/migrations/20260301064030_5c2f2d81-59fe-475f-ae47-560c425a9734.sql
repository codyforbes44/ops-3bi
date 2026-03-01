
-- Fix overly permissive analytics_logs insert policy
DROP POLICY "Authenticated users can insert analytics" ON public.analytics_logs;
CREATE POLICY "Admin/dispatcher can insert analytics" ON public.analytics_logs FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'dispatcher'));
