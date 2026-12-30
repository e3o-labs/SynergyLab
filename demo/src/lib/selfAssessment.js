// Input-tab rules: starting skill rows and the checks that run before a
// survey, skill list, score override or approval is sent. Each check returns
// the message to show, or null when the input can be submitted.
// Unit-tested in selfAssessment.test.mjs.

export const DEFAULT_SKILL_ITEMS = [
    { tag: 'React', proficiency: 7 },
    { tag: 'Node.js', proficiency: 6 },
    { tag: 'SQL', proficiency: 5 },
];
const MIN_SKILL_ITEMS = 3;

const submitterBlocker = ({ signedIn, userId }) => {
    if (!signedIn) return '로그인이 필요합니다.';
    if (!userId) return '사용자 ID를 입력하세요.';
    return null;
};

export const surveyBlocker = ({ signedIn, userId, responses }) => {
    const blocker = submitterBlocker({ signedIn, userId });
    if (blocker) return blocker;
    if (responses.length === 0) return '설문 문항을 불러오지 못했습니다. 설문 템플릿 ID를 확인하세요.';
    if (responses.some(({ value }) => value < 1 || value > 5)) return '모든 문항을 1~5 범위로 입력하세요.';
    return null;
};

// Trims tags and drops rows without one.
export const cleanSkillItems = (items) => items
    .map((item) => ({ ...item, tag: item.tag.trim() }))
    .filter((item) => item.tag.length > 0);

// `items` are already cleaned.
export const skillsBlocker = ({ signedIn, userId, items }) => {
    const blocker = submitterBlocker({ signedIn, userId });
    if (blocker) return blocker;
    if (items.length < MIN_SKILL_ITEMS) return '스킬 태그를 3개 이상 입력하세요.';
    if (items.some(({ proficiency }) => proficiency < 1 || proficiency > 10)) return '숙련도는 1~10 범위로 입력하세요.';
    return null;
};

export const approvalBlocker = ({ canReview, signedIn, targetId }) => {
    if (!canReview) return '관리자 권한이 필요합니다.';
    if (!signedIn) return '로그인이 필요합니다.';
    if (!targetId) return '대상 사용자 ID를 입력하세요.';
    return null;
};

const isScore = (value) => {
    const score = Number(value);
    return !Number.isNaN(score) && score >= 0 && score <= 100;
};

// Scores come from text inputs, so '' means "not filled in", not 0.
export const overrideBlocker = ({ canReview, signedIn, targetId, xScore, yScore, reason }) => {
    const blocker = approvalBlocker({ canReview, signedIn, targetId });
    if (blocker) return blocker;
    if (xScore === '' || yScore === '') return 'X/Y 점수를 입력하세요.';
    if (!isScore(xScore) || !isScore(yScore)) return 'X/Y 점수는 0~100 범위로 입력하세요.';
    if (!reason.trim()) return '보정 사유를 입력하세요.';
    return null;
};
