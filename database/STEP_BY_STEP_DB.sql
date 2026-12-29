-- ================================================================
-- NEXUS INSURANCE CLAIM SYSTEM - COMPLETE DATABASE SETUP
-- Run each STEP one at a time in Supabase SQL Editor
-- ================================================================

-- ================================================================
-- STEP 1: CREATE profiles TABLE
-- Used by: LoginRegister.tsx, KYCVerification.tsx, AuthContext.tsx
-- ================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     TEXT,
  email         TEXT,
  phone         TEXT,
  role          TEXT DEFAULT 'user',
  is_kyc_done   BOOLEAN DEFAULT FALSE,
  -- KYC fields
  id_type       TEXT,
  id_number     TEXT,
  id_doc_url    TEXT,
  face_verified BOOLEAN DEFAULT FALSE,
  kyc_verified_at TIMESTAMPTZ,
  -- Company fields
  company_id    TEXT,
  company_type  TEXT,
  city          TEXT,
  country       TEXT,
  gst_license   TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- STEP 2: CREATE kyc_verifications TABLE
-- Used by: KYCVerification.tsx
-- ================================================================
CREATE TABLE IF NOT EXISTS public.kyc_verifications (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email          TEXT,
  full_name      TEXT,
  id_type        TEXT,
  id_number      TEXT,
  id_doc_url     TEXT,
  face_verified  BOOLEAN DEFAULT FALSE,
  ai_confidence  TEXT,
  ai_reason      TEXT,
  verified_at    TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.kyc_verifications DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- STEP 3: CREATE claims TABLE
-- Used by: AccidentDetails.tsx (INSERT), GarageSelection.tsx (UPDATE),
--          DamageAnalysis.tsx (UPDATE), Dashboard.tsx (SELECT),
--          ClaimTracking.tsx (SELECT), ClaimHistory.tsx (SELECT)
-- ================================================================
CREATE TABLE IF NOT EXISTS public.claims (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Step 1: Policy info (from company DB, stored as plain text)
  policy_number        TEXT,
  vehicle_name         TEXT,
  vehicle_reg          TEXT,
  policy_type          TEXT,
  -- Step 2: Accident Details
  claim_number         TEXT UNIQUE NOT NULL,
  status               TEXT DEFAULT 'submitted',
  type                 TEXT NOT NULL,
  incident_date        DATE NOT NULL,
  incident_time        TIME,
  location             TEXT NOT NULL,
  latitude             DECIMAL(10,8),
  longitude            DECIMAL(11,8),
  description          TEXT,
  has_injury           BOOLEAN DEFAULT FALSE,
  has_third_party      BOOLEAN DEFAULT FALSE,
  needs_towing         BOOLEAN DEFAULT FALSE,
  -- Step 5: Garage Selection
  selected_garage_id   UUID,
  garage_name          TEXT,
  garage_distance_km   DECIMAL(6,2),
  -- Step 6: AI Analysis Results
  ai_overview          TEXT,
  ai_risk_level        TEXT,
  ai_estimated_amount  TEXT,
  ai_fraud_flags       JSONB DEFAULT '[]',
  ai_damage_areas      JSONB DEFAULT '[]',
  ai_next_steps        JSONB DEFAULT '[]',
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.claims DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- STEP 4: CREATE claim_interviews TABLE
-- Used by: AIInterview.tsx (INSERT), DamageAnalysis.tsx (SELECT)
-- ================================================================
CREATE TABLE IF NOT EXISTS public.claim_interviews (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id   UUID REFERENCES public.claims(id) ON DELETE CASCADE,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role       TEXT NOT NULL,    -- 'user' or 'assistant'
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.claim_interviews DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- STEP 5: CREATE claim_documents TABLE
-- Used by: DocumentUpload.tsx (INSERT), DamageAnalysis.tsx (SELECT),
--          ClaimTracking.tsx (SELECT)
-- ================================================================
CREATE TABLE IF NOT EXISTS public.claim_documents (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id         UUID REFERENCES public.claims(id) ON DELETE CASCADE,
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_type         TEXT NOT NULL,   -- 'accident_photos','fir','rc','dl'
  file_url         TEXT NOT NULL,
  latitude         DECIMAL(10,8),
  longitude        DECIMAL(11,8),
  captured_at      TIMESTAMPTZ,
  is_ai_generated  BOOLEAN DEFAULT FALSE,
  ai_confidence    TEXT DEFAULT 'medium',
  ai_reason        TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.claim_documents DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- STEP 6: CREATE garages TABLE
-- Used by: GarageSelection.tsx (SELECT)
-- ================================================================
CREATE TABLE IF NOT EXISTS public.garages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  address     TEXT NOT NULL,
  city        TEXT NOT NULL,
  latitude    DECIMAL(10,8) NOT NULL,
  longitude   DECIMAL(11,8) NOT NULL,
  phone       TEXT,
  rating      DECIMAL(2,1) DEFAULT 4.0,
  is_cashless BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.garages DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- STEP 7: AUTO-CREATE PROFILE ON USER SIGNUP
-- ================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.phone,
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for existing users
INSERT INTO public.profiles (id, full_name, email, role)
SELECT
  id,
  COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1)),
  email,
  COALESCE(raw_user_meta_data->>'role', 'user')
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- ================================================================
-- STEP 8: CREATE STORAGE BUCKETS
-- ================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('claim-documents', 'claim-documents', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('kyc-documents', 'kyc-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Allow all authenticated users to use storage
DROP POLICY IF EXISTS "storage_all_authenticated" ON storage.objects;
CREATE POLICY "storage_all_authenticated"
ON storage.objects FOR ALL TO authenticated
USING (true) WITH CHECK (true);

-- ================================================================
-- STEP 9: INSERT SAMPLE GARAGES
-- ================================================================
INSERT INTO public.garages (name, address, city, latitude, longitude, phone, rating, is_cashless) VALUES
  ('AutoCare Service Center', 'Andheri West', 'Mumbai', 19.1136, 72.8697, '+91-22-11111111', 4.5, true),
  ('Premium Motors Garage',   'Bandra East',  'Mumbai', 19.0596, 72.8656, '+91-22-22222222', 4.7, true),
  ('City Auto Repair',        'Powai',        'Mumbai', 19.1176, 72.9060, '+91-22-33333333', 4.2, false),
  ('Express Auto Works',      'Goregaon West','Mumbai', 19.1663, 72.8526, '+91-22-44444444', 4.4, true),
  ('Quick Fix Motors',        'Malad West',   'Mumbai', 19.1864, 72.8493, '+91-22-55555555', 4.3, false),
  ('Star Garage',             'Thane West',   'Thane',  19.2183, 72.9781, '+91-22-66666666', 4.6, true),
  ('Royal Auto Service',      'Navi Mumbai',  'Navi Mumbai', 19.0330, 73.0297, '+91-22-77777777', 4.1, false),
  ('Speedy Repairs',          'Borivali West','Mumbai', 19.2307, 72.8567, '+91-22-88888888', 4.3, true)
ON CONFLICT DO NOTHING;

-- ================================================================
-- STEP 10: VERIFY EVERYTHING
-- ================================================================
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' ORDER BY tablename;

SELECT 'Setup complete!' as status;
