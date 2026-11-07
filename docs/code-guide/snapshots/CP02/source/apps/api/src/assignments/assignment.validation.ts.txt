import { BadRequestException } from '@nestjs/common';

export type AssignmentInput = {
  action: 'assign' | 'unassign' | 'extend';
  revision: number;
  key: string;
  assigneeId: string | null;
  dueAt: string | null;
  reason: string;
};

export function assignmentInput(value: unknown): AssignmentInput {
  const b = value as Partial<AssignmentInput> | null;
  if (
    !b ||
    !['assign', 'unassign', 'extend'].includes(b.action ?? '') ||
    !Number.isSafeInteger(b.revision) ||
    b.revision! < 0 ||
    typeof b.key !== 'string' ||
    !/^[-a-zA-Z0-9]{16,64}$/.test(b.key) ||
    typeof b.reason !== 'string' ||
    b.reason.trim().length < 3 ||
    b.reason.length > 2000
  )
    throw new BadRequestException(
      'Hãy kiểm tra thao tác, phiên bản và lý do phân công.',
    );
  if (
    b.action === 'assign' &&
    (typeof b.assigneeId !== 'string' ||
      !b.assigneeId ||
      b.assigneeId.length > 191)
  )
    throw new BadRequestException('Chọn người phụ trách.');
  if (
    (b.action === 'extend' || b.dueAt != null) &&
    b.action !== 'unassign' &&
    (typeof b.dueAt !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(b.dueAt) ||
      !Number.isFinite(Date.parse(b.dueAt)) ||
      new Date(b.dueAt).toISOString().slice(0, 19) !== b.dueAt.slice(0, 19))
  )
    throw new BadRequestException('Hạn xử lý cần ngày giờ hợp lệ.');
  return {
    action: b.action!,
    revision: b.revision!,
    key: b.key,
    assigneeId: b.action === 'assign' ? b.assigneeId! : null,
    dueAt:
      b.action === 'unassign' || b.dueAt == null
        ? null
        : new Date(b.dueAt).toISOString(),
    reason: b.reason.trim(),
  };
}
