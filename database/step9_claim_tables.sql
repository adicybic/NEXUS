-- ================================================================
-- CLAIM TABLES - Run in Supabase SQL Editor
-- ================================================================

-- TABLE 1: claim_policy (Step 1 - Policy info from policy_holders)
CREATE TABLE IF NOT EXISTS public.claim_policy (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id         UUID NOT NULL,
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  policy_number    TEXT,
  policy_type      TEXT,
  policy_status    TEXT,
  vehicle_name     TEXT,
  vehicle_reg      TEXT,
  vehicle_make     TEXT,
  vehicle_model    TEXT,
  vehicle_year     INTEGER,
  sum_insured      DECIMAL(12,2),
  premium_amount   DECIMAL(10,2),
  covered          TEXT[],
  not_covered      TEXT[],
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE 2: claim_accident (Step 2 - Accident details)
CREATE TABLE IF NOT EXISTS public.claim_accident (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id         UUID NOT NULL,
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  claim_number     TEXT UNIQUE NOT NULL,
  claim_type       TEXT NOT NULL,
  incident_date    DATE NOT NULL,
  incident_time    TIME,
  location         TEXT NOT NULL,
  latitude         DECIMAL(10,8),
  longitude        DECIMAL(11,8),
  description      TEXT,
  has_injury       BOOLEAN DEFAULT FALSE,
  has_third_party  BOOLEAN DEFAULT FALSE,
  needs_towing     BOOLEAN DEFAULT FALSE,
  status           TEXT DEFAULT 'submitted',
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE 3: claim_interview (Step 3 - AI Interview messages)
CREATE TABLE IF NOT EXISTS public.claim_interview (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id   UUID NOT NULL,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role       TEXT NOT NULL,
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE 4: claim_documents (Step 4 - Uploaded documents)
CREATE TABLE IF NOT EXISTS public.claim_documents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id        UUID NOT NULL,
  user_id         UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_type        TEXT NOT NULL,
  file_url        TEXT NOT NULL,
  latitude        DECIMAL(10,8),
  longitude       DECIMAL(11,8),
  captured_at     TIMESTAMPTZ,
  is_ai_generated BOOLEAN DEFAULT FALSE,
  ai_confidence   TEXT DEFAULT 'medium',
  ai_reason       TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE 5: claim_garage (Step 5 - Garage selection)
CREATE TABLE IF NOT EXISTS public.claim_garage (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id         UUID NOT NULL,
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  garage_id        UUID,
  garage_name      TEXT,
  garage_address   TEXT,
  garage_phone     TEXT,
  distance_km      DECIMAL(6,2),
  towing_requested BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE 6: claim_analysis (Step 6 - AI Analysis results)
CREATE TABLE IF NOT EXISTS public.claim_analysis (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id         UUID NOT NULL,
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  overview         TEXT,
  risk_level       TEXT,
  estimated_amount TEXT,
  damage_areas     JSONB DEFAULT '[]',
  fraud_flags      JSONB DEFAULT '[]',
  next_steps       JSONB DEFAULT '[]',
  doc_verification TEXT,
  interview_insights TEXT,
  garage_recommendation TEXT,
  raw_groq_response TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================================
-- MASTER claims TABLE (links all 6 tables)
-- ================================================================
CREATE TABLE IF NOT EXISTS public.claims (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  claim_number TEXT UNIQUE NOT NULL,
  status       TEXT DEFAULT 'submitted',
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================================
-- RLS - Users can only access their own claim data
-- ================================================================
ALTER TABLE public.claims          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_policy    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_accident  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_interview ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_garage    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_analysis  ENABLE ROW LEVEL SECURITY;

-- claims
DROP POLICY IF EXISTS "claims_all" ON public.claims;
CREATE POLICY "claims_all" ON public.claims FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- claim_policy
DROP POLICY IF EXISTS "claim_policy_all" ON public.claim_policy;
CREATE POLICY "claim_policy_all" ON public.claim_policy FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- claim_accident
DROP POLICY IF EXISTS "claim_accident_all" ON public.claim_accident;
CREATE POLICY "claim_accident_all" ON public.claim_accident FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- claim_interview
DROP POLICY IF EXISTS "claim_interview_all" ON public.claim_interview;
CREATE POLICY "claim_interview_all" ON public.claim_interview FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- claim_documents
DROP POLICY IF EXISTS "claim_documents_all" ON public.claim_documents;
CREATE POLICY "claim_documents_all" ON public.claim_documents FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- claim_garage
DROP POLICY IF EXISTS "claim_garage_all" ON public.claim_garage;
CREATE POLICY "claim_garage_all" ON public.claim_garage FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- claim_analysis
DROP POLICY IF EXISTS "claim_analysis_all" ON public.claim_analysis;
CREATE POLICY "claim_analysis_all" ON public.claim_analysis FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ================================================================
-- VERIFY
-- ================================================================
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name LIKE 'claim%'
ORDER BY table_name;

SELECT 'All 6 claim tables created!' AS status;
