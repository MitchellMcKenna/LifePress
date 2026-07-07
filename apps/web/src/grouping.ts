/**
 * Burst grouping: fold consecutive same-source runs on the public timeline
 * into one expandable unit so bursty sources (a day of tweets, a run of
 * GitHub events, a batch of scrobbles) stop burying high-signal items.
 *
 * Pure, display-only pass over an already-ordered page (published_at DESC,
 * id DESC), so same-source runs are already contiguous. No schema, no query
 * change. Grouping keys on (service, verb) within the same UTC day.
 */
import type { TimelineItem } from "./pages.ts";

export type TimelineNode =
  | { kind: "item"; item: TimelineItem }
  | {
      kind: "group";
      service: string;
      verb: string;
      items: TimelineItem[];
      /** Group day (all members share a UTC day) */
      day: Date;
    };

/** A run must reach this length to fold; 1-2 stay as individual cards. */
const MIN_RUN = 3;
/** High-signal object types that are never folded (photos, long-form, video). */
const NEVER_GROUP_TYPES = new Set(["Image", "Article", "Video"]);
/** Your own posts are always shown individually. */
const NEVER_GROUP_SERVICES = new Set(["native"]);

function groupable(item: TimelineItem): boolean {
  if (item.verb === "photo") return false;
  if (item.objectType && NEVER_GROUP_TYPES.has(item.objectType)) return false;
  if (NEVER_GROUP_SERVICES.has(item.service)) return false;
  return true;
}

function sameUtcDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

export function groupTimeline(items: TimelineItem[]): TimelineNode[] {
  const nodes: TimelineNode[] = [];
  let i = 0;
  while (i < items.length) {
    const head = items[i];
    if (!head) break;
    if (!groupable(head)) {
      nodes.push({ kind: "item", item: head });
      i++;
      continue;
    }
    // Extend the run while the next item shares service+verb and the head's day.
    let j = i + 1;
    for (; j < items.length; j++) {
      const next = items[j];
      if (
        !next ||
        !groupable(next) ||
        next.service !== head.service ||
        next.verb !== head.verb ||
        !sameUtcDay(next.publishedAt, head.publishedAt)
      ) {
        break;
      }
    }
    const run = items.slice(i, j);
    if (run.length >= MIN_RUN) {
      nodes.push({
        kind: "group",
        service: head.service,
        verb: head.verb,
        items: run,
        day: head.publishedAt,
      });
    } else {
      for (const item of run) nodes.push({ kind: "item", item });
    }
    i = j;
  }
  return nodes;
}
