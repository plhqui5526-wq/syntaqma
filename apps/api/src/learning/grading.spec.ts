import { gradeAnswer, normalizeAnswer, parseProgressInput } from './grading.js';
import type { Activity } from './learning.contracts.js';

describe('source-aware lesson grading', () => {
  const correction: Activity = {
    id: 'question-1',
    title: 'Capitalization',
    kind: 'correct',
  };
  it('does not erase capitalization, punctuation or missing word boundaries', () => {
    expect(gradeAnswer(correction, 'I am from Hue.', ['I am from Hue.'])).toBe(
      true,
    );
    expect(gradeAnswer(correction, 'I am from hue.', ['I am from Hue.'])).toBe(
      false,
    );
    expect(gradeAnswer(correction, 'I am from Hue', ['I am from Hue.'])).toBe(
      false,
    );
    expect(
      gradeAnswer(correction, 'Bao.I am a student.', ['Bao. I am a student.']),
    ).toBe(false);
    expect(normalizeAnswer('  I’m   here. ')).toBe("I'm here.");
  });
  it('requires every ordering group once and rejects injected option IDs', () => {
    const order: Activity = {
      id: 'order',
      title: 'Order',
      kind: 'order',
      groups: [
        { id: 'a', text: 'She' },
        { id: 'b', text: 'is here.' },
      ],
    };
    expect(gradeAnswer(order, ['a', 'b'], ['a', 'b'])).toBe(true);
    expect(gradeAnswer(order, ['b', 'a'], ['a', 'b'])).toBe(false);
    expect(() => gradeAnswer(order, ['a', 'a'], ['a', 'b'])).toThrow();
    expect(() =>
      gradeAnswer(
        {
          id: 'choice',
          title: 'Choice',
          kind: 'choice',
          options: [{ id: 'A', text: 'First' }],
        },
        'Z',
        ['A'],
      ),
    ).toThrow();
  });
  it('rejects malformed progress revisions and request identifiers', () => {
    expect(() =>
      parseProgressInput({
        revision: -1,
        requestId: 'missing',
        action: 'answer',
        activityId: 'one',
      }),
    ).toThrow();
    expect(() => parseProgressInput(null)).toThrow();
  });
});
