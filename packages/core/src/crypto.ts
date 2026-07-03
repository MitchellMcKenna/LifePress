/**
 * AES-256-GCM encryption for secrets at rest (connection tokens, actor
 * private keys). Key derived from LIFEPRESS_SECRET via scrypt.
 *
 * Wire format: [1-byte version][12-byte IV][16-byte auth tag][ciphertext]
 */
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

const VERSION = 1;
const IV_LENGTH = 12;
const TAG_LENGTH = 16;
const SALT = "lifepress.secret-store.v1";

let cachedKey: { secret: string; key: Buffer } | undefined;

function deriveKey(secret: string): Buffer {
  if (cachedKey?.secret === secret) return cachedKey.key;
  const key = scryptSync(secret, SALT, 32);
  cachedKey = { secret, key };
  return key;
}

export function encryptSecret(plaintext: string | Buffer, secret: string): Buffer {
  const key = deriveKey(secret);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(typeof plaintext === "string" ? Buffer.from(plaintext, "utf8") : plaintext),
    cipher.final(),
  ]);
  return Buffer.concat([Buffer.from([VERSION]), iv, cipher.getAuthTag(), ciphertext]);
}

export function decryptSecret(payload: Buffer, secret: string): Buffer {
  const version = payload[0];
  if (version !== VERSION) {
    throw new Error(`Unsupported secret-store version: ${version}`);
  }
  const iv = payload.subarray(1, 1 + IV_LENGTH);
  const tag = payload.subarray(1 + IV_LENGTH, 1 + IV_LENGTH + TAG_LENGTH);
  const ciphertext = payload.subarray(1 + IV_LENGTH + TAG_LENGTH);
  const key = deriveKey(secret);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

export function decryptSecretToString(payload: Buffer, secret: string): string {
  return decryptSecret(payload, secret).toString("utf8");
}
