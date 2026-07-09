# SynergyLab 서비스 종합 평가 보고서

- 평가일: 2026-07-09
- 평가 범위: 이론적 배경/기준, 성능(검증 근거), 발전 가능성/개선 과제, 운영 하네스 구조, 발전형 루프
- 평가 방법: 저장소 전체 문서(`docs/` 91개 md + 19개 sql), 코드(`demo/src`, `supabase/functions`, `scripts/`), CI/거버넌스(`.agent/`, `.github/workflows/`) 4개 영역 병렬 조사

---

## 한 줄 결론

SynergyLab은 **"검증 인프라는 이례적으로 성숙하지만, 그 인프라에 아직 실제 데이터가 한 건도 흐르지 않은" 프로젝트**다. 이론은 영감(inspiration) 수준, 성능 증거는 0건(신뢰성 게이트 `no_go`), 운영 하네스는 잘 잡혀 있으나 발전형 루프는 절반만 자동화된 **개루프(open loop)** 상태다. 가장 큰 리스크는 기술이 아니라 **"사람 데이터 수집 실행"이 계속 미뤄지고 문서만 쌓이는 패턴**이다.

---

## 1. 이론적 배경과 기준 평가

### 1-1. 구조

Skill(X축)/Trait(Y축) 이원 매트릭스 → 팀 시너지 지표(balance/diversity/safety proxy) → AEB(측정모델·문항은행) → AX 역량모델 → FDE 역할 배치 advisory의 5개 레이어. Big Five/HEXACO, Belbin, Edmondson 심리적 안전감, Palantir식 FDE, NIST AI RMF / ISO/IEC 42001 등을 배경 이론으로 인용한다.

핵심 산식(`docs/specs/team-synergy-metrics.md` §3):

```
balance_index   = round(100 * (1 - variance / maxVariance))   # 4분면 균등 분포 가정
role_diversity  = round(100 * (simpson / maxSimpson))          # Simpson diversity
psychological_safety_proxy = round(100 * (1 - min(1, stdDevY/50)))
score_total     = round(balance_index*0.4 + role_diversity*0.3 + psych_safety*0.3)
```

측정 모델 v1(`docs/specs/algorithm-evidence-measurement-model-v1.md`)은 9문항을 3 domain × 3 construct로 구조화하고 response quality, confidence(해석 가능성), team-local calibration, L0~L4 검증 게이트를 정의한다.

### 1-2. 강점

- **오남용 가드레일의 일관성**: "채용/보상/성과평가 자동 판단 금지", "검증 전 운영 `matrix_scores` 자동 반영 금지"가 모든 스펙 문서에 반복 명시되며, 코드 수준(staging 분리, preview-only)에서도 지켜진다.
- **한계의 자기 문서화**: 자체 peer review(`docs/reviews/ax-evidence-peer-review-2026-04-28.md`)가 측정 준비도를 "incomplete"로 판정하는 등, 검증 부재를 스스로 인정한다. "과학으로 위장한 도구"가 아니라 **"검증 전 advisory로 명시적으로 한정한 정직한 MVP"**로 평가 가능하다.
- **단계적 검증 게이트(L0~L4)**: content validity → 신뢰도(N≥30) → 실무 유용성(N≥100) → SaaS evidence package로 이어지는 로드맵이 정의되어 있다.

### 1-3. 약점 (핵심 4가지)

1. **개념 모순**: 개념서(`docs/concepts/skill-trait-synergy.md`)는 Y축을 "Big Five/HEXACO 기반"이라 표방하지만, 5개 직교 요인을 Guardian↔Explorer **단일축으로 붕괴**시켜 Big Five의 다차원 독립성 전제와 정면 배치된다. `docs/reviews/survey-theory-scoring-review-2026-04-21.md`가 이미 지적했으나 개념서가 수정되지 않아 내부 문서 간 모순이 남아 있다.
2. **산식 근거 부재**: 가중치 0.4/0.3/0.3, 경고 임계값 40 등 모든 수치가 데이터 근거 없는 임의 설정. 특히 balance_index의 "4분면 균등 분포 = 좋은 팀" 가정은 FDE 모델이 권장하는 불균등 스쿼드 구성과 서로 모순된다.
3. **`psychological_safety_proxy` 명명 오류**: 성향 분산이 낮은 것을 심리적 안전감으로 표기 — Edmondson 개념과 불일치하며, 집단사고(groupthink) 위험을 "안전"으로 오독시킬 수 있다. 자체 리뷰가 개명(`trait_cohesion_proxy`)을 권고했으나 미반영.
4. **construct당 단일 문항**: 신뢰도(Cronbach α) 산출이 구조적으로 불가능. v1.2 문항은행(27개 후보)이 보완 설계이지만 content validity review 미실행.

---

## 2. 성능(검증 근거) 평가

### 2-1. 오늘 주장할 수 있는 것

초대 발급 → 공개 설문 제출 → 관리자 검토의 전체 플로우가 배포 환경(Vercel + Supabase Edge Function)에서 **기술적으로 작동한다**는 것뿐이다.

| 항목 | 결과 | 성격 |
|---|---|---|
| Agent 공개 인테이크 파일럿 | PASS | 합성 페르소나 8개 (사람 아님) |
| 설문 배포 검증 (2026-05-14) | PASS | preflight/CORS/JWT-free/RLS/admin 스모크 |
| FDE 게이트 자동화 검증 | PASS | 합성 fixture 회귀 테스트 한정 |
| 프로젝트 완성 UAT | 자동 게이트만 Go | 역할별 수동 UI 검증은 Pending |

### 2-2. 주장할 수 없는 것 (현재 상태)

- **실제 인간 데이터 0건** — closed human pilot(5~10명)과 `internal_beta_01_2026_07`은 runbook만 존재, 실행 결과 리포트 없음.
- **FDE 신뢰성 게이트 `no_go`** (`docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md`) — 리뷰어 A/B 워크시트(분류 10행, 오용리스크 16행, 역할적합 70행)가 전부 공란. 현재 FDE 역할 추천은 내부 회의 참고용으로도 사용 불가, 데모/설명만 허용.
- **통계적 타당성 지표 전무** — agreement rate, inter-rater, 신뢰도 계수가 어떤 리포트에도 없음. 현재 위치는 L0~L1 사이, L2(N≥30)는 착수 전.
- **만성 블로커** — 로컬 `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` 미설정으로 `qa:smoke`가 `qa:rls`에서 중단되는 문제가 2026-02부터 반복.

---

## 3. 하네스 구조 검토

### 3-1. 판정: 설계는 잡혀 있음, 단 반쪽

### 3-2. 운영 하네스 — 잘 잡힌 부분

- **단일 진입점 게이트 체인**: `qa:fast`(유닛 2종 + lint + build) → `qa:rls`(스키마 ensure + RLS 경계) → `qa:admin` → `qa:smoke`. 로컬과 CI(`.github/workflows/qa-gate.yml`)가 동일 명령 재사용. 배포 전용 preflight(`qa:public-intake-preflight`)와 합성 파일럿(`qa:agent-pilot`)은 의도적으로 분리.
- **마이그레이션 규율**: `scripts/smoke/ensure-pre-user-schema.mjs`가 SQL 적용 이력을 SHA-256 해시와 함께 `schema_migration_log`에 기록.
- **에이전트 거버넌스**(`.agent/agent.md`): 세션 동기화 루틴(agent.md → README → ROADMAP/task → CHANGELOG), Plan-Forward 승인, 멀티에이전트 기본 No-Go + Go/No-Go 체크리스트, 3-페르소나(Auditor → QA → Writer) QA 워크플로. 1인+에이전트 개발 체제로는 이례적으로 성숙.
- **릴리스 게이트**(`docs/plans/public-release-process.md`): `qa:smoke` 연속 2회 PASS + 2인 승인 + 공개 프로세스 문서화.
- **보안 처리 견고**: RLS 관련 구문 48개, SECURITY DEFINER 권한 함수, service-role 키는 Edge Function에만, 공개 설문 토큰 서버 해싱 + 표시명 마스킹.

### 3-3. 운영 하네스 — 갭

- **모니터링/관측성 전무**: 배포 후 런타임 에러·지표 수집 자동화 없음. "모니터링 담당자 지정"은 사람 프로세스일 뿐.
- **롤백이 문서 수준**: `rollback_plan_required: true` 플래그만 있고 역마이그레이션/롤백 스크립트 없음.
- **CI 스모크의 조건부 무력화**: secret 미설정·포크 PR이면 smoke job이 skip되어 required check가 사실상 비어버릴 수 있음(qa-gate.yml 조건부 게이트).
- **테스트 커버리지 빈약**: 유닛 테스트 실질 2개(`fdeRoleAdvisory`, `fde-gate` CLI). `demo/src/SynergyLabDashboard.jsx` 4,189줄(앱 코드의 74%, useState 96개) God-component에는 테스트 전무 — 하네스의 최대 사각지대.

### 3-4. 발전형 루프 — 개루프(반자동) 판정

WG-3 팀 시너지 튜닝 파이프라인이 명목상의 발전 루프다:

```
피드백 로그 → [자동] analyze-team-synergy-feedback-log.mjs → 권고안 JSON
           → [자동] generate-team-synergy-v12-candidates.mjs → 보수/공격 후보 + SQL 프리뷰
           → [수동] SQL 작성 → qa:smoke → 승인 → 적용 → (되먹임 없음)
```

- **분석 → 후보생성 2단계만 스크립트화**. 이후(후보 선택, 적용, 롤백, 적용 후 효과 재측정)는 전부 수동.
- **적용 결과를 다음 사이클로 되먹이는 클로징 메커니즘이 없음** (적용 전후 비교/A-B 자동화 부재).
- 피드백 로그 수집 자체가 수동 JSON export 기반.
- FDE 신뢰성 게이트(`scripts/ops/summarize-fde-review-gate.mjs`)는 별개 트랙으로 튜닝 루프와 미연결.
- 안전 우선 설계(`auto_apply: false`, `requires_manual_review: true`)는 현 단계에 적절하나, "발전형 루프"라 부르려면 루프를 닫는 마지막 단계가 필요하다.

---

## 4. 구현 상태 요약 (문서 대비)

- 실행 코드: demo/src 5,685줄 + Edge Function 289줄 ≈ 6천 줄. 문서: `docs/` 약 17,750줄 — **문서:코드 ≈ 3:1의 극단적 문서 편중**.
- 핵심 알고리즘 레이어(AEB/AX/team_contribution_balance)의 SQL 상당수가 **운영 미적용 draft** 상태.
- 프런트엔드는 TypeScript 미사용(JS), 백엔드 Edge Function만 TS.
- 현재 마일스톤: `internal_beta_01_2026_07` (5~10명 내부 evidence-collection beta) 직전 단계, 저장소는 MVP 게이트 충족 전까지 Private 유지.

---

## 5. 발전 가능성과 개선 과제

### 5-1. 발전 가능성 — 높음

1. 검증 게이트·리뷰 템플릿·자동 판정 스크립트가 완비되어 있어 **데이터만 넣으면 즉시 증거가 산출되는 구조**.
2. staging/advisory와 운영 점수의 분리가 코드 수준에서 지켜지고 있어 검증된 알고리즘으로의 교체 비용이 낮음.
3. 오남용 가드레일 덕분에 규제/윤리 리스크가 낮은 상태에서 SaaS evidence package(L4)로 가는 로드맵이 이미 정의됨.

### 5-2. 개선 과제 (우선순위 순)

| 순위 | 과제 | 내용 |
|---|---|---|
| P0 | **검증 실행 그 자체** | Supabase env 복구 → `qa:smoke` 언블록 → 리뷰어 A/B CSV 작성 수집 → p01~p05 내부 베타 실제 실행 → 게이트 재판정. 이 프로젝트의 병목은 100% 여기다. 추가 설계 문서는 불필요. |
| P0 | **이론 문서 정합화** | 개념서의 "Big Five 기반" 표현을 "업무 선호 지표"로 수정, `psychological_safety_proxy` → `trait_cohesion_proxy` 개명 (자체 리뷰 권고의 반영). |
| P1 | **God-component 분해** | 대시보드 4,189줄을 화면/패널 단위로 분리, 시너지 산식 등 핵심 계산을 순수 함수로 추출해 유닛 테스트 대상으로 전환. 없으면 내부 베타 중 UI 회귀를 하네스가 잡지 못함. |
| P1 | **발전형 루프 닫기** | 피드백 로그 DB 적재 자동화 + 임계값 변경 적용 전후 지표 비교 리포트 자동 생성. 이 두 가지로 개루프가 폐루프에 근접. |
| P2 | **운영 관측성** | Edge Function 에러 알림, 제출 실패율 등 최소 모니터링 + 롤백 SQL 자동 생성. 내부 베타 전 최소 알림 필수. |
| P2 | **CI 강화** | smoke job skip 시 명시적 실패 처리, 시크릿 자동 스캔(gitleaks 등) 도입, 게이트 `--fail-on-no-go`를 릴리스 체크리스트에 실제 배선. |

---

## 6. 종합

이 서비스의 이론·성능은 아직 "주장 전 단계"이지만, 그것을 정직하게 관리하는 하네스는 갖춰져 있다. 지금 필요한 것은 새로운 설계 문서가 아니라, **이미 만들어 둔 파이프라인에 첫 번째 실제 인간 데이터를 흘려보내는 실행**이다.
