import { BadRequestException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import {
  parseFeedback,
  type Feedback,
} from '../feedback/feedback.validation.js';
import { aiModel, aiPrompt } from './ai-prompt.js';

type Level = { score: number; label: string; description: string };
type Criterion = {
  id: string;
  title: string;
  description: string;
  levels: Level[];
};
export type AiTask = {
  title: string;
  prompt: string;
  requirements: string[];
  rubric: null | { criteria: Criterion[] };
};
export type AiInput = { content: string; task: AiTask };
export type AiRequest = {
  key: string;
  allowExternalProcessing: true;
  regenerate: boolean;
};

export function parseAiRequest(value: unknown): AiRequest {
  const body = value as Partial<AiRequest>;
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some(
      (key) => !['key', 'allowExternalProcessing', 'regenerate'].includes(key),
    ) ||
    typeof body.key !== 'string' ||
    !/^[a-zA-Z0-9-]{16,64}$/.test(body.key) ||
    body.allowExternalProcessing !== true ||
    (body.regenerate !== undefined && typeof body.regenerate !== 'boolean')
  )
    throw new BadRequestException(
      'Cần mã yêu cầu hợp lệ và xác nhận được phép gửi bài cho dịch vụ AI.',
    );
  return {
    key: body.key,
    allowExternalProcessing: true,
    regenerate: body.regenerate ?? false,
  };
}

export function makeAiRequest(input: AiInput) {
  if (typeof input.content !== 'string' || !input.content.trim())
    throw new BadRequestException('Bài viết chưa có nội dung để tạo gợi ý AI.');
  const task = input.task;
  if (
    !task ||
    typeof task.title !== 'string' ||
    typeof task.prompt !== 'string' ||
    !Array.isArray(task.requirements) ||
    !task.requirements.every((x) => typeof x === 'string') ||
    (task.rubric !== null && !Array.isArray(task.rubric?.criteria))
  )
    throw new BadRequestException(
      'Bản chụp đề bài chưa phù hợp để tạo gợi ý AI.',
    );
  const criteria = task.rubric?.criteria ?? [];
  if (
    criteria.length > 30 ||
    criteria.some(
      (c) =>
        !c ||
        typeof c.id !== 'string' ||
        typeof c.title !== 'string' ||
        typeof c.description !== 'string' ||
        !Array.isArray(c.levels) ||
        !c.levels.length ||
        c.levels.length > 10 ||
        c.levels.some(
          (l) =>
            !l ||
            !Number.isFinite(l.score) ||
            typeof l.label !== 'string' ||
            typeof l.description !== 'string',
        ),
    )
  )
    throw new BadRequestException('Bộ tiêu chí chưa phù hợp để tạo gợi ý AI.');
  const object = (properties: Record<string, unknown>) => ({
    type: 'object',
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  });
  const request = {
    model: aiModel,
    temperature: 0,
    reasoning_effort: 'low',
    include_reasoning: false,
    max_completion_tokens: 1800,
    stream: false,
    messages: [
      { role: 'system', content: aiPrompt },
      {
        role: 'user',
        content: JSON.stringify({
          title: task.title,
          prompt: task.prompt,
          requirements: task.requirements,
          rubric: task.rubric
            ? {
                criteria: criteria.map((c, i) => ({
                  id: `criterion-${i + 1}`,
                  title: c.title,
                  description: c.description,
                  levels: c.levels.map((l) => ({
                    score: l.score,
                    label: l.label,
                    description: l.description,
                  })),
                })),
              }
            : null,
          essay: input.content,
        }),
      },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'syntaqma_teacher_suggestion',
        strict: true,
        schema: object({
          strengths: { type: 'string' },
          priorities: { type: 'string' },
          overall: { type: 'string' },
          criteria: {
            type: 'array',
            items: object({
              criterionId: { type: 'string' },
              score: { type: 'number' },
              comment: { type: 'string' },
            }),
          },
          inline: {
            type: 'array',
            items: object({
              quote: { type: 'string' },
              comment: { type: 'string' },
            }),
          },
        }),
      },
    },
  };
  // Bound uploads; actual token limits are enforced by Groq as well as our quota.
  if (Buffer.byteLength(JSON.stringify(request), 'utf8') > 12000)
    throw new BadRequestException(
      'Bài hoặc bộ tiêu chí quá dài cho lượt AI miễn phí. Nội dung vẫn được giữ để Giáo viên chấm thủ công.',
    );
  return request;
}

export function aiInputHash(input: AiInput) {
  return createHash('sha256')
    .update(JSON.stringify(makeAiRequest(input)))
    .digest('hex');
}

export function parseAiFeedback(value: unknown, input: AiInput): Feedback {
  const fail = (): never => {
    throw new Error('INVALID_AI_FEEDBACK');
  };
  const record = (v: unknown, keys: string[]): Record<string, unknown> => {
    if (
      !v ||
      typeof v !== 'object' ||
      Array.isArray(v) ||
      Object.keys(v).length !== keys.length ||
      !keys.every((k) => Object.hasOwn(v, k))
    )
      return fail();
    return v as Record<string, unknown>;
  };
  const root = record(value, [
    'strengths',
    'priorities',
    'overall',
    'criteria',
    'inline',
  ]);
  if (!Array.isArray(root.criteria) || !Array.isArray(root.inline))
    return fail();
  const expected = input.task.rubric?.criteria ?? [];
  if (root.criteria.length !== expected.length || root.inline.length > 8)
    return fail();
  const seen = new Set<string>();
  const criteria = root.criteria.map((raw) => {
    const item = record(raw, ['criterionId', 'score', 'comment']);
    const index = expected.findIndex(
      (_, i) => item.criterionId === `criterion-${i + 1}`,
    );
    const criterion = expected[index];
    if (
      !criterion ||
      seen.has(criterion.id) ||
      !criterion.levels.some((l) => l.score === item.score)
    )
      return fail();
    seen.add(criterion.id);
    return {
      criterionId: criterion.id,
      score: item.score,
      comment: item.comment,
    };
  });
  const inline = root.inline.map((raw) => {
    const item = record(raw, ['quote', 'comment']);
    if (typeof item.quote !== 'string' || !item.quote.trim()) return fail();
    const start = input.content.indexOf(item.quote);
    if (start < 0 || input.content.indexOf(item.quote, start + 1) >= 0)
      return fail();
    return { ...item, start, end: start + item.quote.length };
  });
  try {
    const parsed = parseFeedback({
      revision: 0,
      key: 'ai-validated-feedback',
      feedback: { ...root, criteria, inline },
    }).feedback;
    if (!parsed.overall.trim()) return fail();
    return {
      ...parsed,
      criteria: parsed.criteria.map((criterion) => {
        if (criterion.score === undefined) return fail();
        return { ...criterion, score: criterion.score };
      }),
    };
  } catch {
    return fail();
  }
}

export function vietnamDay(now: Date) {
  const day = new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10);
  return { day, start: new Date(day + 'T00:00:00+07:00') };
}
