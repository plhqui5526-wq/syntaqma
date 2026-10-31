import { scryptSync } from 'node:crypto';
import { PasswordHasherService } from './password-hasher.service.js';

describe('password hashing', () => {
  const passwords = new PasswordHasherService();
  it('uses salted Argon2id and rejects a wrong password', async () => {
    const first = await passwords.hash('a secure password');
    const second = await passwords.hash('a secure password');
    expect(first).toMatch(/^\$argon2id\$/);
    expect(first).not.toBe(second);
    expect(await passwords.verify('a secure password', first)).toBe(true);
    expect(await passwords.verify('wrong', first)).toBe(false);
    expect(passwords.needsUpgrade(first)).toBe(false);
  });
  it('reads the existing scrypt format without creating new legacy hashes', async () => {
    const salt = Buffer.from('test-only-random-salt');
    const hash = scryptSync('legacy password', salt, 64, {
      N: 16384,
      r: 8,
      p: 1,
    });
    const encoded = [
      'scrypt',
      '1',
      '16384',
      '8',
      '1',
      salt.toString('base64url'),
      hash.toString('base64url'),
    ].join('$');
    expect(await passwords.verify('legacy password', encoded)).toBe(true);
    expect(await passwords.verify('wrong', encoded)).toBe(false);
    expect(passwords.needsUpgrade(encoded)).toBe(true);
  });
  it('rejects missing, corrupt and unsupported hash formats', async () => {
    expect(await passwords.verify('some password')).toBe(false);
    expect(await passwords.verify('some password', 'broken')).toBe(false);
    expect(
      await passwords.verify(
        'some password',
        'scrypt$1$999999999$8$1$salt$hash',
      ),
    ).toBe(false);
  });
});
