import { BadRequestException } from '@nestjs/common';

export type Feedback = {
  strengths: string;
  priorities: string;
  overall: string;
  criteria: { criterionId: string; levelId?: string; score: number; comment: string }[];
  inline: { start: number; end: number; quote: string; comment: string }[];
};
export type FeedbackDraft = Omit<Feedback, 'criteria'> & {
  criteria: { criterionId: string; levelId?: string; score?: number; comment: string }[];
};

export function parseFeedback(value: unknown) {
  const input = value as {
    revision: number;
    key: string;
    feedback: FeedbackDraft;
    aiRunId?: string | null;
  };
  const fail = () => {
    throw new BadRequestException(
      'Phản hồi chưa hợp lệ hoặc vượt giới hạn độ dài.',
    );
  };
  if (
    !input ||
    !Number.isSafeInteger(input.revision) ||
    input.revision < 0 ||
    typeof input.key !== 'string' ||
    !/^[a-zA-Z0-9-]{16,64}$/.test(input.key) ||
    (input.aiRunId !== undefined &&
      input.aiRunId !== null &&
      (typeof input.aiRunId !== 'string' ||
        !/^[a-zA-Z0-9-]{16,64}$/.test(input.aiRunId)))
  )
    fail();
  const data = input.feedback;
  const text = (s: unknown, max = 10000) =>
    typeof s === 'string' && s.length <= max;
  if (
    !data ||
    !text(data.strengths) ||
    !text(data.priorities) ||
    !text(data.overall) ||
    !Array.isArray(data.criteria) ||
    data.criteria.length > 30 ||
    !Array.isArray(data.inline) ||
    data.inline.length > 50
  )
    fail();
  for (const c of data.criteria)
    if (
      !c ||
      !text(c.criterionId, 191) ||
      (c.levelId === undefined
        ? !Number.isFinite(c.score)
        : !text(c.levelId, 191) || !c.levelId.trim() ||
          (c.score !== undefined && !Number.isFinite(c.score))) ||
      !text(c.comment, 2000)
    )
      fail();
  for (const c of data.inline)
    if (
      !c ||
      !Number.isSafeInteger(c.start) ||
      !Number.isSafeInteger(c.end) ||
      c.start < 0 ||
      c.end <= c.start ||
      !text(c.quote, 60000) ||
      !text(c.comment, 2000) ||
      !c.comment.trim()
    )
      fail();
  return {
    revision: input.revision,
    key: input.key,
    ...(input.aiRunId !== undefined ? { aiRunId: input.aiRunId } : {}),
    feedback: {
      strengths: data.strengths,
      priorities: data.priorities,
      overall: data.overall,
      criteria: data.criteria.map((c) => ({
        criterionId: c.criterionId,
        ...(c.levelId !== undefined ? { levelId: c.levelId } : {}),
        ...(c.score !== undefined ? { score: c.score } : {}),
        comment: c.comment,
      })),
      inline: data.inline.map((c) => ({
        start: c.start,
        end: c.end,
        quote: c.quote,
        comment: c.comment,
      })),
    },
  };
}
