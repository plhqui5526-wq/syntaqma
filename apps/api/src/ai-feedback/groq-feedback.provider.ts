import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { makeAiRequest, parseAiFeedback, type AiInput } from './ai-contract.js';
import { aiModel } from './ai-prompt.js';

export class AiProviderError extends Error {
  constructor(
    public readonly code: string,
    public readonly retryAfterSeconds = 0,
  ) {
    super(code);
  }
}
export type AiUsage = {
  input: number | null;
  output: number | null;
  total: number | null;
};

@Injectable()
export class GroqFeedbackProvider {
  isEnabled() {
    return (
      process.env.AI_FEEDBACK_ENABLED === 'true' &&
      (process.env.NODE_ENV !== 'production' || process.env.AI_DATA_POLICY_APPROVED === 'true') &&
      process.env.AI_FREE_TIER_CONFIRMED === 'true' &&
      !!process.env.GROQ_API_KEY?.trim()
    );
  }
  assertConfigured() {
    if (!this.isEnabled())
      throw new ServiceUnavailableException(
        'Gợi ý AI chưa được bật hoặc cấu hình đầy đủ. Bạn vẫn có thể chấm thủ công.',
      );
  }
  async generate(input: AiInput) {
    this.assertConfigured();
    const key = process.env.GROQ_API_KEY!.trim();
    try {
      const response = await fetch(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          method: 'POST',
          redirect: 'error',
          signal: AbortSignal.timeout(45000),
          headers: {
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(makeAiRequest(input)),
        },
      );
      if (!response.ok) {
        const retry = Math.min(
          3600,
          Math.max(0, Number(response.headers.get('retry-after')) || 0),
        );
        throw new AiProviderError(
          response.status === 429
            ? 'RATE_LIMITED'
            : [401, 403].includes(response.status)
              ? 'AUTH_FAILED'
              : 'PROVIDER_UNAVAILABLE',
          Math.ceil(retry),
        );
      }
      const raw = await response.text();
      if (raw.length > 100000) throw new AiProviderError('INVALID_RESPONSE');
      const body = JSON.parse(raw) as {
        model?: string;
        choices?: { finish_reason?: string; message?: { content?: string } }[];
        usage?: {
          prompt_tokens?: number;
          completion_tokens?: number;
          total_tokens?: number;
        };
      };
      if (!body || typeof body !== 'object' || Array.isArray(body))
        throw new AiProviderError('INVALID_RESPONSE');
      const choice = body.choices?.[0];
      if (
        body.model !== aiModel ||
        choice?.finish_reason !== 'stop' ||
        typeof choice.message?.content !== 'string'
      )
        throw new AiProviderError('INVALID_RESPONSE');
      const parsed = parseAiFeedback(JSON.parse(choice.message.content), input);
      const feedback = JSON.parse(
        JSON.stringify(parsed).replaceAll(key, '[đã ẩn]'),
      ) as typeof parsed;
      const count = (value: unknown) =>
        Number.isSafeInteger(value) &&
        Number(value) >= 0 &&
        Number(value) <= 2000000
          ? Number(value)
          : null;
      const usage: AiUsage = {
        input: count(body.usage?.prompt_tokens),
        output: count(body.usage?.completion_tokens),
        total: count(body.usage?.total_tokens),
      };
      return { feedback, usage };
    } catch (error) {
      if (error instanceof AiProviderError) throw error;
      if (
        error instanceof Error &&
        ['AbortError', 'TimeoutError'].includes(error.name)
      )
        throw new AiProviderError('TIMEOUT');
      throw new AiProviderError(
        error instanceof SyntaxError ||
          (error instanceof Error && error.message === 'INVALID_AI_FEEDBACK')
          ? 'INVALID_RESPONSE'
          : 'PROVIDER_UNAVAILABLE',
      );
    }
  }
}
