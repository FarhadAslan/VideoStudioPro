-- Video Studio Pro — central account / license control (Supabase).
-- Run this once in the Supabase SQL editor (Dashboard → SQL → New query → paste → Run).
--
-- How it works:
--   * One row per account in `licenses`. You (the owner) control each account from the Supabase
--     dashboard: set status to 'allowed' to let it in, 'blocked' to lock it out, clear device_id
--     to move the account to another computer.
--   * The app only ever uses the public anon key. Row Level Security hides the table from it;
--     the app can reach the data ONLY through the three functions below, so the anon key cannot
--     read e-mails, password hashes or anyone else's row.
--   * Passwords are stored hashed (bcrypt via pgcrypto), never in plain text.

create extension if not exists pgcrypto;

create table if not exists public.licenses (
  id           uuid primary key default gen_random_uuid(),
  email        text unique not null,
  pass_hash    text not null,
  status       text not null default 'pending',   -- pending | allowed | blocked
  device_id    text,                              -- the one computer this account is bound to
  device_label text,                              -- its name, so you recognise it in the dashboard
  token        text,                              -- the current session; cleared to force re-login
  note         text,                              -- free notes for you (name, phone, paid until...)
  created_at   timestamptz default now(),
  last_seen    timestamptz
);

alter table public.licenses enable row level security;
-- No policies on purpose: with RLS on and no policy, the anon key cannot select/insert/update the
-- table directly. Only the SECURITY DEFINER functions below can touch it.

-- 1) Register: anyone may create an account, but it starts 'pending' and cannot open the app until
--    you set it to 'allowed'. Returns {ok, status} or {ok:false, error}.
create or replace function public.vs_register(p_email text, p_pass text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare e text := lower(trim(p_email));
begin
  if e = '' or e !~ '^[a-z0-9._-]{3,32}$' then
    return json_build_object('ok', false, 'error', 'bad_user');
  end if;
  if length(p_pass) < 6 then
    return json_build_object('ok', false, 'error', 'short_pass');
  end if;
  if exists (select 1 from licenses where email = e) then
    return json_build_object('ok', false, 'error', 'exists');
  end if;
  insert into licenses(email, pass_hash, status) values (e, crypt(p_pass, gen_salt('bf')), 'pending');
  return json_build_object('ok', true, 'status', 'pending');
end $$;

-- 2) Login: checks the password, the status and the device. Binds the account to this computer the
--    first time. Returns {ok, token} or {ok:false, error: bad_credentials|pending|blocked|other_device}.
create or replace function public.vs_login(p_email text, p_pass text, p_device text, p_label text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare r public.licenses; t text;
begin
  select * into r from licenses where email = lower(trim(p_email));
  if r.id is null or r.pass_hash <> crypt(p_pass, r.pass_hash) then
    return json_build_object('ok', false, 'error', 'bad_credentials');
  end if;
  if r.status = 'blocked' then return json_build_object('ok', false, 'error', 'blocked'); end if;
  if r.status <> 'allowed' then return json_build_object('ok', false, 'error', 'pending'); end if;
  if r.device_id is null or r.device_id = '' then
    update licenses set device_id = p_device, device_label = p_label where id = r.id;
  elsif r.device_id <> p_device then
    return json_build_object('ok', false, 'error', 'other_device');
  end if;
  t := encode(gen_random_bytes(24), 'hex');
  update licenses set token = t, last_seen = now() where id = r.id;
  return json_build_object('ok', true, 'token', t);
end $$;

-- 3) Check: the app calls this at every launch and every few minutes. If you block the account or
--    clear its token/device, the next check fails and the app locks. Returns {ok} or {ok:false, error}.
create or replace function public.vs_check(p_email text, p_token text, p_device text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare r public.licenses;
begin
  select * into r from licenses where email = lower(trim(p_email));
  if r.id is null or r.token is null or r.token <> p_token then
    return json_build_object('ok', false, 'error', 'session');
  end if;
  if r.device_id <> p_device then return json_build_object('ok', false, 'error', 'other_device'); end if;
  if r.status <> 'allowed' then return json_build_object('ok', false, 'error', r.status); end if;
  update licenses set last_seen = now() where id = r.id;
  return json_build_object('ok', true);
end $$;

-- only these three functions are callable with the public anon key; nothing else is reachable
revoke all on function public.vs_register(text,text) from public, anon;
revoke all on function public.vs_login(text,text,text,text) from public, anon;
revoke all on function public.vs_check(text,text,text) from public, anon;
grant execute on function public.vs_register(text,text) to anon;
grant execute on function public.vs_login(text,text,text,text) to anon;
grant execute on function public.vs_check(text,text,text) to anon;
