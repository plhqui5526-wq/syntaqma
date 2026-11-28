import {
  surveyPurposes,
  surveyConfidences,
  surveyStudyTimes,
} from './auth.contracts.js';
import type {
  RegisterInput,
  LoginInput,
  SurveyTopic,
  SurveyInput,
} from './auth.contracts.js';
import { BadRequestException } from '@nestjs/common';
import { domainToASCII } from 'node:url';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validationError(
  message: string,
  fieldErrors: Record<string, string>,
): BadRequestException {
  return new BadRequestException({
    message,
    fieldErrors,
  });
}

function requiredString(
  source: Record<string, unknown>,
  field: string,
  label: string,
  minimum: number,
  maximum: number,
): string {
  const value = source[field];

  if (typeof value !== 'string') {
    throw validationError('Thông tin gửi lên chưa hợp lệ', {
      [field]: `Hãy nhập ${label}`,
    });
  }

  const normalized = value.trim();

  if (normalized.length < minimum || normalized.length > maximum) {
    throw validationError('Thông tin gửi lên chưa hợp lệ', {
      [field]: `${label} cần phải có từ ${minimum} đến ${maximum} ký tự.`,
    });
  }

  return normalized;
}

function isAllowedChoice<T extends string>(
  value: unknown,
  choices: readonly T[],
): value is T {
  return choices.some((choice) => choice === value);
}

function nullableChoice<T extends string>(
  value: unknown,
  choices: readonly T[],
  field: string,
): T | null {
  if (value === null) {
    return null;
  }

  if (!isAllowedChoice(value, choices)) {
    throw validationError('Câu trả lời khảo sát chưa hợp lệ.', {
      [field]: 'Hãy chọn một giá trị hợp lệ.',
    });
  }

  return value;
}

function parseSurvey(value: unknown): SurveyInput | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!isRecord(value)) {
    throw validationError('Câu trả lời khảo sát chưa hợp lệ.', {
      survey: 'Dữ liệu khảo sát phải là một object.',
    });
  }

  if (!Array.isArray(value.topics) || value.topics.length > 3) {
    throw validationError('Câu trả lời khảo sát chưa hợp lệ.', {
      topics: 'Hãy chọn tối đa 3 chủ đề.',
    });
  }

  const topics: SurveyTopic[] = [];

  for (const topic of value.topics) {
    if (
      typeof topic !== 'string' ||
      !topic.trim() ||
      topic.length > 100 ||
      topics.includes(topic)
    ) {
      throw validationError('Câu trả lời khảo sát chưa hợp lệ.', {
        topics: 'Danh sách chủ đề chứa giá trị không hợp lệ hoặc bị trùng.',
      });
    }
    topics.push(topic);
  }

  return {
    purpose: nullableChoice(value.purpose, surveyPurposes, 'purpose'),

    confidence: nullableChoice(
      value.confidence,
      surveyConfidences,
      'confidence',
    ),

    studyTime: nullableChoice(value.studyTime, surveyStudyTimes, 'studyTime'),

    topics,
  };
}

export function mailbox(value: string): string | undefined {
  const [local, domain, extra] = value.trim().split('@');
  if (!local || !domain || extra !== undefined || local.length > 64 ||
      !/^[a-z0-9_+%'!#$&*=~^?-]+(?:\.[a-z0-9_+%'!#$&*=~^?-]+)*$/i.test(local) ||
      /[/?#:\\%\[\]\s]/u.test(domain)) return;
  const host = domainToASCII(domain);
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(host)) return;
  const address = `${local}@${host}`.toLowerCase();
  return address.length <= 254 ? address : undefined;
}

function parseEmail(source: Record<string, unknown>, legacy = false): string {
  const email = requiredString(source, 'email', 'email', 3, 254).toLowerCase();
  const address = mailbox(String(source.email));
  if (legacy && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return email;
  if (!address) {
    throw validationError('Thông tin gửi lên chưa hợp lệ.', {
      email: 'Email chưa đúng định dạng',
    });
  }

  return address;
}

export function parseEmailInput(body: unknown): string {
  if (!isRecord(body))
    throw new BadRequestException('Thông tin gửi lên chưa hợp lệ.');
  return parseEmail(body);
}

export function parseVerificationInput(body: unknown) {
  const input = parsePasswordLink(body);
  const data = body as Record<string, unknown>;
  return {
    ...input,
    displayName: requiredString(data, 'displayName', 'tên hiển thị', 2, 50),
    survey: parseSurvey(data.survey),
  };
}

export function parsePasswordLink(body: unknown) {
  if (
    !isRecord(body) ||
    typeof body.id !== 'string' ||
    typeof body.token !== 'string'
  ) {
    throw new BadRequestException('Liên kết xác minh không hợp lệ.');
  }
  return { id: body.id, token: body.token, password: newPassword(body) };
}

function parsePassword(source: Record<string, unknown>, field = 'password'): string {
  const password = source[field];

  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 256 ||
    [...password].length > 128
  ) {
    throw validationError('Thông tin gửi lên chưa hợp lệ.', {
      [field]: 'Mật khẩu hiện tại chưa hợp lệ.',
    });
  }

  return password;
}

function newPassword(body: Record<string, unknown>): string {
  const password = body.password;
  if (typeof password !== 'string' || password.length > 256 ||
      [...password].length < 15 || [...password].length > 128) {
    throw validationError('Mật khẩu chưa hợp lệ.', { password: 'Dùng từ 15 đến 128 ký tự.' });
  }
  const simple = password.normalize('NFKC').toLowerCase().trim().replace(/[\s_.!-]+/g, '');
  if (simple.length < 8 ||
      /^(password|matkhau|qwerty|letmein|syntaqma|1234567890)+[0-9]*$/.test(simple) ||
      /^(123456789|0123456789|9876543210|abcdefghijklmnopqrstuvwxyz)$/i.test(simple) ||
      /^(.{1,4})\1+$/u.test(simple)) {
    throw validationError('Mật khẩu chưa hợp lệ.', { password: 'Chọn mật khẩu khó đoán hơn.' });
  }
  return password;
}

export function parsePasswordChange(body: unknown) {
  if (!isRecord(body)) throw new BadRequestException('Yêu cầu chưa hợp lệ.');
  return { current: parsePassword(body, 'currentPassword'), password: newPassword(body) };
}

export function parseMfaCode(body: unknown): string {
  if (!isRecord(body) || typeof body.code !== 'string' ||
      !/^[a-f0-9 -]{6,40}$/i.test(body.code)) {
    throw new BadRequestException('Nhập mã xác thực hợp lệ.');
  }
  return body.code;
}

export function parseMfaSettings(body: unknown, management = false) {
  if (!isRecord(body)) throw new BadRequestException('Yêu cầu chưa hợp lệ.');
  if (management && body.action !== 'rotate' && body.action !== 'disable') {
    throw new BadRequestException('Thao tác MFA chưa hợp lệ.');
  }
  return {
    password: parsePassword(body),
    code: management || body.code ? parseMfaCode(body) : undefined,
    action: body.action === 'disable' ? 'disable' as const : 'rotate' as const,
  };
}

export function parseRegisterInput(body: unknown): RegisterInput {
  if (!isRecord(body)) {
    throw validationError('Thông tin đăng ký chưa hợp lệ.', {
      body: 'Request body phải là một object.',
    });
  }

  return {
    email: parseEmail(body),
  };
}

export function parseLoginInput(body: unknown): LoginInput {
  if (!isRecord(body)) {
    throw validationError('Thông tin đăng nhập chưa hợp lệ.', {
      body: 'Request body phải là một object.',
    });
  }

  return {
    email: parseEmail(body, true),
    password: parsePassword(body),
  };
}
