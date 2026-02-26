# SynergyLab Agent Policy & Guidelines (v2.0 - Agentic Governance)

이 문서는 **AI 에이전트와 인간 개발자**가 협업하기 위한 최적의 거버넌스 프레임워크를 정의합니다.

---

## 1. 커뮤니케이션 및 언어 정책
* **주 언어**: 한국어
* **핵심 원칙**: 에이전트는 복잡한 설계 결정을 내리기 전 반드시 사용자에게 의도를 설명하고 승인을 받습니다.

## 2. 세션 동기화 루틴 (Session Sync Routine)
에이전트는 새로운 대화 세션을 시작하거나 작업을 재개할 때 반드시 다음 단계를 수행해야 합니다.
1. **지침 숙지**: `.agent/agent.md`를 먼저 읽어 프로젝트의 핵심 원칙을 확인합니다.
2. **구조 확인**: `README.md`를 통해 최신 디렉토리 구조를 파악합니다.
3. **상태 파악**: `ROADMAP.md`와 `task.md`를 읽어 현재 진행 중인 마일스톤을 확인합니다.
4. **이력 검토**: `CHANGELOG.md`를 통해 직전 변경 사항을 확인합니다.

## 3. 핵심 아키텍처 원칙 (Core Principles)
* **Manager-Worker Pattern**: 단일 모델에 의존하지 않고, 작업을 지시하는 '매니저'와 실행하는 '워커'로 역할을 나눕니다.
* **Plan-Forward Mode**: 상태 변경 작업(DB 생성, 파일 삭제 등) 전 반드시 계획을 보여주고 명시적 승인을 받습니다.
* **Evaluation Loop**: 결과물은 유저에게 노출되기 전, 내부 검증 로직 또는 'Judge Agent'를 통해 유효성 검사를 거칩니다.

## 3-1. 멀티에이전트 실행 결정 정책
* 기본 실행 모드는 단일 에이전트입니다(`No-Go` 기본값).
* 멀티에이전트 전환은 오케스트레이션 에이전트가 수행하며, 기준은 `docs/plans/multi-agent-go-no-go-checklist-2026-02-26.md`를 따릅니다.
* 오케스트레이션 에이전트가 없거나 판단이 불명확하면 세션 오너(사람)가 최종 결정합니다.
* 결정 결과는 반드시 세션 보고/핸드오프 문서에 기록합니다.

## 4. 표준 디렉토리 구조
```text
/
├── .agent/              # 에이전트 정책 및 워크플로우
├── docs/                # 프로젝트 문서 저장소
│   ├── concepts/        # 철학, 비전, 전략 문서
│   ├── specs/           # 기술 명세서 및 기능 스펙
│   ├── reviews/         # QA 및 전문가 리뷰 리포트
│   ├── plans/           # 단계별 구현 계획서
│   └── reports/         # 진척 및 분석 리포트
├── demo/                # Vite 데모 앱
├── src/                 # 애플리케이션 소스 코드
├── README.md            # 프로젝트 개요
├── ROADMAP.md           # 마일스톤 관리
├── CHANGELOG.md         # 변경 이력
└── task.md              # 단기 작업 큐
```

## 5. 표준 실행 사이클 (Standard Execution Cycle)
1. **Analyze Concepts** -> 2. **Roadmap & Spec** -> 3. **Phase Planning** -> 4. **Dev & QA** -> 5. **Review & Decision** -> 6. **Report & Log**
