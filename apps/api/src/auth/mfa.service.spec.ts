import { randomBytes } from 'node:crypto';
import { Secret, TOTP } from 'otpauth';
import { MfaService } from './mfa.service.js';
import { SessionService } from './session.service.js';
import type { DatabaseService } from '../database/database.service.js';
import type { PasswordHasherService } from './password-hasher.service.js';

const user = {
  id: 'synthetic-admin', displayName: 'Admin thử', email: 'admin@example.test',
  roles: ['QuanTriVien' as const], permissions: ['VAN_HANH_HE_THONG' as const], mfaEnabled: true,
};

afterEach(() => vi.unstubAllEnvs());

it('withholds sessions that predate MFA after granting administrative permission', async () => {
  const db = {
    getPool: () => ({
      execute: vi.fn().mockResolvedValue([[{ taiKhoanId: user.id, mfaAt: null, factorChangedAt: null }]]),
    }),
  } as unknown as DatabaseService;
  const sessions = new SessionService(db);
  vi.spyOn(sessions, 'loadUser').mockResolvedValue(user);
  await expect(sessions.create(user.id)).rejects.toThrow('chưa thể đăng nhập');
  await expect(sessions.get('a'.repeat(43))).resolves.toEqual({ status: 'anonymous', user: null });
});

it('sets up an encrypted TOTP factor and consumes codes only once', async () => {
  vi.stubEnv('MFA_ENCRYPTION_KEY', randomBytes(32).toString('base64url'));
  const now = new Date('2026-11-25T10:00:00.000Z');
  const account = { id: user.id, passwordHash: 'synthetic-hash', changedAt: now, now };
  let challenge: { accountId: string; mode: 'enroll' | 'challenge'; secret: Buffer | null; expiresAt: Date } | undefined;
  let factor: { secret: Buffer; lastStep: number; codes: string } | undefined;
  let sessionRevocations = 0;
  const connection = { execute: vi.fn(async (sql: string, values: unknown[] = []) => {
    if (sql.startsWith('SELECT maTaiKhoan AS id')) return [[account]];
    if (sql.startsWith('SELECT biMatMaHoa AS secret')) return [[factor]];
    if (sql.startsWith('INSERT INTO XacThucTam')) {
      challenge = { accountId: account.id, mode: values[2] as 'enroll' | 'challenge', secret: values[3] as Buffer | null, expiresAt: values[5] as Date };
    } else if (sql.startsWith('SELECT x.taiKhoanId') || sql.startsWith('SELECT taiKhoanId AS accountId')) {
      return [[challenge]];
    } else if (sql.startsWith('INSERT INTO TaiKhoanMfa')) {
      factor = { secret: values[1] as Buffer, lastStep: values[2] as number, codes: values[3] as string };
    } else if (sql.startsWith('UPDATE TaiKhoanMfa SET maKhoiPhucBam') && factor) {
      factor.codes = values[0] as string;
    } else if (sql.startsWith('DELETE FROM XacThucTam')) {
      challenge = undefined;
    } else if (sql.startsWith('UPDATE PhienDangNhap')) {
      sessionRevocations++;
    }
    return [{ affectedRows: 1 }];
  }) };
  const db = {
    getPool: () => connection,
    transaction: (work: (c: typeof connection) => Promise<unknown>) => work(connection),
  } as unknown as DatabaseService;
  const sessions = {
    loadUser: vi.fn().mockResolvedValue(user),
    create: vi.fn().mockResolvedValue({ response: { status: 'authenticated', user } }),
  } as unknown as SessionService;
  const service = new MfaService(db, {} as PasswordHasherService, sessions);

  const enroll = await service.forLogin(account.id, account.passwordHash);
  expect(enroll?.status).toBe('mfa-setup');
  expect(sessions.create).not.toHaveBeenCalled();
  const setup = await service.setup(enroll?.token);
  expect(setup.image).toMatch(/^data:image\/svg\+xml;base64,/);
  expect(challenge?.secret?.includes(Buffer.from(setup.secret))).toBe(false);
  const currentCode = new TOTP({ secret: Secret.fromBase32(setup.secret) }).generate({ timestamp: now.getTime() });
  const enrolled = await service.finish(enroll?.token, currentCode);
  const recovery = enrolled.codes?.[0];
  expect(enrolled.codes).toHaveLength(8);
  expect(factor?.codes).not.toContain(recovery);
  expect(sessionRevocations).toBe(1);
  await expect(service.finish(enroll?.token, currentCode)).rejects.toThrow();

  const login = await service.forLogin(account.id, account.passwordHash);
  expect(login?.status).toBe('mfa-required');
  await expect(service.finish(login?.token, currentCode)).rejects.toThrow();
  await expect(service.finish(login?.token, recovery!)).resolves.toMatchObject({ codes: undefined });
  const laterLogin = await service.forLogin(account.id, account.passwordHash);
  await expect(service.finish(laterLogin?.token, recovery!)).rejects.toThrow();
});
