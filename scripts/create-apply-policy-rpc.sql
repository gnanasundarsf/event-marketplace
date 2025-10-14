-- scripts/create-apply-policy-rpc.sql
-- Creates a SECURITY DEFINER function that applies the conservative RLS policy fixes.
-- Run this once in Supabase SQL editor as a project admin.

-- IMPORTANT: review this script before running. It will ALTER TABLE and CREATE/DROP policies.

BEGIN;

-- Create the function
CREATE OR REPLACE FUNCTION public.apply_policy_fix()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- 1) Add is_admin flag to users
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'is_admin') THEN
    EXECUTE 'ALTER TABLE public.users ADD COLUMN is_admin boolean DEFAULT false';
  END IF;

  -- 2) Replace users SELECT/UPDATE policies with simple, same-table checks
  EXECUTE 'DROP POLICY IF EXISTS users_select_owner_or_admin ON public.users';
  EXECUTE 'CREATE POLICY users_select_owner_or_admin ON public.users FOR SELECT USING ( auth.uid() = auth_user_id OR is_admin = true )';

  EXECUTE 'DROP POLICY IF EXISTS users_update_owner ON public.users';
  EXECUTE 'CREATE POLICY users_update_owner ON public.users FOR UPDATE USING ( auth.uid() = auth_user_id ) WITH CHECK ( auth.uid() = auth_user_id )';

  -- 3) Ensure admin_users policies are owner-only
  EXECUTE 'DROP POLICY IF EXISTS admin_users_select_self ON public.admin_users';
  EXECUTE 'CREATE POLICY admin_users_select_self ON public.admin_users FOR SELECT USING ( auth.uid() = auth_user_id )';

  EXECUTE 'DROP POLICY IF EXISTS admin_users_update_self ON public.admin_users';
  EXECUTE 'CREATE POLICY admin_users_update_self ON public.admin_users FOR UPDATE USING ( auth.uid() = auth_user_id ) WITH CHECK ( auth.uid() = auth_user_id )';

  -- 4) Replace services policy so it checks user ownership directly (auth uid stored in user_id)
  EXECUTE 'DROP POLICY IF EXISTS services_owner_policy ON public.services';
  EXECUTE 'CREATE POLICY services_owner_policy ON public.services FOR ALL USING ( auth.uid() = user_id ) WITH CHECK ( auth.uid() = user_id )';

  RETURN 'ok';
END;
$$;

COMMIT;

-- After running this SQL, you can call the RPC via the Supabase client or via the admin API endpoint
-- using the service role key. Example to invoke once via SQL editor:
-- SELECT public.apply_policy_fix();
