/**
 * Actor signing keys. Fedify wants two key pairs per actor:
 * RSASSA-PKCS1-v1_5 (HTTP Signatures) and Ed25519 (Object Integrity Proofs).
 * Private keys are stored AES-256-GCM encrypted as JWK JSON.
 */
import { exportJwk, generateCryptoKeyPair, importJwk } from "@fedify/fedify";
import { decryptSecretToString, encryptSecret } from "@lifepress/core/crypto";
import { actorKeys, type Database } from "@lifepress/db";
import { eq } from "drizzle-orm";

const KEY_KINDS = ["RSASSA-PKCS1-v1_5", "Ed25519"] as const;
type KeyKind = (typeof KEY_KINDS)[number];

export async function getOrCreateKeyPairs(
  db: Database,
  secret: string,
  userId: string,
): Promise<CryptoKeyPair[]> {
  const existing = await db.select().from(actorKeys).where(eq(actorKeys.userId, userId));
  const byKind = new Map(existing.map((row) => [row.kind as KeyKind, row]));

  const pairs: CryptoKeyPair[] = [];
  for (const kind of KEY_KINDS) {
    const row = byKind.get(kind);
    if (row) {
      const privateJwk = JSON.parse(decryptSecretToString(row.privateKeyEnc, secret));
      const publicJwk = row.publicKeyJwk as JsonWebKey;
      pairs.push({
        privateKey: await importJwk(privateJwk, "private"),
        publicKey: await importJwk(publicJwk, "public"),
      });
    } else {
      const pair = await generateCryptoKeyPair(kind);
      await db.insert(actorKeys).values({
        userId,
        kind,
        privateKeyEnc: encryptSecret(JSON.stringify(await exportJwk(pair.privateKey)), secret),
        publicKeyJwk: await exportJwk(pair.publicKey),
      });
      pairs.push(pair);
    }
  }
  return pairs;
}
