-- Fix Row-Level Security Policies for Claims Table
-- Run this in Supabase SQL Editor

-- Enable RLS on claims table (if not already enabled)
ALTER TABLE claims ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own claims" ON claims;
DROP POLICY IF EXISTS "Users can insert their own claims" ON claims;
DROP POLICY IF EXISTS "Users can update their own claims" ON claims;
DROP POLICY IF EXISTS "Users can delete their own claims" ON claims;

-- Policy 1: Users can view their own claims
CREATE POLICY "Users can view their own claims"
ON claims
FOR SELECT
USING (auth.uid() = user_id);

-- Policy 2: Users can insert their own claims
CREATE POLICY "Users can insert their own claims"
ON claims
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy 3: Users can update their own claims
CREATE POLICY "Users can update their own claims"
ON claims
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Policy 4: Users can delete their own claims (optional)
CREATE POLICY "Users can delete their own claims"
ON claims
FOR DELETE
USING (auth.uid() = user_id);

-- Verify policies are created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'claims';
