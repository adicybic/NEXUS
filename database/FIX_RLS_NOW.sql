-- STEP 1: Disable RLS temporarily to check
ALTER TABLE public.claims DISABLE ROW LEVEL SECURITY;

-- STEP 2: Drop ALL existing policies on claims
DO $$ 
DECLARE 
  pol RECORD;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'claims' AND schemaname = 'public'
  LOOP
    EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON public.claims';
  END LOOP;
END $$;

-- STEP 3: Re-enable RLS
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

-- STEP 4: Create ONE simple policy that allows everything for authenticated users
CREATE POLICY "allow_all_authenticated"
ON public.claims
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- STEP 5: Same for claim_interviews
ALTER TABLE public.claim_interviews DISABLE ROW LEVEL SECURITY;
DO $$ 
DECLARE pol RECORD;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'claim_interviews' AND schemaname = 'public'
  LOOP EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON public.claim_interviews'; END LOOP;
END $$;
ALTER TABLE public.claim_interviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_all_authenticated" ON public.claim_interviews FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- STEP 6: Same for claim_documents
ALTER TABLE public.claim_documents DISABLE ROW LEVEL SECURITY;
DO $$ 
DECLARE pol RECORD;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'claim_documents' AND schemaname = 'public'
  LOOP EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON public.claim_documents'; END LOOP;
END $$;
ALTER TABLE public.claim_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_all_authenticated" ON public.claim_documents FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- STEP 7: Garages - public read
ALTER TABLE public.garages DISABLE ROW LEVEL SECURITY;
DO $$ 
DECLARE pol RECORD;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'garages' AND schemaname = 'public'
  LOOP EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON public.garages'; END LOOP;
END $$;
ALTER TABLE public.garages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_all_authenticated" ON public.garages FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- VERIFY
SELECT tablename, policyname, cmd, roles 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename;
