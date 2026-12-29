-- Fix: Allow anon key to read policy_holders (needed for phone lookup before login)
ALTER TABLE public.policy_holders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ph_anon_select" ON public.policy_holders;
DROP POLICY IF EXISTS "ph_auth_select" ON public.policy_holders;
DROP POLICY IF EXISTS "ph_insert" ON public.policy_holders;
DROP POLICY IF EXISTS "ph_update" ON public.policy_holders;

-- Anon can SELECT (phone lookup before login)
CREATE POLICY "ph_anon_select" ON public.policy_holders
  FOR SELECT TO anon USING (true);

-- Authenticated can SELECT (view own policy)
CREATE POLICY "ph_auth_select" ON public.policy_holders
  FOR SELECT TO authenticated USING (true);

-- Authenticated can INSERT/UPDATE (company adding holders)
CREATE POLICY "ph_insert" ON public.policy_holders
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "ph_update" ON public.policy_holders
  FOR UPDATE TO authenticated USING (true);

SELECT 'policy_holders RLS fixed' AS status;
