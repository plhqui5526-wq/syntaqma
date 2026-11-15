import { describe, it, expect } from 'vitest';
import { mapProgressIdentity, identityMap } from './content-identity.js';
import { contentId } from './content-identifiers.js';
const identity = {
  format: 'pk' as const,
  lesson: { id: 'lesson:pk', legacyId: 'lesson-old' },
  course: { id: 'course:pk', legacyId: 'writing-1' },
  legacyVersion: 'v1',
  activities: [
    { id: 'lesson:pk:read', legacyId: 'r' },
    { id: 'lesson:pk:q', legacyId: 'q' },
  ],
};
const state = {
  contentVersion: 'v1',
  revision: 9,
  currentActivityId: 'q',
  answers: {
    q: { value: ['option-a', 'group-b'], correct: false, attempts: 2 },
  },
  completedActivityIds: ['r'],
  queueOrder: ['r', 'q'],
  readingPositions: { r: 2 },
  navigationHistory: ['r', 'q', 'r'],
  awaitingContinue: true,
  completed: false,
  requestId: 'unchanged-request',
};
describe('B2 reversible content identity', () => {
  it('maps every identity field, preserving answer/group IDs, revision, retry queue and request ID', () => {
    const mapped = mapProgressIdentity(state, identity);
    expect(mapped.currentActivityId).toBe('lesson:pk:q');
    expect(mapped.answers['lesson:pk:q' as 'q']).toEqual(state.answers.q);
    expect(mapped.revision).toBe(9);
    expect(mapped.requestId).toBe(state.requestId);
    expect(mapProgressIdentity(mapped, identity, true)).toEqual(state);
    expect(mapProgressIdentity(mapped, identity)).toEqual(mapped);
  });
  it('does not invent absent progress fields', () =>
    expect(mapProgressIdentity({}, identity)).toEqual({}));
  it('rejects unknown identity without touching input', () => {
    const bad = { ...state, currentActivityId: 'unknown' };
    const before = structuredClone(bad);
    expect(() => mapProgressIdentity(bad, identity)).toThrow('UNMAPPED');
    expect(bad).toEqual(before);
  });
  it('rejects colliding old/new keys even if values match', () =>
    expect(() =>
      mapProgressIdentity(
        { ...state, answers: { q: 1, 'lesson:pk:q': 1 } },
        identity,
      ),
    ).toThrow('COLLIDING'));
  it('rejects cross-alias ambiguity and content-version mismatch', () => {
    expect(() =>
      identityMap([
        { id: 'a', legacyId: 'b' },
        { id: 'b', legacyId: 'c' },
      ]),
    ).toThrow('AMBIGUOUS');
    expect(() =>
      mapProgressIdentity({ ...state, contentVersion: 'different' }, identity),
    ).toThrow('VERSION');
  });
  it('accepts the full 191-character PK domain with colon, URL symbols and unicode', () => {
    expect(contentId('content:' + 'a'.repeat(182) + '%')).toHaveLength(191);
    expect(contentId('bài:đọc/% ?')).toBe('bài:đọc/% ?');
    expect(() => contentId('x'.repeat(192))).toThrow();
    expect(() => contentId('')).toThrow();
    expect(() => contentId('a\0b')).toThrow();
  });
});
