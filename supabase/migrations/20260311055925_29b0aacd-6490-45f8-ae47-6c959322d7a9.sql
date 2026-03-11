-- Add tracking token to deliveries for public tracking portal
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS tracking_token text UNIQUE DEFAULT encode(extensions.gen_random_bytes(16), 'hex');

-- Create index for fast lookup
CREATE INDEX IF NOT EXISTS idx_deliveries_tracking_token ON public.deliveries(tracking_token);