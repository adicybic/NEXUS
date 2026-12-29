-- FINAL COMPLETE SQL - Run this in Supabase SQL Editor
-- Adds all missing tables and columns found in the codebase

-- 1. Add missing columns to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS id_type TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS id_doc_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS id_number TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS face_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS kyc_verified_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_id TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_type TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS country TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS gst_license TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Create kyc_verifications table
CREATE TABLE IF NOT EXISTS public.kyc_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  id_type TEXT,
  id_number TEXT,
  id_doc_url TEXT,
  face_verified BOOLEAN DEFAULT FALSE,
  ai_confidence TEXT,
  ai_reason TEXT,
  verified_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Disable RLS on all tables (already done but ensure)
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_interviews DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_documents DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.garages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_verifications DISABLE ROW LEVEL SECURITY;

-- 4. Create kyc-documents storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('kyc-documents', 'kyc-documents', true)
ON CONFLICT (id) DO NOTHING;

-- 5. Storage policies for kyc-documents
DROP POLICY IF EXISTS "kyc_storage_insert" ON storage.objects;
DROP POLICY IF EXISTS "kyc_storage_select" ON storage.objects;

CREATE POLICY "kyc_storage_insert" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'kyc-documents');

CREATE POLICY "kyc_storage_select" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'kyc-documents');

-- 6. Verify all tables exist
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- 7. Verify RLS is disabled
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

SELECT 'All done! Your database is fully configured.' as status;
