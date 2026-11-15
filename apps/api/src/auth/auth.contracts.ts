export const surveyPurposes = [
  'NenTang',
  'HocTap',
  'CongViec',
  'KyThi',
  'TuLap',
  'ChuaXacDinh',
] as const;

export const surveyConfidences = [
  'ChuaTuTin',
  'HoiTuTin',
  'KhaTuTin',
  'RatTuTin',
  'KhongMuonTraLoi',
] as const;

export const surveyStudyTimes = [
  'Duoi30Phut',
  'Tu30Den60Phut',
  'Tu1Den2Gio',
  'Tren2Gio',
  'ChuaCoLich',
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

export type SurveyTopic = string;

export interface SurveyTopicOption {
  code: SurveyTopic;
  name: string;
}

export type RoleName = (typeof roleNames)[number];

export type PermissionName = (typeof permissionNames)[number];

export interface SurveyInput {
  purpose: SurveyPurpose | null;
  confidence: SurveyConfidence | null;
  studyTime: SurveyStudyTime | null;
  topics: SurveyTopic[];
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
  survey?: SurveyInput & { topicDetails: SurveyTopicOption[] };
}

export interface AnonymousSessionResponse {
  status: 'anonymous';
  user: null;
}

export interface AuthenticatedSessionResponse {
  status: 'authenticated';
  user: AccountUserResponse;
}

export type SessionResponse =
  AnonymousSessionResponse | AuthenticatedSessionResponse;

export const anonymousSessionResponse: AnonymousSessionResponse = {
  status: 'anonymous',
  user: null,
};

export interface SessionMetadata {
  // Kept for internal caller compatibility; session creation no longer stores these.
  ipAddress?: string;
  userAgent?: string;
}
