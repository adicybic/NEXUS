-- Remove policy_id foreign key constraint from claims table
-- (policies live in company DB, not platform DB)

ALTER TABLE public.claims DROP CONSTRAINT IF EXISTS claims_policy_id_fkey;

-- Also store policy_number as text instead for reference
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS policy_number TEXT;

-- Verify
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'claims' AND table_schema = 'public'
ORDER BY ordinal_position;
