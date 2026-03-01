
-- Fix: restrict audit_logs INSERT to only the trigger (SECURITY DEFINER bypasses RLS anyway)
-- Drop the overly permissive policy and replace with admin-only insert as a safety net
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;

CREATE POLICY "Only admins can manually insert audit logs"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
