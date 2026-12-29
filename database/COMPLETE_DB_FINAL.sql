-- ================================================================
-- NEXUS COMPLETE DATABASE - RUN THIS SINGLE FILE
-- Correct order: profiles first, then everything else
-- ================================================================

-- ================================================================
-- 1. profiles (must be first - other tables reference it)
-- ================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name         TEXT,
  email             TEXT,
  phone             TEXT,
  role              TEXT DEFAULT 'user',
  is_kyc_done       BOOLEAN DEFAULT FALSE,
  phone_verified    BOOLEAN DEFAULT FALSE,
  policy_holder_id  UUID,
  company_ref_id    UUID,
  id_type           TEXT,
  id_number         TEXT,
  id_doc_url        TEXT,
  face_verified     BOOLEAN DEFAULT FALSE,
  kyc_verified_at   TIMESTAMPTZ,
  company_id        TEXT,
  company_type      TEXT,
  city              TEXT,
  country           TEXT,
  gst_license       TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- 2. policy_holders
-- ================================================================
CREATE TABLE IF NOT EXISTS public.policy_holders (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name                   TEXT NOT NULL,
  email                       TEXT NOT NULL UNIQUE,
  phone_number                TEXT NOT NULL UNIQUE,
  date_of_birth               DATE,
  gender                      TEXT,
  address                     TEXT,
  city                        TEXT,
  state                       TEXT,
  pincode                     TEXT,
  policy_number               TEXT NOT NULL UNIQUE,
  policy_type                 TEXT NOT NULL DEFAULT 'comprehensive',
  policy_status               TEXT NOT NULL DEFAULT 'active',
  policy_start_date           DATE,
  policy_end_date             DATE,
  sum_insured                 DECIMAL(12,2),
  premium_amount              DECIMAL(10,2),
  vehicle_name                TEXT NOT NULL,
  vehicle_registration_number TEXT NOT NULL UNIQUE,
  vehicle_make                TEXT,
  vehicle_model               TEXT,
  vehicle_year                INTEGER,
  vehicle_color               TEXT,
  vehicle_type                TEXT DEFAULT 'car',
  covered                     TEXT[] DEFAULT ARRAY['Accident damage','Theft','Natural calamity','Fire','Third party liability'],
  not_covered                 TEXT[] DEFAULT ARRAY['Drunk driving','Expired license','Intentional damage'],
  company_id                  UUID,
  auth_user_id                UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  phone_verified              BOOLEAN DEFAULT FALSE,
  phone_verified_at           TIMESTAMPTZ,
  created_at                  TIMESTAMPTZ DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.policy_holders DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- 3. companies
-- ================================================================
CREATE TABLE IF NOT EXISTS public.companies (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  company_name  TEXT NOT NULL,
  company_reg   TEXT,
  company_type  TEXT NOT NULL DEFAULT 'insurance',
  email         TEXT NOT NULL UNIQUE,
  phone         TEXT,
  city          TEXT,
  country       TEXT DEFAULT 'India',
  gst_license   TEXT,
  logo_url      TEXT,
  is_verified   BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.companies DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- 4. kyc_verifications
-- ================================================================
CREATE TABLE IF NOT EXISTS public.kyc_verifications (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT,
  full_name     TEXT,
  id_type       TEXT,
  id_number     TEXT,
  id_doc_url    TEXT,
  face_verified BOOLEAN DEFAULT FALSE,
  ai_confidence TEXT,
  ai_reason     TEXT,
  verified_at   TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.kyc_verifications DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- 5. claims
-- ================================================================
CREATE TABLE IF NOT EXISTS public.claims (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  policy_number       TEXT,
  vehicle_name        TEXT,
  vehicle_reg         TEXT,
  policy_type         TEXT,
  claim_number        TEXT UNIQUE NOT NULL,
  status              TEXT DEFAULT 'submitted',
  type                TEXT NOT NULL,
  incident_date       DATE NOT NULL,
  incident_time       TIME,
  location            TEXT NOT NULL,
  latitude            DECIMAL(10,8),
  longitude           DECIMAL(11,8),
  description         TEXT,
  has_injury          BOOLEAN DEFAULT FALSE,
  has_third_party     BOOLEAN DEFAULT FALSE,
  needs_towing        BOOLEAN DEFAULT FALSE,
  selected_garage_id  UUID,
  garage_name         TEXT,
  garage_distance_km  DECIMAL(6,2),
  ai_overview         TEXT,
  ai_risk_level       TEXT,
  ai_estimated_amount TEXT,
  ai_fraud_flags      JSONB DEFAULT '[]',
  ai_damage_areas     JSONB DEFAULT '[]',
  ai_next_steps       JSONB DEFAULT '[]',
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.claims DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- 6. claim_interviews
-- ================================================================
CREATE TABLE IF NOT EXISTS public.claim_interviews (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id   UUID REFERENCES public.claims(id) ON DELETE CASCADE,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role       TEXT NOT NULL,
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.claim_interviews DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- 7. claim_documents
-- ================================================================
CREATE TABLE IF NOT EXISTS public.claim_documents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id        UUID REFERENCES public.claims(id) ON DELETE CASCADE,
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
ALTER TABLE public.claim_documents DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- 8. garages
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
-- 9. AUTO-LINK TRIGGER: OTP verified → link policy_holder to profile
-- ================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  holder RECORD;
BEGIN
  SELECT * INTO holder FROM public.policy_holders
  WHERE email = NEW.email LIMIT 1;

  IF holder.id IS NOT NULL THEN
    INSERT INTO public.profiles (
      id, full_name, email, phone, role,
      is_kyc_done, phone_verified, policy_holder_id
    ) VALUES (
      NEW.id, holder.full_name, holder.email,
      holder.phone_number, 'user', TRUE, TRUE, holder.id
    ) ON CONFLICT (id) DO UPDATE SET
      full_name        = holder.full_name,
      phone            = holder.phone_number,
      phone_verified   = TRUE,
      policy_holder_id = holder.id;

    UPDATE public.policy_holders
    SET auth_user_id      = NEW.id,
        phone_verified    = TRUE,
        phone_verified_at = NOW()
    WHERE id = holder.id;
  ELSE
    INSERT INTO public.profiles (id, full_name, email, role, is_kyc_done)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)),
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
      FALSE
    ) ON CONFLICT (id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill existing users
INSERT INTO public.profiles (id, full_name, email, role, is_kyc_done)
SELECT id,
  COALESCE(raw_user_meta_data->>'full_name', split_part(email,'@',1)),
  email,
  COALESCE(raw_user_meta_data->>'role','user'),
  FALSE
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- ================================================================
-- 10. Storage buckets
-- ================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('claim-documents', 'claim-documents', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('kyc-documents', 'kyc-documents', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "storage_insert" ON storage.objects;
DROP POLICY IF EXISTS "storage_select" ON storage.objects;
DROP POLICY IF EXISTS "storage_update" ON storage.objects;
CREATE POLICY "storage_insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "storage_select" ON storage.objects FOR SELECT TO authenticated USING (true);
CREATE POLICY "storage_update" ON storage.objects FOR UPDATE TO authenticated USING (true);

-- ================================================================
-- 11. Sample garages
-- ================================================================
INSERT INTO public.garages (name, address, city, latitude, longitude, phone, rating, is_cashless) VALUES
  ('AutoCare Service Center', 'Andheri West',  'Mumbai',      19.1136, 72.8697, '+91-22-11111111', 4.5, true),
  ('Premium Motors Garage',   'Bandra East',   'Mumbai',      19.0596, 72.8656, '+91-22-22222222', 4.7, true),
  ('City Auto Repair',        'Powai',         'Mumbai',      19.1176, 72.9060, '+91-22-33333333', 4.2, false),
  ('Express Auto Works',      'Goregaon West', 'Mumbai',      19.1663, 72.8526, '+91-22-44444444', 4.4, true),
  ('Quick Fix Motors',        'Malad West',    'Mumbai',      19.1864, 72.8493, '+91-22-55555555', 4.3, false),
  ('Star Garage',             'Thane West',    'Thane',       19.2183, 72.9781, '+91-22-66666666', 4.6, true),
  ('Royal Auto Service',      'Navi Mumbai',   'Navi Mumbai', 19.0330, 73.0297, '+91-22-77777777', 4.1, false),
  ('Speedy Repairs',          'Borivali West', 'Mumbai',      19.2307, 72.8567, '+91-22-88888888', 4.3, true)
ON CONFLICT DO NOTHING;

-- ================================================================
-- 12. Sample policy holders
-- ================================================================
INSERT INTO public.policy_holders (
  full_name, email, phone_number, date_of_birth, gender,
  policy_number, policy_type, policy_status,
  policy_start_date, policy_end_date,
  vehicle_name, vehicle_registration_number,
  vehicle_make, vehicle_model, vehicle_year,
  sum_insured, premium_amount
) VALUES
  ('Rahul Sharma', 'rahul@test.com', '9876543210', '1990-05-15', 'male',   'PN-00001-AC', 'comprehensive', 'active', '2024-01-01', '2025-12-31', 'Maruti Swift',  'MH01AB1234', 'Maruti',  'Swift',  2021, 500000,  12000),
  ('Priya Patel',  'priya@test.com', '9876543211', '1992-08-22', 'female', 'PN-00002-AC', 'comprehensive', 'active', '2024-01-01', '2025-12-31', 'Honda City',    'MH02CD5678', 'Honda',   'City',   2022, 800000,  18000),
  ('Amit Kumar',   'amit@test.com',  '9876543212', '1988-03-10', 'male',   'PN-00003-TP', 'third_party',   'active', '2024-01-01', '2025-12-31', 'Hyundai i20',   'MH03EF9012', 'Hyundai', 'i20',    2020, 300000,   8000),
  ('Sneha Joshi',  'sneha@test.com', '9876543213', '1995-11-30', 'female', 'PN-00004-AC', 'comprehensive', 'active', '2024-01-01', '2025-12-31', 'Tata Nexon',    'MH04GH3456', 'Tata',    'Nexon',  2023, 900000,  20000),
  ('Vikram Singh', 'vikram@test.com','9876543214', '1985-07-18', 'male',   'PN-00005-AC', 'comprehensive', 'active', '2024-01-01', '2025-12-31', 'Toyota Innova', 'MH05IJ7890', 'Toyota',  'Innova', 2021, 1200000, 25000)
ON CONFLICT DO NOTHING;

-- ================================================================
-- VERIFY
-- ================================================================
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' ORDER BY table_name;

SELECT 'Complete database setup done!' AS status;
