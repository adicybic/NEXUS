-- Complete Row-Level Security Setup for Insurance Claim System
-- Run this in Supabase SQL Editor

-- ============================================
-- 1. CLAIMS TABLE
-- ============================================
ALTER TABLE claims ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own claims" ON claims;
DROP POLICY IF EXISTS "Users can insert their own claims" ON claims;
DROP POLICY IF EXISTS "Users can update their own claims" ON claims;

CREATE POLICY "Users can view their own claims"
ON claims FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own claims"
ON claims FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own claims"
ON claims FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- ============================================
-- 2. CLAIM_INTERVIEWS TABLE
-- ============================================
ALTER TABLE claim_interviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own interviews" ON claim_interviews;
DROP POLICY IF EXISTS "Users can insert their own interviews" ON claim_interviews;

CREATE POLICY "Users can view their own interviews"
ON claim_interviews FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own interviews"
ON claim_interviews FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- ============================================
-- 3. CLAIM_DOCUMENTS TABLE
-- ============================================
ALTER TABLE claim_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own documents" ON claim_documents;
DROP POLICY IF EXISTS "Users can insert their own documents" ON claim_documents;
DROP POLICY IF EXISTS "Users can update their own documents" ON claim_documents;

CREATE POLICY "Users can view their own documents"
ON claim_documents FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own documents"
ON claim_documents FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own documents"
ON claim_documents FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- ============================================
-- 4. POLICIES TABLE (User Insurance Policies)
-- ============================================
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own policies" ON policies;
DROP POLICY IF EXISTS "Users can insert their own policies" ON policies;
DROP POLICY IF EXISTS "Users can update their own policies" ON policies;

CREATE POLICY "Users can view their own policies"
ON policies FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own policies"
ON policies FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own policies"
ON policies FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- ============================================
-- 5. GARAGES TABLE (Public Read Access)
-- ============================================
ALTER TABLE garages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view garages" ON garages;

CREATE POLICY "Anyone can view garages"
ON garages FOR SELECT
TO authenticated
USING (true);

-- ============================================
-- 6. USERS TABLE (if exists)
-- ============================================
-- Uncomment if you have a users table
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- 
-- DROP POLICY IF EXISTS "Users can view their own profile" ON users;
-- DROP POLICY IF EXISTS "Users can update their own profile" ON users;
-- 
-- CREATE POLICY "Users can view their own profile"
-- ON users FOR SELECT
-- USING (auth.uid() = id);
-- 
-- CREATE POLICY "Users can update their own profile"
-- ON users FOR UPDATE
-- USING (auth.uid() = id)
-- WITH CHECK (auth.uid() = id);

-- ============================================
-- STORAGE BUCKET POLICIES
-- ============================================

-- Policy for claim-documents bucket
-- Run this separately in Supabase Storage settings or via SQL:

-- Allow authenticated users to upload their own documents
INSERT INTO storage.policies (name, bucket_id, definition)
VALUES (
  'Users can upload their own claim documents',
  'claim-documents',
  '(bucket_id = ''claim-documents''::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid)'
)
ON CONFLICT DO NOTHING;

-- Allow authenticated users to view their own documents
INSERT INTO storage.policies (name, bucket_id, definition)
VALUES (
  'Users can view their own claim documents',
  'claim-documents',
  '(bucket_id = ''claim-documents''::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid)'
)
ON CONFLICT DO NOTHING;

-- Allow public access to claim documents (if needed for sharing)
-- Uncomment if you want documents to be publicly accessible
-- INSERT INTO storage.policies (name, bucket_id, definition)
-- VALUES (
--   'Public can view claim documents',
--   'claim-documents',
--   '(bucket_id = ''claim-documents''::text)'
-- )
-- ON CONFLICT DO NOTHING;

-- ============================================
-- VERIFY ALL POLICIES
-- ============================================
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  roles, 
  cmd, 
  qual, 
  with_check
FROM pg_policies
WHERE tablename IN ('claims', 'claim_interviews', 'claim_documents', 'policies', 'garages')
ORDER BY tablename, policyname;

-- ============================================
-- GRANT PERMISSIONS (if needed)
-- ============================================
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
SELECT 'RLS policies successfully configured!' as status;
