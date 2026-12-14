import {
  continueFlow,
  deferQuestion,
  firstPending,
  readingPages,
  requireCurrentTurn,
  restoreFlow,
  requirePageRevealed,
  revealReadingBlock,
} from './lesson-flow.js';
import type { Activity, Lesson } from './learning.contracts.js';
import { readingDisclosure } from './activity-presentation.js';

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

  it('keeps normal lines in one block, ignores empty separators and preserves old reading', () => {
    const source = '---\r\n**First**\r\nSame block\r\n---\r\n---\r\n[Card]\r\n---\r\n\r\n{circle:A}';
    const pages = readingPages([source], 1);
    expect(pages).toHaveLength(2);
    expect(readingDisclosure(pages[0], 1)).toEqual({
      blocks: ['**First**\r\nSame block', '[Card]'], visible: 1, next: 2,
    });
    expect(readingDisclosure(pages[1], 1)).toEqual({
      blocks: ['{circle:A}'], visible: 1, next: null,
    });
    expect(readingDisclosure('---\n---', 1).next).toBeNull();
    expect(readingDisclosure('First\n---\nSecond')).toEqual({
      blocks: ['First\n---\nSecond'], visible: 1, next: null,
    });
    expect(readingDisclosure('First\n\\---\nSecond', 1).next).toBeNull();
  });

  it('requires all reading blocks before advancing and restores the exact count per page', () => {
    const activity: Activity = {
      ...lesson.activities[0],
      markupVersion: 1,
      pages: ['First\n---\nSecond\n---\nThird', 'A\n---\nB'],
    };
    const markupLesson = { ...lesson, activities: [activity, ...lesson.activities.slice(1)] };
    const state = restoreFlow(markupLesson, null);
    expect(() => requirePageRevealed(state, activity)).toThrow();
    revealReadingBlock(state, activity);
    expect(state.readingReveals?.reading?.[0]).toBe(2);
    expect(() => requirePageRevealed(state, activity)).toThrow();
    revealReadingBlock(state, activity);
    expect(() => requirePageRevealed(state, activity)).not.toThrow();
    expect(() => revealReadingBlock(state, activity)).toThrow();
    state.readingPositions.reading = 1;
    const reopened = restoreFlow(markupLesson, JSON.parse(JSON.stringify(state)));
    expect(reopened.readingPositions.reading).toBe(1);
    expect(reopened.readingReveals?.reading).toEqual({ 0: 3 });
    expect(() => continueFlow(reopened, activity)).toThrow();
    revealReadingBlock(reopened, activity);
    expect(reopened.readingReveals?.reading).toEqual({ 0: 3, 1: 2 });
    continueFlow(reopened, activity);
    expect(reopened.completedActivityIds).toEqual(['reading']);
    expect(reopened.currentActivityId).toBe('a');
    expect(reopened.answers).toEqual({});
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
