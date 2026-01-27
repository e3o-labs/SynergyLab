# Mom's Secretary: Project Setup Script
# Description: 이 스크립트는 프로젝트의 폴더 구조와 초기 문서를 자동 생성합니다.

param (
    [string]$ProjectName = "Mom's Secretary",
    [string]$TargetDir = "."
)

Write-Host "Initializing project: $ProjectName in $TargetDir" -ForegroundColor Cyan

# 1. 디렉토리 생성
$Directories = @(
    ".agent/workflows",
    "docs/concepts",
    "docs/specs",
    "docs/reviews",
    "docs/plans",
    "docs/reports",
    "src"
)

foreach ($Dir in $Directories) {
    $Path = Join-Path $TargetDir $Dir
    if (-not (Test-Path $Path)) {
        New-Item -ItemType Directory -Path $Path -Force | Out-Null
        Write-Host "Created: $Dir"
    }
}

# 2. 템플릿 파일 복사 (AGENT_POLICY_TEMPLATE 참조)
$TemplateSource = "AGENT_POLICY_TEMPLATE"
if (Test-Path $TemplateSource) {
    Copy-Item "$TemplateSource/AGENT_POLICY_TEMPLATE.md" "$TargetDir/.agent/agent.md" -Force
    Copy-Item "$TemplateSource/AGENT_WORKFLOW_TEMPLATE.md" "$TargetDir/.agent/workflows/qa_workflow.md" -Force
    Write-Host "Policies initialized from templates." -ForegroundColor Green
}

Write-Host "Project structure setup complete!" -ForegroundColor Cyan
