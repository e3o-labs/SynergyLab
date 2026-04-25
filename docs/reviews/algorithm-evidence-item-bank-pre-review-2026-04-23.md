# AEB Item Bank Pre-Review Notes (2026-04-23)

## 1. Purpose

본 문서는 v1.2 item bank를 human review에 넘기기 전 내부적으로 확인해야 할 사전 리스크 목록이다. 이 문서는 content validity evidence가 아니며, 리뷰어 점수를 대체하지 않는다.

대상:

- Item bank: `docs/specs/algorithm-evidence-item-bank-v1-2.md`
- Review packet: `docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`
- Review log template: `docs/reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`
- Summary template: `docs/reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`

## 2. Pre-Review Findings

| Area | Risk | Action |
| --- | --- | --- |
| Legacy anchors | 기존 9문항은 짧고 이해하기 쉽지만 일부 문항은 상황 정보가 부족해 응답자별 해석 차이가 날 수 있음 | legacy anchor는 유지하되 리뷰에서 clarity와 team-context relevance를 엄격히 본다 |
| Social desirability | `자동화`, `개선`, `학습`, `변화 수용`은 한쪽이 더 좋아 보일 수 있음 | neutrality score와 social desirability risk를 critical field로 둔다 |
| Role generality | 개발/구축 맥락에 강한 문항이 많아 비개발 직군 확장 시 제한이 생길 수 있음 | 초기 타깃을 기술/구축/TFT 맥락으로 제한하고, 범용 SaaS 전환 전 역할별 item bank를 검토한다 |
| Construct overlap | `release_risk`, `change_response`, `ambiguity_response`는 일정/변경/불확실성이 겹칠 수 있음 | reviewer가 construct relevance를 낮게 주면 문항 분리 또는 construct 재정의를 검토한다 |
| Anchor balance | left anchor가 보수/안정, right anchor가 실험/속도로 반복되는 구조가 있어 전체 응답 방향이 단일 축으로 수렴할 수 있음 | domain별 방향성 편향을 L2 pilot에서 분포와 item correlation으로 확인한다 |
| Public intake UX | full bank 27문항은 공개 설문에서 피로도가 생길 수 있음 | full bank는 파일럿용으로만 쓰고 운영 short form은 content review 이후 선정한다 |

## 3. High-Attention Items

아래 문항은 human review에서 특히 중립성과 사회적 바람직성 위험을 확인해야 한다.

| Candidate key | Why it needs attention |
| --- | --- |
| `process_improvement_legacy_01` | `자동화로 개선`이 더 현대적/우월한 선택처럼 보일 수 있음 |
| `process_improvement_candidate_02` | `절차를 줄임`이 효율적 답으로 유도될 수 있음 |
| `learning_orientation_candidate_02` | `앞으로 필요할 가능성`이 성장 지향 답으로 보일 수 있음 |
| `release_risk_legacy_01` | `사소한 버그`라는 표현이 응답자별로 다르게 해석될 수 있음 |
| `refactor_risk_legacy_01` | `현상 유지`가 소극적 선택처럼 보일 수 있음 |
| `rule_flexibility_legacy_01` | `규정 준수`와 `유연 적용` 모두 조직문화에 따라 가치 판단이 달라질 수 있음 |
| `change_response_legacy_01` | `변화 수용`이 더 바람직한 선택처럼 보일 수 있음 |
| `ideation_style_candidate_02` | `가능한 방향을 넓히고 연결`이 창의적/우월한 역할처럼 보일 수 있음 |

## 4. Review Execution Checklist

리뷰 시작 전:

- Review packet을 리뷰어에게 공유한다.
- 리뷰어에게 이 도구가 개인 평가도구가 아니라 팀 구성 의사결정 보조의 검증 단계임을 설명한다.
- 각 리뷰어가 독립적으로 채점하도록 한다.
- reviewer_id는 개인 실명 대신 내부 코드 사용을 권장한다.
- review log template은 리뷰어별로 복제해 사용한다.

리뷰 완료 후:

- candidate summary template에 reviewer_count와 평균 점수를 통합한다.
- critical field 점수차 2 이상인 문항은 `needs_more_review`로 둔다.
- `social_desirability_risk = high`가 하나라도 있으면 즉시 논의한다.
- accepted item도 public intake 운영 설문에 바로 연결하지 않는다.

## 5. Next Output

다음 산출물은 실제 리뷰 결과가 들어간 아래 파일이어야 한다.

- `docs/reviews/algorithm-evidence-item-review-log-v1-2-YYYY-MM-DD.csv`
- `docs/reviews/algorithm-evidence-item-review-summary-v1-2-YYYY-MM-DD.csv`
- `docs/reviews/algorithm-evidence-accepted-item-bank-v1-2-YYYY-MM-DD.md`

리뷰 결과가 없는 상태에서 accepted item bank를 만들면 안 된다.
