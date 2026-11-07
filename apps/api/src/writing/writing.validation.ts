import { BadRequestException } from '@nestjs/common';

export function writingInput(value: unknown) {
  if (!value || typeof value !== 'object')
    throw new BadRequestException('Dữ liệu chưa hợp lệ.');
  const input = value as Record<string, unknown>;
  if (
    !Number.isSafeInteger(input.revision) ||
    Number(input.revision) < 1 ||
    typeof input.key !== 'string' ||
    !/^[a-zA-Z0-9-]{16,64}$/.test(input.key)
  )
    throw new BadRequestException('Phiên bản hoặc mã yêu cầu chưa hợp lệ.');
  return { revision: Number(input.revision), key: input.key };
}

export function draftInput(value: unknown) {
  const base = writingInput(value);
  const input = value as Record<string, unknown>;
  if (
    typeof input.content !== 'string' ||
    input.content.length > 60000 ||
    typeof input.outline !== 'string' ||
    input.outline.length > 10000
  )
    throw new BadRequestException(
      'Nội dung tối đa 60.000 ký tự; dàn ý tối đa 10.000 ký tự.',
    );
  return { ...base, content: input.content, outline: input.outline };
}

export const wordCount = (text: string) =>
  text.trim().match(/\S+/gu)?.length ?? 0;
