/**
 * Client tài khoản: kiểm tra cấu trúc dữ liệu API trước khi đưa vào state React.
 */
import { z } from 'zod';
import { request } from '../../shared/api/request';
import { surveyResponsesSchema, surveyTopicOptionSchema } from '../onboarding/model/survey';
import type { SurveyResponses } from '../onboarding/model/survey';

// z.object tạo schema mô tả cấu trúc object cần có, chưa kiểm tra dữ liệu thực tế ở dòng khai báo.
// z.string/z.array mô tả kiểu của từng trường; optional cho phép trường survey không xuất hiện.
const userSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  email: z.string(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
  mfaEnabled: z.boolean().optional(),
  survey: surveyResponsesSchema.extend({
    topicDetails: z.array(surveyTopicOptionSchema).optional(),
  }).optional(),
});
/**
 * discriminatedUnion chọn cấu trúc dựa trên trường status; z.literal chỉ chấp nhận đúng giá trị đã ghi.
 * Vì vậy anonymous phải có user=null, còn authenticated phải có user đúng userSchema.
 */
const sessionSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('anonymous'), user: z.null() }),
  z.object({ status: z.literal('authenticated'), user: userSchema }),
]);
// typeof ở vị trí kiểu lấy kiểu của biến schema; z.infer suy ra kiểu TypeScript từ schema, tránh khai báo trùng.
// Kiểu TypeScript hỗ trợ lúc viết/build; .parse bên dưới mới kiểm tra dữ liệu nhận được khi chương trình chạy.
export type Session = z.infer<typeof sessionSchema>;
export const anonymousSession: Session = { status: 'anonymous', user: null };
const mfaStatusSchema = z.object({ status: z.enum(['mfa-required', 'mfa-setup']) });
const mfaResultSchema = z.object({ session: sessionSchema, recoveryCodes: z.array(z.string()).optional() });
export type MfaMode = z.infer<typeof mfaStatusSchema>['status'];

export const accountApi = {
  async topics() {
    return z.object({ topics: z.array(surveyTopicOptionSchema) })
      .parse(await request('/api/auth/topics')).topics;
  },
  /**
   * GET session kèm cookie qua request dùng chung, rồi Zod kiểm tra hình dạng phản hồi.
   * Lỗi mạng hoặc dữ liệu sai cấu trúc được Provider xử lý, không tự coi là anonymous.
   */
  async session() {
    // request trả dữ liệu chưa rõ kiểu; parse trả dữ liệu hợp lệ hoặc ném lỗi để Provider xử lý.
    return sessionSchema.parse(await request('/api/auth/session'));
  },
  async login(email: string, password: string) {
    return sessionSchema.or(mfaStatusSchema).parse(
      await request('/api/auth/login', { email, password }),
    );
  },
  async register(email: string) {
    return z
      .object({ status: z.literal('verification-required') })
      .parse(await request('/api/auth/register', { email }));
  },
  async verify(input: { id: string; token: string; password: string; displayName: string; survey?: SurveyResponses }) {
    await request('/api/auth/verify-email', input);
  },
  async forgot(email: string) {
    await request('/api/auth/forgot-password', { email });
  },
  async reset(id: string, token: string, password: string) {
    await request('/api/auth/reset-password', { id, token, password });
  },
  async changePassword(currentPassword: string, password: string) {
    await request('/api/auth/change-password', { currentPassword, password });
  },
  async mfaSetup(signal?: AbortSignal) {
    return z.object({ secret: z.string(), image: z.string().startsWith('data:image/svg+xml;base64,') })
      .parse(await request('/api/auth/mfa/setup', undefined, signal));
  },
  async mfaFinish(code: string) {
    return mfaResultSchema.parse(await request('/api/auth/mfa/finish', { code }));
  },
  async mfaBegin(password: string, code?: string) {
    return mfaStatusSchema.parse(await request('/api/auth/mfa/begin', { password, code }));
  },
  async mfaManage(password: string, code: string, action: 'rotate' | 'disable') {
    return mfaResultSchema.parse(await request('/api/auth/mfa/manage', { password, code, action }));
  },
  async resend(email: string) {
    await request('/api/auth/resend-verification', { email });
  },
  async logout() {
    await request('/api/auth/logout', {});
  },
};
