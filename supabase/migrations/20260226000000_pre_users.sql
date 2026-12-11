-- GENERATED FILE — do not edit. Source: docs/specs/pre-user-update-2026-02-26.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Pre-user staging update (additive)
-- Generated: 2026-02-26
-- Prerequisite: docs/specs/supabase-schema.sql applied

alter table public.profiles
  drop constraint if exists profiles_app_role_check;

alter table public.profiles
  add constraint profiles_app_role_check
  check (app_role in ('user', 'registrar', 'manager', 'admin'));

create or replace function public.is_registrar()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.app_role in ('registrar', 'manager', 'admin')
  );
$$;

create table if not exists public.pre_users (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  email text,
  phone text,
  external_ref text,
  organization text,
  status text not null default 'staged' check (status in ('draft', 'staged', 'mapped', 'archived')),
  mapped_user_id uuid references public.profiles(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pre_trait_responses (
  id uuid primary key default gen_random_uuid(),
  pre_user_id uuid not null references public.pre_users(id) on delete cascade,
  question_id uuid not null references public.trait_questions(id) on delete cascade,
  value smallint not null check (value between 1 and 5),
  source text not null default 'manager' check (source in ('self', 'manager')),
  recorded_by uuid references public.profiles(id) on delete set null,
  responded_at timestamptz not null default now()
);

create table if not exists public.pre_skill_assessments (
  id uuid primary key default gen_random_uuid(),
  pre_user_id uuid not null references public.pre_users(id) on delete cascade,
  source text not null default 'manager' check (source in ('self', 'manager')),
  summary text,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pre_skill_items (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.pre_skill_assessments(id) on delete cascade,
  tag text not null,
  proficiency smallint not null check (proficiency between 1 and 10),
  unique (assessment_id, tag)
);

create table if not exists public.pre_user_mapping_history (
  id uuid primary key default gen_random_uuid(),
  pre_user_id uuid not null references public.pre_users(id) on delete cascade,
  previous_user_id uuid references public.profiles(id) on delete set null,
  mapped_user_id uuid not null references public.profiles(id) on delete cascade,
  mapped_by uuid not null references public.profiles(id) on delete cascade,
  reason text,
  mapped_at timestamptz not null default now()
);

drop trigger if exists trg_pre_users_updated_at on public.pre_users;
create trigger trg_pre_users_updated_at
before update on public.pre_users
for each row execute function public.set_updated_at();

drop trigger if exists trg_pre_skill_assessments_updated_at on public.pre_skill_assessments;
create trigger trg_pre_skill_assessments_updated_at
before update on public.pre_skill_assessments
for each row execute function public.set_updated_at();

create index if not exists idx_pre_users_status on public.pre_users(status);
create index if not exists idx_pre_users_created_by on public.pre_users(created_by);
create index if not exists idx_pre_users_mapped_user_id on public.pre_users(mapped_user_id);
create index if not exists idx_pre_users_external_ref on public.pre_users(external_ref);
create index if not exists idx_pre_trait_responses_pre_user_id on public.pre_trait_responses(pre_user_id);
create index if not exists idx_pre_skill_assessments_pre_user_id on public.pre_skill_assessments(pre_user_id);
create index if not exists idx_pre_skill_items_assessment_id on public.pre_skill_items(assessment_id);
create index if not exists idx_pre_user_mapping_history_pre_user_id on public.pre_user_mapping_history(pre_user_id);

create or replace function public.map_pre_user_to_account(
  target_pre_user_id uuid,
  target_user_id uuid,
  reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  pre_row record;
  src_assessment record;
  new_assessment_id uuid;
begin
  if not public.is_manager() then
    raise exception 'permission denied';
  end if;

  if not exists (
    select 1 from public.profiles where id = target_user_id
  ) then
    raise exception 'target user not found';
  end if;

  select id, mapped_user_id, status
    into pre_row
    from public.pre_users
   where id = target_pre_user_id
   for update;

  if pre_row.id is null then
    raise exception 'pre user not found';
  end if;

  if pre_row.mapped_user_id is not null then
    raise exception 'pre user already mapped';
  end if;

  insert into public.trait_responses (
    user_id,
    question_id,
    value,
    source,
    responded_at
  )
  select
    target_user_id,
    ptr.question_id,
    ptr.value,
    'manager',
    ptr.responded_at
  from public.pre_trait_responses ptr
  where ptr.pre_user_id = target_pre_user_id;

  for src_assessment in
    select id, summary, created_at, updated_at
    from public.pre_skill_assessments
    where pre_user_id = target_pre_user_id
    order by created_at
  loop
    insert into public.skill_assessments (
      user_id,
      source,
      summary,
      created_at,
      updated_at
    )
    values (
      target_user_id,
      'manager',
      src_assessment.summary,
      src_assessment.created_at,
      src_assessment.updated_at
    )
    returning id into new_assessment_id;

    insert into public.skill_items (
      assessment_id,
      tag,
      proficiency
    )
    select
      new_assessment_id,
      psi.tag,
      psi.proficiency
    from public.pre_skill_items psi
    where psi.assessment_id = src_assessment.id;
  end loop;

  update public.pre_users
     set mapped_user_id = target_user_id,
         status = 'mapped',
         updated_at = now()
   where id = target_pre_user_id;

  insert into public.pre_user_mapping_history (
    pre_user_id,
    previous_user_id,
    mapped_user_id,
    mapped_by,
    reason
  )
  values (
    target_pre_user_id,
    pre_row.mapped_user_id,
    target_user_id,
    auth.uid(),
    reason
  );

  insert into public.admin_audit_log (
    actor_id,
    action,
    target_type,
    target_id,
    before_json,
    after_json,
    reason
  )
  values (
    auth.uid(),
    'map_pre_user',
    'pre_user',
    target_pre_user_id::text,
    jsonb_build_object(
      'mapped_user_id', pre_row.mapped_user_id,
      'status', pre_row.status
    ),
    jsonb_build_object(
      'mapped_user_id', target_user_id,
      'status', 'mapped'
    ),
    reason
  );
end;
$$;

grant execute on function public.map_pre_user_to_account(uuid, uuid, text) to authenticated;

alter table public.pre_users enable row level security;
alter table public.pre_trait_responses enable row level security;
alter table public.pre_skill_assessments enable row level security;
alter table public.pre_skill_items enable row level security;
alter table public.pre_user_mapping_history enable row level security;

drop policy if exists "pre_users_select_owner_or_manager" on public.pre_users;
create policy "pre_users_select_owner_or_manager"
on public.pre_users for select to authenticated
using (
  created_by = auth.uid()
  or public.is_manager()
);

drop policy if exists "pre_users_insert_registrar" on public.pre_users;
create policy "pre_users_insert_registrar"
on public.pre_users for insert to authenticated
with check (
  public.is_registrar()
  and created_by = auth.uid()
  and mapped_user_id is null
  and status in ('draft', 'staged')
);

drop policy if exists "pre_users_update_owner_or_manager" on public.pre_users;
create policy "pre_users_update_owner_or_manager"
on public.pre_users for update to authenticated
using (
  public.is_manager()
  or (
    created_by = auth.uid()
    and public.is_registrar()
    and mapped_user_id is null
  )
)
with check (
  public.is_manager()
  or (
    created_by = auth.uid()
    and public.is_registrar()
    and mapped_user_id is null
    and status in ('draft', 'staged', 'archived')
  )
);

drop policy if exists "pre_users_delete_manager" on public.pre_users;
create policy "pre_users_delete_manager"
on public.pre_users for delete to authenticated
using (public.is_manager());

drop policy if exists "pre_trait_responses_select_owner_or_manager" on public.pre_trait_responses;
create policy "pre_trait_responses_select_owner_or_manager"
on public.pre_trait_responses for select to authenticated
using (
  public.is_manager()
  or exists (
    select 1 from public.pre_users pu
    where pu.id = pre_trait_responses.pre_user_id
      and pu.created_by = auth.uid()
  )
);

drop policy if exists "pre_trait_responses_insert_owner_or_manager" on public.pre_trait_responses;
create policy "pre_trait_responses_insert_owner_or_manager"
on public.pre_trait_responses for insert to authenticated
with check (
  public.is_manager()
  or (
    public.is_registrar()
    and exists (
      select 1 from public.pre_users pu
      where pu.id = pre_trait_responses.pre_user_id
        and pu.created_by = auth.uid()
        and pu.mapped_user_id is null
    )
  )
);

drop policy if exists "pre_trait_responses_update_owner_or_manager" on public.pre_trait_responses;
create policy "pre_trait_responses_update_owner_or_manager"
on public.pre_trait_responses for update to authenticated
using (
  public.is_manager()
  or (
    public.is_registrar()
    and exists (
      select 1 from public.pre_users pu
      where pu.id = pre_trait_responses.pre_user_id
        and pu.created_by = auth.uid()
        and pu.mapped_user_id is null
    )
  )
)
with check (
  public.is_manager()
  or (
    public.is_registrar()
    and exists (
      select 1 from public.pre_users pu
      where pu.id = pre_trait_responses.pre_user_id
        and pu.created_by = auth.uid()
        and pu.mapped_user_id is null
    )
  )
);

drop policy if exists "pre_skill_assessments_select_owner_or_manager" on public.pre_skill_assessments;
create policy "pre_skill_assessments_select_owner_or_manager"
on public.pre_skill_assessments for select to authenticated
using (
  public.is_manager()
  or exists (
    select 1 from public.pre_users pu
    where pu.id = pre_skill_assessments.pre_user_id
      and pu.created_by = auth.uid()
  )
);

drop policy if exists "pre_skill_assessments_insert_owner_or_manager" on public.pre_skill_assessments;
create policy "pre_skill_assessments_insert_owner_or_manager"
on public.pre_skill_assessments for insert to authenticated
with check (
  public.is_manager()
  or (
    public.is_registrar()
    and exists (
      select 1 from public.pre_users pu
      where pu.id = pre_skill_assessments.pre_user_id
        and pu.created_by = auth.uid()
        and pu.mapped_user_id is null
    )
  )
);

drop policy if exists "pre_skill_assessments_update_owner_or_manager" on public.pre_skill_assessments;
create policy "pre_skill_assessments_update_owner_or_manager"
on public.pre_skill_assessments for update to authenticated
using (
  public.is_manager()
  or (
    public.is_registrar()
    and exists (
      select 1 from public.pre_users pu
      where pu.id = pre_skill_assessments.pre_user_id
        and pu.created_by = auth.uid()
        and pu.mapped_user_id is null
    )
  )
)
with check (
  public.is_manager()
  or (
    public.is_registrar()
    and exists (
      select 1 from public.pre_users pu
      where pu.id = pre_skill_assessments.pre_user_id
        and pu.created_by = auth.uid()
        and pu.mapped_user_id is null
    )
  )
);

drop policy if exists "pre_skill_items_select_owner_or_manager" on public.pre_skill_items;
create policy "pre_skill_items_select_owner_or_manager"
on public.pre_skill_items for select to authenticated
using (
  public.is_manager()
  or exists (
    select 1
    from public.pre_skill_assessments psa
    join public.pre_users pu on pu.id = psa.pre_user_id
    where psa.id = pre_skill_items.assessment_id
      and pu.created_by = auth.uid()
  )
);

drop policy if exists "pre_skill_items_insert_owner_or_manager" on public.pre_skill_items;
create policy "pre_skill_items_insert_owner_or_manager"
on public.pre_skill_items for insert to authenticated
with check (
  public.is_manager()
  or exists (
    select 1
    from public.pre_skill_assessments psa
    join public.pre_users pu on pu.id = psa.pre_user_id
    where psa.id = pre_skill_items.assessment_id
      and pu.created_by = auth.uid()
      and pu.mapped_user_id is null
      and public.is_registrar()
  )
);

drop policy if exists "pre_skill_items_update_owner_or_manager" on public.pre_skill_items;
create policy "pre_skill_items_update_owner_or_manager"
on public.pre_skill_items for update to authenticated
using (
  public.is_manager()
  or exists (
    select 1
    from public.pre_skill_assessments psa
    join public.pre_users pu on pu.id = psa.pre_user_id
    where psa.id = pre_skill_items.assessment_id
      and pu.created_by = auth.uid()
      and pu.mapped_user_id is null
      and public.is_registrar()
  )
)
with check (
  public.is_manager()
  or exists (
    select 1
    from public.pre_skill_assessments psa
    join public.pre_users pu on pu.id = psa.pre_user_id
    where psa.id = pre_skill_items.assessment_id
      and pu.created_by = auth.uid()
      and pu.mapped_user_id is null
      and public.is_registrar()
  )
);

drop policy if exists "pre_user_mapping_history_select_manager" on public.pre_user_mapping_history;
create policy "pre_user_mapping_history_select_manager"
on public.pre_user_mapping_history for select to authenticated
using (public.is_manager());

drop policy if exists "pre_user_mapping_history_insert_manager" on public.pre_user_mapping_history;
create policy "pre_user_mapping_history_insert_manager"
on public.pre_user_mapping_history for insert to authenticated
with check (public.is_manager());
