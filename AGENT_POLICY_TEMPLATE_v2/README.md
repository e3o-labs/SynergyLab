# Agentic Governance Project Template

이 폴더는 AI 에이전트와 인간 개발자가 협업하기 최적화된 **'에이전트 거버넌스 프레임워크'**를 새로운 프로젝트에 즉시 이식하기 위한 템플릿 자산들을 포함하고 있습니다.

## 📂 주요 구성 요소

1.  **`AGENT_POLICY_TEMPLATE.md`**: 프로젝트의 헌법과 같은 역할을 하는 에이전트 운영 정책 문서입니다. 새로운 프로젝트의 `.agent/agent.md`로 활용됩니다.
2.  **`AGENT_WORKFLOW_TEMPLATE.md`**: Auditor-QA-Writer로 구성된 멀티 에이전트 검증 워크플로우 템플릿입니다. `.agent/workflows/qa_workflow.md`로 활용됩니다.
3.  **`setup.ps1`**: 프로젝트의 표준 디렉토리 구조(docs, src 등)를 자동 생성하고 위 템플릿들을 적절한 위치에 초기화해주는 PowerShell 스크립트입니다.

## 🚀 사용 방법

### 1. 신규 프로젝트 적용 (자동)
새로운 프로젝트의 루트 디렉토리에서 아래 명령을 실행하십시오 (PowerShell 권장):
```powershell
# 이 폴더를 프로젝트 루트에 복사한 후 실행
./setup.ps1 -ProjectName "당신의 프로젝트명"
```

### 2. 수동 설정
1.  프로젝트 루트에 `.agent` 및 `docs/concepts`, `docs/specs`, `docs/plans` 등의 폴더를 생성합니다.
2.  `AGENT_POLICY_TEMPLATE.md`를 `.agent/agent.md`로 복사합니다.
3.  `AGENT_WORKFLOW_TEMPLATE.md`를 `.agent/workflows/qa_workflow.md`로 복사합니다.

## 💡 에이전트 가이드
설정이 완료되면, AI 에이전트(Cursor, Claude Code 등)에게 다음과 같이 지시하십시오:
> "`.agent/agent.md`의 운영 정책을 읽고, 이 프로젝트의 거버넌스 규칙을 숙지해줘. 앞으로 모든 작업은 이 정책과 실행 사이클을 준수해서 진행할 거야."

---
© 2026 Agentic Governance Framework.
