-- STEP 3: companies table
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
SELECT 'Step 3 done' AS status;
