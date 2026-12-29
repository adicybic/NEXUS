-- STEP 5a: Add missing columns to policy_holders
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS vehicle_make  TEXT;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS vehicle_model TEXT;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS vehicle_year  INTEGER;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS vehicle_color TEXT;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS vehicle_type  TEXT DEFAULT 'car';
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS covered       TEXT[] DEFAULT ARRAY['Accident damage','Theft','Natural calamity','Fire','Third party liability'];
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS not_covered   TEXT[] DEFAULT ARRAY['Drunk driving','Expired license','Intentional damage'];
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS gender        TEXT;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS address       TEXT;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS city          TEXT;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS state         TEXT;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS pincode       TEXT;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS policy_start_date DATE;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS policy_end_date   DATE;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS sum_insured        DECIMAL(12,2);
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS premium_amount     DECIMAL(10,2);
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS auth_user_id       UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS phone_verified     BOOLEAN DEFAULT FALSE;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS phone_verified_at  TIMESTAMPTZ;
ALTER TABLE public.policy_holders ADD COLUMN IF NOT EXISTS company_id         UUID;

SELECT 'Step 5a done - columns added' AS status;
SELECT column_name FROM information_schema.columns WHERE table_name = 'policy_holders' ORDER BY ordinal_position;
