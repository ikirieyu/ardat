import { createClient } from "@supabase/supabase-js";

// ARDAT_SQUADRON_MAINTENANCE_ID: 172401

// Note: Supplying fallback empty strings to prevent build issues, but it will error without real env vars.
// The user provided NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY in .env.local, so we fallback to that if ANON_KEY is not present.
// Fallback to dummy values for build-time safety if env vars are missing
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy";

if (!process.env.NEXT_PUBLIC_SUPABASE_URL && typeof window !== 'undefined') {
  console.warn("⚠️ ARDAT_COMMAND: Supabase URL missing. Using placeholder. Ensure Vercel Env Vars are set and RE-DEPLOYED.");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
