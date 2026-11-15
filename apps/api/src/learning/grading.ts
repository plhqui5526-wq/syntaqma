import { validContentId } from './content-identity.js';
import { BadRequestException } from '@nestjs/common';
import type { Activity, ProgressInput } from './learning.contracts.js';

// Preserve case and punctuation: some source questions test exactly those.
export function normalizeAnswer(value: string): string {
  return value
    .normalize('NFC')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function gradeAnswer(
  activity: Activity,
  value: ProgressInput['value'],
  accepted: string[],
): boolean {
  if (activity.kind === 'order') {
    if (
      !Array.isArray(value) ||
      value.length !== activity.groups?.length ||
      new Set(value).size !== value.length ||
      value.some((id) => !activity.groups?.some((group) => group.id === id))
    ) {
      throw new BadRequestException('Hãy dùng mỗi nhóm đúng một lần.');
    }
    return value.every((id, index) => id === accepted[index]);
  }
  if (typeof value !== 'string' || !value.trim() || value.length > 2000)
    throw new BadRequestException('Hãy nhập câu trả lời hợp lệ.');
  if (
    activity.kind === 'choice' &&
    !activity.options?.some((option) => option.id === value)
  )
    throw new BadRequestException('Lựa chọn không thuộc câu hỏi này.');
  return accepted.some(
    (answer) => normalizeAnswer(answer) === normalizeAnswer(value),
  );
}

export function parseProgressInput(body: unknown): ProgressInput {
  if (!body || typeof body !== 'object')
    throw new BadRequestException('Yêu cầu lưu chưa hợp lệ.');
  const input = body as ProgressInput;
  if (
    !Number.isSafeInteger(input.revision) ||
    input.revision < 0 ||
    typeof input.requestId !== 'string' ||
    !/^[a-f0-9-]{36}$/i.test(input.requestId) ||
    !['visit', 'read', 'answer', 'continue', 'reading-part', 'back'].includes(
      input.action,
    ) ||
    (input.readingPart !== undefined &&
      (!Number.isSafeInteger(input.readingPart) || input.readingPart < 0)) ||
    !validContentId(input.activityId)
  ) {
    throw new BadRequestException('Yêu cầu lưu chưa hợp lệ.');
  }
  return input;
}
