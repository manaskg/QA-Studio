-- QA Data Studio — Global PAN Uniqueness & Per-User History Migration
-- Run this script once in Supabase Dashboard -> SQL Editor -> New Query

create extension if not exists pgcrypto;

create table if not exists public.generated_pans (
  id uuid primary key default gen_random_uuid(),
  pan_number text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  note text not null default '',
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint generated_pans_format_chk check (
    pan_number ~ '^[A-Z]{3}P[A-Z][0-9]{4}[A-Z]$'
    and substring(pan_number from 6 for 4) <> '0000'
  )
);

create index if not exists idx_generated_pans_user_created
  on public.generated_pans (user_id, created_at desc);

create or replace function public.handle_generated_pans_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_generated_pans_updated_at on public.generated_pans;
create trigger trg_generated_pans_updated_at
  before update on public.generated_pans
  for each row
  execute function public.handle_generated_pans_updated_at();

create or replace function public.prevent_pan_identity_mutation()
returns trigger
language plpgsql
as $$
begin
  if new.id <> old.id then
    raise exception 'id is immutable';
  end if;
  if new.pan_number <> old.pan_number then
    raise exception 'pan_number is immutable once reserved';
  end if;
  if new.user_id <> old.user_id then
    raise exception 'user_id cannot be reassigned';
  end if;
  if new.created_at <> old.created_at then
    raise exception 'created_at is immutable';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_pan_identity_mutation on public.generated_pans;
create trigger trg_prevent_pan_identity_mutation
  before update on public.generated_pans
  for each row
  execute function public.prevent_pan_identity_mutation();

alter table public.generated_pans enable row level security;

-- Explicit table privileges (required in PostgreSQL/Supabase alongside RLS policies)
grant usage on schema public to authenticated;
revoke all on public.generated_pans from public;
revoke all on public.generated_pans from anon;
grant select, update on public.generated_pans to authenticated;

drop policy if exists "Users can view their own generated PANs" on public.generated_pans;
create policy "Users can view their own generated PANs"
  on public.generated_pans
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can update notes or archive their own PANs" on public.generated_pans;
create policy "Users can update notes or archive their own PANs"
  on public.generated_pans
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Atomic PAN reservation: guarantees zero duplicates across all users & concurrent clicks
create or replace function public.generate_unique_pan(
  p_fifth_char text default null,
  p_note text default ''
)
returns public.generated_pans
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_letters constant text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  v_fifth text;
  v_candidate text;
  v_digits text;
  v_attempt integer := 0;
  v_inserted public.generated_pans;
begin
  if v_user_id is null then
    raise exception 'Authentication required to generate a PAN'
      using errcode = '42501';
  end if;

  if p_fifth_char is not null and btrim(p_fifth_char) <> '' then
    v_fifth := upper(btrim(p_fifth_char));
    if v_fifth !~ '^[A-Z]$' then
      raise exception 'Fifth PAN character must be a single letter A-Z'
        using errcode = '22023';
    end if;
  end if;

  while v_attempt < 60 loop
    v_attempt := v_attempt + 1;

    if v_fifth is null then
      v_fifth := substr(v_letters, 1 + floor(random() * 26)::int, 1);
    end if;

    v_digits := lpad((1 + floor(random() * 9999))::int::text, 4, '0');

    v_candidate :=
      substr(v_letters, 1 + floor(random() * 26)::int, 1) ||
      substr(v_letters, 1 + floor(random() * 26)::int, 1) ||
      substr(v_letters, 1 + floor(random() * 26)::int, 1) ||
      'P' ||
      v_fifth ||
      v_digits ||
      substr(v_letters, 1 + floor(random() * 26)::int, 1);

    insert into public.generated_pans (pan_number, user_id, note)
    values (v_candidate, v_user_id, coalesce(p_note, ''))
    on conflict (pan_number) do nothing
    returning * into v_inserted;

    if v_inserted.id is not null then
      return v_inserted;
    end if;

    if p_fifth_char is null or btrim(p_fifth_char) = '' then
      v_fifth := null;
    end if;
  end loop;

  raise exception 'Unable to reserve a unique PAN after 60 attempts';
end;
$$;

revoke all on function public.generate_unique_pan(text, text) from public;
revoke all on function public.generate_unique_pan(text, text) from anon;
grant execute on function public.generate_unique_pan(text, text) to authenticated;
