-- Business revision conflicts must not use serialization_failure (40001):
-- PostgREST can retry that code. PT409 is a non-retryable HTTP conflict.
create or replace function portfolio_private.save_content(new_content jsonb, expected_revision text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare current_row portfolio_private.content%rowtype;
begin
  perform portfolio_private.require_admin();
  select * into strict current_row from portfolio_private.content where singleton for update;
  if expected_revision is distinct from current_row.revision::text then
    raise exception 'Revision conflict' using errcode = 'PT409'; end if;
  perform portfolio_private.validate_content(new_content, current_row.data);
  insert into portfolio_private.history(revision,data,saved_at) values(current_row.revision,current_row.data,current_row.updated_at);
  update portfolio_private.content set data = new_content #- '{profile,reviewNotes}', revision = revision + 1, updated_at = clock_timestamp() where singleton;
  delete from portfolio_private.history where revision not in (select revision from portfolio_private.history order by revision desc limit 50);
  return portfolio_private.read_content();
end;
$$;
revoke all on function portfolio_private.save_content(jsonb,text) from public;

notify pgrst, 'reload schema';
