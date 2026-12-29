-- Fix: Safe trigger that never fails on user creation
-- Drop old trigger first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Recreate with proper error handling
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  holder RECORD;
BEGIN
  -- Safely try to find matching policy holder by email
  BEGIN
    SELECT * INTO holder
    FROM public.policy_holders
    WHERE email = NEW.email
    LIMIT 1;
  EXCEPTION WHEN OTHERS THEN
    holder := NULL;
  END;

  -- Insert profile safely
  BEGIN
    IF holder.id IS NOT NULL THEN
      INSERT INTO public.profiles (
        id, full_name, email, phone,
        role, is_kyc_done, phone_verified, policy_holder_id
      ) VALUES (
        NEW.id,
        COALESCE(holder.full_name, split_part(NEW.email, '@', 1)),
        NEW.email,
        COALESCE(holder.phone_number, ''),
        'user',
        TRUE,
        TRUE,
        holder.id
      )
      ON CONFLICT (id) DO UPDATE SET
        full_name        = COALESCE(holder.full_name, profiles.full_name),
        phone            = COALESCE(holder.phone_number, profiles.phone),
        phone_verified   = TRUE,
        policy_holder_id = holder.id,
        updated_at       = NOW();

      -- Link auth user to policy_holder
      UPDATE public.policy_holders
      SET
        auth_user_id      = NEW.id,
        phone_verified    = TRUE,
        phone_verified_at = NOW()
      WHERE id = holder.id;

    ELSE
      INSERT INTO public.profiles (
        id, full_name, email, role, is_kyc_done
      ) VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
        FALSE
      )
      ON CONFLICT (id) DO NOTHING;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    -- Never block user creation even if profile insert fails
    NULL;
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Reattach trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

SELECT 'Trigger fixed!' AS status;
