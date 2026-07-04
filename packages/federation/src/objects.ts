/**
 * Item → AS2 object derivation for federation. Everything federates as a
 * Note (Mastodon renders those); the richer typed object stays in items.as2.
 */
import type { Context } from "@fedify/fedify";
import { Image, Note, PUBLIC_COLLECTION } from "@fedify/fedify/vocab";
import { Temporal } from "@js-temporal/polyfill";
import type { FedContextData } from "./federation.ts";

export interface FederatableItem {
  publicId: string;
  service: string;
  verb: string;
  title: string | null;
  bodyHtml: string | null;
  summaryHtml: string | null;
  url: string | null;
  imageUrl: string | null;
  publishedAt: Date;
}

/** HTML content for the federated Note. */
export function noteHtml(item: FederatableItem): string {
  if (!item.title && item.bodyHtml) return item.bodyHtml;
  const link = item.url
    ? `<a href="${item.url}">${item.title ?? item.url}</a>`
    : (item.title ?? "");
  const summary = item.summaryHtml && item.service !== "github" ? `<p>${item.summaryHtml}</p>` : "";
  return `<p>${link}</p>${summary}`;
}

export function itemToNote(
  ctx: Context<FedContextData>,
  identifier: string,
  item: FederatableItem,
): Note {
  return new Note({
    id: ctx.getObjectUri(Note, { identifier, id: item.publicId }),
    attribution: ctx.getActorUri(identifier),
    content: noteHtml(item),
    mediaType: "text/html",
    url: item.url ? new URL(item.url) : null,
    published: Temporal.Instant.fromEpochMilliseconds(item.publishedAt.getTime()),
    to: PUBLIC_COLLECTION,
    cc: ctx.getFollowersUri(identifier),
    attachments: item.imageUrl ? [new Image({ url: new URL(item.imageUrl) })] : [],
  });
}
