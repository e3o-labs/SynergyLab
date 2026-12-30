import { useEffect, useState } from 'react';

import {
    getMatrixScore,
    getProfile,
    getTraitSurveyQuestions,
    postSkills,
    postSurveyResponses,
    upsertMatrixScores,
} from '../api/apiClient.js';
import { computeSkillScore, normalizeUser } from '../lib/dashboardModel.js';
import { DEFAULT_SKILL_ITEMS, cleanSkillItems, skillsBlocker, surveyBlocker } from '../lib/selfAssessment.js';
import {
    buildInitialSurveyValues,
    buildSurveyResponses,
    computeSurveyScore,
    normalizeTraitQuestions,
} from '../lib/traitSurveyQuestions.js';

// 기본 성향 설문 id. 마이그레이션 20260129000000_trait_survey_seed가 이 id로 설문을 만든다.
// 다른 설문을 쓰는 설치본은 VITE_DEFAULT_SURVEY_ID로 바꾼다.
const DEFAULT_SURVEY_ID = import.meta.env.VITE_DEFAULT_SURVEY_ID || '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10';

// The input tab's survey and skill forms. `userId` is the signed-in account;
// the returned `userId` is the editable field, which starts out as that id.
export function useSelfAssessment({ isConfigured, userId: accountId, onPersonSaved }) {
    const [surveyId, setSurveyId] = useState(DEFAULT_SURVEY_ID);
    const [userId, setUserId] = useState(accountId ?? '');
    const [questions, setQuestions] = useState([]);
    const [questionsLoading, setQuestionsLoading] = useState(false);
    const [questionsError, setQuestionsError] = useState(null);
    const [surveyValues, setSurveyValues] = useState({});
    const [surveyStatus, setSurveyStatus] = useState(null);
    const [submittedSurvey, setSubmittedSurvey] = useState(null);
    const [skillItems, setSkillItems] = useState(DEFAULT_SKILL_ITEMS);
    const [skillStatus, setSkillStatus] = useState(null);
    const [submittedSkills, setSubmittedSkills] = useState(null);

    // Another account (or nobody) must not see the last one's answers.
    const [ownerId, setOwnerId] = useState(accountId);
    if (ownerId !== accountId) {
        setOwnerId(accountId);
        setUserId(accountId ?? '');
        setQuestions([]);
        setSurveyValues({});
        setSurveyStatus(null);
        setSubmittedSurvey(null);
        setSkillItems(DEFAULT_SKILL_ITEMS);
        setSkillStatus(null);
        setSubmittedSkills(null);
    }

    // 성향 설문 문항은 하드코딩하지 않고 DB(`trait_questions`)에서 조회한다.
    // 공개 참여 설문(`PublicIntakePage`)과 같은 원본을 쓰므로 문항이 바뀌면 두 화면이 함께 갱신된다.
    useEffect(() => {
        let cancelled = false;
        const loadSurveyQuestions = async () => {
            if (!isConfigured || !accountId || !surveyId) {
                setQuestions([]);
                setSurveyValues({});
                setQuestionsError(null);
                setQuestionsLoading(false);
                return;
            }
            setQuestionsLoading(true);
            setQuestionsError(null);
            try {
                const rows = await getTraitSurveyQuestions(surveyId);
                if (cancelled) return;
                const normalized = normalizeTraitQuestions(rows);
                setQuestions(normalized);
                setSurveyValues(buildInitialSurveyValues(normalized));
            } catch (err) {
                if (cancelled) return;
                setQuestions([]);
                setSurveyValues({});
                setQuestionsError(err.message);
            } finally {
                if (!cancelled) {
                    setQuestionsLoading(false);
                }
            }
        };
        loadSurveyQuestions();
        return () => {
            cancelled = true;
        };
    }, [isConfigured, accountId, surveyId]);

    // A survey only knows Y and a skill list only X, so keep the other axis.
    const saveScores = async (nextScores) => {
        const existing = await getMatrixScore(userId);
        const scores = { xScore: existing?.x_score ?? 0, yScore: existing?.y_score ?? 0, ...nextScores };
        await upsertMatrixScores({ userId, ...scores });
        const profile = await getProfile(userId);
        onPersonSaved(normalizeUser({ ...profile, user_id: userId, x_score: scores.xScore, y_score: scores.yScore }));
    };

    const submitSurvey = async () => {
        const responses = buildSurveyResponses(questions, surveyValues);
        const blocker = surveyBlocker({ signedIn: Boolean(accountId), userId, responses });
        if (blocker) {
            setSurveyStatus({ type: 'error', message: blocker });
            return;
        }
        setSurveyStatus(null);
        try {
            const score = computeSurveyScore(questions, surveyValues);
            await postSurveyResponses({ userId, responses });
            await saveScores({ yScore: score });
            setSubmittedSurvey({ values: { ...surveyValues }, score, submittedAt: new Date().toISOString() });
            setSurveyStatus({ type: 'success', message: '설문 제출 완료. 검토용 응답 경향 카드에서 확인하세요.' });
        } catch (err) {
            setSurveyStatus({ type: 'error', message: `제출 실패: ${err.message}` });
        }
    };

    const submitSkills = async () => {
        const items = cleanSkillItems(skillItems);
        const blocker = skillsBlocker({ signedIn: Boolean(accountId), userId, items });
        if (blocker) {
            setSkillStatus({ type: 'error', message: blocker });
            return;
        }
        setSkillStatus(null);
        try {
            const score = computeSkillScore(skillItems);
            await postSkills({ userId, source: 'self', items });
            await saveScores({ xScore: score });
            setSubmittedSkills({ items, score, submittedAt: new Date().toISOString() });
            setSkillStatus({ type: 'success', message: '스킬 제출 완료. 검토용 응답 경향 카드에서 확인하세요.' });
        } catch (err) {
            setSkillStatus({ type: 'error', message: `제출 실패: ${err.message}` });
        }
    };

    return {
        surveyId,
        setSurveyId,
        userId,
        setUserId,
        questions,
        questionsLoading,
        questionsError,
        surveyValues,
        surveyStatus,
        submittedSurvey,
        setAnswer: (questionId, value) => setSurveyValues((prev) => ({ ...prev, [questionId]: value })),
        submitSurvey,
        skillItems,
        skillStatus,
        submittedSkills,
        addSkillItem: () => setSkillItems((prev) => [...prev, { tag: '', proficiency: 5 }]),
        updateSkillItem: (index, patch) => setSkillItems((prev) => prev.map((item, i) => (
            i === index ? { ...item, ...patch } : item
        ))),
        removeSkillItem: (index) => setSkillItems((prev) => prev.filter((_, i) => i !== index)),
        submitSkills,
    };
}
