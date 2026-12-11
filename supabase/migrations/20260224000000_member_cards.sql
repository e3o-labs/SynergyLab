-- GENERATED FILE — do not edit. Source: docs/specs/member-card-update-2026-02-24.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Member Card extension update (additive)
-- Generated: 2026-02-24
-- Prerequisite: docs/specs/supabase-schema.sql applied

create table if not exists public.member_cards (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  email text,
  phone text,
  external_ref text,
  organization text,
  status text not null default 'draft' check (status in ('draft', 'active', 'linked', 'archived')),
  linked_user_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_trait_responses (
  id uuid primary key default gen_random_uuid(),
  member_card_id uuid not null references public.member_cards(id) on delete cascade,
  question_id uuid not null references public.trait_questions(id) on delete cascade,
  value smallint not null check (value between 1 and 5),
  source text not null default 'manager' check (source in ('self', 'manager')),
  recorded_by uuid references public.profiles(id) on delete set null,
  responded_at timestamptz not null default now()
);

create table if not exists public.member_skill_assessments (
  id uuid primary key default gen_random_uuid(),
  member_card_id uuid not null references public.member_cards(id) on delete cascade,
  source text not null check (source in ('self', 'manager')),
  summary text,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_skill_items (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.member_skill_assessments(id) on delete cascade,
  tag text not null,
  proficiency smallint not null check (proficiency between 1 and 10),
  unique (assessment_id, tag)
);

create table if not exists public.member_card_link_history (
  id uuid primary key default gen_random_uuid(),
  member_card_id uuid not null references public.member_cards(id) on delete cascade,
  previous_user_id uuid references public.profiles(id) on delete set null,
  linked_user_id uuid not null references public.profiles(id) on delete cascade,
  linked_by uuid not null references public.profiles(id) on delete cascade,
  reason text,
  linked_at timestamptz not null default now()
);

drop trigger if exists trg_member_cards_updated_at on public.member_cards;
create trigger trg_member_cards_updated_at
before update on public.member_cards
for each row execute function public.set_updated_at();

drop trigger if exists trg_member_skill_assessments_updated_at on public.member_skill_assessments;
create trigger trg_member_skill_assessments_updated_at
before update on public.member_skill_assessments
for each row execute function public.set_updated_at();

create index if not exists idx_member_cards_status on public.member_cards(status);
create index if not exists idx_member_cards_created_by on public.member_cards(created_by);
create index if not exists idx_member_cards_linked_user_id on public.member_cards(linked_user_id);
create unique index if not exists idx_member_cards_linked_user_id_uniq
  on public.member_cards(linked_user_id)
  where linked_user_id is not null;
create index if not exists idx_member_trait_responses_card_id on public.member_trait_responses(member_card_id);
create index if not exists idx_member_skill_assessments_card_id on public.member_skill_assessments(member_card_id);
create index if not exists idx_member_skill_items_assessment_id on public.member_skill_items(assessment_id);
create index if not exists idx_member_card_link_history_card_id on public.member_card_link_history(member_card_id);

create or replace function public.link_member_card_to_user(
  target_card_id uuid,
  target_user_id uuid,
  reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  prev_user_id uuid;
begin
  if not public.is_manager() then
    raise exception 'permission denied';
  end if;

  select linked_user_id
    into prev_user_id
    from public.member_cards
   where id = target_card_id;

  if prev_user_id is null and not exists (
    select 1 from public.member_cards where id = target_card_id
  ) then
    raise exception 'member card not found';
  end if;

  update public.member_cards
     set linked_user_id = target_user_id,
         status = 'linked',
         updated_at = now()
   where id = target_card_id;

  insert into public.member_card_link_history (
    member_card_id,
    previous_user_id,
    linked_user_id,
    linked_by,
    reason
  )
  values (
    target_card_id,
    prev_user_id,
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
    'link_member_card',
    'member_card',
    target_card_id::text,
    jsonb_build_object('linked_user_id', prev_user_id),
    jsonb_build_object('linked_user_id', target_user_id),
    reason
  );
end;
$$;

grant execute on function public.link_member_card_to_user(uuid, uuid, text) to authenticated;

alter table public.member_cards enable row level security;
alter table public.member_trait_responses enable row level security;
alter table public.member_skill_assessments enable row level security;
alter table public.member_skill_items enable row level security;
alter table public.member_card_link_history enable row level security;

drop policy if exists "member_cards_select_owner_or_manager" on public.member_cards;
create policy "member_cards_select_owner_or_manager"
on public.member_cards for select to authenticated
using (created_by = auth.uid() or public.is_manager());

drop policy if exists "member_cards_insert_manager" on public.member_cards;
create policy "member_cards_insert_manager"
on public.member_cards for insert to authenticated
with check (public.is_manager());

drop policy if exists "member_cards_update_manager" on public.member_cards;
create policy "member_cards_update_manager"
on public.member_cards for update to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "member_trait_responses_select_manager" on public.member_trait_responses;
create policy "member_trait_responses_select_manager"
on public.member_trait_responses for select to authenticated
using (public.is_manager());

drop policy if exists "member_trait_responses_insert_manager" on public.member_trait_responses;
create policy "member_trait_responses_insert_manager"
on public.member_trait_responses for insert to authenticated
with check (public.is_manager());

drop policy if exists "member_skill_assessments_select_manager" on public.member_skill_assessments;
create policy "member_skill_assessments_select_manager"
on public.member_skill_assessments for select to authenticated
using (public.is_manager());

drop policy if exists "member_skill_assessments_insert_manager" on public.member_skill_assessments;
create policy "member_skill_assessments_insert_manager"
on public.member_skill_assessments for insert to authenticated
with check (public.is_manager());

drop policy if exists "member_skill_assessments_update_manager" on public.member_skill_assessments;
create policy "member_skill_assessments_update_manager"
on public.member_skill_assessments for update to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "member_skill_items_select_manager" on public.member_skill_items;
create policy "member_skill_items_select_manager"
on public.member_skill_items for select to authenticated
using (
  public.is_manager()
  and exists (
    select 1 from public.member_skill_assessments msa
    where msa.id = member_skill_items.assessment_id
  )
);

drop policy if exists "member_skill_items_insert_manager" on public.member_skill_items;
create policy "member_skill_items_insert_manager"
on public.member_skill_items for insert to authenticated
with check (
  public.is_manager()
  and exists (
    select 1 from public.member_skill_assessments msa
    where msa.id = member_skill_items.assessment_id
  )
);

drop policy if exists "member_skill_items_update_manager" on public.member_skill_items;
create policy "member_skill_items_update_manager"
on public.member_skill_items for update to authenticated
using (
  public.is_manager()
  and exists (
    select 1 from public.member_skill_assessments msa
    where msa.id = member_skill_items.assessment_id
  )
)
with check (
  public.is_manager()
  and exists (
    select 1 from public.member_skill_assessments msa
    where msa.id = member_skill_items.assessment_id
  )
);

drop policy if exists "member_card_link_history_select_manager" on public.member_card_link_history;
create policy "member_card_link_history_select_manager"
on public.member_card_link_history for select to authenticated
using (public.is_manager());
