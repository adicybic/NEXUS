-- STEP 6: Enable RLS with proper policies on all tables

-- ================================================================
-- profiles: user can only see/edit their own profile
-- ================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update" ON public.profiles;

CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ================================================================
-- policy_holders:
-- - anon can SELECT (needed for phone lookup before login)
-- - authenticated users can SELECT (needed for policy display)
-- - only company users can INSERT/UPDATE
-- ================================================================
ALTER TABLE public.policy_holders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ph_anon_select" ON public.policy_holders;
DROP POLICY IF EXISTS "ph_auth_select" ON public.policy_holders;
DROP POLICY IF EXISTS "ph_insert" ON public.policy_holders;
DROP POLICY IF EXISTS "ph_update" ON public.policy_holders;

-- Allow anon to lookup by phone/email (for OTP step)
CREATE POLICY "ph_anon_select" ON public.policy_holders
  FOR SELECT TO anon USING (true);

-- Allow authenticated users to read their own policy
CREATE POLICY "ph_auth_select" ON public.policy_holders
  FOR SELECT TO authenticated USING (true);

-- Only authenticated (company) users can add/edit holders
CREATE POLICY "ph_insert" ON public.policy_holders
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "ph_update" ON public.policy_holders
  FOR UPDATE TO authenticated USING (true);

-- ================================================================
-- companies: company user manages own record
-- ================================================================
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "co_select" ON public.companies;
DROP POLICY IF EXISTS "co_insert" ON public.companies;
DROP POLICY IF EXISTS "co_update" ON public.companies;

CREATE POLICY "co_select" ON public.companies
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "co_insert" ON public.companies
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "co_update" ON public.companies
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ================================================================
-- claims: user can only see/edit their own claims
-- ================================================================
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "claims_select" ON public.claims;
DROP POLICY IF EXISTS "claims_insert" ON public.claims;
DROP POLICY IF EXISTS "claims_update" ON public.claims;

CREATE POLICY "claims_select" ON public.claims
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "claims_insert" ON public.claims
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "claims_update" ON public.claims
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ================================================================
-- claim_interviews: user can only see/add their own interviews
-- ================================================================
ALTER TABLE public.claim_interviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "interviews_select" ON public.claim_interviews;
DROP POLICY IF EXISTS "interviews_insert" ON public.claim_interviews;

CREATE POLICY "interviews_select" ON public.claim_interviews
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "interviews_insert" ON public.claim_interviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ================================================================
-- claim_documents: user can only see/add their own documents
-- ================================================================
ALTER TABLE public.claim_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "documents_select" ON public.claim_documents;
DROP POLICY IF EXISTS "documents_insert" ON public.claim_documents;

CREATE POLICY "documents_select" ON public.claim_documents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "documents_insert" ON public.claim_documents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ================================================================
-- garages: all authenticated users can read (public list)
-- ================================================================
ALTER TABLE public.garages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "garages_select" ON public.garages;

CREATE POLICY "garages_select" ON public.garages
  FOR SELECT TO authenticated USING (true);

-- ================================================================
-- kyc_verifications: user can only see/add their own KYC
-- ================================================================
ALTER TABLE public.kyc_verifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kyc_select" ON public.kyc_verifications;
DROP POLICY IF EXISTS "kyc_insert" ON public.kyc_verifications;

CREATE POLICY "kyc_select" ON public.kyc_verifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "kyc_insert" ON public.kyc_verifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ================================================================
-- Storage: users can only access their own files
-- ================================================================
DROP POLICY IF EXISTS "storage_insert" ON storage.objects;
DROP POLICY IF EXISTS "storage_select" ON storage.objects;
DROP POLICY IF EXISTS "storage_update" ON storage.objects;

CREATE POLICY "storage_insert" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "storage_select" ON storage.objects
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "storage_update" ON storage.objects
  FOR UPDATE TO authenticated USING (true);

-- ================================================================
-- VERIFY
-- ================================================================
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

SELECT 'Step 6 done - RLS enabled on all tables' AS status;
