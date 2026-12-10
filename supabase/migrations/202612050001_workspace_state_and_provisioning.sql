create table public.workspace_state (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null unique references public.organisations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger workspace_state_updated_at
  before update on public.workspace_state
  for each row execute function public.set_updated_at();

create trigger workspace_state_event
  after insert or update on public.workspace_state
  for each row execute function public.record_business_event();

alter table public.workspace_state enable row level security;

create policy workspace_state_member_read on public.workspace_state
  for select using (public.is_organisation_member(organisation_id));

create policy workspace_state_member_insert on public.workspace_state
  for insert with check (public.is_organisation_member(organisation_id));

create policy workspace_state_member_update on public.workspace_state
  for update using (public.is_organisation_member(organisation_id))
  with check (public.is_organisation_member(organisation_id));

grant select, insert, update on public.workspace_state to authenticated;

create or replace function public.ensure_personal_organisation(
  requested_name text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  organisation_id uuid;
  organisation_name text := nullif(trim(requested_name), '');
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select member.organisation_id
  into organisation_id
  from public.organisation_members member
  where member.user_id = current_user_id
  order by member.created_at asc
  limit 1;

  if organisation_id is not null then
    return organisation_id;
  end if;

  if organisation_name is null or length(organisation_name) > 200 then
    raise exception 'Workspace name must be between 1 and 200 characters';
  end if;

  insert into public.organisations (name)
  values (organisation_name)
  returning id into organisation_id;

  insert into public.organisation_members (organisation_id, user_id, role)
  values (organisation_id, current_user_id, 'owner');

  return organisation_id;
end;
$$;

revoke all on function public.ensure_personal_organisation(text) from public;
grant execute on function public.ensure_personal_organisation(text) to authenticated;
