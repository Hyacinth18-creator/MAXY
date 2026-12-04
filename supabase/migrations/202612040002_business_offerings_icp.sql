create table public.products (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  name text not null,
  category text,
  description text,
  features text[] not null default '{}',
  customer_benefits text[] not null default '{}',
  value_proposition text,
  target_industries text[] not null default '{}',
  pricing_range text,
  geographic_availability text[] not null default '{}',
  target_customer_type text,
  competitive_advantages text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  name text not null,
  category text,
  description text,
  key_features text[] not null default '{}',
  customer_benefits text[] not null default '{}',
  value_proposition text,
  target_industries text[] not null default '{}',
  pricing_range text,
  geographic_availability text[] not null default '{}',
  target_customer_type text,
  competitive_advantages text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ideal_customer_profiles (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  name text not null,
  description text,
  countries text[] not null default '{}',
  regions text[] not null default '{}',
  counties text[] not null default '{}',
  cities text[] not null default '{}',
  industries text[] not null default '{}',
  business_types text[] not null default '{}',
  company_size text,
  decision_maker_roles text[] not null default '{}',
  keywords text[] not null default '{}',
  excluded_industries text[] not null default '{}',
  excluded_locations text[] not null default '{}',
  excluded_companies text[] not null default '{}',
  qualification_conditions jsonb not null default '{}'::jsonb,
  recommendations jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'approved', 'archived')),
  created_by uuid references auth.users(id) on delete set null,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.system_events (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  event_type text not null,
  entity_type text not null,
  entity_id uuid not null,
  actor_id uuid references auth.users(id) on delete set null,
  idempotency_key text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (organisation_id, idempotency_key)
);

create index products_org_created_idx on public.products(organisation_id, created_at desc);
create index services_org_created_idx on public.services(organisation_id, created_at desc);
create index icps_org_status_idx on public.ideal_customer_profiles(organisation_id, status);
create index system_events_org_created_idx on public.system_events(organisation_id, created_at desc);
create index system_events_type_idx on public.system_events(organisation_id, event_type, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();
create trigger services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();
create trigger icps_updated_at
  before update on public.ideal_customer_profiles
  for each row execute function public.set_updated_at();

create or replace function public.can_manage_organisation(target_organisation_id uuid)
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
      and role in ('owner', 'administrator', 'marketing_manager')
  );
$$;

create or replace function public.record_business_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  action text;
  entity text;
begin
  action := case when tg_op = 'INSERT' then 'created' else 'updated' end;
  entity := tg_table_name;

  insert into public.system_events (
    organisation_id, event_type, entity_type, entity_id, actor_id, payload
  ) values (
    new.organisation_id,
    case
      when tg_table_name = 'business_profiles' then 'business.profile.' || action
      when tg_table_name = 'products' then 'product.' || action
      when tg_table_name = 'services' then 'service.' || action
      when tg_table_name = 'ideal_customer_profiles' and new.status = 'approved' then 'icp.approved'
      when tg_table_name = 'ideal_customer_profiles' then 'icp.' || action
      else entity || '.' || action
    end,
    entity,
    new.id,
    auth.uid(),
    '{}'::jsonb
  );

  return new;
end;
$$;

create trigger business_profile_event
  after insert or update on public.business_profiles
  for each row execute function public.record_business_event();
create trigger product_event
  after insert or update on public.products
  for each row execute function public.record_business_event();
create trigger service_event
  after insert or update on public.services
  for each row execute function public.record_business_event();
create trigger icp_event
  after insert or update on public.ideal_customer_profiles
  for each row execute function public.record_business_event();

alter table public.products enable row level security;
alter table public.services enable row level security;
alter table public.ideal_customer_profiles enable row level security;
alter table public.system_events enable row level security;

create policy products_member_read on public.products
  for select using (public.is_organisation_member(organisation_id));
create policy products_manager_write on public.products
  for all using (public.can_manage_organisation(organisation_id))
  with check (public.can_manage_organisation(organisation_id));

create policy services_member_read on public.services
  for select using (public.is_organisation_member(organisation_id));
create policy services_manager_write on public.services
  for all using (public.can_manage_organisation(organisation_id))
  with check (public.can_manage_organisation(organisation_id));

create policy icps_member_read on public.ideal_customer_profiles
  for select using (public.is_organisation_member(organisation_id));
create policy icps_manager_write on public.ideal_customer_profiles
  for all using (public.can_manage_organisation(organisation_id))
  with check (public.can_manage_organisation(organisation_id));

drop policy if exists business_profiles_member_all on public.business_profiles;
create policy business_profiles_member_read on public.business_profiles
  for select using (public.is_organisation_member(organisation_id));
create policy business_profiles_manager_write on public.business_profiles
  for all using (public.can_manage_organisation(organisation_id))
  with check (public.can_manage_organisation(organisation_id));

create policy system_events_member_read on public.system_events
  for select using (public.is_organisation_member(organisation_id));

grant select, insert, update, delete on public.business_profiles to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.services to authenticated;
grant select, insert, update, delete on public.ideal_customer_profiles to authenticated;
grant select on public.system_events to authenticated;
