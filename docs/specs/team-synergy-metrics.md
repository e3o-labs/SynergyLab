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

### 3-3) 심리적 안전 프록시 (psychological_safety_proxy)
성향(Y) 점수의 **분산이 낮을수록** 높게 평가.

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

