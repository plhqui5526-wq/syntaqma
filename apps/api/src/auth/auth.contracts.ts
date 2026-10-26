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

export const roleNames = [
  'NguoiHoc',
  'GiaoVien',
  'BienTapVien',
  'QuanTriVien',
] as const;

export const permissionNames = [
  'HOC_KHOA_HOC',
  'BIEN_SOAN_NOI_DUNG',
  'KIEM_DUYET_NOI_DUNG',
  'DANH_GIA_BAI_VIET',
  'VAN_HANH_HE_THONG',
] as const;

export type SurveyPurpose = (typeof surveyPurposes)[number];
export type SurveyConfidence = (typeof surveyConfidences)[number];
export type SurveyStudyTime = (typeof surveyStudyTimes)[number];
export type SurveyTopic = (typeof surveyTopics)[number];
export type RoleName = (typeof roleNames)[number];
export type PermissionName = (typeof permissionNames)[number];

export interface SurveyInput {
    purpose: SurveyPurpose | null;
    confidence: SurveyConfidence | null;
    studyTime: SurveyStudyTime | null;
    topic: SurveyTopic[];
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

export interface AccountUserResponse {
    id: string;
    displayName: string;
    email: string;
    roles: RoleName[];
    permissions: PermissionName[];
    survey?: SurveyInput;
}

export interface AnonymousSessionResponse {
    status: "anonymous",
    user: null,
}

export interface AuthenticatedSessionResponse {
    status: "authenticated",
    user: AccountUserResponse;
}

export type SessionResponse = | AnonymousSessionResponse | AuthenticatedSessionResponse;

export const anonymousSessionResponse: AnonymousSessionResponse = {
    status: "anonymous",
    user: null,
}

export interface SessionMetadata {
    ipAddress?: string;
    userAgent?: string;
}