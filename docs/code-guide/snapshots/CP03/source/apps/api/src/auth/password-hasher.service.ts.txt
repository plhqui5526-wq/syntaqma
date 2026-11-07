import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { verifyLegacyPassword } from './legacy-scrypt.js';

@Injectable()
export class PasswordHasherService {
  private dummyHash?: Promise<string>;

  hash(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  async verify(password: string, encoded?: string): Promise<boolean> {
    // Unknown accounts still pay the password-verification cost.
    if (!encoded) {
      this.dummyHash ??= this.hash('syntaqma-non-account-password');
      await argon2.verify(await this.dummyHash, password);
      return false;
    }
    if (encoded.startsWith('scrypt$'))
      return verifyLegacyPassword(password, encoded);
    try {
      return await argon2.verify(encoded, password);
    } catch {
      return false;
    }
  }

  needsUpgrade(encoded: string): boolean {
    return !encoded.startsWith('$argon2id$') || argon2.needsRehash(encoded);
  }
}
