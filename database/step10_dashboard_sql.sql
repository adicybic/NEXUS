-- Add status tracking to claims table
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS type TEXT;
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS location TEXT;
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS incident_date DATE;
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Update claims status when each step completes
-- Status flow: submitted → interview_done → documents_uploaded → garage_selected → ai_review → approved/denied/settled

-- Allow company to read ALL claims (for company dashboard)
DROP POLICY IF EXISTS "company_claims_select" ON public.claims;
CREATE POLICY "company_claims_select" ON public.claims
  FOR SELECT TO authenticated USING (true);

-- Allow company to update claim status
DROP POLICY IF EXISTS "company_claims_update" ON public.claims;
CREATE POLICY "company_claims_update" ON public.claims
  FOR UPDATE TO authenticated USING (true);

-- Allow company to read all profiles
DROP POLICY IF EXISTS "company_profiles_select" ON public.profiles;
CREATE POLICY "company_profiles_select" ON public.profiles
  FOR SELECT TO authenticated USING (true);

-- Allow company to read all claim_accident
DROP POLICY IF EXISTS "company_accident_select" ON public.claim_accident;
CREATE POLICY "company_accident_select" ON public.claim_accident
  FOR SELECT TO authenticated USING (true);

-- Allow company to read all claim_analysis
DROP POLICY IF EXISTS "company_analysis_select" ON public.claim_analysis;
CREATE POLICY "company_analysis_select" ON public.claim_analysis
  FOR SELECT TO authenticated USING (true);

-- Allow company to read all claim_documents
DROP POLICY IF EXISTS "company_documents_select" ON public.claim_documents;
CREATE POLICY "company_documents_select" ON public.claim_documents
  FOR SELECT TO authenticated USING (true);

SELECT 'Dashboard SQL done!' AS status;
