# FDE Project Application Analysis (2026-05-18)

## 1. Purpose

본 문서는 `FDE organization design documentation set`을 현재 SynergyLab 프로젝트에 적용하기 위한 분석 결과를 정리한다.

대상 문서:

- `docs/concepts/fde-role-model-synergylab-v1.md`
- `docs/specs/fde-role-fit-assessment-framework-v1.md`
- `docs/specs/project-role-deployment-matrix-v1.md`
- `docs/specs/project-type-classification-checklist-v1.md`
- `docs/plans/fde-adoption-roadmap-v1.md`

적용 목적은 FDE를 개인 우열 평가나 자동 인사 판단으로 쓰는 것이 아니라, 프로젝트 특성에 맞는 역할 배치와 팀 구성 검토를 돕는 advisory layer를 만드는 것이다.

## 2. Current Project State

현재 SynergyLab에는 FDE 적용에 필요한 기반이 일부 이미 있다.

구현/운영 상태:

- Public intake는 `/public/intake/{token}` 경로로 운영 가능하다.
- 관리자 콘솔에서 pre-user 등록, 공개 설문 링크 발급/회수, 제출 summary/detail 확인이 가능하다.
- 제출 데이터는 staging/admin-review 입력으로 보관되며 운영 `matrix_scores`에 자동 반영하지 않는다.
- 팀 운영 콘솔에는 팀 생성/수정, 멤버 관리, 팀 시너지 리포트 조회/재계산/JSON export가 있다.
- 배포 검증은 2026-05-14 기준 Supabase `ACTIVE_HEALTHY`, Vercel production env, `qa:public-intake-preflight`, `qa:public-intake`, `qa:smoke` PASS로 문서화되어 있다.

문서/검증 기반:

- AEB는 설문/점수화/팀 기준선/검증 절차를 운영 기능과 분리한다.
- AX capability, team contribution balance, manager/PM behavior rating, validation outcome schema가 이미 draft로 존재한다.
- `team_project_outcomes`, role placement decision, manager/PM rating, recommendation feedback 계열은 non-applied validation draft로 남아 있다.

현재 없는 것:

- 프로젝트 자체를 6개 축으로 분류하는 운영 UI.
- FDE/전문 구현형/플랫폼형/운영 안정화형/QA형 등 역할군 적합도를 저장하는 적용 스키마.
- 프로젝트 유형별 권장 역할 배치와 실제 팀 구성을 비교하는 product flow.
- FDE 판단을 위한 human/domain review 템플릿.

## 3. Application Fit

FDE 문서는 현재 시스템에서 새 점수 축이라기보다 `project-context-aware role deployment` 레이어로 적용하는 것이 맞다.

적합한 연결 지점:

| FDE 문서 내용 | 현재 프로젝트 연결 지점 | 적용 방식 |
| --- | --- | --- |
| FDE 역할 정의 | AEB/AX 조직 목적 문서 | claim boundary와 용어 정리 |
| 역할 적합도 평가 프레임 | manager/PM behavior rating, public intake staging | 별도 role-fit advisory signal |
| 프로젝트 유형 체크리스트 | AX validation project context | 프로젝트/TFT context 입력 폼 |
| 역할 배치 매트릭스 | 팀 운영 콘솔, 팀 시너지 리포트 | 현재 팀 vs 권장 역할 공백 비교 |
| FDE 도입 로드맵 | closed human pilot 이후 운영 파일럿 | 3~5개 프로젝트 제한 파일럿 |

부적합한 직접 연결:

- FDE 적합도를 운영 `matrix_scores`에 자동 반영.
- 공개 설문 응답만으로 FDE/비-FDE를 판정.
- FDE를 사용자 프로필의 고정 역할 라벨로 즉시 저장.
- 채용, 보상, 성과평가, 자동 배제에 사용하는 리포트 문구.

## 4. Recommended Product Shape

권장 product shape는 `FDE Role Deployment Pilot`이다.

### 4.1 Project Classification

관리자 또는 PM이 프로젝트/TFT를 아래 6개 축으로 기록한다.

- 요구사항 변동성
- 고객/현업 접점 빈도
- 운영 안정성 민감도
- 기술 복잡도
- AI/자동화 개입 여지
- 일정 압박도

출력은 단일 정답이 아니라 다음 형태로 제한한다.

```text
주유형: Type A
보조유형: Type E
필수 역할: FDE형, 전문 구현형
권장 보강: QA/품질형, 관리/조율형
리스크 메모: 고객 변경이 구현팀에 직접 누적될 가능성
```

### 4.2 Role Fit Review

개인 또는 후보자에 대해서는 단일 FDE 점수를 만들지 않는다. 아래 입력을 분리한다.

- self-report: public intake 설문/스킬/AX self-observation
- observed behavior: manager/PM rating
- context: 수행 프로젝트 유형, 역할 기회, 관찰 가능성
- outcome: 재작업, 운영 이슈, 고객 조율, 품질, 일정 결과

출력은 아래처럼 제한한다.

```text
이 구성원은 고변동 고객 맞춤형 프로젝트에서 문제 재정의와 조율 신호가 관찰되었습니다.
다만 관찰 프로젝트가 1개뿐이므로 FDE 리드 단독 배치 근거로 쓰지 않습니다.
전문 구현형과 함께 배치하는 파일럿 후보로 검토할 수 있습니다.
```

### 4.3 Team Deployment Advisory

팀 시너지 리포트는 현재 범용 균형 지표 중심이다. FDE 적용 시에는 프로젝트 유형을 먼저 선택하고, 그 유형에 필요한 역할 공백을 advisory로 표시해야 한다.

예:

```text
프로젝트 유형: Type A
권장 역할: FDE 1, 전문 구현 2~3, QA/품질 1, 관리/조율 0.5~1
현재 팀: FDE 후보 0, 전문 구현 3, QA/품질 0
권고: 고객 변경 흡수와 실패 시나리오 검토 역할을 파일럿 기간 동안 보강한다.
```

## 5. Data Model Implication

FDE 적용은 즉시 운영 SQL로 적용하지 말고 non-applied draft부터 설계한다.

권장 신규/확장 grain:

| Grain | Purpose | 기존 연결 후보 |
| --- | --- | --- |
| `fde_project_context` | 프로젝트 6축 분류와 Type A~F 기록 | `ax_project_context` |
| `fde_role_fit_observation` | 역할 적합도 관찰 근거 기록 | `ax_behavior_ratings`, `team_qualitative_ratings` |
| `fde_role_deployment_decision` | 역할 배치 결정/거절/수용 이유 기록 | `ax_role_placement_decision` |
| `fde_deployment_review` | 파일럿 회고와 오용 리스크 기록 | `team_recommendation_feedback` |

최소 필드 후보:

```csv
project_id,team_id,project_type_primary,project_type_secondary,
requirement_volatility,customer_touch_frequency,operational_sensitivity,
technical_complexity,ai_automation_potential,delivery_pressure,
recommended_required_roles,recommended_support_roles,risk_note,created_by,created_at
```

```csv
subject_ref_type,subject_ref_id,project_id,role_candidate,
evidence_source,observed_signal,not_observed,opportunity_level,
confidence,reviewer_role,review_period_start,review_period_end,created_at
```

## 6. Application Phases

### Phase FDE-0. Documentation Indexing

Status: this analysis document.

작업:

- FDE 문서 세트를 README/ROADMAP/task에 연결한다.
- FDE가 AEB/AX 위의 역할 배치 레이어임을 명시한다.
- 운영 `matrix_scores` 자동 반영 금지를 유지한다.

### Phase FDE-1. Human Review Pack

목표:

- FDE 역할 정의, 역할 적합도 프레임, 프로젝트 매트릭스를 최소 2명 이상 human/domain review 가능한 단위로 전환한다.

산출물:

- FDE role-fit review packet.
- 프로젝트 유형 분류 CSV 템플릿.
- 역할 적합도 관찰 CSV 템플릿.
- misuse-risk feedback template.

게이트:

- FDE를 우월 역할로 해석할 수 있는 문구가 제거되어야 한다.
- `not_observed`와 낮은 신호가 구분되어야 한다.
- 고객 접점이 낮은 역할을 낮은 역량처럼 표현하지 않아야 한다.

### Phase FDE-2. Closed Pilot Without Runtime Change

목표:

- 3~5개 프로젝트/TFT와 5~10명 구성원을 대상으로 문서/CSV 기반 파일럿을 실행한다.

작업:

- 프로젝트를 Type A~F로 분류한다.
- 현재 팀 구성을 역할군 관점으로 수동 매핑한다.
- manager/PM 관찰 근거와 outcome note를 분리 수집한다.
- 추천/배치 판단이 실제 회의에서 도움이 됐는지 기록한다.

금지:

- 공개 설문만으로 FDE 역할을 판정.
- 운영 점수 자동 갱신.
- 팀원에게 확정 역할 라벨 부여.

### Phase FDE-3. Admin Console Prototype

목표:

- 운영 콘솔에 `Project Classification` read/write 화면을 추가한다.

범위:

- 프로젝트 6축 입력.
- Type A~F 추정 preview.
- 권장 역할 우선순위 표시.
- 팀 선택 시 현재 구성과 권장 역할의 차이 표시.

비범위:

- 개인 자동 추천.
- 채용/인사평가 리포트.
- `matrix_scores` 변경.

검증:

- `npm --prefix demo run qa:fast`
- `npm --prefix demo run qa:admin`
- `npm --prefix demo run qa:smoke`

### Phase FDE-4. Evidence Linkage

목표:

- FDE 역할 배치 제안이 실제 outcome과 어떤 관계가 있는지 검증한다.

작업:

- AX validation outcome schema와 연결한다.
- role placement decision accepted/rejected를 기록한다.
- 재작업, 고객 조율, 장애/운영 이슈, 품질, 일정 outcome을 분리 분석한다.

게이트:

- 프로젝트/TFT outcome 10개 미만에서는 product claim을 만들지 않는다.
- 프로젝트/TFT outcome 20개 이상 전까지는 operational candidate로 보지 않는다.

## 7. UI Application Analysis

현재 앱 기준 적용 후보:

| 화면 | 현재 상태 | FDE 적용 후보 |
| --- | --- | --- |
| Public intake | 설문/스킬/AX self-observation 제출 | 당장 확장하지 않음. survey fatigue와 오용 위험이 큼 |
| Admin pre-user panel | 링크 발급/제출 상세 확인 | 제출 상세에 role-fit review 대상 표시 가능 |
| Admin team panel | 팀 CRUD/멤버 관리 | 프로젝트 유형 선택 후 역할 공백 advisory 추가 |
| Team synergy report | 균형/역할 다양성/경고 표시 | 프로젝트 유형별 역할 우선순위와 결합 |
| Dashboard simulator | 로컬 조합 시뮬레이션 | FDE 적용 후에는 project type selector를 추가할 수 있음 |

`/goal` 또는 slash goal 메뉴가 필요하다면 FDE 적용 후에는 독립 랜딩이 아니라 운영 콘솔 내 shortcut으로 두는 것이 맞다.

권장 메뉴 구조:

```text
운영 콘솔
  - pre-user / public intake
  - team operations
  - project classification
  - role deployment advisory
  - audit log
```

## 8. Risk Analysis

핵심 리스크:

- FDE를 우월 역할로 오해할 수 있다.
- self-report를 역할 판정으로 과대 해석할 수 있다.
- 고객 접점 기회가 없던 사람을 낮은 FDE 신호로 잘못 해석할 수 있다.
- 전문 구현형/플랫폼형/운영형/QA형을 보조 역할처럼 낮게 표현할 수 있다.
- 프로젝트 유형이 바뀌었는데 초기 분류를 계속 사용할 수 있다.
- public intake 문항을 늘리면 응답 피로와 중도 이탈이 늘 수 있다.

대응:

- 모든 product wording은 "역할 배치 참고 신호"로 제한한다.
- `not_observed`, `opportunity_level`, `confidence` 필드를 필수화한다.
- 프로젝트 유형은 kickoff 후 2~4주 내 재평가한다.
- 역할 공백 권고는 개인 결함이 아니라 팀 구성 리스크로 표현한다.
- FDE 기능은 closed pilot 후에만 runtime UI로 이동한다.

## 9. Recommended Immediate Work

우선순위:

1. README/ROADMAP/task에 FDE 문서 세트와 본 적용 분석 문서를 연결한다.
2. FDE human review packet과 CSV 템플릿을 작성한다.
3. 현재 진행/예정 프로젝트 3~5개를 Type A~F로 수동 분류한다.
4. closed human pilot 결과 수집과 FDE role-fit 관찰을 결합할지 결정한다.
5. runtime 변경은 Phase FDE-2 회고 후에 시작한다.

현재 시점 결론:

- FDE 문서는 프로젝트에 적용 가능하다.
- 단, 첫 적용 단위는 public intake 확장이 아니라 `project classification + role deployment advisory`여야 한다.
- 운영 점수와 자동 역할 판정에는 아직 연결하지 않는다.
- 기존 AEB/AX validation framework와 같은 evidence gate를 통과한 뒤 관리자 UI로 이동한다.
