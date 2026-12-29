-- STEP 2: policy_holders table
-- Company adds policyholders here
-- Phone OTP verification checks against this table
CREATE TABLE IF NOT EXISTS public.policy_holders (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Personal
  full_name                   TEXT NOT NULL,
  email                       TEXT NOT NULL UNIQUE,
  phone_number                TEXT NOT NULL UNIQUE,
  date_of_birth               DATE,
  gender                      TEXT,
  address                     TEXT,
  city                        TEXT,
  state                       TEXT,
  pincode                     TEXT,
  -- Policy
  policy_number               TEXT NOT NULL UNIQUE,
  policy_type                 TEXT NOT NULL DEFAULT 'comprehensive',
  policy_status               TEXT NOT NULL DEFAULT 'active',
  policy_start_date           DATE,
  policy_end_date             DATE,
  sum_insured                 DECIMAL(12,2),
  premium_amount              DECIMAL(10,2),
  covered                     TEXT[] DEFAULT ARRAY['Accident damage','Theft','Natural calamity','Fire','Third party liability'],
  not_covered                 TEXT[] DEFAULT ARRAY['Drunk driving','Expired license','Intentional damage'],
  -- Vehicle
  vehicle_name                TEXT NOT NULL,
  vehicle_registration_number TEXT NOT NULL UNIQUE,
  vehicle_make                TEXT,
  vehicle_model               TEXT,
  vehicle_year                INTEGER,
  vehicle_color               TEXT,
  vehicle_type                TEXT DEFAULT 'car',
  -- Auth link (set after first OTP/Google login)
  auth_user_id                UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  phone_verified              BOOLEAN DEFAULT FALSE,
  phone_verified_at           TIMESTAMPTZ,
  -- Company that added this holder
  company_id                  UUID,
  created_at                  TIMESTAMPTZ DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.policy_holders DISABLE ROW LEVEL SECURITY;
SELECT 'Step 2 done' AS status;
