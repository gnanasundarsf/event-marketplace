Fixing infinite recursion in RLS policies for `users`

This document explains how to inspect and apply the conservative policy fixes included in `scripts/fix-users-policies.sql`.

1) Inspect current policies

Run this SQL in Supabase SQL editor to list policies for relevant tables:

```sql
SELECT
  n.nspname AS schema,
  c.relname AS table_name,
  p.polname AS policy_name,
  p.polcmd AS command,
  pg_get_expr(p.polqual, p.polrelid) AS using_expr,
  pg_get_expr(p.polwithcheck, p.polrelid) AS with_check_expr
FROM pg_policy p
JOIN pg_class c ON p.polrelid = c.oid
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE n.nspname = 'public'
  AND c.relname IN ('users','admin_users','services','provider_profiles','categories');
```

Paste the output here if you want me to analyze it before applying changes.

2) Run the conservative fix

Option A - Supabase Dashboard
- Open your Supabase project -> Database -> SQL editor
- Paste the contents of `scripts/fix-users-policies.sql` and run it

Option B - supabase CLI (local)
- Ensure you are logged into supabase CLI and connected to the project
- Run:

```powershell
supabase db query < .\scripts\fix-users-policies.sql
```

3) Post-apply steps
- Verify policies with the listing query from step 1.
- For admin access, set `is_admin` on the `users` table for known admin accounts using a service-role operation.
- Test the app: visit the My Services page and confirm the recursion error is gone. Keep the page fallback active until confirmed.

4) If `services.user_id` uses numeric `users.id`
- If the `services.user_id` column stores the app `users.id` (integer) not the auth uid, edit the `scripts/fix-users-policies.sql` to use the alternative `services` policy (uncomment the block) before running.

5) Want me to apply it via MCP? Provide one of these:
- Paste the output of the policy listing query from Step 1 and I will craft a minimal patch, or
- Tell me to add an admin API endpoint in the repo that runs `scripts/fix-users-policies.sql` using `SUPABASE_SERVICE_ROLE_KEY` (I can add the code; you must POST to it locally/securely to apply changes).

If you want me to add the admin endpoint now, reply 'Add admin endpoint' and I will create it and show how to call it.