# FDE Project Classification Summary v1 (2026-05-18)

## 1. Scope

본 문서는 FDE review packet의 다음 단계로, 현재 저장소 문서에 드러난 진행/예정 워크스트림 5개를 Type A~F 기준으로 1차 수동 분류한 결과다.

주의:

- 이 분류는 외부 고객 프로젝트 목록이 아니라 SynergyLab 내부 제품/검증 워크스트림 기준이다.
- reviewer는 `codex_initial` 단일 초기 분류이며, FDE-L1 human/domain review를 대체하지 않는다.
- 결과는 역할 배치 참고 신호이며 운영 `matrix_scores`, public intake scoring, 개인 역할 판정과 연결하지 않는다.

원본 CSV:

- `docs/reviews/fde-project-classification-review-v1-2026-05-18.csv`

## 2. Classified Workstreams

| Project ref | Workstream | Primary | Secondary | Confidence | Decision |
| --- | --- | --- | --- | --- | --- |
| `CHP-2026-05` | Closed human pilot execution | Type E | Type A | Medium | revise |
| `PIO-2026-05` | Public intake operations maintenance | Type B | Type F | Medium | accept |
| `AEB-ITEM-1-2` | AEB v1.2 content validity review | Type F | Type E | Medium | revise |
| `FDE-RD-2026-05` | FDE role deployment review | Type E | Type A | Medium | revise |
| `FDE-ADMIN-PROTOTYPE` | Admin console role deployment advisory prototype | Type E | Type C | Low | needs_more_review |

## 3. Interpretation

### 3.1 Closed Human Pilot

분류:

- Primary: Type E, 현장 PoC/AI 탐색/신규 기획 검증
- Secondary: Type A, 고변동 고객 맞춤형 SI 구축

이유:

- participant/rater/admin 간 접점이 높고, wording과 오용 리스크에 따라 운영 방식이 바뀔 수 있다.
- AI/AX self-observation, manager/PM rating, outcome note를 분리 수집하는 탐색 성격이 강하다.

권장 역할:

- 필수: FDE형, 연구/탐색형
- 보강: 관리/조율형, QA/품질형, 운영 안정화형

리스크:

- FDE 관찰을 closed human pilot output과 섞으면 참가자가 역할 평가 또는 성과평가로 오해할 수 있다.

권고:

- FDE role-fit 관찰은 participant-facing output이 아니라 reviewer-only worksheet로 분리한다.

### 3.2 Public Intake Operations Maintenance

분류:

- Primary: Type B, 고안정성 운영/유지보수 중심
- Secondary: Type F, 규제/보안/정확도 민감 프로젝트

이유:

- 현재 pilot invite 실행은 Vercel route, Supabase status, JWT-free Edge Function, CORS, staging write path 안정성에 의존한다.
- 실패 시 참가자 초대와 데이터 수집이 직접 차단된다.

권장 역할:

- 필수: 운영 안정화형, QA/품질형, 전문 구현형
- 보강: FDE형, 플랫폼/아키텍처형

리스크:

- preflight가 생략되면 링크 발급/접속/제출 흐름의 장애를 pilot 도중 발견할 수 있다.

권고:

- participant invite 전 `qa:public-intake-preflight`, `qa:public-intake`, `qa:smoke`를 유지한다.

### 3.3 AEB v1.2 Content Validity Review

분류:

- Primary: Type F, 규제/보안/정확도 민감 프로젝트
- Secondary: Type E, 현장 PoC/AI 탐색/신규 기획 검증

이유:

- 문항 리뷰 결과가 scoring이나 product claim으로 과대 해석될 위험이 높다.
- 동시에 v1.2 item bank 자체는 아직 탐색/후보 검증 단계다.

권장 역할:

- 필수: QA/품질형, 연구/탐색형, 전문 구현형
- 보강: methods reviewer, FDE형

리스크:

- `accept`가 content review 통과가 아니라 validated scoring처럼 읽힐 수 있다.

권고:

- review decision label과 operational scoring linkage를 명확히 분리한다.

### 3.4 FDE Role Deployment Review

분류:

- Primary: Type E, 현장 PoC/AI 탐색/신규 기획 검증
- Secondary: Type A, 고변동 고객 맞춤형 SI 구축

이유:

- FDE 자체가 새로운 역할 배치 프레임이므로 문제 정의, 문구 검증, 현장 적용성 확인이 핵심이다.
- stakeholder review와 misuse-risk feedback이 필요하다.

권장 역할:

- 필수: FDE형, 연구/탐색형
- 보강: 관리/조율형, QA/품질형, methods reviewer

리스크:

- FDE가 우월 역할처럼 해석되면 조직 적용 전에 신뢰를 잃는다.

권고:

- FDE-L1 exit 전에 misuse-risk CSV에서 `fde_superiority`, `hr_or_performance_use`, `role_opportunity_bias`를 반드시 확인한다.

### 3.5 Admin Console Role Deployment Advisory Prototype

분류:

- Primary: Type E, 현장 PoC/AI 탐색/신규 기획 검증
- Secondary: Type C, 핵심 엔진/복잡 로직 개발

이유:

- runtime UI는 아직 evidence gate를 통과하지 않은 role deployment advisory를 제품 화면으로 노출한다.
- classification logic, wording, role gap display가 사용자에게 자동 배치처럼 보일 수 있다.

권장 역할:

- 필수: FDE형, 전문 구현형, QA/품질형
- 보강: 연구/탐색형, 플랫폼/아키텍처형, 관리/조율형

리스크:

- FDE-L1 review 없이 runtime UI를 만들면 advisory가 자동 역할 판정처럼 보일 수 있다.

권고:

- Phase FDE-2 회고 전에는 구현하지 않는다.
- prototype scope는 FDE-L1 review summary 이후 확정한다.

## 4. Cross-Workstream Findings

공통 패턴:

- 현재 FDE 관련 워크스트림은 Type E가 많다. 즉, 확정 기능 개발보다 탐색/파일럿/검증 성격이 강하다.
- public intake 운영은 Type B로 분리해 안정성 중심으로 관리해야 한다.
- AEB 문항/검증 트랙은 Type F 성격이 강하므로 product claim boundary가 핵심이다.
- runtime UI는 가장 늦게 시작해야 한다.

역할 배치 관점:

- FDE형은 closed pilot, FDE role deployment review, 향후 admin advisory prototype에서 필요하다.
- QA/품질형은 모든 워크스트림에서 early guardrail 역할로 필요하다.
- 운영 안정화형은 public intake 운영 유지점검에서 필수다.
- methods reviewer는 AEB/FDE 검증 트랙에서 명시적으로 필요하다.

## 5. Decision

현재 상태 기준 권장 결정:

- Public intake operations maintenance: `accept`
- Closed human pilot execution: `revise`, FDE 관찰 분리 조건
- AEB v1.2 content validity review: `revise`, decision label 오용 방지 조건
- FDE role deployment review: `revise`, misuse-risk feedback 선행 조건
- Admin console role deployment advisory prototype: `needs_more_review`, runtime 구현 보류

## 6. Next Actions

1. 이 CSV를 reviewer별로 복제해 최소 2명 이상 human/domain review를 실행한다.
2. `CHP-2026-05`에서 FDE role-fit 관찰을 결합할 경우 participant-facing 결과와 분리한다.
3. `FDE-ADMIN-PROTOTYPE`은 FDE-L1 review summary 전까지 구현하지 않는다.
4. 다음 산출물은 `fde-role-deployment-review-summary-v1-YYYY-MM-DD.md`로 작성한다.

## 7. 2026-05-19 Addendum

사용자 결정에 따라 `FDE-ADMIN-PROTOTYPE`은 범위를 축소한 `FDE-ADMIN-RUNTIME-V0` preview-only 기능으로 먼저 구현되었다.

변경된 범위:

- 관리자 콘솔 실제 팀 관리 패널에서만 노출한다.
- 6개 프로젝트 축과 선택 팀 역할 신호를 기준으로 Type A-F, 필수/보강 역할, 역할 공백을 미리 보여준다.
- 결과를 저장하지 않는다.
- public intake 문항, participant-facing 결과, 운영 `matrix_scores`, 자동 역할 배정, HR/성과평가 용도에 연결하지 않는다.

따라서 2026-05-18의 `needs_more_review` 판정은 폐기된 것이 아니라, preview-only runtime v0에 대한 human/domain review와 misuse-risk review를 요구하는 상태로 유지한다.

후속 산출물:

- `docs/specs/fde-admin-advisory-runtime-v0-2026-05-19.md`
- `docs/reviews/fde-project-classification-reviewer-a-v1-2026-05-19.csv`
- `docs/reviews/fde-project-classification-reviewer-b-v1-2026-05-19.csv`
- `docs/reviews/fde-role-deployment-review-summary-template-v1-2026-05-19.md`
