# Branch Protection Guide (QA Gate Required) - 2026-02-27

## 1) 목적
- `main` 머지 전에 QA 게이트를 강제해 회귀 유입을 차단한다.
- 멀티에이전트 병렬 트랙 통합 시 동일한 차단 규칙을 적용한다.

## 2) 적용 대상
- 기본 보호 브랜치: `main`
- 워크플로: `.github/workflows/qa-gate.yml`

## 3) 사전 조건
1. 저장소 관리자 권한
2. `qa-gate.yml`가 기본 브랜치에 존재
3. 최소 1회 이상 `QA Gate` 워크플로 성공 실행 이력(체크 이름 인식용)

## 4) GitHub 설정 절차
1. Repository Settings -> Branches -> Branch protection rules -> Add rule
2. Branch name pattern: `main`
3. 아래 옵션 활성화
   - Require a pull request before merging
   - Require approvals: 최소 1
   - Dismiss stale pull request approvals when new commits are pushed
   - Require status checks to pass before merging
   - Require conversation resolution before merging
4. Required status checks에 아래 체크를 추가
   - `Lint + Build` (from QA Gate workflow)
   - `RLS + Admin Smoke` (from QA Gate workflow)
5. 저장 후 규칙 적용

## 5) 권장 보완 옵션
- Restrict who can push to matching branches
- Include administrators (긴급상황 외 직접 push 금지)
- Require linear history (팀 정책에 맞는 경우)

## 6) 운영 규칙
1. Required check 실패 시 머지 금지
2. Required check가 `Expected`로 남는 경우:
   - 워크플로가 실행 조건에 걸려 skip 되었는지 확인
   - 필요한 secret(`SUPABASE_*`, 테스트 계정)을 점검
3. 예외 머지는 Change Owner(사람) 승인 + 사유 기록 후에만 허용

## 7) 점검 체크리스트
- [ ] `main` 규칙 존재 확인
- [ ] Required checks에 QA Gate job 2개 등록 확인
- [ ] 실패 PR에서 Merge 버튼 비활성 확인
- [ ] 성공 PR에서 Merge 가능 확인
- [ ] 설정 변경 이력 운영 문서(`CHANGELOG.md`, `task.md`) 반영

## 8) 트러블슈팅
1. 체크 이름이 보이지 않음
   - 워크플로를 기본 브랜치에서 1회 수동 실행(`workflow_dispatch`)
2. Smoke job이 조건부 skip
   - secrets 누락 여부 확인
   - 필요 시 운영 정책에 맞게 workflow 조건 재조정
3. fork PR에서 check 불일치
   - 내부 저장소 우선 정책이면 fork PR은 maintainer branch로 재실행 후 병합

