-- Supabase Schema for ARDAT Website

-- 1. Events Table (Kegiatan)
CREATE TABLE IF NOT EXISTS public.events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    date TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    participants INTEGER DEFAULT 0,
    prize TEXT,
    description TEXT,
    poster TEXT,
    status TEXT NOT NULL DEFAULT 'upcoming',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. News Table (Berita)
CREATE TABLE IF NOT EXISTS public.news (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    date TEXT NOT NULL,
    category TEXT NOT NULL,
    excerpt TEXT,
    content TEXT,
    author TEXT DEFAULT 'Admin',
    tags TEXT[],
    image TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Gallery Table (Galeri)
CREATE TABLE IF NOT EXISTS public.gallery (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    upload_date TEXT NOT NULL,
    image TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Organization Members Table
CREATE TABLE IF NOT EXISTS public.org_members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    position TEXT NOT NULL,
    dusun TEXT NOT NULL,
    period TEXT NOT NULL,
    level INTEGER NOT NULL,
    photo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_members ENABLE ROW LEVEL SECURITY;

-- CREATE POLICIES (Allow public read, allow anonymous insert/update/delete for now since we don't have auth yet)
-- Note: In production you should secure the write/update/delete queries to authenticated admin users only!
CREATE POLICY "Allow public read-only access for events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Allow all actions for events" ON public.events USING (true);

CREATE POLICY "Allow public read-only access for news" ON public.news FOR SELECT USING (true);
CREATE POLICY "Allow all actions for news" ON public.news USING (true);

CREATE POLICY "Allow public read-only access for gallery" ON public.gallery FOR SELECT USING (true);
CREATE POLICY "Allow all actions for gallery" ON public.gallery USING (true);

CREATE POLICY "Allow public read-only access for org_members" ON public.org_members FOR SELECT USING (true);
CREATE POLICY "Allow all actions for org_members" ON public.org_members USING (true);

-- Storage bucket for images (covers, posters, gallery)
INSERT INTO storage.buckets (id, name, public) VALUES ('public-assets', 'public-assets', true);

CREATE POLICY "Allow public read-only access to storage" ON storage.objects FOR SELECT USING (bucket_id = 'public-assets');
CREATE POLICY "Allow all actions to storage" ON storage.objects USING (bucket_id = 'public-assets');
