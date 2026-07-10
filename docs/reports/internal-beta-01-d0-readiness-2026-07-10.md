# Internal Beta 01 — D0 Readiness Note (2026-07-10)

- Plan: `docs/plans/internal-beta-test-01-2026-06-30.md`
- Run id: `internal_beta_01_2026_07`
- Operator check 기준일: 2026-07-10

## 결과: D0 운영자 점검 PASS

| 체크 | 명령 | 결과 |
| --- | --- | --- |
| 배포 preflight | `qa:public-intake-preflight` | PASS — SPA rewrite (`https://synergylab-demo.vercel.app/public/intake`) + JWT-free Edge Function (`wyvjoxxuwykdxrkcbkgg.supabase.co`) resolve 확인 |
| 공개 설문 E2E | `qa:public-intake` | PASS — 초대 발급→제출→관리자 summary/detail 실환경 경로 |
| 전체 스모크 | `qa:smoke` | PASS — `qa:fast`(유닛 33건+lint+build) + `qa:ensure-db` + RLS smoke + admin smoke |

2026-06-30 검증 리포트(`fde-internal-mvp-gate-automation-verification-2026-06-30.md`)에서 `qa:rls` 중단 원인이던 로컬 Supabase env 부재는 해소됨 — `scripts/smoke/.env`(service role key, 테스트 계정, 배포 URL)와 `demo/.env`(VITE_SUPABASE_URL/ANON_KEY)가 존재하며 smoke 스크립트가 자동 로드함.

## 남은 D0 항목 (사람 액션)

1. **참가자 roster**: 내부 참가자 5-10명(`p01`-`p10` 가명 참조) private working copy 확정 — 관리자 담당. private 파일은 커밋하지 않음(`.private/` 경로 사용).
2. **GitHub Actions secrets 등록** (CI 풀 게이트용, 로컬 실행과는 별개): 저장소 Settings → Secrets에 `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TEST_USER_EMAIL`, `TEST_USER_PASSWORD`, `TEST_MANAGER_EMAIL`, `TEST_MANAGER_PASSWORD` 7종. 등록 전까지 main push의 Smoke Guard는 의도된 실패를 유지.

## 게이트 상태 리마인더

- FDE reliability gate는 현재 `no_go` — 베타는 evidence-collection으로만 진행하고, 역할 추천/advisory 출력을 배치 논의에 사용하지 않는다 (plan §Entry Gates).
- 리뷰어 A/B 검토 시 AI pre-review high-attention 9개 문항을 우선 확인 (`docs/reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10-summary.md`).

## 다음 단계 (D1)

관리자: roster 확정 후 public intake 초대 링크 수동 발급(운영 콘솔) → 외부 승인 채널로 참가자 전달 → private token log 기록.
