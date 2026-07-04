/**
 * Media pipeline: process uploads (resize, strip EXIF, blurhash) and store
 * them via a storage driver (local disk now; S3/R2 implements the same seam).
 */
import { mkdir, writeFile } from "node:fs/promises";
import { encode } from "blurhash";
import sharp from "sharp";
import { ulid } from "ulidx";

export interface StoredMedia {
  storageKey: string;
  url: string;
  mime: string;
  width: number;
  height: number;
  sizeBytes: number;
  blurhash: string;
}

export interface MediaStorage {
  save(key: string, data: Buffer): Promise<void>;
  publicUrl(key: string): string;
}

export function createLocalStorage(dir: string): MediaStorage {
  return {
    async save(key, data) {
      await mkdir(dir, { recursive: true });
      await writeFile(`${dir}/${key}`, data);
    },
    publicUrl(key) {
      return `/media/${key}`;
    },
  };
}

const MAX_DIMENSION = 2048;

export async function processImage(storage: MediaStorage, input: Buffer): Promise<StoredMedia> {
  // rotate() applies EXIF orientation; metadata (incl. GPS) is dropped on re-encode
  const pipeline = sharp(input).rotate().resize(MAX_DIMENSION, MAX_DIMENSION, {
    fit: "inside",
    withoutEnlargement: true,
  });
  const processed = await pipeline.webp({ quality: 85 }).toBuffer({ resolveWithObject: true });

  const { data: raw, info } = await sharp(processed.data)
    .resize(32, 32, { fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const hash = encode(new Uint8ClampedArray(raw), info.width, info.height, 4, 3);

  const key = `${ulid()}.webp`;
  await storage.save(key, processed.data);

  return {
    storageKey: key,
    url: storage.publicUrl(key),
    mime: "image/webp",
    width: processed.info.width,
    height: processed.info.height,
    sizeBytes: processed.info.size,
    blurhash: hash,
  };
}
