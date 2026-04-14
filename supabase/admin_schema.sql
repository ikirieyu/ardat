-- Admin Users Table
-- Jalankan SQL ini di Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,  -- simpan sebagai plain text dulu, bisa upgrade ke bcrypt nanti
    nama_lengkap TEXT,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- RLS
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Hanya bisa dibaca oleh service role (dari server), tidak dari client browser langsung
-- Untuk sekarang kita allow anon baca supaya login bisa jalan dari client
CREATE POLICY "Allow read for login check" ON public.admin_users FOR SELECT USING (true);

-- Insert admin default (username: admin, password: ardat2025)
-- GANTI password ini setelah login pertama kali!
INSERT INTO public.admin_users (username, password_hash, nama_lengkap, role)
VALUES ('admin', 'ardat2025', 'Administrator ARDAT', 'superadmin')
ON CONFLICT (username) DO NOTHING;

-- ── Table for Site Settings ──
CREATE TABLE IF NOT EXISTS public.site_settings (
    id TEXT PRIMARY KEY,
    settings JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Initial settings data
INSERT INTO public.site_settings (id, settings)
VALUES ('main_settings', '{
  "maintenanceMode": false,
  "orgPhotoStyle": "rounded",
  "header": {
    "title": "ARDAT",
    "logo": "",
    "slogan": "Pemuda Aktif, Komunitas Solid"
  },
  "footer": {
    "socials": [
      {"id": "1", "platform": "Instagram", "url": "https://instagram.com/ardat", "icon": "Instagram"},
      {"id": "2", "platform": "Facebook", "url": "https://facebook.com/ardat", "icon": "Facebook"},
      {"id": "3", "platform": "Youtube", "url": "https://youtube.com/@ardat", "icon": "Youtube"}
    ]
  },
  "security": {
    "ssl": true,
    "waf": true,
    "twoFactor": false,
    "autoBackup": true,
    "loginProtection": true,
    "monitoring": true
  },
  "finance": {
    "showOnWebsite": true,
    "showDetailedTransactions": false,
    "publicPeriodId": "",
    "allowedCategories": ["event", "konsumsi", "operasional", "perlengkapan", "lainnya"]
  }
}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS for settings
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read and all actions (for now, in production restrict update to admin)
CREATE POLICY "Allow public read for settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Allow all actions for settings" ON public.site_settings USING (true);
