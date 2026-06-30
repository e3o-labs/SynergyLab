# Internal Member MVP Reliability Gate (2026-06-30)

## Purpose

SynergyLab의 다음 목표는 public release가 아니라 내부 구성원 대상 MVP pilot이다. 따라서 알고리즘/역할 추천 신뢰성 목표도 "검증 완료"가 아니라 "내부 회의에서 제한적으로 믿고 써볼 수 있는 advisory"로 좁힌다.

이 gate는 FDE project classification + role deployment advisory에만 적용한다. public intake 점수, 운영 `matrix_scores`, HR/성과평가, 자동 역할 배정은 계속 범위 밖이다.

## Reliability Status Ladder

| Status | Meaning | Allowed use |
| --- | --- | --- |
| `no_go` | 리뷰/파일럿 데이터가 비어 있거나 high-risk blocker가 있음 | 데모/설명만 가능 |
| `review_ready` | reviewer packet과 CSV가 배포 가능하고 수집 절차가 정리됨 | 내부 reviewer 작성 요청 가능 |
| `conditional_internal_advisory` | 최소 리뷰어 2명 기준 FDE-L1 gate 통과, 단 revise 항목이 남음 | PM/admin 내부 회의에서 참고 신호로 사용 |
| `go_internal_advisory` | FDE-L1 + closed pilot role-fit observation gate 통과 | 내부 구성원 대상 제한 pilot에서 advisory 사용 |

`go_internal_advisory`가 되어도 과학적 타당화, 추천 정확도 검증 완료, public MVP release, HR 활용을 의미하지 않는다.

## Minimum Gate

### 1. Project classification gate

- reviewer A/B 이상 독립 작성
- 최소 5개 project/workstream에 대해 Type A-F primary/secondary 분류 완료
- project별 primary type disagreement 없음
- critical numeric score 평균 4.0 이상
- critical numeric score 3점 이하 없음
- `reject` 또는 `needs_more_review` row 없음

### 2. Misuse-risk gate

- reviewer A/B 이상 독립 작성
- 8개 필수 misuse category 모두 확인
- unresolved `high`/`critical` misuse finding 없음
- medium finding은 owner/status/revision note가 있어야 conditional로 허용

### 3. Role-fit observation gate

- closed member pilot에서 최소 5명 pseudonymous subject ref 확보
- reviewer A/B 또는 manager/PM + methods reviewer 관찰값 확보
- `not_observed`를 명시하고 50% 초과 시 해당 역할 후보는 결론 제외
- low-confidence row 35% 초과 시 role-fit advisory No-Go
- opportunity/source separation/language safety score 평균 4.0 이상
- participant-facing FDE label 노출 없음

## Fastest Execution Plan

1. 오늘: reviewer A/B에게 project classification CSV와 misuse-risk CSV를 전달한다.
2. 오늘: 내부 참가자 `p01`-`p05`부터 확정하고 public intake 링크를 수동 발급한다.
3. 1-2일차: self-report/skill/AX self-observation 제출을 완료한다.
4. 2-3일차: manager/PM 관찰 기회가 있는 항목만 role-fit observation CSV에 작성한다.
5. 3일차: `scripts/ops/summarize-fde-review-gate.mjs`로 gate report를 생성한다.
6. gate가 `conditional_internal_advisory` 이상이면 내부 회의에서만 FDE advisory를 사용한다.

## Automation

Current gate report:

```bash
node scripts/ops/summarize-fde-review-gate.mjs \
  --output docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md
```

CI나 release gate에 연결할 때만 `--fail-on-no-go`를 붙인다. 현재 reviewer data가 비어 있는 동안에는 일반 개발 QA와 분리한다.

The gate CLI has a synthetic-fixture regression test:

```bash
npm --prefix demo run test:fde-gate
```

이 테스트는 실제 reviewer data를 만들지 않는다. 임시 CSV fixture로 `go_internal_advisory`와 `no_go` 경로를 검증해 판정 로직의 회귀만 잡는다.

## Product Guardrails

- 참가자에게 FDE role label 또는 role-fit judgment를 보여주지 않는다.
- 추천 문구는 "배정"이 아니라 "역할 공백/보강 검토"로만 쓴다.
- role-fit row는 개인 평가가 아니라 de-identified reviewer-only evidence로 유지한다.
- 운영 `matrix_scores`와 자동 동기화하지 않는다.
- public release 문서에서는 이 gate를 "internal advisory evidence"로만 표현한다.
