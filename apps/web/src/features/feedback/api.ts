import { z } from 'zod';
import { request } from '../../shared/api/request';
export const feedbackSchema = z.object({
  strengths: z.string(),
  priorities: z.string(),
  overall: z.string(),
  criteria: z.array(
    z.object({
      criterionId: z.string(),
      levelId: z.string().optional(),
      score: z.number(),
      comment: z.string(),
    }),
  ),
  inline: z.array(
    z.object({
      start: z.number(),
      end: z.number(),
      quote: z.string(),
      comment: z.string(),
    }),
  ),
});
export type Feedback = z.infer<typeof feedbackSchema>;
export const emptyFeedback: Feedback = {
  strengths: '',
  priorities: '',
  overall: '',
  criteria: [],
  inline: [],
};
const detail = z.object({
  id: z.string(),
  content: z.string(),
  outline: z.string(),
  attempt: z.number(),
  task: z.object({
    title: z.string(),
    prompt: z.string(),
    requirements: z.array(z.string()),
    rubric: z
      .object({
        title: z.string(),
        criteria: z.array(
          z.object({
            id: z.string(),
            title: z.string(),
            description: z.string(),
            levels: z.array(
              z.object({
                id: z.string().optional(),
                score: z.number(),
                label: z.string(),
                description: z.string(),
              }),
            ),
          }),
        ),
      })
      .nullable(),
  }),
  review: z
    .object({
      revision: z.number(),
      status: z.enum(['BanNhap', 'DaCongBo']),
      conclusion: z.enum(['revise', 'complete']).nullable(),
      feedback: feedbackSchema,
      aiRunId: z.string().nullable().optional(),
    })
    .nullable(),
});
export type FeedbackDetail = z.infer<typeof detail>;
export const feedbackApi = {
  async list() {
    return z
      .object({
        submissions: z.array(
          z.object({
            id: z.string(),
            title: z.string(),
            learner: z.string(),
            attempt: z.number(),
            status: z.string(),
            submittedAt: z.string(),
            dueAt: z.string().nullable().optional(),
            assignedAt: z.string().nullable().optional(),
            space: z.enum(['study', 'practice']).optional(),
          }),
        ),
      })
      .parse(await request('/api/feedback/submissions'));
  },
  async get(id: string) {
    return detail.parse(
      await request(`/api/feedback/submissions/${encodeURIComponent(id)}`),
    );
  },
  async save(
    id: string,
    input: {
      revision: number;
      key: string;
      feedback: Feedback;
      aiRunId?: string | null;
    },
  ) {
    return detail.parse(
      await request(
        `/api/feedback/submissions/${encodeURIComponent(id)}/draft`,
        {
          ...input,
          feedback: {
            ...input.feedback,
            criteria: input.feedback.criteria.map((criterion) =>
              criterion.levelId
                ? { criterionId: criterion.criterionId, levelId: criterion.levelId, comment: criterion.comment }
                : criterion,
            ),
          },
        },
      ),
    );
  },
  async publish(
    id: string,
    revision: number,
    conclusion: 'revise' | 'complete',
  ) {
    return detail.parse(
      await request(
        `/api/feedback/submissions/${encodeURIComponent(id)}/publish`,
        { revision, conclusion },
      ),
    );
  },
};

export const aiSuggestionSchema = z.object({
  id: z.string(),
  submissionId: z.string(),
  status: z.enum(['processing', 'succeeded', 'failed', 'cancelled']),
  provider: z.string(),
  model: z.string(),
  promptVersion: z.string(),
  schemaVersion: z.string(),
  createdAt: z.string(),
  finishedAt: z.string().nullable(),
  errorCode: z.string().nullable(),
  feedback: feedbackSchema.nullable(),
  usage: z.object({
    input: z.number().nullable(),
    output: z.number().nullable(),
    total: z.number().nullable(),
  }),
  canApply: z.boolean(),
  requiresTeacherReview: z.literal(true),
});
export type AiSuggestion = z.infer<typeof aiSuggestionSchema>;
const aiQuotaSchema = z.object({
  limit: z.number().int().positive(),
  remaining: z.number().int().nonnegative(),
  blockReason: z.enum(['submission', 'system_daily', 'teacher_daily', 'cooldown']).nullable(),
  refreshAfterSeconds: z.number().int().positive(),
});
export type AiQuota = z.infer<typeof aiQuotaSchema>;
const aiListSchema = z.object({
  enabled: z.boolean(),
  suggestions: z.array(aiSuggestionSchema),
  quota: aiQuotaSchema,
});
export const aiFeedbackApi = {
  async list(submission: string) {
    return aiListSchema.parse(
      await request(
        `/api/feedback/submissions/${encodeURIComponent(submission)}/ai-suggestions`,
        undefined,
        AbortSignal.timeout(15000),
      ),
    );
  },
  async get(submission: string, run: string) {
    return aiSuggestionSchema.parse(
      await request(
        `/api/feedback/submissions/${encodeURIComponent(submission)}/ai-suggestions/${encodeURIComponent(run)}`,
        undefined,
        AbortSignal.timeout(15000),
      ),
    );
  },
  async create(
    submission: string,
    input: { key: string; allowExternalProcessing: true; regenerate: boolean },
  ) {
    return aiSuggestionSchema.parse(
      await request(
        `/api/feedback/submissions/${encodeURIComponent(submission)}/ai-suggestion`,
        input,
        AbortSignal.timeout(65000),
      ),
    );
  },
};
