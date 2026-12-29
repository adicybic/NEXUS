-- ================================================================
-- NEXUS: policy_holders + companies tables
-- Run this in Supabase SQL Editor (ndlgctpetzjiewutkpko)
-- ================================================================

-- TABLE 1: policy_holders
-- Used for user login via phone OTP
-- Company admin adds policyholders here
CREATE TABLE IF NOT EXISTS public.policy_holders (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Identity
  full_name                   TEXT NOT NULL,
  email                       TEXT NOT NULL UNIQUE,
  phone_number                TEXT NOT NULL UNIQUE,
  date_of_birth               DATE,
  gender                      TEXT,
  address                     TEXT,
  city                        TEXT,
  state                       TEXT,
  pincode                     TEXT,
  -- Policy Info
  policy_number               TEXT NOT NULL UNIQUE,
  policy_type                 TEXT NOT NULL DEFAULT 'comprehensive',
  policy_status               TEXT NOT NULL DEFAULT 'active',
  policy_start_date           DATE,
  policy_end_date             DATE,
  sum_insured                 DECIMAL(12,2),
  premium_amount              DECIMAL(10,2),
  -- Vehicle Info
  vehicle_name                TEXT NOT NULL,
  vehicle_registration_number TEXT NOT NULL,
  vehicle_make                TEXT,
  vehicle_model               TEXT,
  vehicle_year                INTEGER,
  vehicle_color               TEXT,
  vehicle_type                TEXT DEFAULT 'car',
  -- Coverage
  covered                     TEXT[] DEFAULT ARRAY['Accident damage','Theft','Natural calamity','Fire','Third party liability'],
  not_covered                 TEXT[] DEFAULT ARRAY['Drunk driving','Expired license','Intentional damage'],
  -- Company link
  company_id                  UUID,
  -- Timestamps
  created_at                  TIMESTAMPTZ DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE 2: companies
-- Insurance companies / adjusters who use the platform
CREATE TABLE IF NOT EXISTS public.companies (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE,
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

-- ================================================================
-- RLS POLICIES
-- ================================================================
ALTER TABLE public.policy_holders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- policy_holders: anyone authenticated can read (needed for login OTP lookup)
DROP POLICY IF EXISTS "policy_holders_select" ON public.policy_holders;
DROP POLICY IF EXISTS "policy_holders_insert" ON public.policy_holders;
DROP POLICY IF EXISTS "policy_holders_update" ON public.policy_holders;

CREATE POLICY "policy_holders_select" ON public.policy_holders
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "policy_holders_insert" ON public.policy_holders
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "policy_holders_update" ON public.policy_holders
  FOR UPDATE TO authenticated USING (true);

-- companies: user manages own company
DROP POLICY IF EXISTS "companies_select" ON public.companies;
DROP POLICY IF EXISTS "companies_insert" ON public.companies;
DROP POLICY IF EXISTS "companies_update" ON public.companies;

CREATE POLICY "companies_select" ON public.companies
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "companies_insert" ON public.companies
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "companies_update" ON public.companies
  FOR UPDATE USING (auth.uid() = user_id);

-- ================================================================
-- SAMPLE POLICY HOLDERS (for testing)
-- ================================================================
INSERT INTO public.policy_holders (
  full_name, email, phone_number, policy_number, policy_type, policy_status,
  vehicle_name, vehicle_registration_number, vehicle_make, vehicle_model,
  vehicle_year, sum_insured, premium_amount, policy_start_date, policy_end_date
) VALUES
  ('Rahul Sharma',  'rahul@test.com',  '9876543210', 'PN-00001-AC', 'comprehensive', 'active', 'Maruti Swift',    'MH01AB1234', 'Maruti',  'Swift',    2021, 500000, 12000, '2024-01-01', '2025-01-01'),
  ('Priya Patel',   'priya@test.com',  '9876543211', 'PN-00002-AC', 'comprehensive', 'active', 'Honda City',      'MH02CD5678', 'Honda',   'City',     2022, 800000, 18000, '2024-01-01', '2025-01-01'),
  ('Amit Kumar',    'amit@test.com',   '9876543212', 'PN-00003-TP', 'third_party',   'active', 'Hyundai i20',     'MH03EF9012', 'Hyundai', 'i20',      2020, 300000,  8000, '2024-01-01', '2025-01-01'),
  ('Sneha Joshi',   'sneha@test.com',  '9876543213', 'PN-00004-AC', 'comprehensive', 'active', 'Tata Nexon',      'MH04GH3456', 'Tata',    'Nexon',    2023, 900000, 20000, '2024-01-01', '2025-01-01'),
  ('Vikram Singh',  'vikram@test.com', '9876543214', 'PN-00005-AC', 'comprehensive', 'active', 'Toyota Innova',   'MH05IJ7890', 'Toyota',  'Innova',   2021, 1200000,25000, '2024-01-01', '2025-01-01')
ON CONFLICT DO NOTHING;

-- ================================================================
-- VERIFY
-- ================================================================
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' ORDER BY table_name;

SELECT 'Tables created successfully!' as status;
