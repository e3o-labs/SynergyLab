-- Survey seed data (LLM generated v1.0)
-- Apply in Supabase SQL Editor (Role: postgres)

begin;

insert into public.trait_surveys (id, title, version, is_active)
values
  ('8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'SynergyLab Work Trait Survey', 'v1.0-llm', true)
on conflict (id) do update
set title = excluded.title,
    version = excluded.version,
    is_active = excluded.is_active;

insert into public.trait_questions (
  id, survey_id, category, prompt_left, prompt_right, order_index, is_active
)
values
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f01', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Tech',   '검증된 레퍼런스 우선',     '가치가 크면 신기능 우선', 1, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f02', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Tech',   '정해진 절차를 유지',       '자동화로 개선',          2, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f03', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Tech',   '현재 업무 심화',           '새 분야 탐색',           3, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f04', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Risk',   '수정 후 출시',             '핵심 기능 우선 출시',     4, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f05', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Risk',   '현상 유지/보완',           '리스크 감수 리팩토링',     5, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f06', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Risk',   '요건 확정 후 진행',         '빠른 프로토타입 제작',     6, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f07', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Collab', '규정 준수',               '상황에 맞춰 유연 적용',    7, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f08', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Collab', '일정 재협의',             '변화 수용',               8, true),
  ('e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f09', '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10', 'Collab', '가능성/리스크 검토 우선', '아이디어 확장 우선',        9, true)
on conflict (id) do update
set category = excluded.category,
    prompt_left = excluded.prompt_left,
    prompt_right = excluded.prompt_right,
    order_index = excluded.order_index,
    is_active = excluded.is_active;

commit;
