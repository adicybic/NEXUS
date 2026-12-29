import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

// Single database for everything
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// companySupabase now points to the same DB (single database setup)
export const companySupabase = supabase;

export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: 'user' | 'company';
  is_kyc_done: boolean;
  created_at: string;
};
