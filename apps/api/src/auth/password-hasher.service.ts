import { Injectable } from "@nestjs/common";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const HASH_VERSION = "1";
const KEY_LENGTH = 64;

const SCRYPT_OPTIONS = {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 32 * 1024 * 1024
} as const;

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS, (error, derivedKey) => {
            if(error) {
                reject(error);
                return;
            }

            resolve(derivedKey);
        });
    });
}

@Injectable()
export class PasswordHasherService {
    async hash(password: string): Promise<string> {
        const salt = randomBytes(16);

        const derivedKey = await deriveKey(password, salt);

        return ["scrypt", HASH_VERSION, SCRYPT_OPTIONS.N, SCRYPT_OPTIONS.r, SCRYPT_OPTIONS.p, salt.toString("base64url"), derivedKey.toString("base64url")].join("$");
    }

    async verify(password: string, encodedHash: string): Promise<boolean> {
        const [algorithm, version, cost, blockSize, parallelization, salt, hash] = encodedHash.split("$");

        if(algorithm !== "scrypt" || version !== HASH_VERSION || Number(cost) !== SCRYPT_OPTIONS.N || Number(blockSize) !== SCRYPT_OPTIONS.r || Number(parallelization) !== SCRYPT_OPTIONS.p || !salt || !hash) {
            return false;
        }

        try {
            const expected = Buffer.from(hash, "base64url");

            const actual = await deriveKey(password, Buffer.from(salt, "base64url"));

            return (expected.length === actual.length && timingSafeEqual(expected, actual));
        } catch {
            return false;
        }
    }
}