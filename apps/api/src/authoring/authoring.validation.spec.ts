import { describe, expect, it } from 'vitest';
import { parseLesson, readiness } from './authoring.validation.js';
import type { LessonDraft } from './authoring.validation.js';
const data: LessonDraft = {
  title: 'Practice',
  objective: 'Use be.',
  description: '',
  minutes: 10,
  activities: [
    {
      id: 'a',
      kind: 'choice',
      title: 'Choose',
      prompt: 'I ___ a student.',
      paragraphs: [],
      options: [
        { id: 'A', text: 'am' },
        { id: 'B', text: 'is' },
      ],
      groups: [],
      accepted: ['A'],
      readingContext: '1. I study English.',
    },
  ],
};
describe('lesson publication readiness', () => {
  it('allows incomplete content to save while identifying readiness problems', () => {
    const draft = { ...data, title: '', objective: '', activities: [] };
    expect(
      parseLesson({ revision: 1, key: '1234567890123456', data: draft }).data,
    ).toEqual(draft);
    expect(readiness(draft)).toHaveLength(3);
  });
  it('rejects ambiguous answers and invalid order permutations', () => {
    expect(readiness(data)).toEqual([]);
    const bad = structuredClone(data);
    bad.activities[0].accepted = ['A', 'B'];
    expect(readiness(bad)).toHaveLength(1);
    bad.activities[0] = {
      ...bad.activities[0],
      kind: 'order',
      groups: [
        { id: 'A', text: 'I' },
        { id: 'B', text: 'am.' },
      ],
      accepted: ['A', 'A'],
    };
    expect(readiness(bad).join(' ')).toContain('mỗi nhóm đúng một lần');
  });
  it('rejects malformed input, excessive duration and duplicate activity IDs', () => {
    expect(() => parseLesson(null)).toThrow();
    expect(() =>
      parseLesson({
        revision: 1,
        key: '1234567890123456',
        data: { ...data, minutes: 181 },
      }),
    ).toThrow();
    expect(() =>
      parseLesson({
        revision: 1,
        key: '1234567890123456',
        data: { ...data, activities: [...data.activities, ...data.activities] },
      }),
    ).toThrow();
  });
});
