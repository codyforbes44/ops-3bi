
-- Verify columns exist (no-op if already added)
ALTER TABLE public.vehicles
  ADD COLUMN IF NOT EXISTS current_lat double precision,
  ADD COLUMN IF NOT EXISTS current_lng double precision,
  ADD COLUMN IF NOT EXISTS speed_kmh double precision DEFAULT 0,
  ADD COLUMN IF NOT EXISTS heading double precision DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tracking_status text DEFAULT 'stopped',
  ADD COLUMN IF NOT EXISTS position_updated_at timestamp with time zone DEFAULT now();
