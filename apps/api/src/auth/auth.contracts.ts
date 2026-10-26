export const surveyPurposes = [
    'study',
    'work',
    'exams',
    'independence',
    'hobby',
    'unsure',
];

export const surveyConfidences = [
    'not-yet',
    'a-little',
    'fairly',
    'very',
];

export const surveyStudyTimes = [
    'under-30',
    '30-60',
    '1-2-hours',
    'over-2-hours',
    'may-vary',
];

export const surveyTopics = [
    'daily-life',
    'study',
    'work',
    'relationships',
    'travel',
    'technology',
    'community',
    'others',
];

export type SurveyPurpose = (typeof surveyPurposes)[number];
export type SurveyConfidence = (typeof surveyConfidences)[number];
export type SurveyStudyTime = (typeof surveyStudyTimes)[number];
export type SurveyTopic = (typeof surveyTopics)[number];

export interface SurveyInput {
    purpose: SurveyPurpose | null;
    confidence: SurveyConfidence | null;
    studyTime: SurveyStudyTime | null;
    topic: SurveyTopic | null;
}

export interface RegisterInput {
    displayName: string;
    email: string;
    password: string;
    survey?: SurveyInput;
}