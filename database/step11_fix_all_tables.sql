-- Fix all tables to support upsert properly
-- Run this in Supabase SQL Editor

-- 1. Add unique constraint on claim_id for upsert to work
ALTER TABLE public.claim_policy
  ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid(),
  DROP CONSTRAINT IF EXISTS claim_policy_claim_id_key;
ALTER TABLE public.claim_policy ADD CONSTRAINT claim_policy_claim_id_key UNIQUE (claim_id);

ALTER TABLE public.claim_accident
  DROP CONSTRAINT IF EXISTS claim_accident_claim_id_key;
ALTER TABLE public.claim_accident ADD CONSTRAINT claim_accident_claim_id_key UNIQUE (claim_id);

ALTER TABLE public.claim_garage
  DROP CONSTRAINT IF EXISTS claim_garage_claim_id_key;
ALTER TABLE public.claim_garage ADD CONSTRAINT claim_garage_claim_id_key UNIQUE (claim_id);

ALTER TABLE public.claim_analysis
  DROP CONSTRAINT IF EXISTS claim_analysis_claim_id_key;
ALTER TABLE public.claim_analysis ADD CONSTRAINT claim_analysis_claim_id_key UNIQUE (claim_id);

-- 2. Add missing columns to claims table
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS type TEXT;
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS location TEXT;
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS incident_date DATE;
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Add missing columns to claim_policy
ALTER TABLE public.claim_policy ADD COLUMN IF NOT EXISTS policy_status TEXT;
ALTER TABLE public.claim_policy ADD COLUMN IF NOT EXISTS vehicle_reg TEXT;
ALTER TABLE public.claim_policy ADD COLUMN IF NOT EXISTS sum_insured DECIMAL(12,2);
ALTER TABLE public.claim_policy ADD COLUMN IF NOT EXISTS premium_amount DECIMAL(10,2);
ALTER TABLE public.claim_policy ADD COLUMN IF NOT EXISTS covered TEXT[];
ALTER TABLE public.claim_policy ADD COLUMN IF NOT EXISTS not_covered TEXT[];

-- 4. Add missing columns to claim_accident
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS claim_number TEXT;
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS claim_type TEXT;
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS incident_time TIME;
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS latitude DECIMAL(10,8);
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS longitude DECIMAL(11,8);
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS has_injury BOOLEAN DEFAULT FALSE;
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS has_third_party BOOLEAN DEFAULT FALSE;
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS needs_towing BOOLEAN DEFAULT FALSE;
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'submitted';
ALTER TABLE public.claim_accident ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 5. Add missing columns to claim_garage
ALTER TABLE public.claim_garage ADD COLUMN IF NOT EXISTS garage_id UUID;
ALTER TABLE public.claim_garage ADD COLUMN IF NOT EXISTS garage_name TEXT;
ALTER TABLE public.claim_garage ADD COLUMN IF NOT EXISTS garage_address TEXT;
ALTER TABLE public.claim_garage ADD COLUMN IF NOT EXISTS garage_phone TEXT;
ALTER TABLE public.claim_garage ADD COLUMN IF NOT EXISTS distance_km DECIMAL(6,2);
ALTER TABLE public.claim_garage ADD COLUMN IF NOT EXISTS towing_requested BOOLEAN DEFAULT FALSE;

-- 6. Add missing columns to claim_analysis
ALTER TABLE public.claim_analysis ADD COLUMN IF NOT EXISTS overview TEXT;
ALTER TABLE public.claim_analysis ADD COLUMN IF NOT EXISTS risk_level TEXT;
ALTER TABLE public.claim_analysis ADD COLUMN IF NOT EXISTS estimated_amount TEXT;
ALTER TABLE public.claim_analysis ADD COLUMN IF NOT EXISTS damage_areas JSONB DEFAULT '[]';
ALTER TABLE public.claim_analysis ADD COLUMN IF NOT EXISTS fraud_flags JSONB DEFAULT '[]';
ALTER TABLE public.claim_analysis ADD COLUMN IF NOT EXISTS next_steps JSONB DEFAULT '[]';
ALTER TABLE public.claim_analysis ADD COLUMN IF NOT EXISTS doc_verification TEXT;
ALTER TABLE public.claim_analysis ADD COLUMN IF NOT EXISTS interview_insights TEXT;
ALTER TABLE public.claim_analysis ADD COLUMN IF NOT EXISTS garage_recommendation TEXT;

-- 7. Fix RLS - allow all authenticated users to insert/update their own data
ALTER TABLE public.claim_policy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_accident ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_interview ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_garage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "claim_policy_all" ON public.claim_policy;
DROP POLICY IF EXISTS "claim_accident_all" ON public.claim_accident;
DROP POLICY IF EXISTS "claim_interview_all" ON public.claim_interview;
DROP POLICY IF EXISTS "claim_documents_all" ON public.claim_documents;
DROP POLICY IF EXISTS "claim_garage_all" ON public.claim_garage;
DROP POLICY IF EXISTS "claim_analysis_all" ON public.claim_analysis;
DROP POLICY IF EXISTS "claims_all" ON public.claims;

CREATE POLICY "claims_all" ON public.claims FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "claim_policy_all" ON public.claim_policy FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "claim_accident_all" ON public.claim_accident FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "claim_interview_all" ON public.claim_interview FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "claim_documents_all" ON public.claim_documents FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "claim_garage_all" ON public.claim_garage FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "claim_analysis_all" ON public.claim_analysis FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Company can read all claims
DROP POLICY IF EXISTS "company_claims_select" ON public.claims;
DROP POLICY IF EXISTS "company_accident_select" ON public.claim_accident;
DROP POLICY IF EXISTS "company_analysis_select" ON public.claim_analysis;
DROP POLICY IF EXISTS "company_documents_select" ON public.claim_documents;

CREATE POLICY "company_claims_select" ON public.claims FOR SELECT TO authenticated USING (true);
CREATE POLICY "company_accident_select" ON public.claim_accident FOR SELECT TO authenticated USING (true);
CREATE POLICY "company_analysis_select" ON public.claim_analysis FOR SELECT TO authenticated USING (true);
CREATE POLICY "company_documents_select" ON public.claim_documents FOR SELECT TO authenticated USING (true);

SELECT 'All fixes applied!' AS status;

-- Verify tables
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name LIKE 'claim%'
ORDER BY table_name;
