-- STEP 4: Auto-link trigger
-- When user signs up via OTP or Google:
-- 1. Check if their email exists in policy_holders
-- 2. If yes → create profile with their policy data + mark phone_verified
-- 3. If no → create basic profile (company user)

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  holder RECORD;
BEGIN
  -- Check if this email belongs to a policy holder
  SELECT * INTO holder
  FROM public.policy_holders
  WHERE email = NEW.email
  LIMIT 1;

  IF holder.id IS NOT NULL THEN
    -- Policy holder verified — create full profile
    INSERT INTO public.profiles (
      id, full_name, email, phone,
      role, is_kyc_done, phone_verified, policy_holder_id
    ) VALUES (
      NEW.id,
      holder.full_name,
      holder.email,
      holder.phone_number,
      'user',
      TRUE,
      TRUE,
      holder.id
    )
    ON CONFLICT (id) DO UPDATE SET
      full_name        = holder.full_name,
      phone            = holder.phone_number,
      phone_verified   = TRUE,
      policy_holder_id = holder.id,
      updated_at       = NOW();

    -- Link auth user back to policy_holder row
    UPDATE public.policy_holders
    SET
      auth_user_id      = NEW.id,
      phone_verified    = TRUE,
      phone_verified_at = NOW(),
      updated_at        = NOW()
    WHERE id = holder.id;

  ELSE
    -- Company user or unknown — basic profile
    INSERT INTO public.profiles (id, full_name, email, role, is_kyc_done)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
      FALSE
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach trigger to auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill existing auth users
INSERT INTO public.profiles (id, full_name, email, role, is_kyc_done)
SELECT
  id,
  COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1)),
  email,
  COALESCE(raw_user_meta_data->>'role', 'user'),
  FALSE
FROM auth.users
ON CONFLICT (id) DO NOTHING;

SELECT 'Step 4 done' AS status;
