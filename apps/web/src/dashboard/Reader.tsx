import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api } from "./api.ts";
import { Composer } from "./Composer.tsx";
import { Following } from "./Following.tsx";
import { Check, Heart, HeartFill, Repeat, Reply } from "./icons.tsx";

const SOURCE_LABELS: Record<string, string> = {
  ap: "Fediverse",
  mastodon: "Mastodon",
  bluesky: "Bluesky",
  rss: "RSS",
};
const sourceLabel = (s: string) => SOURCE_LABELS[s] ?? s;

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

interface ReaderItem {
  id: number;
  source: string;
  objectType: string;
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

const VIEWS = [
  { id: "all", label: "All" },
  { id: "social", label: "Social" },
  { id: "news", label: "News" },
] as const;
type View = (typeof VIEWS)[number]["id"];

export function Reader() {
  const queryClient = useQueryClient();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [view, setView] = useState<View>("all");
  const [disabledSources, setDisabledSources] = useState<Set<string>>(new Set());
  const [pages, setPages] = useState<ReaderItem[][]>([]);
  const [cursor, setCursor] = useState<string | null>(null);

  // Build the sources query param: omitted when all shown, else the enabled set
  const availableSources = (
    (queryClient.getQueryData(["reader-sources"]) as { source: string; count: number }[]) ?? []
  ).map((s) => s.source);
  const sourcesParam =
    disabledSources.size > 0
      ? availableSources.filter((s) => !disabledSources.has(s)).join(",")
      : undefined;

  const queryBase = {
    ...(unreadOnly ? { unread: "1" } : {}),
    ...(sourcesParam !== undefined ? { sources: sourcesParam } : {}),
    ...(view !== "all" ? { view } : {}),
  };

  const feed = useQuery({
    queryKey: ["reader", unreadOnly, sourcesParam ?? "all", view],
    queryFn: async () => {
      const res = await api.reader.$get({ query: queryBase });
      const data = await res.json();
      setPages([]); // reset pagination on refetch
      setCursor(data.nextCursor);
      // cache the (filter-independent) source list for the chips
      queryClient.setQueryData(["reader-sources"], data.sources);
      return data;
    },
    refetchInterval: 60_000,
  });

  const loadMore = useMutation({
    mutationFn: async () => {
      if (!cursor) return null;
      const res = await api.reader.$get({ query: { ...queryBase, before: cursor } });
      return res.json();
    },
    onSuccess: (data) => {
      if (data) {
        setPages((p) => [...p, data.items as ReaderItem[]]);
        setCursor(data.nextCursor);
      }
    },
  });

  const sources = (feed.data?.sources ?? []) as { source: string; count: number }[];

  const markRead = useMutation({
    mutationFn: async (vars: { id: number; action: "read" | "unread" }) =>
      api.reader[":id"].$patch({ param: { id: String(vars.id) }, json: { action: vars.action } }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["reader"] }),
  });
  const readAll = useMutation({
    mutationFn: async () => api.reader["read-all"].$post(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["reader"] }),
  });

  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const interact = useMutation({
    mutationFn: async (vars: { id: number; action: "like" | "boost" | "reply"; text?: string }) => {
      const res = await api.reader[":id"].interact.$post({
        param: { id: String(vars.id) },
        json: { action: vars.action, ...(vars.text ? { text: vars.text } : {}) },
      });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "failed");
    },
    onSuccess: (_data, vars) => {
      if (vars.action === "reply") {
        setReplyingTo(null);
        setReplyText("");
      }
      queryClient.invalidateQueries({ queryKey: ["reader"] });
    },
  });

  const items: ReaderItem[] = [...((feed.data?.items ?? []) as ReaderItem[]), ...pages.flat()];
  const unreadCount = feed.data?.unreadCount ?? 0;

  // Following management is collapsed by default so the feed leads
  const [showFollowing, setShowFollowing] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  useEffect(() => {
    const open = () => setShowComposer(true);
    if (sessionStorage.getItem("lifepress.pendingShare")) open();
    window.addEventListener("lifepress:share", open);
    return () => window.removeEventListener("lifepress:share", open);
  }, []);

  // Notification tap: scroll to + flash the item the notification named.
  // Re-runs when items load so a cold-launch tap waits for the feed.
  // biome-ignore lint/correctness/useExhaustiveDependencies: items.length retriggers the lookup once the feed arrives
  useEffect(() => {
    const focus = () => {
      const id = sessionStorage.getItem("lifepress.focusReaderItem");
      if (!id) return;
      const el = document.getElementById(`reader-item-${id}`);
      if (!el) return; // feed not loaded yet — retried on next items change
      sessionStorage.removeItem("lifepress.focusReaderItem");
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("flash");
      setTimeout(() => el.classList.remove("flash"), 2600);
    };
    focus();
    window.addEventListener("lifepress:notiftap", focus);
    return () => window.removeEventListener("lifepress:notiftap", focus);
  }, [items.length]);
  const followingList = useQuery({
    queryKey: ["following"],
    queryFn: async () => (await api.following.$get()).json(),
  });
  const followingCount = followingList.data?.following?.length;

  return (
    <div>
      {/* Compose — collapsed to a one-liner, expands to the full composer */}
      {showComposer ? (
        <div className="mb-4 space-y-1">
          <Composer />
          <button type="button" onClick={() => setShowComposer(false)} className="lp-ghost px-1">
            Collapse composer
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowComposer(true)}
          className="lp-panel mb-4 block w-full px-4 py-3 text-left text-[color:var(--lp-muted)]"
        >
          What's happening?
        </button>
      )}

      {/* Following management (collapsed by default so the feed leads) */}
      <div className="lp-panel mb-4">
        <button
          type="button"
          onClick={() => setShowFollowing(!showFollowing)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm"
        >
          <span className="font-medium">
            Following{followingCount != null ? ` · ${followingCount}` : ""}
          </span>
          <span className="lp-label">{showFollowing ? "Hide" : "Manage · follow someone"}</span>
        </button>
        {showFollowing && (
          <div className="border-t border-[color:var(--lp-line)]">
            <Following embedded />
          </div>
        )}
      </div>

      {/* Filters: view + per-source chips + unread/mark-all */}
      <div className="lp-filters">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setView(v.id)}
            className={`lp-chip ${view === v.id ? "on" : ""}`}
          >
            {v.label}
          </button>
        ))}
        {sources.length > 1 && (
          <>
            <span className="lp-vdiv" />
            {sources.map((s) => {
              const on = !disabledSources.has(s.source);
              return (
                <button
                  key={s.source}
                  type="button"
                  onClick={() =>
                    setDisabledSources((prev) => {
                      const next = new Set(prev);
                      if (next.has(s.source)) next.delete(s.source);
                      else next.add(s.source);
                      return next;
                    })
                  }
                  className={`lp-chip ${on ? "on" : ""}`}
                >
                  {sourceLabel(s.source)} <span className="lp-n">{s.count}</span>
                </button>
              );
            })}
            {disabledSources.size > 0 && (
              <button
                type="button"
                onClick={() => setDisabledSources(new Set())}
                className="lp-ghost"
              >
                reset
              </button>
            )}
          </>
        )}
        <span className="lp-spacer" />
        <button
          type="button"
          onClick={() => setUnreadOnly(!unreadOnly)}
          className={`lp-chip ${unreadOnly ? "on" : ""}`}
        >
          Unread only{unreadCount > 0 ? <span className="lp-n">{unreadCount}</span> : null}
        </button>
        <button type="button" onClick={() => readAll.mutate()} className="lp-ghost">
          <Check size={13} /> Mark all read
        </button>
      </div>

      {items.length === 0 && !feed.isLoading && (
        <p className="lp-panel lp-panel-body text-center lp-label">
          {unreadOnly ? "All caught up." : "Nothing here yet — follow someone above."}
        </p>
      )}

      {items.map((item) => {
        const name = item.authorName ?? item.authorHandle ?? item.source;
        return (
          <article
            key={item.id}
            id={`reader-item-${item.id}`}
            className={`lp-card ${item.readAt ? "read" : ""}`}
            onClick={() => {
              if (!item.readAt) markRead.mutate({ id: item.id, action: "read" });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !item.readAt) {
                markRead.mutate({ id: item.id, action: "read" });
              }
            }}
          >
            {item.boostedBy && (
              <div className="lp-boost">
                <Repeat size={12} /> Boosted by {item.boostedBy.name ?? item.boostedBy.handle}
              </div>
            )}
            <div className="lp-row">
              {!item.readAt && <span className="lp-dot" />}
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
                      interact.mutate({ id: item.id, action: "like" });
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
                      interact.mutate({ id: item.id, action: "boost" });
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
                      setReplyingTo(replyingTo === item.id ? null : item.id);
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
            {replyingTo === item.id && (
              <form
                className="lp-replybox"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (replyText.trim()) {
                    interact.mutate({ id: item.id, action: "reply", text: replyText.trim() });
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
      })}

      {cursor && (
        <div className="py-2 text-center">
          <button
            type="button"
            disabled={loadMore.isPending}
            onClick={() => loadMore.mutate()}
            className="lp-btn line"
          >
            {loadMore.isPending ? "Loading…" : "Load older"}
          </button>
        </div>
      )}
    </div>
  );
}
