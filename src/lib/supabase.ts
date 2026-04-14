import { createClient } from "@supabase/supabase-js";

// Note: Supplying fallback empty strings to prevent build issues, but it will error without real env vars.
// The user provided NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY in .env.local, so we fallback to that if ANON_KEY is not present.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
  "";

export const supabase = createClient(supabaseUrl, supabaseKey);
