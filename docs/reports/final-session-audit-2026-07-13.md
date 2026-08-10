# 세션 종료 전 종합 감사 (2026-07-13)

- 대상 커밋: `db6638d` (main, working tree clean)
- 범위: (1) 보안/리스크, (2) 문서 현행화, (3) 계약·스펙 현행화
- 방법: 3축 병렬 감사 + 로컬 검증(자격증명 추적 여부, gitleaks 전체 이력 스캔)

## 종합 판정

**내부 베타(D1, 6인) 진행에 블로커 없음 — 조건부 GO.**
크리티컬/하이 등급의 시크릿 유출, RLS 우회, 계약 위반은 발견되지 않았다. 자격증명 파일(`demo/.env`, `scripts/smoke/.env`, `.private/*`, `demo/.vercel/*`)은 전부 미추적+gitignore 커버, git 전체 이력 시크릿 스캔 무발견. 단, **레포 공개 전 필수 항목(M-1, L-1)** 과 문서/계약 현행화 부채가 있어 아래에 우선순위로 기록한다.

---

## 1. 보안/리스크 발견사항

| ID | 심각도 | 내용 | 위치 | 조치 시점 |
|---|---|---|---|---|
| M-1 | MEDIUM | 가명 스킴 `selim*`이 조직명(selim.kr) 유추 노출. 특히 `selim1`이 **공개 배포 번들의 placeholder/예시로 하드코딩** | `demo/src/PublicIntakePage.jsx:512,517` + CHANGELOG/ROADMAP/task/handoff | **레포 공개 전 필수** (중립 토큰으로 교체 + 재배포) |
| M-2 | MEDIUM | 공개 인테이크 Edge Function에 레이트리밋 전무 (JWT 미검증 + CORS `*`). 토큰은 192비트라 열거 불가, 쓰기는 submission count로 게이트 | `supabase/functions/public-intake/index.ts` | 공개 확대 전 필수 (6인 베타에선 수용) |
| M-3 | MEDIUM | 노출됐던 legacy service_role JWT는 disable 처리로 인증 경로 차단됐으나 기술적으로 유효 가능 (Supabase 개별 로테이션 미지원) | handoff §4-A | 필요 시 JWT secret 전체 재발급 (현재 불필요 판단 유지) |
| L-1 | LOW | Vercel projectId/orgId 평문이 커밋 문서에 존재 | `README.md:30`, handoff L44 | 레포 공개 전 제거 |
| L-2 | LOW | gitleaks Docker 이미지 `:latest` 미고정 (공급망) | `.github/workflows/qa-gate.yml:154` | 단기 (버전+digest 고정) |
| L-3 | LOW | SECURITY.md에 실질 신고 연락처 부재 | `SECURITY.md:9-16` | 공개 전 |
| L-4 | LOW | 운영자 피드백 로그 localStorage 평문 (자기 단말, 100건 캡) | `SynergyLabDashboard.jsx:189` | 후속 |
| I-1 | INFO | 토큰 pepper GUC 미설정 시 무염 SHA-256 폴백 (192비트 엔트로피로 실질 위험 없음) | `public-intake-update-2026-04-06.sql:220` | 방어심층으로 pepper 설정 확인 |

**확인된 양호 사항**: RLS 경계(스테이징 데이터는 manager만 조회), 클라이언트는 anon 키만 사용, 토큰 서버측 해시+만료+1회용+재발급 시 자동 revoke, CI에 `pull_request_target` 미사용, 입력 검증 견고(범위/개수/길이/정규식), IP/UA 해시 저장 + 표시명 마스킹.

## 2. 문서 현행화 부채

| 우선순위 | 내용 | 위치 |
|---|---|---|
| P0 | README L26 "Import this repository into Vercel"이 L30 "No Git integration / 수동 배포"와 **모순** — L26을 수동 CLI 기준으로 재서술 | `README.md:26` |
| P1 | README Documentation 인덱스에 2026-06-30~07-10 신규 문서 7+종 누락: 종합평가, AI pre-review 산출물 4종, threshold 시뮬레이션, internal-beta 계획/게이트 문서, d0-readiness, handoff | `README.md:40-135` |
| P1 | ROADMAP "Next (2026-05-19)" 섹션 전체 stale — env 복구(완료)/p01-p05(→selim1~6 대체) 잔존 | `ROADMAP.md:189-213` |
| P1 | task.md next의 D0 readiness 항목이 완료됐는데 pending 잔존 | `task.md:73` |
| P2 | internal-beta 계획서/d0-report의 p01-p10 스킴이 실제(selim1~6)와 불일치 — 정정 노트 권장 | `docs/plans/internal-beta-test-01-2026-06-30.md:21` 등 |

**확인된 양호 사항**: 세션 A의 실체 변경(키 로테이션, secrets 7종, 수동 재배포, 문구 변경, roster)은 README 핵심부/ROADMAP·task Status/CHANGELOG/handoff/scripts README에 정확히 반영됨.

## 3. 계약·스펙 현행화 부채

**정량**: api-contract-v0 문서 엔드포인트 47개 vs 실제 클라이언트 함수 40개 — 문서에만 존재 ≈11, 구현됐으나 미문서 ≈3. data-model.md는 실제 26개 테이블 중 **8개 누락**(2026-02~04 시점에 갱신 정체).

| 우선순위 | 내용 |
|---|---|
| P0/P1 (베타·공개 전) | `data-model.md`에 pre_* 5종 + public_intake_* 2종 + schema_migration_log 추가, Users→profiles(+app_role) 반영 |
| P0/P1 | `api-contract-v0.md`에 `upsertMatrixScores`(self 점수 직접 쓰기) 명문화 — 권한/무결성 계약 공백 |
| P1 | `GET /matrix/{user_id}` 계약(display_mode+history 명시)과 실제 구현(단순 select) 정합화 |
| P1 | LICENSE 최종 유형 확정(법무/운영) — 현 파일은 유효한 내부용 사유 라이선스로 Private 단계 문제 없음, 공개 게이트의 전제 |
| P2 | 미구현 계약 엔드포인트(설문 CRUD 4종, /matrix/sync·recompute, /skills GET, /users 생성·비활성) 상태 태깅 또는 로드맵 이관 |
| P2 | THIRD-PARTY-NOTICES 추가(recharts/lucide/supabase-js), personas provenance 파일에 CC-BY 귀속 라인 보강 |
| P2 | access-control.md에 pre_*/public_intake_* 접근 매트릭스 추가 |

**확인된 양호 사항**: LICENSE는 placeholder가 아닌 실질 사유 라이선스로 Private 정책과 정합. Nemotron CC-BY-4.0 귀속 존재. Belbin 직접 구현 금지 경계 코드 수준에서 준수 확인. display_mode 정규화/sync RPC 정책 문서는 구현과 일치.

## 4. 조치 결과 (2026-07-13 동일 세션 내 수정)

| 항목 | 조치 | 상태 |
|---|---|---|
| M-1 | **가명 기능 구현으로 근본 해소**: 설계 정정 반영 — 설문자가 가명을 정하는 게 아니라 **관리자가 발급 시 가명을 지정**하고 설문 페이지가 이를 자동 표시. `public_intake_invites.respondent_alias` 컬럼 + `issue_public_intake_invite` 옵션 파라미터 + `get_public_intake_link` 평문 반환(additive SQL) + Edge Function 노출 + 관리자 콘솔 가명 입력란 + 페이지 프리필. `selim1` 하드코딩 제거, 중립 문구 교체 | **완료 — 배포 3종 반영 + E2E 검증(2026-07-13)**: alias 발급→Edge 평문 반환→프리필 체인 프로덕션 확인, 회귀 스모크 PASS |
| L-1 | README·핸드오프에서 Vercel projectId/orgId 평문 제거 (gitignored 파일 참조로 대체) | 완료 |
| L-2 | gitleaks 이미지 `:latest` → `v8.30.1` 고정 | 완료 |
| 문서 P0 | README L26 "Import this repository" ↔ 수동 배포 모순 재서술 | 완료 |
| 문서 P1 | README Documentation 인덱스에 신규 문서 13종 추가 | 완료 |
| 문서 P1 | ROADMAP Next·task.md의 완료된 D0 항목 취소선+완료 주석 처리 | 완료 |
| 계약 P0/P1 | api-contract에 `respondent_alias` 계약 + `POST /matrix_scores`(self upsert) 명문화 | 완료 |

**M-1 잔여 배포 3종 (다음 세션, 순서대로)**:
1. DB: `docs/specs/public-intake-alias-update-2026-07-13.sql` 적용 (`qa:ensure-db` 자동 적용 목록에 등록됨 — DB URL 설정 환경에서 실행하거나 Supabase SQL editor로 수동 적용)
2. Edge Function: `supabase functions deploy public-intake --no-verify-jwt`
3. Vercel: `npx vercel@latest deploy --prod` (demo/에서)
- 하위호환: alias 미지정/기존 초대는 수동 입력 경로로 동작. 기발급 selim1~6 초대에 가명 자동 표시를 원하면 alias 지정 후 재발급.

## 5. 조치 결과 (후속 세션, 2026-07-13 세션 로그 유출 대응 ~ 2026-08-10)

| 항목 | 조치 | 상태 |
|---|---|---|
| M-3 | 세션 로그에 평문 노출됐던 legacy `SUPABASE_SERVICE_ROLE_KEY`를 새 `secret` 타입 키로 교체하고, **legacy API 키(anon/service_role)를 프로젝트 단위로 disable** 처리(원래 기록된 "판단 유지"보다 진전됨). `qa:public-intake`/`qa:smoke` 재검증으로 회귀 없음 확인. 잔여: legacy JWT 자체는 Supabase 정책상 개별 삭제가 안 되어 이론상 여전히 유효할 수 있음 — 완전 무효화는 JWT secret 전체 재발급(anon 키/세션 전체 영향)뿐이며 현재는 불필요 판단 유지 | 진전됨 (완전 해소는 선택적 후속) |
| L-3 | `SECURITY.md`에 임시 연락처(`redsunjin@gmail.com`, 전용 보안 메일 마련 전까지) 명시 | 완료 |
| data-model P0/P1 | `data-model.md`에 누락된 8테이블(`pre_users`/`pre_trait_responses`/`pre_skill_assessments`/`pre_skill_items`/`pre_user_mapping_history`/`public_intake_invites`/`public_intake_submissions`/`schema_migration_log`) 추가, `Users`→`profiles`(+`app_role`) 명칭 정합화, FK 참조(`profiles.id`) 일괄 수정, 관계 요약 갱신 — 실제 DB 스키마 조회 기준으로 작성 | 완료 |

**미조치(후속 유지)**: M-2 레이트리밋(공개 확대 전), M-3 완전 무효화(JWT secret 전체 재발급, 선택적), L-4 localStorage, THIRD-PARTY-NOTICES, access-control pre_*/public_* 매트릭스, 커밋 이력 내 selim 언급 정리(레포 공개 전 — 2026-08 기준 조직명 노출이 실제 문제인지는 재검토 필요, 대표 본인 회사 프로젝트라 숨길 의도가 없다면 우선순위 낮음).
