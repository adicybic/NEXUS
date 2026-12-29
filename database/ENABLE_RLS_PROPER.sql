-- ================================================================
-- STEP 1: Enable RLS on all tables
-- ================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garages ENABLE ROW LEVEL SECURITY;

-- ================================================================
-- STEP 2: profiles — user manages own profile
-- ================================================================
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
-- STEP 3: kyc_verifications — user manages own KYC
-- ================================================================
DROP POLICY IF EXISTS "kyc_select" ON public.kyc_verifications;
DROP POLICY IF EXISTS "kyc_insert" ON public.kyc_verifications;

CREATE POLICY "kyc_select" ON public.kyc_verifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "kyc_insert" ON public.kyc_verifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ================================================================
-- STEP 4: claims — user manages own claims
-- ================================================================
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
-- STEP 5: claim_interviews — user manages own interviews
-- ================================================================
DROP POLICY IF EXISTS "interviews_select" ON public.claim_interviews;
DROP POLICY IF EXISTS "interviews_insert" ON public.claim_interviews;

CREATE POLICY "interviews_select" ON public.claim_interviews
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "interviews_insert" ON public.claim_interviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ================================================================
-- STEP 6: claim_documents — user manages own documents
-- ================================================================
DROP POLICY IF EXISTS "documents_select" ON public.claim_documents;
DROP POLICY IF EXISTS "documents_insert" ON public.claim_documents;

CREATE POLICY "documents_select" ON public.claim_documents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "documents_insert" ON public.claim_documents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ================================================================
-- STEP 7: garages — all authenticated users can read
-- ================================================================
DROP POLICY IF EXISTS "garages_select" ON public.garages;

CREATE POLICY "garages_select" ON public.garages
  FOR SELECT TO authenticated USING (true);

-- ================================================================
-- STEP 8: Storage policies
-- ================================================================
DROP POLICY IF EXISTS "storage_all_authenticated" ON storage.objects;

CREATE POLICY "storage_insert" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "storage_select" ON storage.objects
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "storage_update" ON storage.objects
  FOR UPDATE TO authenticated USING (true);

-- ================================================================
-- VERIFY
-- ================================================================
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' ORDER BY tablename;

SELECT tablename, policyname, cmd FROM pg_policies
WHERE schemaname = 'public' ORDER BY tablename;
