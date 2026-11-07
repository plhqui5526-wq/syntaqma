import { BadRequestException } from '@nestjs/common';

export type LearningSpace = 'study' | 'practice';

export function parseSpace(value: unknown): LearningSpace {
  if (value === undefined || value === 'study') return 'study';
  if (value === 'practice') return 'practice';
  throw new BadRequestException('Không gian học tập chưa hợp lệ.');
}
