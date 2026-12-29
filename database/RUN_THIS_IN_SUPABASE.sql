-- ============================================
-- EXACT SCHEMA MATCHING THE CODEBASE
-- Run this in PRIMARY Supabase project SQL Editor
-- Project: eabsotqebsmqtokevwib
-- ============================================

-- ============================================
-- TABLE 1: profiles (extends auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'company')),
  is_kyc_done BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE 2: policies (platform fallback)
-- ============================================
CREATE TABLE IF NOT EXISTS public.policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  policy_number TEXT UNIQUE NOT NULL,
  vehicle_name TEXT NOT NULL,
  vehicle_reg TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('comprehensive', 'third_party')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'lapsed', 'expired')),
  covered TEXT[] DEFAULT '{}',
  not_covered TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE 3: claims (core table)
-- ============================================
CREATE TABLE IF NOT EXISTS public.claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  policy_id UUID REFERENCES public.policies(id) ON DELETE SET NULL,
  claim_number TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'submitted' CHECK (status IN (
    'draft','submitted','ai_review','surveyor_scheduled',
    'surveyor_done','repair_approval','approved','denied','settled'
  )),
  type TEXT NOT NULL CHECK (type IN ('accident','theft','flood','fire')),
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

-- ============================================
-- TABLE 4: claim_interviews
-- ============================================
CREATE TABLE IF NOT EXISTS public.claim_interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID REFERENCES public.claims(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE 5: claim_documents
-- ============================================
CREATE TABLE IF NOT EXISTS public.claim_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID REFERENCES public.claims(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL,
  file_url TEXT NOT NULL,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  captured_at TIMESTAMPTZ,
  is_ai_generated BOOLEAN DEFAULT FALSE,
  ai_confidence TEXT DEFAULT 'medium',
  ai_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE 6: garages
-- ============================================
CREATE TABLE IF NOT EXISTS public.garages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  phone TEXT,
  rating DECIMAL(2,1) DEFAULT 4.0,
  is_cashless BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garages ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================

-- profiles
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update" ON public.profiles;
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- policies
DROP POLICY IF EXISTS "policies_select" ON public.policies;
DROP POLICY IF EXISTS "policies_insert" ON public.policies;
DROP POLICY IF EXISTS "policies_update" ON public.policies;
CREATE POLICY "policies_select" ON public.policies FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "policies_insert" ON public.policies FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "policies_update" ON public.policies FOR UPDATE USING (auth.uid() = user_id);

-- claims
DROP POLICY IF EXISTS "claims_select" ON public.claims;
DROP POLICY IF EXISTS "claims_insert" ON public.claims;
DROP POLICY IF EXISTS "claims_update" ON public.claims;
CREATE POLICY "claims_select" ON public.claims FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "claims_insert" ON public.claims FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "claims_update" ON public.claims FOR UPDATE USING (auth.uid() = user_id);

-- claim_interviews
DROP POLICY IF EXISTS "interviews_select" ON public.claim_interviews;
DROP POLICY IF EXISTS "interviews_insert" ON public.claim_interviews;
CREATE POLICY "interviews_select" ON public.claim_interviews FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "interviews_insert" ON public.claim_interviews FOR INSERT WITH CHECK (auth.uid() = user_id);

-- claim_documents
DROP POLICY IF EXISTS "documents_select" ON public.claim_documents;
DROP POLICY IF EXISTS "documents_insert" ON public.claim_documents;
CREATE POLICY "documents_select" ON public.claim_documents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "documents_insert" ON public.claim_documents FOR INSERT WITH CHECK (auth.uid() = user_id);

-- garages (public read)
DROP POLICY IF EXISTS "garages_select" ON public.garages;
CREATE POLICY "garages_select" ON public.garages FOR SELECT TO authenticated USING (true);

-- ============================================
-- STORAGE BUCKET
-- ============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('claim-documents', 'claim-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "storage_insert" ON storage.objects;
DROP POLICY IF EXISTS "storage_select" ON storage.objects;
DROP POLICY IF EXISTS "storage_update" ON storage.objects;

CREATE POLICY "storage_insert" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'claim-documents');

CREATE POLICY "storage_select" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'claim-documents');

CREATE POLICY "storage_update" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'claim-documents');

-- ============================================
-- SAMPLE GARAGES DATA
-- ============================================
INSERT INTO public.garages (name, address, city, latitude, longitude, phone, rating, is_cashless) VALUES
  ('AutoCare Service Center', 'Andheri West', 'Mumbai', 19.1136, 72.8697, '+91-22-11111111', 4.5, true),
  ('Premium Motors Garage', 'Bandra East', 'Mumbai', 19.0596, 72.8656, '+91-22-22222222', 4.7, true),
  ('City Auto Repair', 'Powai', 'Mumbai', 19.1176, 72.9060, '+91-22-33333333', 4.2, false),
  ('Express Auto Works', 'Goregaon West', 'Mumbai', 19.1663, 72.8526, '+91-22-44444444', 4.4, true),
  ('Quick Fix Motors', 'Malad West', 'Mumbai', 19.1864, 72.8493, '+91-22-55555555', 4.3, false),
  ('Star Garage', 'Thane West', 'Thane', 19.2183, 72.9781, '+91-22-66666666', 4.6, true),
  ('Royal Auto Service', 'Navi Mumbai', 'Navi Mumbai', 19.0330, 73.0297, '+91-22-77777777', 4.1, false),
  ('Speedy Repairs', 'Borivali West', 'Mumbai', 19.2307, 72.8567, '+91-22-88888888', 4.3, true)
ON CONFLICT DO NOTHING;

-- ============================================
-- VERIFY
-- ============================================
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('profiles','policies','claims','claim_interviews','claim_documents','garages')
ORDER BY table_name;
