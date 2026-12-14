import * as argon2 from 'argon2';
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
    expect(passwords.needsRehash(first)).toBe(false);
  });
  it('retains the upgrade check for older Argon2id parameters', async () => {
    const old = await argon2.hash('a secure password', {
      type: argon2.argon2id,
      timeCost: 2,
      memoryCost: 4096,
      parallelism: 1,
    });
    expect(await passwords.verify('a secure password', old)).toBe(true);
    expect(passwords.needsRehash(old)).toBe(true);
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
