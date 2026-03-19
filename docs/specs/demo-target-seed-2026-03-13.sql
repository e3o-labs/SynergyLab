-- Demo target seed for manager-led showcase
-- Generated: 2026-03-13
-- Purpose:
--   - Create 10 demo subjects that can be shown in pre-user registration,
--     matrix view, and team synergy report.
--   - Create one recommended 4-person team for immediate demo.
--
-- Prerequisite:
--   - docs/specs/supabase-schema.sql applied
--   - docs/specs/pre-user-update-2026-02-26.sql applied
--   - docs/specs/team-synergy-report-update-2026-02-28.sql applied (optional recompute)

begin;

do $$
declare
  demo_admin_id uuid;
  demo_team_id uuid;
begin
  select p.id
    into demo_admin_id
    from public.profiles p
   where p.app_role in ('admin', 'manager')
   order by
     case when p.app_role = 'admin' then 0 else 1 end,
     p.updated_at desc nulls last,
     p.created_at desc nulls last
   limit 1;

  if demo_admin_id is null then
    raise exception 'demo seed requires at least one manager/admin profile';
  end if;

  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  )
  values
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10001', 'authenticated', 'authenticated', 'demo.d01@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"강민서"}'::jsonb, now(), now()),
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10002', 'authenticated', 'authenticated', 'demo.d02@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"박준호"}'::jsonb, now(), now()),
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10003', 'authenticated', 'authenticated', 'demo.d03@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"이서윤"}'::jsonb, now(), now()),
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10004', 'authenticated', 'authenticated', 'demo.d04@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"최도현"}'::jsonb, now(), now()),
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10005', 'authenticated', 'authenticated', 'demo.d05@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"한지우"}'::jsonb, now(), now()),
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10006', 'authenticated', 'authenticated', 'demo.d06@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"오세훈"}'::jsonb, now(), now()),
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10007', 'authenticated', 'authenticated', 'demo.d07@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"김하린"}'::jsonb, now(), now()),
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10008', 'authenticated', 'authenticated', 'demo.d08@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"윤태성"}'::jsonb, now(), now()),
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10009', 'authenticated', 'authenticated', 'demo.d09@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"정유진"}'::jsonb, now(), now()),
    ('00000000-0000-0000-0000-000000000000', '3c2a83c0-fb21-4c42-bce8-6504f0e10010', 'authenticated', 'authenticated', 'demo.d10@synergylab.local', crypt('DemoPassword!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"name":"임현우"}'::jsonb, now(), now())
  on conflict (id) do update
    set email = excluded.email,
        raw_app_meta_data = excluded.raw_app_meta_data,
        raw_user_meta_data = excluded.raw_user_meta_data,
        updated_at = now();

  insert into public.profiles (
    id,
    name,
    role,
    team,
    job_family,
    level,
    status,
    join_date,
    app_role
  )
  values
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10001', '강민서', 'Product Manager', null, 'Product', 'L4', 'active', current_date - 520, 'user'),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10002', '박준호', 'Backend Engineer', null, 'Platform', 'L3', 'active', current_date - 410, 'user'),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10003', '이서윤', 'QA Engineer', null, 'Quality', 'L3', 'active', current_date - 360, 'user'),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10004', '최도현', 'DevOps Engineer', null, 'Infra', 'L4', 'active', current_date - 640, 'user'),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10005', '한지우', 'Frontend Engineer', null, 'Product', 'L3', 'active', current_date - 270, 'user'),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10006', '오세훈', 'Data Analyst', null, 'Strategy', 'L3', 'active', current_date - 430, 'user'),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10007', '김하린', 'Service Designer', null, 'CX', 'L2', 'active', current_date - 310, 'user'),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10008', '윤태성', 'Security Engineer', null, 'Security', 'L4', 'active', current_date - 590, 'user'),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10009', '정유진', 'HR Partner', null, 'People', 'L3', 'active', current_date - 720, 'user'),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10010', '임현우', 'Sales Ops Manager', null, 'BizOps', 'L4', 'active', current_date - 480, 'user')
  on conflict (id) do update
    set name = excluded.name,
        role = excluded.role,
        team = excluded.team,
        job_family = excluded.job_family,
        level = excluded.level,
        status = excluded.status,
        join_date = excluded.join_date,
        app_role = excluded.app_role;

  insert into public.matrix_scores (
    user_id,
    x_score,
    y_score,
    computed_at,
    computed_by,
    locked
  )
  values
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10001', 74, 71, now(), 'demo-target-seed-2026-03-13', false),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10002', 38, 76, now(), 'demo-target-seed-2026-03-13', false),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10003', 33, 28, now(), 'demo-target-seed-2026-03-13', false),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10004', 79, 24, now(), 'demo-target-seed-2026-03-13', false),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10005', 68, 63, now(), 'demo-target-seed-2026-03-13', false),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10006', 41, 67, now(), 'demo-target-seed-2026-03-13', false),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10007', 27, 36, now(), 'demo-target-seed-2026-03-13', false),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10008', 83, 31, now(), 'demo-target-seed-2026-03-13', false),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10009', 52, 58, now(), 'demo-target-seed-2026-03-13', false),
    ('3c2a83c0-fb21-4c42-bce8-6504f0e10010', 61, 42, now(), 'demo-target-seed-2026-03-13', false)
  on conflict (user_id) do update
    set x_score = excluded.x_score,
        y_score = excluded.y_score,
        computed_at = now(),
        computed_by = excluded.computed_by,
        locked = excluded.locked;

  with demo_pre_users as (
    select *
    from (
      values
        ('DEMO-D01', '강민서', 'demo.d01@synergylab.local', '010-7000-0001', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10001'::uuid),
        ('DEMO-D02', '박준호', 'demo.d02@synergylab.local', '010-7000-0002', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10002'::uuid),
        ('DEMO-D03', '이서윤', 'demo.d03@synergylab.local', '010-7000-0003', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10003'::uuid),
        ('DEMO-D04', '최도현', 'demo.d04@synergylab.local', '010-7000-0004', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10004'::uuid),
        ('DEMO-D05', '한지우', 'demo.d05@synergylab.local', '010-7000-0005', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10005'::uuid),
        ('DEMO-D06', '오세훈', 'demo.d06@synergylab.local', '010-7000-0006', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10006'::uuid),
        ('DEMO-D07', '김하린', 'demo.d07@synergylab.local', '010-7000-0007', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10007'::uuid),
        ('DEMO-D08', '윤태성', 'demo.d08@synergylab.local', '010-7000-0008', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10008'::uuid),
        ('DEMO-D09', '정유진', 'demo.d09@synergylab.local', '010-7000-0009', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10009'::uuid),
        ('DEMO-D10', '임현우', 'demo.d10@synergylab.local', '010-7000-0010', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10010'::uuid)
    ) as t(external_ref, display_name, email, phone, organization, mapped_user_id)
  )
  update public.pre_users pu
     set display_name = dpu.display_name,
         email = dpu.email,
         phone = dpu.phone,
         organization = dpu.organization,
         status = 'mapped',
         mapped_user_id = dpu.mapped_user_id,
         created_by = demo_admin_id,
         updated_at = now()
    from demo_pre_users dpu
   where pu.external_ref = dpu.external_ref;

  insert into public.pre_users (
    display_name,
    email,
    phone,
    external_ref,
    organization,
    status,
    mapped_user_id,
    created_by
  )
  select
    dpu.display_name,
    dpu.email,
    dpu.phone,
    dpu.external_ref,
    dpu.organization,
    'mapped',
    dpu.mapped_user_id,
    demo_admin_id
  from (
    values
      ('DEMO-D01', '강민서', 'demo.d01@synergylab.local', '010-7000-0001', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10001'::uuid),
      ('DEMO-D02', '박준호', 'demo.d02@synergylab.local', '010-7000-0002', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10002'::uuid),
      ('DEMO-D03', '이서윤', 'demo.d03@synergylab.local', '010-7000-0003', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10003'::uuid),
      ('DEMO-D04', '최도현', 'demo.d04@synergylab.local', '010-7000-0004', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10004'::uuid),
      ('DEMO-D05', '한지우', 'demo.d05@synergylab.local', '010-7000-0005', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10005'::uuid),
      ('DEMO-D06', '오세훈', 'demo.d06@synergylab.local', '010-7000-0006', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10006'::uuid),
      ('DEMO-D07', '김하린', 'demo.d07@synergylab.local', '010-7000-0007', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10007'::uuid),
      ('DEMO-D08', '윤태성', 'demo.d08@synergylab.local', '010-7000-0008', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10008'::uuid),
      ('DEMO-D09', '정유진', 'demo.d09@synergylab.local', '010-7000-0009', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10009'::uuid),
      ('DEMO-D10', '임현우', 'demo.d10@synergylab.local', '010-7000-0010', 'SynergyLab Demo', '3c2a83c0-fb21-4c42-bce8-6504f0e10010'::uuid)
  ) as dpu(external_ref, display_name, email, phone, organization, mapped_user_id)
  where not exists (
    select 1
      from public.pre_users pu
     where pu.external_ref = dpu.external_ref
  );

  insert into public.pre_user_mapping_history (
    pre_user_id,
    previous_user_id,
    mapped_user_id,
    mapped_by,
    reason
  )
  select
    pu.id,
    null,
    pu.mapped_user_id,
    demo_admin_id,
    'demo-target-seed-2026-03-13'
  from public.pre_users pu
  where pu.external_ref like 'DEMO-D%'
    and pu.mapped_user_id is not null
    and not exists (
      select 1
        from public.pre_user_mapping_history h
       where h.pre_user_id = pu.id
         and h.mapped_user_id = pu.mapped_user_id
    );

  select t.id
    into demo_team_id
    from public.teams t
   where t.name = 'Demo Tiger Team'
   order by t.created_at asc
   limit 1;

  if demo_team_id is null then
    insert into public.teams (
      name,
      purpose,
      status
    )
    values (
      'Demo Tiger Team',
      'Manager-led showcase team for SynergyLab demo',
      'active'
    )
    returning id into demo_team_id;
  else
    update public.teams
       set purpose = 'Manager-led showcase team for SynergyLab demo',
           status = 'active',
           updated_at = now()
     where id = demo_team_id;
  end if;

  insert into public.team_members (
    team_id,
    user_id,
    role_in_team,
    is_active,
    joined_at,
    removed_at
  )
  values
    (demo_team_id, '3c2a83c0-fb21-4c42-bce8-6504f0e10001', 'Team Lead', true, now(), null),
    (demo_team_id, '3c2a83c0-fb21-4c42-bce8-6504f0e10002', 'Platform', true, now(), null),
    (demo_team_id, '3c2a83c0-fb21-4c42-bce8-6504f0e10003', 'Quality', true, now(), null),
    (demo_team_id, '3c2a83c0-fb21-4c42-bce8-6504f0e10004', 'Operations', true, now(), null)
  on conflict (team_id, user_id) do update
    set role_in_team = excluded.role_in_team,
        is_active = true,
        removed_at = null,
        joined_at = coalesce(public.team_members.joined_at, excluded.joined_at);

  if exists (
    select 1
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname = 'recompute_team_synergy_report'
  ) then
    perform public.recompute_team_synergy_report(
      demo_team_id,
      'demo-target-seed-2026-03-13'
    );
  end if;
end;
$$;

commit;
