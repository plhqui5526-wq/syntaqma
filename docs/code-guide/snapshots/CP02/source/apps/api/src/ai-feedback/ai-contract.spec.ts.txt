import {
  aiInputHash,
  makeAiRequest,
  parseAiFeedback,
  parseAiRequest,
  vietnamDay,
  type AiInput,
} from './ai-contract.js';

export const exampleInput: AiInput = {
  content: 'I likes music. I draw pictures. I smile 🙂.',
  task: {
    title: 'Introduce yourself',
    prompt: 'Write a short paragraph.',
    requirements: ['Mention an interest.'],
    rubric: {
      criteria: [
        {
          id: 'real-task-id',
          title: 'Task',
          description: 'Follow the task.',
          levels: [
            { score: 1, label: 'Beginning', description: 'Needs guidance' },
            { score: 3, label: 'Meeting', description: 'Meets the task' },
          ],
        },
        {
          id: 'real-accuracy-id',
          title: 'Accuracy',
          description: 'Use accurate language.',
          levels: [
            { score: 2, label: 'Developing', description: 'Some errors' },
            { score: 4, label: 'Strong', description: 'Accurate' },
          ],
        },
      ],
    },
  },
};
export function exampleFeedback() {
  return {
    strengths: 'Ý rõ.',
    priorities: 'Sửa động từ.',
    overall: 'Bản gợi ý cần Giáo viên kiểm tra.',
    criteria: [
      { criterionId: 'criterion-1', score: 3, comment: 'Đúng đề.' },
      { criterionId: 'criterion-2', score: 2, comment: 'Cần sửa ngữ pháp.' },
    ],
    inline: [{ quote: 'I likes music.', comment: 'Dùng I like music.' }],
  };
}
describe('AI input and feedback contract', () => {
  it('requires explicit permission to send data and rejects client-supplied essay/model/URL', () => {
    const valid = { key: 'request-key-123456', allowExternalProcessing: true };
    expect(parseAiRequest(valid).regenerate).toBe(false);
    for (const body of [
      { ...valid, allowExternalProcessing: false },
      { ...valid, essay: 'replace' },
      { ...valid, model: 'paid' },
      { ...valid, url: 'https://other.test' },
      { ...valid, regenerate: 'yes' },
    ])
      expect(() => parseAiRequest(body)).toThrow();
  });
  it('sends only selected task fields, maps criterion IDs and bounds the request', () => {
    const input = structuredClone(exampleInput);
    Object.assign(input.task, {
      email: 'private@example.test',
      accountId: 'private-account',
    });
    const request = makeAiRequest(input),
      text = JSON.stringify(request);
    expect(text).not.toContain('private');
    expect(text).not.toContain('real-task-id');
    expect(text).toContain('criterion-1');
    expect(request).not.toHaveProperty('tools');
    expect(() => makeAiRequest({ ...input, content: '' })).toThrow();
    expect(() =>
      makeAiRequest({ ...input, content: 'a'.repeat(20000) }),
    ).toThrow();
    expect(input.content).toBe(exampleInput.content);
  });
  it('binds the hash to the exact text and rubric snapshot', () => {
    expect(aiInputHash(exampleInput)).toBe(
      aiInputHash(structuredClone(exampleInput)),
    );
    expect(
      aiInputHash({ ...exampleInput, content: exampleInput.content + '!' }),
    ).not.toBe(aiInputHash(exampleInput));
    const changed = structuredClone(exampleInput);
    changed.task.rubric!.criteria[0].title = 'Other';
    expect(aiInputHash(changed)).not.toBe(aiInputHash(exampleInput));
  });
  it('maps anonymous criteria back and derives exact UTF-16 quote offsets locally', () => {
    const result = parseAiFeedback(exampleFeedback(), exampleInput);
    expect(result.criteria[0].criterionId).toBe('real-task-id');
    const value = exampleFeedback();
    value.inline = [{ quote: '🙂', comment: 'Ví dụ kiểm tra vị trí.' }];
    const item = parseAiFeedback(value, exampleInput).inline[0];
    expect(item.end - item.start).toBe(2);
    expect(exampleInput.content.slice(item.start, item.end)).toBe('🙂');
  });
  it('rejects missing/duplicate/foreign criteria and scores from the wrong criterion', () => {
    for (const change of [
      (x: ReturnType<typeof exampleFeedback>) => {
        x.criteria.pop();
      },
      (x: ReturnType<typeof exampleFeedback>) => {
        x.criteria[1].criterionId = 'criterion-1';
      },
      (x: ReturnType<typeof exampleFeedback>) => {
        x.criteria[0].criterionId = 'real-task-id';
      },
      (x: ReturnType<typeof exampleFeedback>) => {
        x.criteria[0].score = 4;
      },
    ]) {
      const value = exampleFeedback();
      change(value);
      expect(() => parseAiFeedback(value, exampleInput)).toThrow(
        'INVALID_AI_FEEDBACK',
      );
    }
  });
  it('does not invent rubric scores and does not accept ambiguous or invented quotes', () => {
    const value = exampleFeedback();
    const noRubric = {
      ...exampleInput,
      task: { ...exampleInput.task, rubric: null },
    };
    expect(() => parseAiFeedback(value, noRubric)).toThrow();
    value.criteria = [];
    expect(parseAiFeedback(value, noRubric).criteria).toEqual([]);
    value.inline[0].quote = 'invented';
    expect(() => parseAiFeedback(value, noRubric)).toThrow();
    value.inline[0].quote = 'I ';
    expect(() => parseAiFeedback(value, noRubric)).toThrow();
  });
  it('rejects extra actions and missing substantive overall feedback', () => {
    expect(() =>
      parseAiFeedback({ ...exampleFeedback(), publish: true }, exampleInput),
    ).toThrow();
    expect(() =>
      parseAiFeedback({ ...exampleFeedback(), overall: ' ' }, exampleInput),
    ).toThrow();
  });
  it('resets the day at midnight in Vietnam, regardless of host timezone', () => {
    expect(vietnamDay(new Date('2026-11-04T16:59:59.999Z')).day).toBe(
      '2026-11-04',
    );
    const day = vietnamDay(new Date('2026-11-04T17:00:00.000Z'));
    expect(day.day).toBe('2026-11-05');
    expect(day.start.toISOString()).toBe('2026-11-04T17:00:00.000Z');
  });
});
