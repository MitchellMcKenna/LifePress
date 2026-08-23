import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api.ts";
import { Check, Heart, HeartFill, Repeat, Reply } from "./icons.tsx";

const SOURCE_LABELS: Record<string, string> = {
  ap: "Fediverse",
  mastodon: "Mastodon",
  bluesky: "Bluesky",
  rss: "RSS",
};
export const sourceLabel = (s: string) => SOURCE_LABELS[s] ?? s;

// Deterministic avatar fallback (initials on a hashed accent) for authors
// without an avatar image.
const AVA_COLORS = ["#7c5cff", "#0ea5e9", "#f59e0b", "#10b981", "#ec4899", "#64748b", "#8b5cf6"];
function avaColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVA_COLORS[h % AVA_COLORS.length] ?? "#64748b";
}
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "?";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? first;
  return ((first[0] ?? "") + (last[0] ?? "")).toUpperCase();
}

export interface ReaderItem {
  id: number;
  source: string;
  objectType: string;
  followingId: string | null;
  connectionId: string | null;
  authorName: string | null;
  authorHandle: string | null;
  authorUrl: string | null;
  authorAvatarUrl: string | null;
  boostedBy: { name?: string | null; handle?: string | null; url?: string | null } | null;
  interact: Record<string, unknown> | null;
  likedAt: string | null;
  boostedAt: string | null;
  title: string | null;
  summaryHtml: string | null;
  bodyHtml: string | null;
  url: string | null;
  imageUrl: string | null;
  publishedAt: string;
  readAt: string | null;
}

function timeAgo(iso: string): string {
  const diffS = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diffS < 3600) return `${Math.max(1, Math.round(diffS / 60))}m`;
  if (diffS < 86400) return `${Math.round(diffS / 3600)}h`;
  return `${Math.round(diffS / 86400)}d`;
}

/** One reader article card. Owns its read/like/boost/reply mutations so the
 * feed list and the single-item page render the exact same thing.
 * `navigable` (feed only) makes a body tap open the item's own page; the
 * item page itself renders non-navigable so it doesn't re-open itself. */
export function ReaderCard({ item, navigable }: { item: ReaderItem; navigable?: boolean }) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["reader"] });
    queryClient.invalidateQueries({ queryKey: ["reader-item"] });
    queryClient.invalidateQueries({ queryKey: ["reader-unread"] });
  };

  const markRead = useMutation({
    mutationFn: async (vars: { id: number; action: "read" | "unread" }) =>
      api.reader[":id"].$patch({ param: { id: String(vars.id) }, json: { action: vars.action } }),
    onSettled: invalidate,
  });

  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const interact = useMutation({
    mutationFn: async (vars: { action: "like" | "boost" | "reply"; text?: string }) => {
      const res = await api.reader[":id"].interact.$post({
        param: { id: String(item.id) },
        json: { action: vars.action, ...(vars.text ? { text: vars.text } : {}) },
      });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "failed");
    },
    onSuccess: (_data, vars) => {
      if (vars.action === "reply") {
        setReplying(false);
        setReplyText("");
      }
      invalidate();
    },
  });

  const name = item.authorName ?? item.authorHandle ?? item.source;
  // The subscription this item came from, keyed like the /following list
  // (uuid for AP, rss_<connId> for RSS). Null → no page to open (e.g. an
  // item orphaned after an unfollow set following_id NULL).
  const authorKey =
    item.source === "rss"
      ? item.connectionId
        ? `rss_${item.connectionId}`
        : null
      : item.followingId;
  const goAuthor = authorKey
    ? (e: { stopPropagation: () => void }) => {
        e.stopPropagation();
        window.location.hash = `#/author/${authorKey}`;
      }
    : undefined;
  return (
    <article
      id={`reader-item-${item.id}`}
      className={`lp-card ${item.readAt ? "read" : ""} ${navigable ? "tappable" : ""}`}
      onClick={(e) => {
        // Links/buttons/reply box handle their own clicks (source link,
        // like/boost/reply); only a tap on the card body should act.
        if ((e.target as HTMLElement).closest("a,button,input,textarea,label")) return;
        if (navigable) {
          window.location.hash = `#/item/${item.id}`;
          return;
        }
        if (!item.readAt) markRead.mutate({ id: item.id, action: "read" });
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter") return;
        if (navigable) {
          window.location.hash = `#/item/${item.id}`;
          return;
        }
        if (!item.readAt) markRead.mutate({ id: item.id, action: "read" });
      }}
    >
      {item.boostedBy && (
        <div className="lp-boost">
          <Repeat size={12} /> Boosted by {item.boostedBy.name ?? item.boostedBy.handle}
        </div>
      )}
      <div className="lp-row">
        {!item.readAt && <span className="lp-dot" />}
        <button
          type="button"
          className="lp-authorbtn"
          onClick={goAuthor}
          disabled={!goAuthor}
          title={goAuthor ? `View ${name}` : undefined}
        >
          {item.authorAvatarUrl ? (
            <img src={item.authorAvatarUrl} alt="" className="lp-ava" />
          ) : (
            <span className="lp-ava" style={{ background: avaColor(name) }}>
              {initials(name)}
            </span>
          )}
          <div className="lp-who">
            <b>{name}</b>
            {item.authorHandle && <span>{item.authorHandle}</span>}
          </div>
        </button>
        <span className="lp-src">{sourceLabel(item.source)}</span>
        <span className="lp-time">
          {item.url ? (
            <a href={item.url} target="_blank" rel="noreferrer">
              {timeAgo(item.publishedAt)}
            </a>
          ) : (
            timeAgo(item.publishedAt)
          )}
        </span>
      </div>
      {item.title && (
        <div className="lp-txt">
          <b className="t">
            {item.url ? (
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.title}
              </a>
            ) : (
              item.title
            )}
          </b>
        </div>
      )}
      {item.bodyHtml && (
        <div
          className="lp-txt reader-content"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized at write time server-side
          dangerouslySetInnerHTML={{ __html: item.bodyHtml }}
        />
      )}
      {!item.bodyHtml && item.summaryHtml && (
        <div
          className="lp-txt reader-content"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized at write time server-side
          dangerouslySetInnerHTML={{ __html: item.summaryHtml }}
        />
      )}
      {item.imageUrl && !item.bodyHtml?.includes("<img") && (
        <img src={item.imageUrl} alt="" loading="lazy" className="lp-pic" />
      )}
      <div className="lp-acts">
        {item.interact && (
          <>
            <button
              type="button"
              disabled={!!item.likedAt || interact.isPending}
              onClick={(e) => {
                e.stopPropagation();
                interact.mutate({ action: "like" });
              }}
              className={`lp-act ${item.likedAt ? "on" : ""}`}
              title={item.likedAt ? "Liked" : "Like"}
            >
              {item.likedAt ? <HeartFill size={15} /> : <Heart size={15} />}
            </button>
            <button
              type="button"
              disabled={!!item.boostedAt || interact.isPending}
              onClick={(e) => {
                e.stopPropagation();
                interact.mutate({ action: "boost" });
              }}
              className={`lp-act ${item.boostedAt ? "on" : ""}`}
              title={item.boostedAt ? "Boosted" : "Boost"}
            >
              <Repeat size={15} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setReplying(!replying);
                setReplyText("");
              }}
              className="lp-act"
            >
              <Reply size={15} /> Reply
            </button>
            {interact.isError && (
              <span className="text-[color:var(--lp-danger)] text-xs">
                {interact.error.message}
              </span>
            )}
          </>
        )}
        <button
          type="button"
          className="lp-act end"
          onClick={(e) => {
            e.stopPropagation();
            markRead.mutate({ id: item.id, action: item.readAt ? "unread" : "read" });
          }}
        >
          <Check size={14} /> {item.readAt ? "Unread" : "Read"}
        </button>
      </div>
      {replying && (
        <form
          className="lp-replybox"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          onSubmit={(e) => {
            e.preventDefault();
            if (replyText.trim()) {
              interact.mutate({ action: "reply", text: replyText.trim() });
            }
          }}
        >
          <input
            placeholder={`Reply as your ${item.source} account…`}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <button
            type="submit"
            disabled={interact.isPending || !replyText.trim()}
            className="lp-btn sm"
          >
            Send
          </button>
        </form>
      )}
    </article>
  );
}
