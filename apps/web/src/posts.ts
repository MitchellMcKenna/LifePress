/**
 * Native post creation: note / link / photo → ingest pipeline → publish →
 * federation. The composer's server half.
 */
import type { IngestItem, JobQueue } from "@lifepress/core";
import { assertResolvesPublic, publishItem, runIngestPipeline } from "@lifepress/core";
import { type Database, items, media } from "@lifepress/db";
import { and, eq, inArray } from "drizzle-orm";
import { marked } from "marked";
import { unfurl } from "unfurl.js";

export interface NotePost {
  kind: "note";
  text: string;
}
export interface LinkPost {
  kind: "link";
  url: string;
  text?: string | undefined;
}
export interface PhotoPost {
  kind: "photo";
  text?: string | undefined;
  mediaIds: string[];
}
export type PostInput = NotePost | LinkPost | PhotoPost;

export async function createPost(
  db: Database,
  queue: JobQueue,
  userId: string,
  input: PostInput,
): Promise<{ itemId: number; publicId: string }> {
  let item: IngestItem;

  if (input.kind === "note") {
    const html = await marked.parse(input.text);
    item = {
      externalId: `native-${crypto.randomUUID()}`,
      verb: "note",
      objectType: "Note",
      as2: { type: "Note", content: html },
      publishedAt: new Date(),
      bodyHtml: html,
      title: null,
      tags: extractHashtags(input.text),
    };
  } else if (input.kind === "link") {
    let title = input.url;
    let imageUrl: string | null = null;
    let description: string | null = null;
    try {
      // unfurl fetches internally; refuse URLs resolving to private ranges
      await assertResolvesPublic(input.url);
      const meta = await unfurl(input.url, { timeout: 5000 });
      title = meta.open_graph?.title ?? meta.title ?? input.url;
      imageUrl = meta.open_graph?.images?.[0]?.url ?? null;
      description = meta.open_graph?.description ?? meta.description ?? null;
    } catch {
      // unfurl failure is non-fatal; post the bare link
    }
    const comment = input.text ? await marked.parse(input.text) : "";
    item = {
      externalId: `native-${crypto.randomUUID()}`,
      verb: "link",
      objectType: "Note",
      as2: {
        type: "Note",
        content: `${comment}<p><a href="${input.url}">${title}</a></p>`,
        url: input.url,
      },
      publishedAt: new Date(),
      title,
      bodyHtml: comment || null,
      summaryHtml: description,
      url: input.url,
      imageUrl,
      tags: input.text ? extractHashtags(input.text) : [],
    };
  } else {
    const rows = input.mediaIds.length
      ? await db
          .select()
          .from(media)
          .where(and(eq(media.userId, userId), inArray(media.id, input.mediaIds)))
      : [];
    if (rows.length === 0) throw new Error("photo post requires uploaded media");
    const first = rows[0];
    const html = input.text ? await marked.parse(input.text) : "";
    item = {
      externalId: `native-${crypto.randomUUID()}`,
      verb: "photo",
      objectType: "Image",
      as2: {
        type: "Note",
        content: html,
        attachment: rows.map((m) => ({
          type: "Image",
          url: m.url,
          ...(m.alt ? { name: m.alt } : {}),
          width: m.width,
          height: m.height,
          blurhash: m.blurhash,
        })),
      },
      publishedAt: new Date(),
      bodyHtml: html || null,
      title: null,
      imageUrl: first?.url ?? null,
      tags: input.text ? extractHashtags(input.text) : [],
    };
  }

  const processed = await runIngestPipeline(item, {
    userId,
    connectionId: null,
    service: "native",
    filters: {},
  });
  if (!processed) throw new Error("post was rejected by the ingest pipeline");
  const result = await publishItem(db, processed, {
    userId,
    connectionId: null,
    service: "native",
    filters: {},
  });
  if (result.status !== "created" || result.itemId == null || !result.publicId) {
    throw new Error("post could not be created");
  }

  // Link uploaded media rows to the item
  if (input.kind === "photo") {
    await db
      .update(media)
      .set({ itemId: result.itemId })
      .where(and(eq(media.userId, userId), inArray(media.id, input.mediaIds)));
  }

  await queue.send(
    "federate-item",
    { itemId: result.itemId },
    { singletonKey: `federate-${result.itemId}` },
  );
  return { itemId: result.itemId, publicId: result.publicId };
}

function extractHashtags(text: string): string[] {
  return [...text.matchAll(/(?:^|\s)#([\p{L}\p{N}_-]{2,50})/gu)].map((m) => m[1] ?? "");
}
