import { z } from 'zod';
import { request } from '../../shared/api/request';
import { surveyResponsesSchema } from '../onboarding/model/survey';
import type { SurveyResponses } from '../onboarding/model/survey';

const userSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  email: z.string(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
  survey: surveyResponsesSchema.optional(),
});
const sessionSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('anonymous'), user: z.null() }),
  z.object({ status: z.literal('authenticated'), user: userSchema }),
]);
export type Session = z.infer<typeof sessionSchema>;
export const anonymousSession: Session = { status: 'anonymous', user: null };

export const accountApi = {
  async session() {
    return sessionSchema.parse(await request('/api/auth/session'));
  },
  async login(email: string, password: string) {
    return sessionSchema.parse(
      await request('/api/auth/login', { email, password }),
    );
  },
  async register(input: {
    displayName: string;
    email: string;
    password: string;
    survey?: SurveyResponses;
  }) {
    return z
      .object({
        status: z.literal('verification-required'),
        emailSent: z.boolean(),
      })
      .parse(await request('/api/auth/register', input));
  },
  async verify(id: string, token: string) {
    await request('/api/auth/verify-email', { id, token });
  },
  async resend(email: string) {
    await request('/api/auth/resend-verification', { email });
  },
  async logout() {
    await request('/api/auth/logout', {});
  },
};
