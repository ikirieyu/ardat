-- Run this in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nama TEXT NOT NULL,
    email TEXT NOT NULL,
    pesan TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS (Row Level Security)
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Allow anonymous to insert messages (for contact form)
CREATE POLICY "Allow anonymous to insert messages" 
ON public.messages FOR INSERT 
WITH CHECK (true);

-- Allow select/update/delete for everyone (simplified for testing)
-- NOTE: In production, you should restrict this to authenticated admins
CREATE POLICY "Allow all actions for messages" 
ON public.messages 
FOR ALL 
USING (true);
