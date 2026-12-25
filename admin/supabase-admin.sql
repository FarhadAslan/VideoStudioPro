-- Video Studio Pro — admin-only database functions for the Vercel admin panel.
-- Run once in the Supabase SQL editor, AFTER supabase/schema.sql.
-- These are granted to service_role only (never anon), so only the admin panel's serverless API
-- (which holds the secret key as a Vercel env var) can call them. The app's public key cannot.

-- create an account with a hashed password (default status allowed)
create or replace function public.vs_admin_create(p_email text, p_pass text, p_status text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare e text := lower(trim(p_email));
begin
  if e = '' or e !~ '^[a-z0-9._-]{3,32}$' then return json_build_object('ok', false, 'error', 'bad_user'); end if;
  if length(p_pass) < 6 then return json_build_object('ok', false, 'error', 'short_pass'); end if;
  if exists (select 1 from licenses where email = e) then return json_build_object('ok', false, 'error', 'exists'); end if;
  insert into licenses(email, pass_hash, status) values (e, crypt(p_pass, gen_salt('bf')), coalesce(nullif(p_status, ''), 'allowed'));
  return json_build_object('ok', true);
end $$;

-- set a new password for an account (and drop its session so it must log in again)
create or replace function public.vs_admin_setpass(p_email text, p_pass text)
returns json language plpgsql security definer set search_path = public, extensions as $$
begin
  if length(p_pass) < 6 then return json_build_object('ok', false, 'error', 'short_pass'); end if;
  update licenses set pass_hash = crypt(p_pass, gen_salt('bf')), token = null where email = lower(trim(p_email));
  return json_build_object('ok', found);
end $$;

revoke all on function public.vs_admin_create(text,text,text) from public, anon;
revoke all on function public.vs_admin_setpass(text,text) from public, anon;
grant execute on function public.vs_admin_create(text,text,text) to service_role;
grant execute on function public.vs_admin_setpass(text,text) to service_role;
