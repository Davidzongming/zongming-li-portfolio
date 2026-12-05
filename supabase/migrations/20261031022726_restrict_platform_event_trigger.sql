-- Supabase may install this postgres-owned event trigger in public.
-- Visitors never need EXECUTE; leave the trigger and its owner unchanged.
-- Older/new local databases may not have this platform helper.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;

notify pgrst, 'reload schema';
