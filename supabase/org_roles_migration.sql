-- ┌─────────────────────────────────────────────────────┐
-- │  org_roles migration: Multi-position per person      │
-- │  Run this in Supabase SQL Editor                     │
-- └─────────────────────────────────────────────────────┘
BEGIN;

-- 1. Create org_roles table
--    One row = one role/position.
--    A single member can have up to 4 rows here (4 jabatan).
CREATE TABLE IF NOT EXISTS public.org_roles (
    id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    member_id   UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
    position    TEXT NOT NULL,
    level       INTEGER DEFAULT 3,
    period      TEXT,
    quote       TEXT,
    photo       TEXT,
    group_name  TEXT,
    sort_order  INTEGER DEFAULT 0,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Seed org_roles from existing board members in members table
--    (so we don't lose current data)
INSERT INTO public.org_roles (member_id, position, level, period, quote, photo)
SELECT id, position, level, period, quote, photo
FROM public.members
WHERE is_board = true
  AND position IS NOT NULL
ON CONFLICT DO NOTHING;

-- 3. Enable RLS
ALTER TABLE public.org_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read for org_roles"  ON public.org_roles FOR SELECT USING (true);
CREATE POLICY "Allow all for org_roles"           ON public.org_roles USING (true);

COMMIT;
