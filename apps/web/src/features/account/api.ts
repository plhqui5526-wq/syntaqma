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
