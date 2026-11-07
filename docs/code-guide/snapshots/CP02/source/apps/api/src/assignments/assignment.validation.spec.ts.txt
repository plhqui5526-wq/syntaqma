import { describe, expect, it } from 'vitest';
import { assignmentInput } from './assignment.validation.js';

const input = {
  action: 'assign',
  revision: 0,
  key: 'assignment-request-001',
  assigneeId: 'teacher-1',
  dueAt: '2028-02-29T09:00:00Z',
  reason: '  Giao chấm bài Unit 1  ',
};

describe('assignment request', () => {
  it('normalizes an explicit UTC deadline and preserves the revision and retry key', () => {
    expect(assignmentInput(input)).toEqual({
      ...input,
      dueAt: '2028-02-29T09:00:00.000Z',
      reason: 'Giao chấm bài Unit 1',
    });
  });
  it.each([
    '2027-02-29T09:00:00Z',
    '2028-02-30T09:00:00Z',
    '2028-02-29T09:00:00',
    '2028-02-29T24:00:00Z',
  ])('rejects nonexistent or ambiguous deadline %s', (dueAt) => {
    expect(() => assignmentInput({ ...input, dueAt })).toThrow();
  });
  it('requires a responsible person when assigning and a deadline when extending', () => {
    expect(() => assignmentInput({ ...input, assigneeId: null })).toThrow();
    expect(() =>
      assignmentInput({ ...input, action: 'extend', dueAt: null }),
    ).toThrow();
    expect(() => assignmentInput({ ...input, reason: ' ' })).toThrow();
  });
});
