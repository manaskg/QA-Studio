-- Quick fix for existing database: grants SELECT and UPDATE to signed-in users
-- (RLS policies restrict access to each user's own rows only)

grant usage on schema public to authenticated;
revoke all on public.generated_pans from public;
revoke all on public.generated_pans from anon;
grant select, update on public.generated_pans to authenticated;

revoke all on function public.generate_unique_pan(text, text) from public;
revoke all on function public.generate_unique_pan(text, text) from anon;
grant execute on function public.generate_unique_pan(text, text) to authenticated;
