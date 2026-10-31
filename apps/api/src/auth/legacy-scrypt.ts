import { scrypt, timingSafeEqual } from 'node:crypto';

// Read existing hashes only. All new passwords use the argon2 library.
export async function verifyLegacyPassword(
  password: string,
  encoded: string,
): Promise<boolean> {
  const [algorithm, version, cost, block, parallel, salt, hash, extra] =
    encoded.split('$');
  if (
    extra ||
    algorithm !== 'scrypt' ||
    version !== '1' ||
    cost !== '16384' ||
    block !== '8' ||
    parallel !== '1' ||
    !salt ||
    !hash
  )
    return false;
  try {
    const expected = Buffer.from(hash, 'base64url');
    if (expected.length !== 64) return false;
    const actual = await new Promise<Buffer>((resolve, reject) => {
      scrypt(
        password,
        Buffer.from(salt, 'base64url'),
        64,
        { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 },
        (error, key) => (error ? reject(error) : resolve(key)),
      );
    });
    return timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
