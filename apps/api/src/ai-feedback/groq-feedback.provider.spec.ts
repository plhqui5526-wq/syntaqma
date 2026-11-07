import { GroqFeedbackProvider } from './groq-feedback.provider.js';
import { aiModel } from './ai-prompt.js';
import type { AiInput } from './ai-contract.js';
const exampleInput: AiInput = {
  content: 'I likes music.',
  task: {
    title: 'Introduce yourself',
    prompt: 'Write a paragraph.',
    requirements: [],
    rubric: {
      criteria: [
        {
          id: 'real-id',
          title: 'Accuracy',
          description: 'Accurate language',
          levels: [
            { score: 2, label: 'Developing', description: 'Some errors' },
          ],
        },
      ],
    },
  },
};
const exampleFeedback = () => ({
  strengths: 'Ý rõ.',
  priorities: 'Sửa động từ.',
  overall: 'Cần kiểm tra.',
  criteria: [{ criterionId: 'criterion-1', score: 2, comment: 'Cần sửa.' }],
  inline: [{ quote: 'I likes music.', comment: 'I like music.' }],
});

describe('Groq feedback provider', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  function setup() {
    vi.stubEnv('AI_FEEDBACK_ENABLED', 'true');
    vi.stubEnv('AI_FREE_TIER_CONFIRMED', 'true');
    vi.stubEnv('GROQ_API_KEY', 'synthetic-unit-secret');
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    return { send, provider: new GroqFeedbackProvider() };
  }
  function response(body: unknown) {
    return new Response(JSON.stringify(body), { status: 200 });
  }
  function completion() {
    return {
      model: aiModel,
      choices: [
        {
          finish_reason: 'stop',
          message: { content: JSON.stringify(exampleFeedback()) },
        },
      ],
      usage: { prompt_tokens: 100, completion_tokens: 50, total_tokens: 150 },
    };
  }
  it('fails closed without enablement/Free confirmation and never calls fetch', async () => {
    const { send, provider } = setup();
    vi.stubEnv('AI_FEEDBACK_ENABLED', 'false');
    await expect(provider.generate(exampleInput)).rejects.toThrow(
      'chưa được bật',
    );
    expect(send).not.toHaveBeenCalled();
    vi.stubEnv('AI_FEEDBACK_ENABLED', 'true');
    vi.stubEnv('AI_FREE_TIER_CONFIRMED', 'false');
    await expect(provider.generate(exampleInput)).rejects.toThrow();
    expect(send).not.toHaveBeenCalled();
  });
  it('uses a fixed HTTPS endpoint without redirects/tools and parses valid feedback', async () => {
    const { send, provider } = setup();
    send.mockResolvedValue(response(completion()));
    const result = await provider.generate(exampleInput);
    expect(result.usage.total).toBe(150);
    expect(send).toHaveBeenCalledTimes(1);
    const [url, options] = send.mock.calls[0];
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(options.redirect).toBe('error');
    expect(JSON.parse(options.body)).not.toHaveProperty('tools');
  });
  it('does not retry 429 or expose an error body containing private data', async () => {
    const { send, provider } = setup();
    send.mockResolvedValue(
      new Response('synthetic-unit-secret', {
        status: 429,
        headers: { 'retry-after': '120' },
      }),
    );
    await expect(provider.generate(exampleInput)).rejects.toMatchObject({
      code: 'RATE_LIMITED',
      message: 'RATE_LIMITED',
      retryAfterSeconds: 120,
    });
    expect(send).toHaveBeenCalledTimes(1);
  });
  it('rejects truncated, foreign-model, malformed and invalid rubric responses', async () => {
    const { send, provider } = setup();
    const truncated = completion();
    truncated.choices[0].finish_reason = 'length';
    const wrongModel = { ...completion(), model: 'other' };
    const wrongScore = completion();
    const value = exampleFeedback();
    value.criteria[0].score = 99;
    wrongScore.choices[0].message.content = JSON.stringify(value);
    for (const body of [truncated, wrongModel, wrongScore]) {
      send.mockResolvedValue(response(body));
      await expect(provider.generate(exampleInput)).rejects.toMatchObject({
        code: 'INVALID_RESPONSE',
      });
    }
    send.mockResolvedValue(new Response('{', { status: 200 }));
    await expect(provider.generate(exampleInput)).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });
  it('sanitizes transport errors and timeout details', async () => {
    const { send, provider } = setup();
    send.mockRejectedValue(new Error('synthetic-unit-secret'));
    await expect(provider.generate(exampleInput)).rejects.toMatchObject({
      message: 'PROVIDER_UNAVAILABLE',
    });
    send.mockRejectedValue(new DOMException('private', 'TimeoutError'));
    await expect(provider.generate(exampleInput)).rejects.toMatchObject({
      code: 'TIMEOUT',
    });
  });
  it.each([401, 403, 500, 503])(
    'fails once without leaking the provider body for HTTP %s',
    async (status) => {
      const { send, provider } = setup();
      send.mockResolvedValue(
        new Response('synthetic-unit-secret private essay', { status }),
      );
      await expect(provider.generate(exampleInput)).rejects.toMatchObject({
        code: status < 500 ? 'AUTH_FAILED' : 'PROVIDER_UNAVAILABLE',
      });
      expect(send).toHaveBeenCalledTimes(1);
    },
  );
  it('rejects refusal, absent choices and oversized output without returning partial feedback', async () => {
    const { send, provider } = setup();
    const refused = {
      model: aiModel,
      choices: [
        {
          finish_reason: 'stop',
          message: { content: null, refusal: 'private essay' },
        },
      ],
    };
    for (const body of [refused, { model: aiModel, choices: [] }, null]) {
      send.mockResolvedValue(response(body));
      await expect(provider.generate(exampleInput)).rejects.toMatchObject({
        code: 'INVALID_RESPONSE',
      });
    }
    send.mockResolvedValue(new Response('x'.repeat(100001), { status: 200 }));
    await expect(provider.generate(exampleInput)).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
    expect(send).toHaveBeenCalledTimes(4);
  });
  it('bounds untrusted usage and redacts a reflected secret in otherwise valid feedback', async () => {
    const { send, provider } = setup();
    const value = completion();
    const feedback = exampleFeedback();
    feedback.overall = 'synthetic-unit-secret should never reach the teacher';
    value.choices[0].message.content = JSON.stringify(feedback);
    value.usage = {
      prompt_tokens: -1,
      completion_tokens: 2.5,
      total_tokens: 2000001,
    };
    send.mockResolvedValue(response(value));
    const result = await provider.generate(exampleInput);
    expect(result.usage).toEqual({ input: null, output: null, total: null });
    expect(JSON.stringify(result)).not.toContain('synthetic-unit-secret');
    expect(result.feedback.overall).toContain('[đã ẩn]');
  });
});
