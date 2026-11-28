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
import { MfaService } from './mfa.service.js';
import {
  parseEmailInput,
  parseLoginInput,
  parseMfaCode,
  parseMfaSettings,
  parsePasswordChange,
  parsePasswordLink,
  parseRegisterInput,
  parseVerificationInput,
} from './auth.validation.js';
import {
  cookieOptions,
  readSessionCookie,
  MFA_COOKIE,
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
    private readonly mfa: MfaService,
  ) {}

  @Get('topics')
  @Header('Cache-Control', 'no-store')
  topics() {
    return this.auth.topics();
  }

  @Post('register')
  @HttpCode(202)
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
    if ('challenge' in result) {
      response.cookie(SESSION_COOKIE, '', cookieOptions(new Date(0)));
      this.setChallenge(response, result.challenge.token, result.challenge.expiresAt);
      return result.response;
    }
    response.cookie(
      SESSION_COOKIE,
      result.token,
      cookieOptions(result.expiresAt),
    );
    const priorChallenge = readSessionCookie(request.headers.cookie, MFA_COOKIE);
    if (priorChallenge) {
      await this.mfa.cancel(priorChallenge);
      this.setChallenge(response, '', new Date(0));
    }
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
    await this.mfa.cancel(readSessionCookie(request.headers.cookie, MFA_COOKIE));
    response.cookie(SESSION_COOKIE, '', cookieOptions(new Date(0)));
    this.setChallenge(response, '', new Date(0));
  }

  @Get('mfa/setup')
  @Header('Cache-Control', 'no-store')
  mfaSetup(@Req() request: Request) {
    return this.mfa.setup(readSessionCookie(request.headers.cookie, MFA_COOKIE));
  }

  @Post('mfa/finish')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async finishMfa(
    @Body() body: unknown, @Req() request: Request, @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.mfa.finish(
      readSessionCookie(request.headers.cookie, MFA_COOKIE), parseMfaCode(body),
    );
    await this.sessions.revoke(readSessionCookie(request.headers.cookie));
    response.cookie(SESSION_COOKIE, result.session.token, cookieOptions(result.session.expiresAt));
    this.setChallenge(response, '', new Date(0));
    return { session: result.session.response, recoveryCodes: result.codes };
  }

  @Post('mfa/begin')
  @HttpCode(200)
  @UseGuards(SessionAuthGuard)
  @Header('Cache-Control', 'no-store')
  async beginMfa(
    @Body() body: unknown, @Req() request: AuthenticatedRequest, @Res({ passthrough: true }) response: Response,
  ) {
    const { password, code } = parseMfaSettings(body);
    const challenge = await this.mfa.begin(request.authenticatedUser.id, password, code);
    this.setChallenge(response, challenge.token, challenge.expiresAt);
    return { status: challenge.status };
  }

  @Post('mfa/manage')
  @HttpCode(200)
  @UseGuards(SessionAuthGuard)
  @Header('Cache-Control', 'no-store')
  async manageMfa(
    @Body() body: unknown, @Req() request: AuthenticatedRequest, @Res({ passthrough: true }) response: Response,
  ) {
    const { password, code, action } = parseMfaSettings(body, true);
    const result = await this.mfa.manage(request.authenticatedUser.id, password, code!, action);
    response.cookie(SESSION_COOKIE, result.session.token, cookieOptions(result.session.expiresAt));
    this.setChallenge(response, '', new Date(0));
    return { session: result.session.response, recoveryCodes: result.codes };
  }

  private setChallenge(response: Response, token: string, expiresAt: Date) {
    response.cookie(MFA_COOKIE, token, { ...cookieOptions(expiresAt), path: '/api/auth' });
  }

  @Post('verify-email')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async verify(@Body() body: unknown) {
    const input = parseVerificationInput(body);
    await this.verification.confirm(input);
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

  @Post('forgot-password')
  @HttpCode(202)
  @Header('Cache-Control', 'no-store')
  async forgotPassword(@Body() body: unknown) {
    await this.verification.resend(parseEmailInput(body), 'DatLaiMatKhau');
    return { status: 'request-accepted' as const };
  }

  @Post('reset-password')
  @HttpCode(204)
  @Header('Cache-Control', 'no-store')
  async resetPassword(@Body() body: unknown) {
    const input = parsePasswordLink(body);
    await this.verification.resetPassword(input, input.password);
  }

  @Post('change-password')
  @HttpCode(204)
  @UseGuards(SessionAuthGuard)
  @Header('Cache-Control', 'no-store')
  async changePassword(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    const { current, password } = parsePasswordChange(body);
    await this.auth.changePassword(
      request.authenticatedUser.id, current, password,
      readSessionCookie(request.headers.cookie),
    );
  }
}
