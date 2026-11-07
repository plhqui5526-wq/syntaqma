import { expect, it } from 'vitest';
import { parseTask, taskReadiness } from './contracts.js';
import type { TaskDraft } from './contracts.js';
const draft: TaskDraft = {
  title: 'Introduction',
  prompt: 'Introduce yourself.',
  instructions: 'Use your own words.',
  requirements: ['Give your name and a goal.'],
  minSentences: 5,
  maxSentences: 6,
  minWords: null,
  maxWords: null,
  rubric: null,
};
it('allows explicit null rubric and no word limits without inventing defaults', () => {
  const parsed = parseTask({
    revision: 1,
    key: '1234567890123456',
    data: draft,
  });
  expect(parsed.data).toEqual(draft);
  expect(taskReadiness(parsed.data)).toEqual([]);
});
it('allows partial drafts but blocks incomplete rubric and reversed limits at submission', () => {
  const partial = {
    ...draft,
    title: '',
    minSentences: 8,
    maxSentences: 5,
    rubric: { title: '', description: '', criteria: [] },
  };
  expect(
    parseTask({ revision: 1, key: '1234567890123456', data: partial }).data,
  ).toEqual(partial);
  expect(taskReadiness(partial)).toHaveLength(3);
});
it('rejects malformed payloads, duplicate criterion IDs and non-integer levels', () => {
  const criterion = {
    id: 'c',
    title: 'Content',
    description: 'Answer the task.',
    levels: [{ score: 1, label: 'Beginning', description: 'Needs support.' }],
  };
  const withRubric = {
    ...draft,
    rubric: { title: 'Rubric', description: '', criteria: [criterion] },
  };
  expect(() => parseTask(null)).toThrow();
  expect(() =>
    parseTask({
      revision: 1,
      key: '1234567890123456',
      data: {
        ...withRubric,
        rubric: { ...withRubric.rubric, criteria: [criterion, criterion] },
      },
    }),
  ).toThrow();
  expect(() =>
    parseTask({
      revision: 1,
      key: '1234567890123456',
      data: {
        ...withRubric,
        rubric: {
          ...withRubric.rubric,
          criteria: [
            {
              ...criterion,
              levels: [{ score: 0.5, label: 'Half', description: 'Example.' }],
            },
          ],
        },
      },
    }),
  ).toThrow();
});
it('requires distinct score levels and descriptions when a rubric is provided', () => {
  const r = {
    title: 'Rubric',
    description: '',
    criteria: [
      {
        id: 'c',
        title: 'Content',
        description: 'Answer the task.',
        levels: [
          { score: 1, label: 'One', description: '' },
          { score: 1, label: 'Two', description: 'Needs support.' },
        ],
      },
    ],
  };
  expect(taskReadiness({ ...draft, rubric: r }).join(' ')).toContain(
    'trùng điểm',
  );
});
