import {
  continueFlow,
  deferQuestion,
  firstPending,
  readingPages,
  requireCurrentTurn,
  restoreFlow,
} from './lesson-flow.js';
import type { Lesson } from './learning.contracts.js';

const lesson: Lesson = {
  id: 'one',
  unitId: 'unit',
  courseId: 'course',
  courseTitle: 'Writing 1',
  unitTitle: 'Unit',
  unitNumber: 1,
  number: '1.1',
  title: 'Lesson',
  contentVersion: 'v4',
  notes: '',
  centralText: { title: 'Text', sentences: [], notes: [] },
  activities: [
    {
      id: 'reading',
      kind: 'reading',
      title: 'Read',
      pages: ['Part one.', 'Part two.'],
    },
    { id: 'a', kind: 'fill', title: 'A' },
    { id: 'b', kind: 'fill', title: 'B' },
    { id: 'c', kind: 'fill', title: 'C' },
  ],
};

describe('lesson turns', () => {
  it('keeps original content order separate from a durable retry queue', () => {
    const state = restoreFlow(lesson, {
      completedActivityIds: ['reading'],
      currentActivityId: 'a',
    });
    state.answers.a = { value: 'wrong', correct: false, attempts: 1 };
    deferQuestion(state, 'a');
    state.awaitingContinue = true;
    expect(state.queueOrder).toEqual(['reading', 'b', 'c', 'a']);
    expect(lesson.activities.map((item) => item.id)).toEqual([
      'reading',
      'a',
      'b',
      'c',
    ]);
    const reopened = restoreFlow(lesson, JSON.parse(JSON.stringify(state)));
    expect(reopened.queueOrder).toEqual(state.queueOrder);
    expect(reopened.awaitingContinue).toBe(true);
    continueFlow(reopened, lesson.activities[1]);
    expect(reopened.currentActivityId).toBe('b');
    expect(() => requireCurrentTurn(reopened, lesson.activities[1])).toThrow();
    reopened.completedActivityIds.push('b', 'c');
    reopened.currentActivityId = 'a';
    deferQuestion(reopened, 'a');
    reopened.awaitingContinue = true;
    continueFlow(reopened, lesson.activities[1]);
    expect(firstPending(reopened)).toBe('a');
    expect(reopened.queueOrder.filter((id) => id === 'a')).toHaveLength(1);
    expect(reopened.awaitingContinue).toBe(false);
  });

  it('adapts older saved progress without losing answers, attempts or completed activities', () => {
    const old = {
      revision: 9,
      currentActivityId: 'b',
      completedActivityIds: ['reading', 'b'],
      answers: {
        a: { value: 'old', correct: false, attempts: 3 },
        b: { value: 'right', correct: true, attempts: 1 },
      },
    };
    const state = restoreFlow(lesson, old);
    expect(state.revision).toBe(9);
    expect(state.answers).toEqual(old.answers);
    expect(state.completedActivityIds).toEqual(old.completedActivityIds);
    expect(state.currentActivityId).toBe('b');
    expect(state.queueOrder).toEqual(['reading', 'b', 'c', 'a']);
    expect(state.completed).toBe(false);
  });

  it('splits explanations at sentence boundaries and preserves all teaching text', () => {
    const paragraphs = [
      'Đây là một câu. '.repeat(42).trim(),
      'My family name is Le. Bao is my first name.',
    ];
    const pages = readingPages(paragraphs);
    expect(pages.length).toBeGreaterThan(2);
    expect(pages.join(' ').replace(/\s+/g, ' ')).toBe(
      paragraphs.join(' ').replace(/\s+/g, ' '),
    );
    const state = restoreFlow(lesson, { readingPositions: { reading: 1 } });
    expect(state.readingPositions.reading).toBe(1);
  });
});
