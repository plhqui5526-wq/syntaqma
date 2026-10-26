export const surveyPurposes = [
    'foundations',
    'study',
    'work',
    'exams',
    'independence',
    'hobby',
    'unsure',
] as const;

export const surveyConfidences = [
    'not-yet',
    'a-little',
    'fairly',
    'very',
] as const;

export const surveyStudyTimes = [
    'under-30',
    '30-60',
    '1-2-hours',
    'over-2-hours',
    'may-vary',
] as const;

export const surveyTopics = [
    'daily-life',
    'study',
    'work',
    'relationships',
    'travel',
    'technology',
    'community',
    'others',
] as const;

export type SurveyPurpose = (typeof surveyPurposes)[number];
export type SurveyConfidence = (typeof surveyConfidences)[number];
export type SurveyStudyTime = (typeof surveyStudyTimes)[number];
export type SurveyTopic = (typeof surveyTopics)[number];

//Theo mình hiểu thì (typeof surveyPurposes)[number] có nghĩa là lấy một giá trị bất kì từ trong mảng surveyPurposes. Nhưng lý do vì sao lại có typeof thì mình chưa hiểu rõ lắm. Mình đoán rằng mảng [number] đang yêu cầu nhập một giá trị số, tức là tương ứng với index trong mảng. 
//Lý do phải tạo một array, sau đó mới tạo type là để có thể linh hoạt hơn trong quá trình thay đổi các giá trị enum sau này hả? Vì lúc đó mình chỉ cần thêm một phần tử vào mảng thôi.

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

export interface LoginInput {
    email: string;
    password: string;
}