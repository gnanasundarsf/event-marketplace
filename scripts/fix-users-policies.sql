-- scripts/fix-users-policies.sql
-- Safe, conservative policy updates to avoid cross-table RLS recursion.
-- Review before running. Recommended: run the listing query first to inspect current policies.

BEGIN;

-- 1) Add an is_admin flag to users so admin checks don't require cross-table queries
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS is_admin boolean DEFAULT false;

-- 2) Replace users SELECT/UPDATE policies with simple, same-table checks
DROP POLICY IF EXISTS users_select_owner_or_admin ON public.users;
CREATE POLICY users_select_owner_or_admin ON public.users
  FOR SELECT
  USING ( auth.uid() = auth_user_id OR is_admin = true );

DROP POLICY IF EXISTS users_update_owner ON public.users;
CREATE POLICY users_update_owner ON public.users
  FOR UPDATE
  USING ( auth.uid() = auth_user_id )
  WITH CHECK ( auth.uid() = auth_user_id );

-- 3) Ensure admin_users policies are owner-only (do NOT reference users)
DROP POLICY IF EXISTS admin_users_select_self ON public.admin_users;
CREATE POLICY admin_users_select_self ON public.admin_users
  FOR SELECT
  USING ( auth.uid() = auth_user_id );

DROP POLICY IF EXISTS admin_users_update_self ON public.admin_users;
CREATE POLICY admin_users_update_self ON public.admin_users
  FOR UPDATE
  USING ( auth.uid() = auth_user_id )
  WITH CHECK ( auth.uid() = auth_user_id );

-- 4) Replace services policy so it checks user ownership directly.
-- Adjust the comparison if services.user_id stores the app users.id (integer) or auth user id (uuid/string).
-- The codebase indicates services.user_id sometimes stores auth user id; adapt as needed.

-- If services.user_id stores the auth user id (string/uuid):
DROP POLICY IF EXISTS services_owner_policy ON public.services;
CREATE POLICY services_owner_policy ON public.services
  FOR ALL
  USING ( auth.uid() = user_id )
  WITH CHECK ( auth.uid() = user_id );

-- If services.user_id stores the app users.id (integer), comment out the previous block and use this instead:
-- DROP POLICY IF EXISTS services_owner_policy ON public.services;
-- CREATE POLICY services_owner_policy ON public.services
--   FOR ALL
--   USING ( user_id = (
--     SELECT id FROM public.users u WHERE u.auth_user_id = auth.uid()
--   ) )
--   WITH CHECK ( user_id = (
--     SELECT id FROM public.users u WHERE u.auth_user_id = auth.uid()
--   ) );

COMMIT;

-- NOTES:
-- 1) If you maintain admin users, set `is_admin = true` for those entries via a secure server-side process
--    (e.g. with SUPABASE_SERVICE_ROLE_KEY). Avoid updating is_admin from client-side code.
-- 2) BEFORE running: inspect existing policies with the query in docs/FIX_USERS_POLICIES.md
-- 3) If your `services.user_id` is an integer referencing `users.id` instead of the auth uid, uncomment and use
--    the alternative `services_owner_policy` block above that maps auth.uid() to users.id.
