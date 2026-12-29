-- ================================================================
-- NEXUS COMPLETE AUTH FLOW SQL
-- Run in Supabase SQL Editor (ndlgctpetzjiewutkpko)
-- ================================================================

-- ================================================================
-- TABLE 1: policy_holders
-- Company adds policyholders here. Used for phone OTP verification.
-- ================================================================
CREATE TABLE IF NOT EXISTS public.policy_holders (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Personal Info
  full_name                   TEXT NOT NULL,
  email                       TEXT NOT NULL UNIQUE,
  phone_number                TEXT NOT NULL UNIQUE,
  date_of_birth               DATE,
  gender                      TEXT CHECK (gender IN ('male','female','other')),
  address                     TEXT,
  city                        TEXT,
  state                       TEXT,
  pincode                     TEXT,
  -- Policy Info
  policy_number               TEXT NOT NULL UNIQUE,
  policy_type                 TEXT NOT NULL DEFAULT 'comprehensive' CHECK (policy_type IN ('comprehensive','third_party')),
  policy_status               TEXT NOT NULL DEFAULT 'active' CHECK (policy_status IN ('active','lapsed','expired')),
  policy_start_date           DATE,
  policy_end_date             DATE,
  sum_insured                 DECIMAL(12,2),
  premium_amount              DECIMAL(10,2),
  -- Vehicle Info
  vehicle_name                TEXT NOT NULL,
  vehicle_registration_number TEXT NOT NULL UNIQUE,
  vehicle_make                TEXT,
  vehicle_model               TEXT,
  vehicle_year                INTEGER,
  vehicle_color               TEXT,
  vehicle_type                TEXT DEFAULT 'car',
  -- Coverage
  covered                     TEXT[] DEFAULT ARRAY['Accident damage','Theft','Natural calamity','Fire','Third party liability'],
  not_covered                 TEXT[] DEFAULT ARRAY['Drunk driving','Expired license','Intentional damage'],
  -- Link to company that added this holder
  company_id                  UUID,
  -- Auth link — set after first OTP verification
  auth_user_id                UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  phone_verified              BOOLEAN DEFAULT FALSE,
  phone_verified_at           TIMESTAMPTZ,
  created_at                  TIMESTAMPTZ DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================================
-- TABLE 2: companies
-- Insurance companies who sign up and manage policyholders
-- ================================================================
CREATE TABLE IF NOT EXISTS public.companies (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  company_name  TEXT NOT NULL,
  company_reg   TEXT,
  company_type  TEXT NOT NULL DEFAULT 'insurance' CHECK (company_type IN ('insurance','garage','adjuster','surveyor')),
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

-- ================================================================
-- TABLE 3: profiles (already exists — add missing columns)
-- ================================================================
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS policy_holder_id UUID REFERENCES public.policy_holders(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_ref_id UUID REFERENCES public.companies(id) ON DELETE SET NULL;

-- ================================================================
-- RLS: policy_holders
-- Anyone authenticated can SELECT (needed for phone lookup at login)
-- Only authenticated users can INSERT/UPDATE (company admins)
-- ================================================================
ALTER TABLE public.policy_holders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ph_select" ON public.policy_holders;
DROP POLICY IF EXISTS "ph_insert" ON public.policy_holders;
DROP POLICY IF EXISTS "ph_update" ON public.policy_holders;

CREATE POLICY "ph_select" ON public.policy_holders
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "ph_insert" ON public.policy_holders
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "ph_update" ON public.policy_holders
  FOR UPDATE TO authenticated USING (true);

-- Also allow anon SELECT for phone lookup before login
CREATE POLICY "ph_select_anon" ON public.policy_holders
  FOR SELECT TO anon USING (true);

-- ================================================================
-- RLS: companies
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
  FOR UPDATE USING (auth.uid() = user_id);

-- ================================================================
-- TRIGGER: When user signs up via OTP, auto-link policy_holder
-- ================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  holder RECORD;
BEGIN
  -- Try to find matching policy_holder by email
  SELECT * INTO holder FROM public.policy_holders
  WHERE email = NEW.email LIMIT 1;

  IF holder.id IS NOT NULL THEN
    -- User is a policyholder — create profile with their data
    INSERT INTO public.profiles (
      id, full_name, email, phone, role, is_kyc_done,
      phone_verified, policy_holder_id
    ) VALUES (
      NEW.id,
      holder.full_name,
      holder.email,
      holder.phone_number,
      'user',
      TRUE,
      TRUE,
      holder.id
    ) ON CONFLICT (id) DO UPDATE SET
      full_name = holder.full_name,
      phone = holder.phone_number,
      phone_verified = TRUE,
      policy_holder_id = holder.id;

    -- Link auth_user_id back to policy_holder
    UPDATE public.policy_holders
    SET auth_user_id = NEW.id,
        phone_verified = TRUE,
        phone_verified_at = NOW()
    WHERE id = holder.id;

  ELSE
    -- User is a company — create basic profile
    INSERT INTO public.profiles (id, full_name, email, role, is_kyc_done)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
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

-- ================================================================
-- Backfill existing auth users into profiles
-- ================================================================
INSERT INTO public.profiles (id, full_name, email, role, is_kyc_done)
SELECT
  id,
  COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1)),
  email,
  COALESCE(raw_user_meta_data->>'role', 'user'),
  FALSE
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- ================================================================
-- SAMPLE POLICY HOLDERS (for testing)
-- ================================================================
INSERT INTO public.policy_holders (
  full_name, email, phone_number, date_of_birth, gender,
  policy_number, policy_type, policy_status,
  policy_start_date, policy_end_date,
  vehicle_name, vehicle_registration_number,
  vehicle_make, vehicle_model, vehicle_year,
  sum_insured, premium_amount
) VALUES
  ('Rahul Sharma',  'rahul@test.com',  '9876543210', '1990-05-15', 'male',   'PN-00001-AC', 'comprehensive', 'active', '2024-01-01', '2025-01-01', 'Maruti Swift',  'MH01AB1234', 'Maruti',  'Swift',   2021, 500000,  12000),
  ('Priya Patel',   'priya@test.com',  '9876543211', '1992-08-22', 'female', 'PN-00002-AC', 'comprehensive', 'active', '2024-01-01', '2025-01-01', 'Honda City',    'MH02CD5678', 'Honda',   'City',    2022, 800000,  18000),
  ('Amit Kumar',    'amit@test.com',   '9876543212', '1988-03-10', 'male',   'PN-00003-TP', 'third_party',   'active', '2024-01-01', '2025-01-01', 'Hyundai i20',   'MH03EF9012', 'Hyundai', 'i20',     2020, 300000,   8000),
  ('Sneha Joshi',   'sneha@test.com',  '9876543213', '1995-11-30', 'female', 'PN-00004-AC', 'comprehensive', 'active', '2024-01-01', '2025-01-01', 'Tata Nexon',    'MH04GH3456', 'Tata',    'Nexon',   2023, 900000,  20000),
  ('Vikram Singh',  'vikram@test.com', '9876543214', '1985-07-18', 'male',   'PN-00005-AC', 'comprehensive', 'active', '2024-01-01', '2025-01-01', 'Toyota Innova', 'MH05IJ7890', 'Toyota',  'Innova',  2021, 1200000, 25000)
ON CONFLICT DO NOTHING;

-- ================================================================
-- VERIFY
-- ================================================================
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' ORDER BY table_name;

SELECT 'Auth flow SQL complete!' AS status;
