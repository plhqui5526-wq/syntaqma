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
      references: [1],
    },
  ],
};
describe('lesson publication readiness', () => {
  it('preserves initial Unit text and rejects malformed sentence numbering', () => {
    const input = {
      revision: 1,
      key: '1234567890123456',
      data: {
        ...data,
        centralText: {
          title: 'Practice text',
          notes: [],
          sentences: [{ number: 1, text: 'I study English.' }],
        },
      },
    };
    expect(parseLesson(input).data.centralText).toEqual(input.data.centralText);
    expect(() =>
      parseLesson({
        ...input,
        data: {
          ...input.data,
          centralText: {
            ...input.data.centralText,
            sentences: [{ number: 2, text: 'Wrong numbering.' }],
          },
        },
      }),
    ).toThrow();
  });

  it('allows incomplete content to save while identifying readiness problems', () => {
    const draft = { ...data, title: '', objective: '', activities: [] };
    expect(
      parseLesson({ revision: 1, key: '1234567890123456', data: draft }).data,
    ).toEqual(draft);
    expect(readiness(draft, 12)).toHaveLength(3);
  });
  it('rejects ambiguous answers, invalid references and invalid order permutations', () => {
    expect(readiness(data, 12)).toEqual([]);
    const bad = structuredClone(data);
    bad.activities[0].accepted = ['A', 'B'];
    bad.activities[0].references = [13];
    expect(readiness(bad, 12)).toHaveLength(2);
    bad.activities[0] = {
      ...bad.activities[0],
      kind: 'order',
      groups: [
        { id: 'A', text: 'I' },
        { id: 'B', text: 'am.' },
      ],
      accepted: ['A', 'A'],
      references: [],
    };
    expect(readiness(bad, 12).join(' ')).toContain('mỗi nhóm đúng một lần');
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
