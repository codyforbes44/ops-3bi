
-- Geofences table
CREATE TABLE public.geofences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  zone_type text NOT NULL DEFAULT 'circle', -- circle, polygon, preset
  center_lng double precision,
  center_lat double precision,
  radius_km double precision DEFAULT 5,
  polygon_coords jsonb DEFAULT '[]'::jsonb,
  color text DEFAULT '#3b82f6',
  is_active boolean NOT NULL DEFAULT true,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.geofences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own geofences" ON public.geofences FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own geofences" ON public.geofences FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own geofences" ON public.geofences FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can delete own geofences" ON public.geofences FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Public read for demo geofences" ON public.geofences FOR SELECT TO anon USING (true);

-- Geofence violations log
CREATE TABLE public.geofence_violations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  geofence_id uuid NOT NULL REFERENCES public.geofences(id) ON DELETE CASCADE,
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  violation_type text NOT NULL DEFAULT 'exit', -- exit, enter
  vehicle_lat double precision NOT NULL,
  vehicle_lng double precision NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  acknowledged boolean NOT NULL DEFAULT false,
  user_id uuid NOT NULL
);

ALTER TABLE public.geofence_violations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own violations" ON public.geofence_violations FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own violations" ON public.geofence_violations FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own violations" ON public.geofence_violations FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Public read for demo violations" ON public.geofence_violations FOR SELECT TO anon USING (true);
CREATE POLICY "Public insert for demo violations" ON public.geofence_violations FOR INSERT TO anon WITH CHECK (true);
