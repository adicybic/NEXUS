-- STEP 1: profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id               UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name        TEXT,
  email            TEXT,
  phone            TEXT,
  role             TEXT DEFAULT 'user',
  is_kyc_done      BOOLEAN DEFAULT FALSE,
  phone_verified   BOOLEAN DEFAULT FALSE,
  policy_holder_id UUID,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
SELECT 'Step 1 done' AS status;
