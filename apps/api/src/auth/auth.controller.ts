/**
 * Nhận các request tài khoản; nhánh session cho giao diện biết phiên và quyền hiện hành khi mở website.
 */
import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { EmailVerificationService } from './email-verification.service.js';
import { SessionService } from './session.service.js';
import {
  parseEmailInput,
  parseLoginInput,
  parseRegisterInput,
  parseVerificationInput,
} from './auth.validation.js';
import {
  cookieOptions,
  readSessionCookie,
  SESSION_COOKIE,
} from './session-cookie.js';
import { AuthRequestGuard } from './request.guard.js';
import { SessionAuthGuard } from './access.guard.js';
import type { AuthenticatedRequest } from './access.guard.js';

@Controller('api/auth')
@UseGuards(AuthRequestGuard)
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
    private readonly verification: EmailVerificationService,
  ) {}

  @Get('topics')
  @Header('Cache-Control', 'no-store')
  topics() {
    return this.auth.topics();
  }

  @Post('register')
  @Header('Cache-Control', 'no-store')
  register(@Body() body: unknown) {
    return this.auth.register(parseRegisterInput(body));
  }

  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async login(
    @Body() body: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.login(parseLoginInput(body));
    await this.sessions.revoke(readSessionCookie(request.headers.cookie));
    response.cookie(
      SESSION_COOKIE,
      result.token,
      cookieOptions(result.expiresAt),
    );
    return result.response;
  }

  /**
   * @Get ghép với tiền tố @Controller thành GET /api/auth/session; @Req lấy request hiện tại.
   * no-store yêu cầu không lưu phản hồi phiên vào bộ nhớ đệm; hàm trả Promise để Nest chờ kết quả rồi phản hồi JSON.
   * Đọc cookie của request và nhờ SessionService xác định phiên/quyền hiện hành.
   * GET này không tạo phiên hoặc ghi mốc sử dụng; quyền vẫn được nạp lại từ phân công hiện hành.
   */
  @Get('session')
  @Header('Cache-Control', 'no-store')
  session(@Req() request: Request) {
    return this.sessions.get(readSessionCookie(request.headers.cookie));
  }

  @Get('me')
  @UseGuards(SessionAuthGuard)
  @Header('Cache-Control', 'no-store')
  me(@Req() request: AuthenticatedRequest) {
    return request.authenticatedUser;
  }

  @Post('logout')
  @HttpCode(204)
  @Header('Cache-Control', 'no-store')
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.sessions.revoke(readSessionCookie(request.headers.cookie));
    response.cookie(SESSION_COOKIE, '', cookieOptions(new Date(0)));
  }

  @Post('verify-email')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async verify(@Body() body: unknown) {
    const input = parseVerificationInput(body);
    await this.verification.confirm(input.id, input.token);
    return { status: 'verified' as const };
  }

  @Post('resend-verification')
  @HttpCode(202)
  @Header('Cache-Control', 'no-store')
  async resend(@Body() body: unknown) {
    await this.verification.resend(parseEmailInput(body));
    return {
      message:
        'Nếu tài khoản còn chờ xác minh, thư sẽ được gửi tới email này. Bạn có thể yêu cầu lại sau một phút.',
    };
  }
}
