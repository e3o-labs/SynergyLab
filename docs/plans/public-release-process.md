# Public Release Process (MVP Gate)

## 목적
- 저장소를 퍼블릭으로 공개할 시점을 기능 완성도가 아니라 검증 가능한 MVP 게이트 기준으로 통제한다.
- 공개 전 보안/운영/문서 리스크를 최소화한다.

## 공개 트리거 (Go/No-Go)
- 기본 원칙: 아래 조건이 모두 충족될 때만 퍼블릭 공개 진행
1. MVP Phase 4 핵심 범위가 `ROADMAP.md` 기준으로 "완료" 상태
2. WG-2/WG-3/WG-4 우선 작업이 `task.md`에서 `done` 반영
3. `npm --prefix demo run qa:smoke` 연속 2회 PASS
4. 번들 경고/테스트 공백 등 잔여 리스크가 `CHANGELOG.md` 또는 QA 리포트에 명시
5. 공개 메타 문서(`LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`) 준비 완료

## 공개 전 체크리스트
1. Secrets 점검
- `.env`, `scripts/smoke/.env`, `demo/.env`가 추적되지 않는지 확인
- 서비스 키/테스트 계정 정보가 문서/코드/히스토리에 없는지 점검
2. 보안/권한 점검
- RLS 정책 및 관리자 전용 경로 우회 불가 확인
- 스모크 스크립트가 운영 환경에 영향 주지 않도록 테스트 프로젝트 분리
3. 문서 점검
- `README.md`를 공개용 안내(설치, 실행, 범위, 제한사항)로 정리
- `ROADMAP.md`, `task.md`, `CHANGELOG.md` 최신화
4. 공개 운영 점검
- 이슈 템플릿/문의 채널/보안 제보 경로 명시
- 공개 직후 모니터링 담당자 및 초기 대응 SLA 지정

## 공개 실행 절차
1. Release Candidate 태그 생성 (`rc-mvp-public-YYYYMMDD`)
2. QA 게이트 실행 및 결과 리포트 첨부
3. 최종 Go 승인(관리자 1인 + 개발 리드 1인)
4. GitHub 저장소 visibility를 Public 전환
5. 전환 직후 릴리즈 노트 게시 및 알려진 제한사항 공지

## 롤백 기준
- 공개 직후 Critical 보안 이슈 또는 데이터 오염 경로가 확인되면 즉시 Private로 회귀
- 롤백 후 `hotfix` 브랜치에서 수정 및 재검증 완료 시 재공개

