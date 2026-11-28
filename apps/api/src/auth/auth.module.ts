import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { PasswordHasherService } from './password-hasher.service.js';
import { AuthController } from './auth.controller.js';
import { MailService } from './mail.service.js';
import { SessionService } from './session.service.js';
import { EmailVerificationService } from './email-verification.service.js';
import { SessionAuthGuard, PermissionGuard } from './access.guard.js';
import { AuthRequestGuard } from './request.guard.js';
import { MfaService } from './mfa.service.js';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordHasherService,
    MailService,
    SessionService,
    EmailVerificationService,
    SessionAuthGuard,
    PermissionGuard,
    AuthRequestGuard,
    MfaService,
  ],
  exports: [
    AuthService,
    SessionService,
    SessionAuthGuard,
    PermissionGuard,
    AuthRequestGuard,
  ],
})
export class AuthModule {}
