import { z } from 'zod';

export const surveyPurposeSchema = z.enum([
  'NenTang',
  'HocTap',
  'CongViec',
  'KyThi',
  'TuLap',
  'ChuaXacDinh',
]);

export const surveyConfidenceSchema = z.enum([
  'ChuaTuTin',
  'HoiTuTin',
  'KhaTuTin',
  'RatTuTin',
  'KhongMuonTraLoi',
]);

export const surveyStudyTimeSchema = z.enum([
  'Duoi30Phut',
  'Tu30Den60Phut',
  'Tu1Den2Gio',
  'Tren2Gio',
  'ChuaCoLich',
]);

const surveyTopicSchema = z.string().min(1).max(100);
export const surveyTopicOptionSchema = z.object({
  code: surveyTopicSchema,
  name: z.string(),
});
export type SurveyTopicOption = z.infer<typeof surveyTopicOptionSchema>;

export const surveyResponsesSchema = z.object({
  purpose: surveyPurposeSchema.nullable(),
  confidence: surveyConfidenceSchema.nullable(),
  studyTime: surveyStudyTimeSchema.nullable(),
  topics: z.array(surveyTopicSchema).max(3),
});

export const onboardingDraftSchema = surveyResponsesSchema.extend({
  version: z.literal(1),
  currentStep: z.number().int().min(0).max(3),
});

export type SurveyPurpose = z.infer<typeof surveyPurposeSchema>;

export type SurveyConfidence = z.infer<typeof surveyConfidenceSchema>;

export type SurveyStudyTime = z.infer<typeof surveyStudyTimeSchema>;

export type SurveyTopic = z.infer<typeof surveyTopicSchema>;

export type SurveyResponses = z.infer<typeof surveyResponsesSchema>;

export type OnboardingDraft = z.infer<typeof onboardingDraftSchema>;

export const emptyOnboardingDraft: OnboardingDraft = {
  version: 1,
  currentStep: 0,
  purpose: null,
  confidence: null,
  studyTime: null,
  topics: [],
};

export function responsesFromDraft(draft: OnboardingDraft): SurveyResponses {
  return surveyResponsesSchema.parse({
    purpose: draft.purpose,
    confidence: draft.confidence,
    studyTime: draft.studyTime,
    topics: draft.topics,
  });
}

export function hasSurveyResponses(responses: SurveyResponses): boolean {
  return Boolean(
    responses.purpose ||
    responses.confidence ||
    responses.studyTime ||
    responses.topics.length,
  );
}
