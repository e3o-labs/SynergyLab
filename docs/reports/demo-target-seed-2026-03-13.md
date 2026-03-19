# 시연용 대상자 데이터 세트 (2026-03-13)

목적:
- 관리자 계정으로 대상자 10명을 등록하는 시연에 사용
- 그중 4명을 골라 팀을 만들고 매트릭스/팀 시너지 리포트를 시연

실제 시스템 반영용 SQL:
- `docs/specs/demo-target-seed-2026-03-13.sql`
- 실행 결과:
  - demo 대상자용 `auth.users` 10명 생성
  - `profiles` 10명 생성/업데이트
  - `matrix_scores` 10명 생성/업데이트
  - `pre_users` 10명 생성/업데이트
  - `Demo Tiger Team` + 추천 4인 팀 멤버 생성/업데이트

운영 원칙:
- 모두 가상의 인물
- 이름은 시연용 샘플이며 실제 개인정보 아님
- 점수는 시연 안정성을 위해 분면이 고르게 나오도록 임의 설계

## 1) 등록 대상자 10명

| 코드 | 이름 | 역할 | 소속 | X 점수 | Y 점수 | 분면 | 설명 |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| D01 | 강민서 | Product Manager | Product | 74 | 71 | Q1 | 주도적으로 의사결정을 끌고 가는 리더형 |
| D02 | 박준호 | Backend Engineer | Platform | 38 | 76 | Q2 | 안정적 구현보다 실험과 개선을 선호 |
| D03 | 이서윤 | QA Engineer | Quality | 33 | 28 | Q3 | 리스크 점검과 품질 기준 정리에 강점 |
| D04 | 최도현 | DevOps Engineer | Infra | 79 | 24 | Q4 | 운영 안정성과 실행 책임감이 강함 |
| D05 | 한지우 | Frontend Engineer | Product | 68 | 63 | Q1 | 사용자 경험과 빠른 시도에 강점 |
| D06 | 오세훈 | Data Analyst | Strategy | 41 | 67 | Q2 | 가설 검증과 데이터 기반 제안에 강점 |
| D07 | 김하린 | Service Designer | CX | 27 | 36 | Q3 | 사용성 문제와 정성 피드백 정리에 강점 |
| D08 | 윤태성 | Security Engineer | Security | 83 | 31 | Q4 | 정책 준수와 통제 포인트 설계에 강점 |
| D09 | 정유진 | HR Partner | People | 52 | 58 | Q1 | 조직 조율과 커뮤니케이션 완충 역할 수행 |
| D10 | 임현우 | Sales Ops Manager | BizOps | 61 | 42 | Q4 | 실행 관리와 운영 KPI 추적에 강점 |

## 2) 추천 4인 팀

팀 이름:
- `Demo Tiger Team`

추천 멤버:
- D01 강민서
- D02 박준호
- D03 이서윤
- D04 최도현

추천 이유:
- Q1, Q2, Q3, Q4가 1명씩 배치되어 분면 균형 시연이 쉬움
- 역할도 PM, Backend, QA, DevOps로 나뉘어 설명이 쉬움
- 시너지 리포트에서 "균형이 좋은 팀" 메시지를 기대하기 좋음

## 3) 대체 팀 조합

대체안 A:
- D05 한지우
- D06 오세훈
- D07 김하린
- D08 윤태성

의도:
- 추천 4인 팀과 비슷하게 분면을 맞추면서도 다른 직군 조합을 보여줄 수 있음

대체안 B:
- D01 강민서
- D05 한지우
- D09 정유진
- D10 임현우

의도:
- Q1/Q4 편중을 의도적으로 만들어 리포트 경고 메시지 시연에 적합

## 4) 시연 순서 추천

1. 관리자 계정으로 대상자 10명 등록
2. 대상자 상세에서 각 인물의 X/Y 점수 또는 대응 입력값 반영
3. `Demo Tiger Team` 팀 생성
4. D01, D02, D03, D04를 팀에 추가
5. 팀 시너지 리포트 재계산
6. 균형 잡힌 결과를 먼저 보여준 뒤, 대체안 B로 바꿔 경고 리포트도 시연

## 5) 발표용 짧은 설명 문구

- "관리자는 실제 참여자 대신 대상자를 먼저 등록할 수 있습니다."
- "등록된 대상자의 성향/역량 데이터를 바탕으로 매트릭스와 팀 시너지 결과를 즉시 확인할 수 있습니다."
- "팀 구성을 바꾸면 결과와 경고 메시지가 어떻게 달라지는지도 바로 비교할 수 있습니다."

## 6) 실제 실행 순서

1. Supabase SQL Editor에서 `docs/specs/demo-target-seed-2026-03-13.sql` 전체 실행
2. 관리자 계정으로 로그인
3. 대상자 목록에서 `DEMO-D01` ~ `DEMO-D10` 또는 이름 기준으로 10명 확인
4. 팀 목록에서 `Demo Tiger Team` 확인
5. 팀 멤버에 D01, D02, D03, D04가 들어간 상태인지 확인
6. 팀 시너지 리포트를 열어 기본 결과 확인
7. 필요하면 대체안 B 멤버로 팀을 바꿔 경고 메시지까지 시연

## 7) 데모 계정 정보

대상자 로그인 계정 패턴:
- 이메일: `demo.d01@synergylab.local` ~ `demo.d10@synergylab.local`
- 비밀번호: `DemoPassword!2026`

권장 사용 방식:
- 실제 시연은 관리자 계정으로만 진행
- 대상자 로그인 시연은 필요할 때 1명만 샘플로 사용

## 8) 실행 확인 쿼리

```sql
select count(*) as demo_pre_users
from public.pre_users
where external_ref like 'DEMO-D%';

select count(*) as demo_profiles
from public.profiles
where id::text like '3c2a83c0-fb21-4c42-bce8-6504f0e100%';

select name, purpose, status
from public.teams
where name = 'Demo Tiger Team';

select t.name as team_name, p.name as member_name, tm.role_in_team, tm.is_active
from public.team_members tm
join public.teams t on t.id = tm.team_id
join public.profiles p on p.id = tm.user_id
where t.name = 'Demo Tiger Team'
order by p.name;
```

기대 결과:
- `demo_pre_users = 10`
- `demo_profiles = 10`
- `Demo Tiger Team` 1건 조회
- 팀 멤버 4명 조회

## 9) 시연 종료 후 정리용 쿼리

주의:
- 아래 SQL은 시연 데이터 삭제용이라 실제 운영 데이터와 섞여 있지 않은지 먼저 확인 후 실행

```sql
begin;

delete from public.team_members
where team_id in (
  select id from public.teams where name = 'Demo Tiger Team'
);

delete from public.team_synergy_history
where team_id in (
  select id from public.teams where name = 'Demo Tiger Team'
);

delete from public.team_synergy_scores
where team_id in (
  select id from public.teams where name = 'Demo Tiger Team'
);

delete from public.teams
where name = 'Demo Tiger Team';

delete from public.pre_user_mapping_history
where pre_user_id in (
  select id from public.pre_users where external_ref like 'DEMO-D%'
);

delete from public.pre_users
where external_ref like 'DEMO-D%';

delete from public.matrix_scores
where user_id::text like '3c2a83c0-fb21-4c42-bce8-6504f0e100%';

delete from public.profiles
where id::text like '3c2a83c0-fb21-4c42-bce8-6504f0e100%';

delete from auth.users
where id::text like '3c2a83c0-fb21-4c42-bce8-6504f0e100%';

commit;
```
