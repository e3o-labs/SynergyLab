// 성향 설문 문항(trait_questions) 정규화/집계 유틸.
// 공개 참여 설문(PublicIntakePage)과 등록 회원 "입력" 탭이 같은 DB 문항을
// 같은 문장으로 표시하도록, 표시 필드 매핑과 점수 산식을 한 곳에 고정한다.

export const NEUTRAL_SURVEY_VALUE = 3;
const FALLBACK_QUESTION_TEXT = '성향 문항';

const firstNonEmpty = (...candidates) => {
    for (const candidate of candidates) {
        if (typeof candidate === 'string' && candidate.trim()) {
            return candidate.trim();
        }
    }
    return '';
};

export function getQuestionPrompt(question) {
    return firstNonEmpty(question?.prompt_text, question?.text, question?.category) || FALLBACK_QUESTION_TEXT;
}

export function normalizeTraitQuestions(rows) {
    if (!Array.isArray(rows)) return [];
    return rows
        .filter((row) => row?.id && row?.is_active !== false)
        .map((row, index) => ({
            id: row.id,
            text: getQuestionPrompt(row),
            left: firstNonEmpty(row.prompt_left, row.left) || '왼쪽',
            right: firstNonEmpty(row.prompt_right, row.right) || '오른쪽',
            orderIndex: Number.isFinite(Number(row.order_index)) ? Number(row.order_index) : index,
        }))
        .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function buildInitialSurveyValues(questions, defaultValue = NEUTRAL_SURVEY_VALUE) {
    if (!Array.isArray(questions)) return {};
    return questions.reduce((acc, question) => ({ ...acc, [question.id]: defaultValue }), {});
}

export function buildSurveyResponses(questions, values) {
    if (!Array.isArray(questions)) return [];
    return questions.map((question) => ({
        question_id: question.id,
        value: Number(values?.[question.id] || 0),
    }));
}

// 문항 수와 무관하게 1~5 응답 합계를 0~100으로 정규화한다.
// 9문항일 때 legacy 산식 ((sum - 9) / 36) * 100 과 동일한 결과를 낸다.
export function computeSurveyScore(questions, values) {
    if (!Array.isArray(questions) || questions.length === 0) return 0;
    const sum = questions.reduce((acc, question) => acc + Number(values?.[question.id] || 0), 0);
    const minSum = questions.length;
    const range = questions.length * 4;
    const normalized = ((sum - minSum) / range) * 100;
    return Math.round(Math.min(100, Math.max(0, normalized)));
}
