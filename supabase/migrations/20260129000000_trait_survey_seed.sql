-- GENERATED FILE — do not edit. Source: docs/specs/survey-seed-2026-01-29.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Survey seed data for Phase 2 (v1.0)
-- Apply in Supabase SQL Editor (Role: postgres)

begin;

insert into public.trait_surveys (id, title, version, is_active)
values
  ('8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'SynergyLab Work Trait Survey', 'v1.0', true)
on conflict (id) do update
set title = excluded.title,
    version = excluded.version,
    is_active = excluded.is_active;

insert into public.trait_questions (
  id, survey_id, category, prompt_left, prompt_right, order_index, is_active
)
values
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f01', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Tech',  '레퍼런스가 많고 검증된 버전 선호', '베타라도 혁신 기능이 있으면 도입', 1, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f02', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Tech',  '기존 절차 준수', '스크립트/툴로 자동화 선호', 2, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f03', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Tech',  '현재 업무 심화', '트렌드/신규 언어 탐색', 3, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f04', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Risk',  '완벽 수정 후 출시', '핵심 동작 우선, 추후 핫픽스', 4, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f05', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Risk',  '최대한 유지/래핑', '리스크 감수 리팩토링 선호', 5, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f06', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Risk',  '스펙 확정 후 개발', '빠르게 프로토타입 제작', 6, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f07', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Collab','엄격 준수', '상황에 맞춰 유연 적용', 7, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f08', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Collab','일정 변경 요구', '변화 수용, 흥미 탐색', 8, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f09', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Collab','가능성/리소스 먼저 검토', '아이디어 확장에 집중', 9, true)
ON CONFLICT (id) DO UPDATE
SET category = excluded.category,
    prompt_left = excluded.prompt_left,
    prompt_right = excluded.prompt_right,
    order_index = excluded.order_index,
    is_active = excluded.is_active;

commit;
