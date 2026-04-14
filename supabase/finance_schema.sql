-- 5. Finance System Tables

-- 5.1. Warga Table
CREATE TABLE IF NOT EXISTS public.warga (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nama TEXT NOT NULL,
    kategori TEXT NOT NULL CHECK (kategori IN ('perantau', 'kampung')),
    status_aktif BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5.2. Tahun / Periode Table
CREATE TABLE IF NOT EXISTS public.finance_periods (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tahun INTEGER NOT NULL UNIQUE,
    iuran_perantau BIGINT NOT NULL DEFAULT 0,
    iuran_kampung BIGINT NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5.3. Iuran Table
CREATE TABLE IF NOT EXISTS public.iuran (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    warga_id UUID REFERENCES public.warga(id) ON DELETE CASCADE,
    period_id UUID REFERENCES public.finance_periods(id) ON DELETE CASCADE,
    jumlah_bayar BIGINT DEFAULT 0,
    tanggal TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status TEXT NOT NULL DEFAULT 'belum' CHECK (status IN ('lunas', 'belum', 'cicil')),
    keterangan TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(warga_id, period_id)
);

-- 5.4. Sponsor Table
CREATE TABLE IF NOT EXISTS public.sponsors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nama_sponsor TEXT NOT NULL,
    logo_url TEXT,
    jumlah BIGINT NOT NULL DEFAULT 0,
    period_id UUID REFERENCES public.finance_periods(id) ON DELETE CASCADE,
    tanggal TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    keterangan TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5.5. Pengeluaran Table
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nama_pengeluaran TEXT NOT NULL,
    jumlah BIGINT NOT NULL DEFAULT 0,
    period_id UUID REFERENCES public.finance_periods(id) ON DELETE CASCADE,
    tanggal TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    category TEXT NOT NULL CHECK (category IN ('event', 'konsumsi', 'operasional', 'perlengkapan', 'lainnya')),
    keterangan TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS for Finance Tables
ALTER TABLE public.warga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iuran ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- Policies (Public read, internal write for now)
CREATE POLICY "Allow public read for warga" ON public.warga FOR SELECT USING (true);
CREATE POLICY "Allow all for warga" ON public.warga USING (true);

CREATE POLICY "Allow public read for finance_periods" ON public.finance_periods FOR SELECT USING (true);
CREATE POLICY "Allow all for finance_periods" ON public.finance_periods USING (true);

CREATE POLICY "Allow public read for iuran" ON public.iuran FOR SELECT USING (true);
CREATE POLICY "Allow all for iuran" ON public.iuran USING (true);

CREATE POLICY "Allow public read for sponsors" ON public.sponsors FOR SELECT USING (true);
CREATE POLICY "Allow all for sponsors" ON public.sponsors USING (true);

CREATE POLICY "Allow public read for expenses" ON public.expenses FOR SELECT USING (true);
CREATE POLICY "Allow all for expenses" ON public.expenses USING (true);
