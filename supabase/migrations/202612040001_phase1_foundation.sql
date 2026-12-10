create extension if not exists "pgcrypto";

create type public.organisation_role as enum (
  'owner',
  'administrator',
  'marketing_manager',
  'sales_representative',
  'creative_designer',
  'analyst',
  'platform_administrator'
);

create table public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  website text,
  industry text,
  location text,
  status text not null default 'active'
    check (status in ('active', 'suspended', 'deleted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organisation_members (
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.organisation_role not null,
  created_at timestamptz not null default now(),
  primary key (organisation_id, user_id)
);

create table public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  name text not null,
  website_url text,
  industry text,
  location text,
  description text,
  products_services text,
  target_countries text[],
  target_categories text,
  marketing_objectives text[],
  social_accounts jsonb not null default '{}'::jsonb,
  verified boolean not null default false,
  ai_generated jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organisation_id)
);

create table public.website_analyses (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  business_profile_id uuid references public.business_profiles(id) on delete cascade,
  source_url text not null,
  status text not null default 'pending'
    check (status in ('pending', 'running', 'completed', 'failed')),
  report jsonb not null default '{}'::jsonb,
  assumptions jsonb not null default '[]'::jsonb,
  error_message text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table public.prospects (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  business_name text not null,
  website text,
  industry text,
  location text,
  description text,
  public_contacts jsonb not null default '{}'::jsonb,
  social_links jsonb not null default '{}'::jsonb,
  discovery_source text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'verified', 'disputed')),
  lead_status text not null default 'newly_discovered',
  relevance_score integer check (relevance_score between 0 and 100),
  matching_explanation text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid references public.organisations(id) on delete cascade,
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index organisation_members_user_idx on public.organisation_members(user_id);
create index business_profiles_org_idx on public.business_profiles(organisation_id);
create index website_analyses_org_idx on public.website_analyses(organisation_id);
create index prospects_org_idx on public.prospects(organisation_id);
create index prospects_status_idx on public.prospects(organisation_id, lead_status);
create index audit_logs_org_idx on public.audit_logs(organisation_id, created_at desc);

create or replace function public.create_organisation(
  organisation_name text,
  organisation_website text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  organisation_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  insert into public.organisations (name, website)
  values (organisation_name, organisation_website)
  returning id into organisation_id;

  insert into public.organisation_members (organisation_id, user_id, role)
  values (organisation_id, auth.uid(), 'owner');

  return organisation_id;
end;
$$;

revoke all on function public.create_organisation(text, text) from public;
grant execute on function public.create_organisation(text, text) to authenticated;

create or replace function public.is_organisation_member(target_organisation_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organisation_members
    where organisation_id = target_organisation_id
      and user_id = auth.uid()
  );
$$;

alter table public.organisations enable row level security;
alter table public.organisation_members enable row level security;
alter table public.business_profiles enable row level security;
alter table public.website_analyses enable row level security;
alter table public.prospects enable row level security;
alter table public.audit_logs enable row level security;

create policy organisations_member_select on public.organisations
  for select using (public.is_organisation_member(id));

create policy organisations_owner_update on public.organisations
  for update using (
    exists (
      select 1 from public.organisation_members member
      where member.organisation_id = organisations.id
        and member.user_id = auth.uid()
        and member.role in ('owner', 'administrator', 'platform_administrator')
    )
  )
  with check (
    exists (
      select 1 from public.organisation_members member
      where member.organisation_id = organisations.id
        and member.user_id = auth.uid()
        and member.role in ('owner', 'administrator', 'platform_administrator')
    )
  );

create policy organisation_members_member_select on public.organisation_members
  for select using (public.is_organisation_member(organisation_id));

create policy organisation_members_owner_manage on public.organisation_members
  for all using (
    exists (
      select 1 from public.organisation_members manager
      where manager.organisation_id = organisation_members.organisation_id
        and manager.user_id = auth.uid()
        and manager.role in ('owner', 'administrator', 'platform_administrator')
    )
  ) with check (
    exists (
      select 1 from public.organisation_members manager
      where manager.organisation_id = organisation_members.organisation_id
        and manager.user_id = auth.uid()
        and manager.role in ('owner', 'administrator', 'platform_administrator')
    )
  );

create policy business_profiles_member_all on public.business_profiles
  for all using (public.is_organisation_member(organisation_id))
  with check (public.is_organisation_member(organisation_id));

create policy website_analyses_member_all on public.website_analyses
  for all using (public.is_organisation_member(organisation_id))
  with check (public.is_organisation_member(organisation_id));

create policy prospects_member_all on public.prospects
  for all using (public.is_organisation_member(organisation_id))
  with check (public.is_organisation_member(organisation_id));

create policy audit_logs_member_select on public.audit_logs
  for select using (public.is_organisation_member(organisation_id));

create policy audit_logs_member_insert on public.audit_logs
  for insert with check (public.is_organisation_member(organisation_id));
