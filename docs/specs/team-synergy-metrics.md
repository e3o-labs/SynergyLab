# Team Synergy Metrics v0

본 문서는 팀 시너지 지표의 **최소 계산 규칙**을 정의합니다.
MVP 단계에서는 대시보드/팀 시뮬레이터에서 **프론트 계산**을 기준으로 합니다.

---

## 1) 입력
- 팀 멤버 목록 `{ user_id, x_score, y_score, role }`
- 점수 범위: 0~100
- 결측 값은 0으로 간주

---

## 2) 분면 정의
기준점: X=50, Y=50

- Q1: `x >= 50` and `y >= 50`
- Q2: `x < 50` and `y >= 50`
- Q3: `x < 50` and `y < 50`
- Q4: `x >= 50` and `y < 50`

---

## 3) 지표 정의

### 3-1) 분면 균형 (balance_index)
팀 인원이 4분면에 고르게 분포될수록 높음.

1. 팀 인원수 `N`
2. 각 분면 카운트 `c1..c4`
3. 이상적 분포 `ideal = N / 4`
4. 분산
   ```
   variance = ((c1-ideal)^2 + (c2-ideal)^2 + (c3-ideal)^2 + (c4-ideal)^2) / 4
   ```
5. 최대 분산(한 분면에 전원 집중)
   ```
   maxVariance = (3/16) * N^2
   ```
6. 정규화
   ```
   balance_index = round(100 * (1 - variance / maxVariance))
   ```
7. N < 2 이면 `balance_index = 0`

---

### 3-2) 역할 다양성 (role_diversity)
역할(role) 분포의 다양성을 Simpson 지수로 계산.

1. 역할별 비율 `p_i`
2. Simpson 다양성
   ```
   simpson = 1 - sum(p_i^2)
   ```
3. 최대치 보정
   ```
   maxSimpson = 1 - (1 / N)
   role_diversity = round(100 * (simpson / maxSimpson))
   ```
4. N < 2 이면 `role_diversity = 0`

---

### 3-3) 성향 응집(추정) 지표 (psychological_safety_proxy)
성향(Y) 점수의 **분산이 낮을수록** 높게 평가.

**명칭/해석 주의 (2026-07-09 보수화)**
- 이 지표는 성향 분산 기반 **응집도 추정치**이며, 심리적 안전감(Edmondson: 대인 리스크를 감수해도 안전하다는 팀 차원의 믿음)의 직접 측정이 아니다.
- 성향 동질성이 높다고 심리적 안전감이 높은 것은 아니며, 오히려 집단사고(groupthink) 위험이 커질 수 있다.
- UI/리포트 표기 명칭은 **성향 응집(추정)** 을 사용한다. `심리적 안전`이라는 명칭은 사용하지 않는다.
- JSON/DB 키 `psychological_safety_proxy`는 운영 적용된 v1.1 스키마 호환을 위해 유지하고, **v1.2 스키마 변경 시 `trait_cohesion_proxy`로 개명**한다 (미적용 v1.2 draft에 반영: `docs/specs/team-synergy-report-v1-2-conservative-draft-2026-03-03.sql` 적용 시점에 함께 처리).
- 산식 위치: `demo/src/lib/teamSynergyMetrics.js` (`computeTeamSynergy`), 유닛 테스트 `demo/src/lib/teamSynergyMetrics.test.mjs`.

1. 평균 `meanY`
2. 표준편차 `stdDevY`
3. 정규화
   ```
   psychological_safety_proxy = round(100 * (1 - min(1, stdDevY / 50)))
   ```

---

### 3-4) 총합 점수 (score_total)
가중 평균으로 산출.

```
score_total =
  round(
    (balance_index * 0.4) +
    (role_diversity * 0.3) +
    (psychological_safety_proxy * 0.3)
  )
```

---

## 4) UI 기준값(권장)
- 70 이상: 안정/균형
- 40~69: 보통
- 40 미만: 편중/리스크 경고

---

## 5) 리포트 v1 산출물 포맷

### 5-1) 목적
- 팀 시너지 점수 결과를 운영/검토/이력 관리에 공통 포맷으로 남긴다.
- MVP 단계에서는 DB 저장 전, UI/콘솔에서 동일 구조로 렌더링 가능한 형태를 표준으로 정의한다.

### 5-2) JSON 템플릿 (v1.1)
```json
{
  "report_version": "v1.1",
  "generated_at": "2026-02-26T00:00:00Z",
  "generated_by": "manager_or_admin_user_id",
  "team": {
    "team_id": "uuid",
    "team_name": "string",
    "member_count": 6
  },
  "score": {
    "score_total": 72,
    "balance_index": 68,
    "role_diversity": 81,
    "psychological_safety_proxy": 70
  },
  "quadrant_distribution": {
    "q1": 2,
    "q2": 1,
    "q3": 1,
    "q4": 2
  },
  "warnings": [
    {
      "warning_id": "W_BALANCE_LOW",
      "severity": "high",
      "metric_key": "balance_index",
      "message": "분면 편중이 큽니다. 다른 분면 유형을 보강하세요.",
      "suggested_action": "부족 분면 인원 1명 이상 추가"
    }
  ],
  "insight_summary": "현재 지표상 균형이 양호합니다. 신규 프로젝트와 유지보수를 함께 검토할 수 있는 구성입니다."
}
```

### 5-3) 최소 필수 필드
- 필수: `report_version`, `generated_at`, `team.team_id`, `team.member_count`, `score.*`, `warnings`
- 선택: `insight_summary`, `generated_by`, `team.team_name`

### 5-4) JSON 내보내기 포맷 (운영 콘솔)
운영 콘솔 JSON 내보내기 파일은 아래 export 메타를 포함한다.
```json
{
  "export_version": "team_synergy_export_v1",
  "exported_at": "2026-02-28T00:00:00Z",
  "team": { "team_id": "uuid", "team_name": "string", "member_count": 6 },
  "summary": {
    "score_total": 72,
    "warning_total": 2,
    "warning_high": 1,
    "warning_medium": 1
  },
  "operator_feedback": {
    "category": "threshold_adjustment",
    "note": "W_BALANCE_LOW 기준 40 -> 45 검토 필요",
    "recorded_at": "2026-03-01T00:00:00Z",
    "recorded_by": "manager_or_admin_user_id"
  },
  "report": { "...": "team synergy report payload" }
}
```

운영 피드백 누적 로그 내보내기는 아래 포맷을 사용한다.
```json
{
  "export_version": "team_synergy_feedback_log_v1",
  "exported_at": "2026-03-02T00:00:00Z",
  "count": 3,
  "feedback_log": [
    {
      "id": "1700000000000_ab12cd",
      "recorded_at": "2026-03-02T00:00:00Z",
      "team_id": "uuid",
      "team_name": "string",
      "report_version": "v1.1",
      "score_total": 72,
      "warning_total": 2,
      "warning_high": 1,
      "warning_medium": 1,
      "category": "threshold_adjustment",
      "note": "W_BALANCE_LOW 기준 상향 검토",
      "actor_id": "manager_or_admin_user_id"
    }
  ]
}
```

---

## 6) 경고 규칙 v1

### 6-1) 경고 생성 기준
- `W_SCORE_TOTAL_LOW` (high): `score_total < 40`
- `W_BALANCE_LOW` (high): `balance_index < 40`
- `W_ROLE_DIVERSITY_LOW` (medium): `role_diversity < 40`
- `W_PSYCH_SAFETY_LOW` (medium): `psychological_safety_proxy < 40`
- `W_TRAIT_BIAS_HIGH` (medium): `avgY > 70` (`metric_key=avg_y`)
- `W_TRAIT_BIAS_LOW` (medium): `avgY < 30` (`metric_key=avg_y`)

### 6-2) 우선순위 규칙
1. `high` 경고가 하나라도 있으면 `medium`보다 상단 표시
2. 동일 심각도에서는 정의 순서(`W_SCORE_TOTAL_LOW` -> `W_BALANCE_LOW` -> ...)를 유지
3. 경고가 없으면 `warnings: []` + 기본 인사이트 메시지 사용

### 6-3) 표시 톤 매핑
- `high`: red/critical tone
- `medium`: amber/warning tone
- 없음: green/info tone

---

## 7) 운영 콘솔 연계 범위 (WG-3/P1)

### 7-1) 포함 (P1)
- 팀별 `score_total` + 3개 하위 지표 표시
- 경고 리스트(`warning_id`, `severity`, `message`, `suggested_action`) 표시
- 생성 시각(`generated_at`)과 팀 멤버 수 표시

### 7-2) 제외 (후속)
- PDF 생성
- 외부 알림(Slack/Email) 자동 발송
- 시점 비교(diff) 시각화

---

## 8) 기존 대시보드와의 정합성
- 현재 데모(`demo/src/SynergyLabDashboard.jsx`)의 계산식/임계값과 본 문서를 동기화한다.
- 현재 UI 인사이트 분기(`balanceIndex`, `roleDiversity`, `psychSafety`, `avgY`)를 v1 경고 규칙의 기준 구현으로 본다.

---

## 9) 변경 관리
- 임계값/가중치가 바뀌면 `report_version`을 올리고, `CHANGELOG.md`에 변경 이유를 남긴다.
- 계산식이 바뀌는 경우 회귀 확인 최소 기준:
1. 동일 입력에서 `score_total` 재현성 유지 여부
2. 경고 ID 집합 변화 여부

---

## 10) 구현 메모 (v1.1, 2026-02-28)
- SQL/RPC 업데이트 파일: `docs/specs/team-synergy-report-update-2026-02-28.sql`
- 조회 RPC: `get_team_synergy_report(target_team_id uuid)`
- 재계산 RPC: `recompute_team_synergy_report(target_team_id uuid, reason text)`
- v1.1 정리:
  - warning `metric_key`를 `mean_y` -> `avg_y`로 정합화
  - `report_version`을 `v1.1`로 상향
  - 운영 콘솔 JSON 내보내기 포맷에 export 메타(`export_version`, `exported_at`) 추가
- 저장 대상:
  - 최신 스냅샷: `team_synergy_scores`
  - 이력: `team_synergy_history`

---

## 11) 운영 튜닝 기준 (v1.2 준비, 2026-03-02)

운영 콘솔 피드백 로그(`team_synergy_feedback_log_v1`)를 기준으로 아래 조건에서 v1.2 조정을 검토한다.

- 분석 표본:
  - 최근 30건(`lookback=30`)
  - 최소 표본 8건(`min_samples=8`) 미만이면 조정 보류
- 임계값 조정 트리거:
  - `threshold_adjustment` 비율이 최근 표본의 35% 이상
- 문구 조정 트리거:
  - `message_clarity` 비율이 최근 표본의 25% 이상
- 과탐지 완화 후보:
  - `false_positive` 3건 이상
  - 최근 표본 평균 `score_total >= 60`
- 미탐지 강화 후보:
  - `false_negative` 3건 이상
  - 최근 표본 평균 `score_total <= 50`

트리거 만족 시 우선순위:
1. 문구 정제(`message`, `suggested_action`)
2. 임계값 조정안 수립(v1.2 후보)
3. `qa:smoke` 회귀 확인 후 반영

권고안 자동 생성(비파괴, 적용 없음):
```bash
node scripts/ops/analyze-team-synergy-feedback-log.mjs \
  --input <team_synergy_feedback_log_v1.json> \
  --output <wg3_tuning_recommendation_v1.json>
```

후보안 자동 생성(비파괴, 적용 없음):
```bash
node scripts/ops/generate-team-synergy-v12-candidates.mjs \
  --input <wg3_tuning_recommendation_v1.json> \
  --output <wg3_v12_candidate_proposal_v1.json>
```

샘플 입력/출력:
- 입력 샘플: `docs/specs/team-synergy-feedback-log-sample-2026-03-02.json`
- 출력 샘플: `docs/reports/team-synergy-tuning-recommendation-sample-2026-03-02.json`
- 후보안 샘플: `docs/reports/team-synergy-v12-candidate-proposal-sample-2026-03-02.json`
- SQL 드래프트(미적용): `docs/specs/team-synergy-report-v1-2-conservative-draft-2026-03-03.sql`
