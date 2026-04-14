-- migration to unify members
BEGIN;

-- 1. Create the new members table
CREATE TABLE IF NOT EXISTS public.members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT, -- Optional
    dusun TEXT NOT NULL,
    rt TEXT, -- Optional
    category TEXT NOT NULL CHECK (category IN ('perantau', 'kampung')),
    status_aktif BOOLEAN DEFAULT true,
    
    -- Board / Pengurus specific
    is_board BOOLEAN DEFAULT false,
    position TEXT, 
    level INTEGER DEFAULT 3,
    photo TEXT, 
    period TEXT,
    quote TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Migrate data from warga
INSERT INTO public.members (id, name, category, status_aktif, dusun)
SELECT id, nama, kategori, status_aktif, 'Daracana'
FROM public.warga
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    category = EXCLUDED.category;

-- 3. Migrate board members from org_members
UPDATE public.members m
SET 
    is_board = true,
    position = om.position,
    level = om.level,
    photo = om.photo,
    period = om.period,
    dusun = om.dusun
FROM public.org_members om
WHERE m.name = om.name;

INSERT INTO public.members (name, position, level, photo, period, dusun, is_board, category)
SELECT name, position, level, photo, period, dusun, true, 'kampung'
FROM public.org_members om
WHERE NOT EXISTS (SELECT 1 FROM public.members m WHERE m.name = om.name);

-- 4. Update iuran foreign key
ALTER TABLE public.iuran DROP CONSTRAINT IF EXISTS iuran_warga_id_fkey;
ALTER TABLE public.iuran ADD CONSTRAINT iuran_member_id_fkey FOREIGN KEY (warga_id) REFERENCES public.members(id) ON DELETE CASCADE;

-- 5. Enable RLS
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read for members" ON public.members FOR SELECT USING (true);
CREATE POLICY "Allow all for members" ON public.members USING (true);

COMMIT;
