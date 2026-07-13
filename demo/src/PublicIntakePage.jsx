import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, LoaderCircle, Plus, Send, Trash2 } from 'lucide-react';
import { getPublicIntakeLink, submitPublicIntake } from './api/apiClient.js';

const SCALE_OPTIONS = [1, 2, 3, 4, 5];
const PROFICIENCY_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const AX_OBSERVATION_MODEL_VERSION = 'ax-capability-v1';
const AX_CAPABILITY_ITEMS = [
  {
    key: 'ai_workflow_fluency',
    label: 'AI workflow fluency',
    prompt: 'AI 도구를 업무 흐름에 맞게 선택하고 결과물을 실제 산출물로 연결한다.',
  },
  {
    key: 'automation_judgment',
    label: 'Automation judgment',
    prompt: '반복 업무를 자동화할 때 비용, 위험, 사람 검토 필요성을 함께 판단한다.',
  },
  {
    key: 'context_engineering',
    label: 'Context engineering',
    prompt: 'AI에게 필요한 배경, 제약, 예시를 구조화해서 전달한다.',
  },
  {
    key: 'ai_output_evaluation',
    label: 'AI output evaluation',
    prompt: 'AI 결과를 그대로 쓰지 않고 근거, 오류, 보안/품질 위험을 확인한다.',
  },
  {
    key: 'human_ai_collaboration',
    label: 'Human-AI collaboration',
    prompt: 'AI 결과를 팀원과 공유하고 사람의 판단과 조합해 의사결정에 활용한다.',
  },
  {
    key: 'learning_velocity',
    label: 'Learning velocity',
    prompt: '새 도구나 방식이 나왔을 때 빠르게 실험하고 팀에 맞는 사용법을 정리한다.',
  },
];
const AX_VALUE_LABELS = {
  1: '거의 아니다',
  2: '낮음',
  3: '보통',
  4: '높음',
  5: '매우 높음',
};
const STATUS_MESSAGES = {
  not_found: '유효하지 않은 공개 설문 링크입니다.',
  revoked: '회수된 공개 설문 링크입니다.',
  expired: '만료된 공개 설문 링크입니다.',
  submitted: '이 링크는 이미 제출이 완료되었습니다.',
  token_required: '공개 설문 토큰이 없습니다.',
};

function buildSkillRow() {
  return {
    id: `skill-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`,
    tag: '',
    proficiency: 5,
  };
}

function buildInitialSkillRows() {
  return [buildSkillRow(), buildSkillRow(), buildSkillRow()];
}

function buildInitialAxResponses() {
  return AX_CAPABILITY_ITEMS.reduce((acc, item) => ({
    ...acc,
    [item.key]: {
      value: 3,
      evidenceNote: '',
    },
  }), {});
}

function buildAxObservationPayload(axResponses) {
  return AX_CAPABILITY_ITEMS.map((item) => ({
    capability_key: item.key,
    prompt_text: item.prompt,
    value: Number(axResponses?.[item.key]?.value ?? 3),
    evidence_note: String(axResponses?.[item.key]?.evidenceNote ?? '').trim(),
    source: 'self_report',
    model_version: AX_OBSERVATION_MODEL_VERSION,
  }));
}

function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('ko-KR');
}

function getQuestionPrompt(question) {
  return question?.prompt_text || question?.category || '성향 문항';
}

function getQuestionMetaLabel(question) {
  const parts = [question?.domain_key, question?.construct_key].filter(Boolean);
  return parts.length > 0 ? parts.join(' / ') : question?.category || 'legacy v1.0';
}

function buildPublicDirectionRows(questions, responseValues) {
  return questions.map((question, index) => {
    const selectedValue = Number(responseValues?.[question.id] ?? 3);
    const leftValue = selectedValue < 3 ? (3 - selectedValue) * 50 : 0;
    const rightValue = selectedValue > 3 ? (selectedValue - 3) * 50 : 0;
    const directionLabel = selectedValue === 3
      ? '중립'
      : selectedValue < 3
        ? `${question.prompt_left} 쪽`
        : `${question.prompt_right} 쪽`;

    return {
      key: question.id,
      title: `Q${index + 1}. ${getQuestionPrompt(question)}`,
      metaLabel: getQuestionMetaLabel(question),
      leftLabel: question.prompt_left,
      rightLabel: question.prompt_right,
      leftValue,
      rightValue,
      helper: `선택값 ${selectedValue}/5 · 현재 방향: ${directionLabel}`,
      interpretationNote: question.interpretation_note,
    };
  });
}

function PublicDirectionRow({ item }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <p className="text-sm font-semibold text-slate-100">{item.title}</p>
        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{item.metaLabel}</p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-slate-400">
        <span>{item.leftLabel}</span>
        <span className="text-right">{item.rightLabel}</span>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="h-3 rounded-full bg-slate-900 overflow-hidden flex justify-end">
          <div
            className="h-full rounded-full bg-gradient-to-l from-sky-500 to-cyan-400"
            style={{ width: `${item.leftValue}%` }}
          />
        </div>
        <div className="rounded-full border border-slate-600 bg-slate-800 px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] text-slate-400">
          Neutral
        </div>
        <div className="h-3 rounded-full bg-slate-900 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-400"
            style={{ width: `${item.rightValue}%` }}
          />
        </div>
      </div>
      <p className="mt-3 text-[11px] leading-5 text-slate-500">{item.helper}</p>
      {item.interpretationNote ? (
        <p className="mt-2 text-[11px] leading-5 text-amber-100/80">{item.interpretationNote}</p>
      ) : null}
    </div>
  );
}

export default function PublicIntakePage({ token }) {
  const [linkData, setLinkData] = useState(null);
  const [linkLoading, setLinkLoading] = useState(true);
  const [linkError, setLinkError] = useState(null);
  const [linkErrorCode, setLinkErrorCode] = useState(null);
  const [respondentName, setRespondentName] = useState('');
  const [responses, setResponses] = useState({});
  const [skillItems, setSkillItems] = useState(buildInitialSkillRows);
  const [axResponses, setAxResponses] = useState(buildInitialAxResponses);
  const [consentChecked, setConsentChecked] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadLink = async () => {
      setLinkLoading(true);
      setLinkError(null);
      setLinkErrorCode(null);
      setSubmitStatus(null);
      setLinkData(null);
      setSubmitResult(null);
      try {
        const resolved = await getPublicIntakeLink(token);
        if (cancelled) return;
        setLinkData(resolved);
        // 관리자가 발급 시 가명을 지정한 초대면 응답자 표시명을 자동 채움
        const issuedAlias = typeof resolved?.subject?.respondent_alias === 'string'
          ? resolved.subject.respondent_alias.trim()
          : '';
        if (issuedAlias) {
          setRespondentName(issuedAlias);
        }
        setAxResponses(buildInitialAxResponses());
        const initialResponses = Array.isArray(resolved?.survey?.questions)
          ? resolved.survey.questions.reduce((acc, question) => ({
              ...acc,
              [question.id]: 3,
            }), {})
          : {};
        setResponses(initialResponses);
      } catch (err) {
        if (!cancelled) {
          const message = err.message || '공개 설문 링크를 확인할 수 없습니다.';
          setLinkError(message);
          setLinkErrorCode(err.code || null);
        }
      } finally {
        if (!cancelled) {
          setLinkLoading(false);
        }
      }
    };
    loadLink();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const questions = useMemo(
    () => (Array.isArray(linkData?.survey?.questions) ? linkData.survey.questions : []),
    [linkData]
  );

  const validSkillItems = useMemo(
    () => skillItems
      .map((item) => ({
        tag: item.tag.trim(),
        proficiency: Number(item.proficiency),
      }))
      .filter((item) => item.tag.length > 0),
    [skillItems]
  );
  const axObservations = useMemo(
    () => buildAxObservationPayload(axResponses),
    [axResponses]
  );
  const submittedDirectionRows = useMemo(
    () => buildPublicDirectionRows(questions, responses),
    [questions, responses]
  );

  const isSubmitted = Boolean(submitResult?.accepted);
  const respondentNameValue = respondentName.trim();

  const setResponseValue = (questionId, value) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const setAxResponseValue = (capabilityKey, value) => {
    setAxResponses((prev) => ({
      ...prev,
      [capabilityKey]: {
        ...(prev[capabilityKey] || {}),
        value,
      },
    }));
  };

  const setAxEvidenceNote = (capabilityKey, evidenceNote) => {
    setAxResponses((prev) => ({
      ...prev,
      [capabilityKey]: {
        ...(prev[capabilityKey] || {}),
        evidenceNote,
      },
    }));
  };

  const updateSkillItem = (skillId, patch) => {
    setSkillItems((prev) => prev.map((item) => (
      item.id === skillId ? { ...item, ...patch } : item
    )));
  };

  const addSkillItem = () => {
    setSkillItems((prev) => [...prev, buildSkillRow()]);
  };

  const removeSkillItem = (skillId) => {
    setSkillItems((prev) => (
      prev.length <= 3 ? prev : prev.filter((item) => item.id !== skillId)
    ));
  };

  const handleSubmit = async () => {
    setSubmitStatus(null);
    if (!respondentNameValue) {
      setSubmitStatus({ type: 'error', message: '이름을 입력하세요.' });
      return;
    }
    if (respondentNameValue.length > 80) {
      setSubmitStatus({ type: 'error', message: '이름은 80자 이내로 입력하세요.' });
      return;
    }
    if (!consentChecked) {
      setSubmitStatus({ type: 'error', message: '개인정보 수집 및 활용 안내에 동의해야 제출할 수 있습니다.' });
      return;
    }

    const responseRows = questions.map((question) => ({
      question_id: question.id,
      value: Number(responses[question.id] || 0),
    }));
    const allResponsesValid = questions.length > 0
      && responseRows.length === questions.length
      && responseRows.every((item) => item.value >= 1 && item.value <= 5);
    if (!allResponsesValid) {
      setSubmitStatus({ type: 'error', message: '설문 문항을 모두 응답하세요.' });
      return;
    }

    if (validSkillItems.length < 3) {
      setSubmitStatus({ type: 'error', message: '스킬은 3개 이상 입력하세요.' });
      return;
    }
    const duplicateSkillCount = new Set(validSkillItems.map((item) => item.tag.toLowerCase())).size;
    if (duplicateSkillCount !== validSkillItems.length) {
      setSubmitStatus({ type: 'error', message: '중복되지 않는 스킬명을 입력하세요.' });
      return;
    }
    if (validSkillItems.some((item) => item.tag.length > 30)) {
      setSubmitStatus({ type: 'error', message: '스킬명은 30자 이내로 입력하세요.' });
      return;
    }
    const allAxResponsesValid = axObservations.length === AX_CAPABILITY_ITEMS.length
      && axObservations.every((item) => item.value >= 1 && item.value <= 5);
    if (!allAxResponsesValid) {
      setSubmitStatus({ type: 'error', message: 'AI/AX 작업 방식 문항을 모두 응답하세요.' });
      return;
    }
    if (axObservations.some((item) => item.evidence_note.length > 300)) {
      setSubmitStatus({ type: 'error', message: 'AI/AX 사례 메모는 항목별 300자 이내로 입력하세요.' });
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitPublicIntake({
        token,
        respondentName: respondentNameValue,
        responses: responseRows,
        skills: validSkillItems,
        axObservations,
      });
      setSubmitResult(result);
      setSubmitStatus({
        type: 'success',
        message: '제출이 완료되었습니다. 운영 콘솔에서 검토용 응답 경향(staging preview)으로 확인됩니다.',
      });
    } catch (err) {
      setSubmitStatus({
        type: 'error',
        message: err.message || '제출에 실패했습니다. 잠시 후 다시 시도하세요.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const invalidStatusMessage = STATUS_MESSAGES[linkErrorCode];
  const resolvedLinkError = invalidStatusMessage || linkError || STATUS_MESSAGES.not_found;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_35%),linear-gradient(180deg,_#020617_0%,_#0f172a_55%,_#111827_100%)] text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 border-b border-white/10 pb-6">
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/80">SynergyLab Public Intake</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">비회원 공개 설문</h1>
          <p className="max-w-3xl text-sm leading-6 text-slate-300">
            링크 유효성을 확인한 뒤 이름, 성향 설문(Y), 스킬(X), AI/AX 작업 방식 응답을 staging 경로로 제출합니다. 제출 데이터는 운영 점수나 자동 판단이 아니라 관리 콘솔의 검토용 응답 경향으로만 사용됩니다.
          </p>
        </div>

        {linkLoading ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <LoaderCircle className="h-5 w-5 animate-spin text-cyan-300" />
              공개 설문 링크를 확인하는 중입니다.
            </div>
          </div>
        ) : linkError ? (
          <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-rose-300" />
              <div className="space-y-2">
                <p className="text-lg font-semibold text-rose-100">이 링크는 지금 사용할 수 없습니다.</p>
                <p className="text-sm text-rose-100/90">{resolvedLinkError}</p>
              </div>
            </div>
          </div>
        ) : isSubmitted ? (
          <div className="space-y-4">
            <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-8">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 text-emerald-300" />
                <div className="space-y-3">
                  <p className="text-lg font-semibold text-emerald-100">제출이 완료되었습니다.</p>
                  <p className="text-sm leading-6 text-emerald-50/90">
                    응답은 운영 테이블이 아니라 public intake staging 경로에 저장되었고, 관리자가 제출 원문과 내부 검토용 응답 경향 preview를 확인합니다.
                  </p>
                  <p className="text-xs text-emerald-100/80">
                    응답자 이름: {respondentNameValue}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
              <div className="flex flex-col gap-2">
                <p className="text-sm font-semibold text-slate-100">검토용 응답 경향 요약</p>
                <p className="text-xs leading-5 text-slate-400">
                  아래 요약은 점수, 등급, 역할 적합 판정이 아니라 각 문항에서 어느 방향을 선택했는지 보여주는 확인용입니다.
                </p>
              </div>
              <div className="mt-5 space-y-3">
                {submittedDirectionRows.map((item) => (
                  <PublicDirectionRow key={item.key} item={item} />
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
              <p className="text-sm font-semibold text-slate-100">입력한 스킬</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {validSkillItems.map((item) => (
                  <span
                    key={`${item.tag}-${item.proficiency}`}
                    className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-100"
                  >
                    {item.tag} · {item.proficiency}/10
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
              <p className="text-sm font-semibold text-slate-100">AI/AX 작업 방식 응답</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                아래 내용은 평가, 등급, 역할 적합 판단이 아니라 팀 기준선 검증을 위한 self observation 원문입니다.
              </p>
              <div className="mt-4 space-y-3">
                {axObservations.map((item) => (
                  <div key={item.capability_key} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                      <p className="text-sm font-medium text-slate-100">{item.prompt_text}</p>
                      <p className="text-xs font-semibold text-cyan-100">{item.value}/5 · {AX_VALUE_LABELS[item.value]}</p>
                    </div>
                    {item.evidence_note ? (
                      <p className="mt-2 text-xs leading-5 text-slate-400">사례: {item.evidence_note}</p>
                    ) : (
                      <p className="mt-2 text-xs leading-5 text-slate-600">사례 메모 없음</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
            <aside className="space-y-4">
              <div className="rounded-3xl border border-white/10 bg-slate-900/75 p-6">
                <p className="text-xs uppercase tracking-[0.22em] text-cyan-300/70">Invite Status</p>
                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <p className="text-slate-400">대상자 힌트</p>
                    <p className="text-lg font-semibold text-slate-100">{linkData?.subject?.display_name_masked || '비공개'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">설문 버전</p>
                    <p className="text-slate-100">{linkData?.survey?.title || '공개 설문'} / {linkData?.survey?.version || '-'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">상태</p>
                    <p className="text-slate-100">{linkData?.invite?.status || 'issued'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">만료</p>
                    <p className="text-slate-100">{formatDateTime(linkData?.invite?.expires_at)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">제출 가능 횟수</p>
                    <p className="text-slate-100">
                      {(linkData?.invite?.max_submission_count ?? 1) - (linkData?.invite?.submission_count ?? 0)}
                      {' '}회 남음
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-900/75 p-6 text-sm text-slate-300">
                <p className="font-semibold text-slate-100">제출 항목</p>
                <ul className="mt-4 space-y-2 leading-6">
                  <li>이름/코드 1개</li>
                  <li>성향 설문 {questions.length}문항</li>
                  <li>스킬 3개 이상</li>
                  <li>AI/AX 작업 방식 self observation</li>
                  <li>운영 반영 전 staging 검토</li>
                </ul>
              </div>
            </aside>

            <main className="space-y-6">
              <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
                <p className="text-sm font-semibold text-slate-100">응답자 정보</p>
                <label className="mt-4 block text-sm">
                  가명(별칭)
                  <input
                    value={respondentName}
                    onChange={(event) => setRespondentName(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400"
                    placeholder="가명을 입력하세요"
                    maxLength={80}
                  />
                </label>
                <p className="mt-2 text-xs text-slate-500">
                  {linkData?.subject?.respondent_alias
                    ? '관리자가 발급한 가명이 자동 입력되었습니다. 실명으로 바꾸지 마세요.'
                    : '실명 대신 안내받은 가명(또는 별칭)을 입력하세요. 가명은 응답 구분용으로만 사용됩니다.'}
                </p>
              </section>

              <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">AI/AX 작업 방식</p>
                    <p className="mt-1 text-xs text-slate-400">
                      조직별 AX 기준선을 만들기 위한 self observation입니다. 점수화나 역할 판정이 아니라 실제 업무 신호를 수집합니다.
                    </p>
                  </div>
                  <p className="text-xs text-slate-400">{AX_CAPABILITY_ITEMS.length}문항</p>
                </div>
                <div className="mt-6 space-y-4">
                  {AX_CAPABILITY_ITEMS.map((item, index) => (
                    <div key={item.key} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-emerald-300/70">
                            AX{index + 1} {item.label}
                          </p>
                          <p className="mt-2 text-sm font-medium text-slate-100">{item.prompt}</p>
                        </div>
                        <p className="text-xs text-slate-500">1~5</p>
                      </div>
                      <div className="mt-4 grid grid-cols-5 gap-2">
                        {SCALE_OPTIONS.map((option) => {
                          const selected = Number(axResponses?.[item.key]?.value) === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setAxResponseValue(item.key, option)}
                              className={`rounded-2xl border px-3 py-3 text-sm font-semibold transition ${
                                selected
                                  ? 'border-emerald-400 bg-emerald-400/20 text-emerald-50'
                                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                              }`}
                              title={AX_VALUE_LABELS[option]}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                        <span>거의 아니다</span>
                        <span>매우 높음</span>
                      </div>
                      <label className="mt-4 block text-sm">
                        <span className="text-slate-400">최근 사례 또는 근거 메모(선택)</span>
                        <textarea
                          value={axResponses?.[item.key]?.evidenceNote || ''}
                          onChange={(event) => setAxEvidenceNote(item.key, event.target.value)}
                          className="mt-2 min-h-20 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-emerald-400"
                          placeholder="예: 고객 문의 분류 자동화 실험 후 오탐 케이스를 팀 기준으로 정리함"
                          maxLength={300}
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">성향 설문 (Y)</p>
                    <p className="mt-1 text-xs text-slate-400">각 문항에서 현재 본인과 더 가까운 방향을 선택하세요.</p>
                  </div>
                  <p className="text-xs text-slate-400">{questions.length}문항</p>
                </div>
                <div className="mt-6 space-y-4">
                  {questions.map((question, index) => (
                    <div key={question.id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/70">
                            Q{index + 1} {getQuestionMetaLabel(question)}
                          </p>
                          <p className="mt-2 text-base font-semibold text-slate-100">{getQuestionPrompt(question)}</p>
                          <p className="mt-2 text-xs leading-5 text-slate-400">
                            아래 두 방향 중 현재 업무 상황에서 더 가까운 쪽을 선택하세요. 어느 방향도 우열을 의미하지 않습니다.
                          </p>
                        </div>
                        <p className="text-xs text-slate-500">1~5</p>
                      </div>
                      {question.interpretation_note ? (
                        <p className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs leading-5 text-amber-100/90">
                          {question.interpretation_note}
                        </p>
                      ) : null}
                      <div className="mt-4 grid grid-cols-5 gap-2">
                        {SCALE_OPTIONS.map((option) => {
                          const selected = Number(responses[question.id]) === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setResponseValue(question.id, option)}
                              className={`rounded-2xl border px-3 py-3 text-sm font-semibold transition ${
                                selected
                                  ? 'border-cyan-400 bg-cyan-400/20 text-cyan-50'
                                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                        <span>{question.prompt_left}</span>
                        <span>{question.prompt_right}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">스킬 입력 (X)</p>
                    <p className="mt-1 text-xs text-slate-400">최소 3개의 스킬과 숙련도를 입력하세요. 중복 스킬명은 허용되지 않습니다.</p>
                  </div>
                  <button
                    type="button"
                    onClick={addSkillItem}
                    className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-400/20"
                  >
                    <Plus className="h-4 w-4" /> 스킬 추가
                  </button>
                </div>
                <div className="mt-6 space-y-3">
                  {skillItems.map((item, index) => (
                    <div key={item.id} className="grid gap-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4 md:grid-cols-[1fr_150px_auto]">
                      <label className="text-sm">
                        <span className="text-slate-400">스킬 {index + 1}</span>
                        <input
                          value={item.tag}
                          onChange={(event) => updateSkillItem(item.id, { tag: event.target.value })}
                          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-400"
                          placeholder="예: Facilitation"
                          maxLength={30}
                        />
                      </label>
                      <label className="text-sm">
                        <span className="text-slate-400">숙련도</span>
                        <select
                          value={item.proficiency}
                          onChange={(event) => updateSkillItem(item.id, { proficiency: Number(event.target.value) })}
                          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-400"
                        >
                          {PROFICIENCY_OPTIONS.map((value) => (
                            <option key={value} value={value}>{value}</option>
                          ))}
                        </select>
                      </label>
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => removeSkillItem(item.id)}
                          disabled={skillItems.length <= 3}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-400/10 text-rose-100 transition hover:bg-rose-400/20 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-slate-500">현재 유효한 스킬 수: {validSkillItems.length}</p>
              </section>

              <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
                <label className="flex items-start gap-3 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(event) => setConsentChecked(event.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-400"
                  />
                  <span>
                    본인은 이름, 설문 응답, 스킬 정보, AI/AX 작업 방식 응답이 팀 구성 및 협업 방식 검토를 위한 staging 데이터로 저장되고, 운영 점수나 자동 판단에는 반영되지 않는다는 점을 이해했습니다.
                  </span>
                </label>
                {submitStatus && (
                  <p className={`mt-4 text-sm ${submitStatus.type === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
                    {submitStatus.message}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    제출 후 관리자는 원문과 내부 검토용 응답 경향 preview를 함께 확인합니다.
                  </p>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {submitting ? '제출 중...' : '공개 설문 제출'}
                  </button>
                </div>
              </section>
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
