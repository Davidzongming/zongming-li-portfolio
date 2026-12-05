-- Run only in the dedicated portfolio project. No changes to unrelated schemas/tables.
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public, anon, authenticated;

create table portfolio_private.admin (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id),
  email text not null
);
create table portfolio_private.content (
  singleton boolean primary key default true check (singleton),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
create table portfolio_private.history (
  revision bigint primary key,
  data jsonb not null,
  saved_at timestamptz not null,
  archived_at timestamptz not null default now()
);
alter table portfolio_private.admin enable row level security;
alter table portfolio_private.content enable row level security;
alter table portfolio_private.history enable row level security;
revoke all on all tables in schema portfolio_private from public, anon, authenticated;

create function portfolio_private.require_admin()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from portfolio_private.admin a join auth.users u on u.id = a.user_id
    where a.singleton and u.id = (select auth.uid())
      and lower(u.email) = lower(a.email) and u.email_confirmed_at is not null
      and (u.banned_until is null or u.banned_until < now())
  ) then
    raise exception 'Administrator required' using errcode = '42501';
  end if;
end;
$$;
revoke all on function portfolio_private.require_admin() from public, anon, authenticated;

-- Use invoker wrappers in the exposed schema; the private helpers check identity.
-- PUBLIC SELECT is deliberately limited to the published JSON, never history or auth data.
create function portfolio_private.read_content()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('content', c.data, 'revision', c.revision::text, 'updatedAt', c.updated_at)
  from portfolio_private.content c where c.singleton;
$$;
revoke all on function portfolio_private.read_content() from public;

-- Database-side structural validation also applies when an administrator calls RPC directly.
create function portfolio_private.validate_content(d jsonb, previous jsonb)
returns void language plpgsql set search_path = '' as $$
declare p jsonb; ed jsonb; item jsonb; grp jsonb; v jsonb; key text; ids text[] := '{}';
begin
  if d is null or jsonb_typeof(d) <> 'object' or octet_length(d::text) > 262144
    or not (d ?& array['profile','experience','skills'])
    or jsonb_typeof(d->'profile') <> 'object'
    or jsonb_typeof(d->'experience') <> 'array' or jsonb_typeof(d->'skills') <> 'array'
    then raise exception 'Invalid content' using errcode = '22023'; end if;
  p := d->'profile'; ed := p->'education';
  if jsonb_typeof(ed) is distinct from 'object'
    or (p->>'resumePath') is distinct from (previous#>>'{profile,resumePath}')
    or (p->>'resumeViewerPath') is distinct from (previous#>>'{profile,resumeViewerPath}')
    then raise exception 'Invalid profile' using errcode = '22023'; end if;
  foreach key in array array['name','headline','email','github','introduction','location'] loop
    if jsonb_typeof(p->key) is distinct from 'string' or length(p->>key) > 5000 then
      raise exception 'Invalid profile text' using errcode = '22023'; end if;
  end loop;
  if length(trim(p->>'name')) = 0 or length(trim(p->>'headline')) = 0
    or p->>'email' !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or p->>'github' !~ '^https?://[^[:space:]]+'
    or (p->>'linkedin' is not null and p->>'linkedin' !~ '^https?://[^[:space:]]+') then
    raise exception 'Invalid profile links' using errcode = '22023'; end if;
  foreach key in array array['school','degree','graduation','gpa'] loop
    if jsonb_typeof(ed->key) is distinct from 'string' or length(ed->>key) > 5000 then
      raise exception 'Invalid education text' using errcode = '22023'; end if;
  end loop;
  if length(trim(ed->>'school')) = 0 or length(trim(ed->>'degree')) = 0
    or jsonb_typeof(ed->'coursework') is distinct from 'array' then
    raise exception 'Invalid education' using errcode = '22023'; end if;
  if jsonb_array_length(ed->'coursework') > 50 then raise exception 'Too many courses' using errcode = '22023'; end if;
  for v in select value from jsonb_array_elements(ed->'coursework') loop
    if jsonb_typeof(v) <> 'string' or length(trim(v#>>'{}')) = 0 or length(v#>>'{}') > 5000 then
      raise exception 'Invalid course' using errcode = '22023'; end if;
  end loop;
  if jsonb_array_length(d->'experience') > 30 or jsonb_array_length(d->'skills') > 20 then
    raise exception 'Too many groups' using errcode = '22023'; end if;
  for item in select value from jsonb_array_elements(d->'experience') loop
    if jsonb_typeof(item) <> 'object' or coalesce(item->>'id','') !~ '^[a-z][a-z0-9-]{0,79}$' or (item->>'id') = any(ids) then
      raise exception 'Invalid experience ID' using errcode = '22023'; end if;
    ids := array_append(ids, item->>'id');
    foreach key in array array['company','role','dates','summary'] loop
      if jsonb_typeof(item->key) is distinct from 'string' or length(item->>key) > 5000 or (key <> 'summary' and length(trim(item->>key)) = 0) then
        raise exception 'Invalid experience text' using errcode = '22023'; end if;
    end loop;
    foreach key in array array['bullets','stack','categories'] loop
      if jsonb_typeof(item->key) is distinct from 'array' then raise exception 'Invalid experience list' using errcode = '22023'; end if;
      if jsonb_array_length(item->key) > 50 then raise exception 'Too many items' using errcode = '22023'; end if;
      for v in select value from jsonb_array_elements(item->key) loop
        if jsonb_typeof(v) <> 'string' or length(trim(v#>>'{}')) = 0 or length(v#>>'{}') > 5000 then
          raise exception 'Invalid experience list text' using errcode = '22023'; end if;
      end loop;
    end loop;
  end loop;
  for grp in select value from jsonb_array_elements(d->'skills') loop
    if jsonb_typeof(grp) <> 'array' then raise exception 'Invalid skills' using errcode = '22023'; end if;
    if jsonb_array_length(grp) <> 3 or jsonb_typeof(grp->0) <> 'string' or jsonb_typeof(grp->1) <> 'string' or jsonb_typeof(grp->2) <> 'array' then
      raise exception 'Invalid skills group' using errcode = '22023'; end if;
    if jsonb_array_length(grp->2) > 80 then raise exception 'Too many skills' using errcode = '22023'; end if;
    for v in select value from jsonb_array_elements(grp->2) loop
      if jsonb_typeof(v) <> 'string' or length(trim(v#>>'{}')) = 0 or length(v#>>'{}') > 5000 then
        raise exception 'Invalid skill text' using errcode = '22023'; end if;
    end loop;
  end loop;
end;
$$;
revoke all on function portfolio_private.validate_content(jsonb,jsonb) from public, anon, authenticated;

create function portfolio_private.save_content(new_content jsonb, expected_revision text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare current_row portfolio_private.content%rowtype;
begin
  perform portfolio_private.require_admin();
  select * into strict current_row from portfolio_private.content where singleton for update;
  if expected_revision is distinct from current_row.revision::text then
    raise exception 'Revision conflict' using errcode = '40001'; end if;
  perform portfolio_private.validate_content(new_content, current_row.data);
  insert into portfolio_private.history(revision,data,saved_at) values(current_row.revision,current_row.data,current_row.updated_at);
  update portfolio_private.content set data = new_content #- '{profile,reviewNotes}', revision = revision + 1, updated_at = clock_timestamp() where singleton;
  delete from portfolio_private.history where revision not in (select revision from portfolio_private.history order by revision desc limit 50);
  return portfolio_private.read_content();
end;
$$;
revoke all on function portfolio_private.save_content(jsonb,text) from public;

create function portfolio_private.read_history()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform portfolio_private.require_admin();
  return coalesce((select jsonb_agg(jsonb_build_object('revision',v.revision::text,'savedAt',v.saved_at) order by v.revision desc) from (
    select revision,saved_at from portfolio_private.history order by revision desc limit 50
  ) v), '[]'::jsonb);
end;
$$;
revoke all on function portfolio_private.read_history() from public;

create function portfolio_private.restore_content(version_revision text, expected_revision text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare prior jsonb;
begin
  perform portfolio_private.require_admin();
  select data into prior from portfolio_private.history where revision::text = version_revision;
  if prior is null then raise exception 'Version unavailable' using errcode = '22023'; end if;
  return portfolio_private.save_content(prior, expected_revision);
end;
$$;
revoke all on function portfolio_private.restore_content(text,text) from public;

create function public.portfolio_read() returns jsonb language sql security invoker set search_path = '' as $$ select portfolio_private.read_content(); $$;
create function public.portfolio_save(new_content jsonb, expected_revision text) returns jsonb language sql security invoker set search_path = '' as $$ select portfolio_private.save_content(new_content,expected_revision); $$;
create function public.portfolio_history() returns jsonb language sql security invoker set search_path = '' as $$ select portfolio_private.read_history(); $$;
create function public.portfolio_restore(version_revision text, expected_revision text) returns jsonb language sql security invoker set search_path = '' as $$ select portfolio_private.restore_content(version_revision,expected_revision); $$;

revoke all on function public.portfolio_read() from public, anon, authenticated;
revoke all on function public.portfolio_save(jsonb,text) from public, anon, authenticated;
revoke all on function public.portfolio_history() from public, anon, authenticated;
revoke all on function public.portfolio_restore(text,text) from public, anon, authenticated;
grant usage on schema portfolio_private to anon, authenticated;
grant execute on function portfolio_private.read_content(), public.portfolio_read() to anon, authenticated;
grant execute on function portfolio_private.save_content(jsonb,text), portfolio_private.read_history(), portfolio_private.restore_content(text,text), public.portfolio_save(jsonb,text), public.portfolio_history(), public.portfolio_restore(text,text) to authenticated;
