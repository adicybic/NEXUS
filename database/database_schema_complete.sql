-- ============================================
-- COMPLETE DATABASE SCHEMA FOR INSURANCE CLAIM SYSTEM
-- Run this in Supabase SQL Editor
-- ============================================

-- ============================================
-- 1. CREATE TABLES
-- ============================================

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  phone TEXT,
  email TEXT,
  language TEXT DEFAULT 'en',
  avatar_url TEXT,
  is_kyc_done BOOLEAN DEFAULT FALSE,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Policies table (insurance policies)
CREATE TABLE IF NOT EXISTS public.policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  policy_number TEXT UNIQUE NOT NULL,
  vehicle_name TEXT NOT NULL,
  vehicle_reg TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('comprehensive', 'third_party')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'lapsed', 'expired')),
  covered TEXT[] DEFAULT '{}',
  not_covered TEXT[] DEFAULT '{}',
  premium_amount DECIMAL(10,2),
  sum_insured DECIMAL(12,2),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Claims table
CREATE TABLE IF NOT EXISTS public.claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  policy_id UUID REFERENCES public.policies(id) ON DELETE SET NULL,
  claim_number TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'ai_review', 'surveyor_scheduled', 'surveyor_done', 'repair_approval', 'approved', 'denied', 'settled')),
  type TEXT NOT NULL CHECK (type IN ('accident', 'theft', 'flood', 'fire')),
  incident_date DATE NOT NULL,
  incident_time TIME,
  location TEXT NOT NULL,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  description TEXT,
  has_injury BOOLEAN DEFAULT FALSE,
  has_third_party BOOLEAN DEFAULT FALSE,
  needs_towing BOOLEAN DEFAULT FALSE,
  selected_garage_id UUID,
  garage_distance_km DECIMAL(6,2),
  estimate_total DECIMAL(12,2),
  payout_amount DECIMAL(12,2),
  denial_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Claim interviews table (AI Q&A)
CREATE TABLE IF NOT EXISTS public.claim_interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID REFERENCES public.claims(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Claim documents table
CREATE TABLE IF NOT EXISTS public.claim_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID REFERENCES public.claims(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL CHECK (doc_type IN ('accident_photos', 'fir', 'rc', 'dl', 'aadhaar', 'pan', 'other')),
  file_url TEXT NOT NULL,
  file_name TEXT,
  file_size INTEGER,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  captured_at TIMESTAMPTZ,
  is_ai_generated BOOLEAN DEFAULT FALSE,
  ai_confidence TEXT CHECK (ai_confidence IN ('low', 'medium', 'high')),
  ai_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Garages table
CREATE TABLE IF NOT EXISTS public.garages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  phone TEXT,
  email TEXT,
  rating DECIMAL(2,1) DEFAULT 4.0,
  is_cashless BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. CREATE INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_claims_user_id ON public.claims(user_id);
CREATE INDEX IF NOT EXISTS idx_claims_status ON public.claims(status);
CREATE INDEX IF NOT EXISTS idx_claims_created_at ON public.claims(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_claim_interviews_claim_id ON public.claim_interviews(claim_id);
CREATE INDEX IF NOT EXISTS idx_claim_documents_claim_id ON public.claim_documents(claim_id);
CREATE INDEX IF NOT EXISTS idx_policies_user_id ON public.policies(user_id);
CREATE INDEX IF NOT EXISTS idx_garages_location ON public.garages(latitude, longitude);

-- ============================================
-- 3. ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garages ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 4. CREATE RLS POLICIES
-- ============================================

-- Users policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;

CREATE POLICY "Users can view their own profile"
ON public.users FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON public.users FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
ON public.users FOR INSERT
WITH CHECK (auth.uid() = id);

-- Policies (insurance) policies
DROP POLICY IF EXISTS "Users can view their own policies" ON public.policies;
DROP POLICY IF EXISTS "Users can insert their own policies" ON public.policies;
DROP POLICY IF EXISTS "Users can update their own policies" ON public.policies;

CREATE POLICY "Users can view their own policies"
ON public.policies FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own policies"
ON public.policies FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own policies"
ON public.policies FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Claims policies
DROP POLICY IF EXISTS "Users can view their own claims" ON public.claims;
DROP POLICY IF EXISTS "Users can insert their own claims" ON public.claims;
DROP POLICY IF EXISTS "Users can update their own claims" ON public.claims;

CREATE POLICY "Users can view their own claims"
ON public.claims FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own claims"
ON public.claims FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own claims"
ON public.claims FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Claim interviews policies
DROP POLICY IF EXISTS "Users can view their own interviews" ON public.claim_interviews;
DROP POLICY IF EXISTS "Users can insert their own interviews" ON public.claim_interviews;

CREATE POLICY "Users can view their own interviews"
ON public.claim_interviews FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own interviews"
ON public.claim_interviews FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Claim documents policies
DROP POLICY IF EXISTS "Users can view their own documents" ON public.claim_documents;
DROP POLICY IF EXISTS "Users can insert their own documents" ON public.claim_documents;
DROP POLICY IF EXISTS "Users can update their own documents" ON public.claim_documents;

CREATE POLICY "Users can view their own documents"
ON public.claim_documents FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own documents"
ON public.claim_documents FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own documents"
ON public.claim_documents FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Garages policies (public read for all authenticated users)
DROP POLICY IF EXISTS "Authenticated users can view garages" ON public.garages;

CREATE POLICY "Authenticated users can view garages"
ON public.garages FOR SELECT
TO authenticated
USING (true);

-- ============================================
-- 5. CREATE STORAGE BUCKET (if not exists)
-- ============================================

-- Note: Run this separately or via Supabase Dashboard > Storage
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('claim-documents', 'claim-documents', true)
-- ON CONFLICT (id) DO NOTHING;

-- ============================================
-- 6. GRANT PERMISSIONS
-- ============================================

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================
-- 7. CREATE UPDATED_AT TRIGGER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON public.users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_policies_updated_at ON public.policies;
CREATE TRIGGER update_policies_updated_at
BEFORE UPDATE ON public.policies
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_claims_updated_at ON public.claims;
CREATE TRIGGER update_claims_updated_at
BEFORE UPDATE ON public.claims
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_garages_updated_at ON public.garages;
CREATE TRIGGER update_garages_updated_at
BEFORE UPDATE ON public.garages
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 8. INSERT SAMPLE GARAGES (Optional)
-- ============================================

INSERT INTO public.garages (name, address, city, latitude, longitude, phone, rating, is_cashless)
VALUES
  ('AutoCare Service Center', 'Andheri West, Mumbai', 'Mumbai', 19.1136, 72.8697, '+91-22-12345678', 4.5, true),
  ('Premium Motors', 'Bandra East, Mumbai', 'Mumbai', 19.0596, 72.8656, '+91-22-23456789', 4.7, true),
  ('City Garage', 'Powai, Mumbai', 'Mumbai', 19.1176, 72.9060, '+91-22-34567890', 4.2, false),
  ('Express Auto Repair', 'Goregaon West, Mumbai', 'Mumbai', 19.1663, 72.8526, '+91-22-45678901', 4.4, true),
  ('Quick Fix Motors', 'Malad West, Mumbai', 'Mumbai', 19.1864, 72.8493, '+91-22-56789012', 4.3, false)
ON CONFLICT DO NOTHING;

-- ============================================
-- 9. VERIFY SETUP
-- ============================================

SELECT 'Database schema created successfully!' as status;

-- Check tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'policies', 'claims', 'claim_interviews', 'claim_documents', 'garages')
ORDER BY table_name;

-- Check RLS policies
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
