import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api } from "./api.ts";
import { Composer } from "./Composer.tsx";
import { Following } from "./Following.tsx";

const SOURCE_LABELS: Record<string, string> = {
  ap: "Fediverse",
  mastodon: "Mastodon",
  bluesky: "Bluesky",
  rss: "RSS",
};
const sourceLabel = (s: string) => SOURCE_LABELS[s] ?? s;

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
  const followingList = useQuery({
    queryKey: ["following"],
    queryFn: async () => (await api.following.$get()).json(),
  });
  const followingCount = followingList.data?.following?.length;

  return (
    <div className="space-y-4">
      {/* Compose — collapsed to a one-liner, expands to the full composer */}
      {showComposer ? (
        <div className="space-y-1">
          <Composer />
          <button
            type="button"
            onClick={() => setShowComposer(false)}
            className="px-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Collapse composer
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowComposer(true)}
          className="w-full rounded-xl border border-zinc-200 bg-white px-5 py-3 text-left text-sm text-zinc-500 shadow-sm hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:text-zinc-100"
        >
          What's happening?
        </button>
      )}

      {/* Social / News / All quick-views */}
      <div className="flex gap-1 rounded-lg bg-zinc-200/60 p-1 text-sm dark:bg-zinc-800/60">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setView(v.id)}
            className={`flex-1 rounded-md px-3 py-1 font-medium ${
              view === v.id
                ? "bg-white shadow-sm dark:bg-zinc-900"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <button
          type="button"
          onClick={() => setShowFollowing(!showFollowing)}
          className="flex w-full items-center justify-between px-5 py-3 text-sm"
        >
          <span className="font-medium">
            Following{followingCount != null ? ` · ${followingCount}` : ""}
          </span>
          <span className="text-zinc-500">
            {showFollowing ? "Hide" : "Manage · follow someone"}
          </span>
        </button>
        {showFollowing && (
          <div className="border-t border-zinc-100 dark:border-zinc-800">
            <Following embedded />
          </div>
        )}
      </div>

      <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <header className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
          <h2 className="font-medium">
            Feed{" "}
            {unreadCount > 0 && (
              <span className="ml-1 rounded-full bg-zinc-900 px-2 py-0.5 text-xs text-white dark:bg-zinc-100 dark:text-zinc-900">
                {unreadCount}
              </span>
            )}
          </h2>
          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setUnreadOnly(!unreadOnly)}
              className={`rounded border px-2 py-1 ${
                unreadOnly
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-300 dark:border-zinc-700"
              }`}
            >
              Unread only
            </button>
            <button
              type="button"
              onClick={() => readAll.mutate()}
              className="rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Mark all read
            </button>
          </div>
        </header>

        {sources.length > 1 && (
          <div className="flex flex-wrap gap-1.5 border-b border-zinc-100 px-5 py-2.5 dark:border-zinc-800">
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
                  className={`rounded-full border px-2.5 py-0.5 text-xs ${
                    on
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-zinc-300 text-zinc-500 dark:border-zinc-700"
                  }`}
                >
                  {sourceLabel(s.source)} {s.count}
                </button>
              );
            })}
            {disabledSources.size > 0 && (
              <button
                type="button"
                onClick={() => setDisabledSources(new Set())}
                className="px-2 py-0.5 text-xs text-zinc-500 underline"
              >
                reset
              </button>
            )}
          </div>
        )}

        {items.length === 0 && !feed.isLoading && (
          <p className="px-5 py-10 text-center text-sm text-zinc-400">
            {unreadOnly ? "All caught up." : "Nothing here yet — follow someone above."}
          </p>
        )}

        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {items.map((item) => (
            <li
              key={item.id}
              className={`px-5 py-4 ${item.readAt ? "opacity-60" : ""}`}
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
                <p className="mb-1 text-xs text-zinc-500">
                  Boosted by {item.boostedBy.name ?? item.boostedBy.handle}
                </p>
              )}
              <div className="flex items-center gap-2">
                {item.authorAvatarUrl ? (
                  <img src={item.authorAvatarUrl} alt="" className="h-6 w-6 rounded-full" />
                ) : (
                  <div className="h-6 w-6 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                )}
                <span className="text-sm font-medium">
                  {item.authorName ?? item.authorHandle ?? item.source}
                </span>
                {item.authorHandle && (
                  <span className="text-xs text-zinc-500">{item.authorHandle}</span>
                )}
                <span className="ml-auto flex items-center gap-2 text-xs text-zinc-400">
                  {!item.readAt && <span className="h-2 w-2 rounded-full bg-sky-500" />}
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer" className="underline">
                      {timeAgo(item.publishedAt)}
                    </a>
                  ) : (
                    timeAgo(item.publishedAt)
                  )}
                </span>
              </div>
              {item.title && (
                <h3 className="mt-1 text-sm font-semibold">
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer">
                      {item.title}
                    </a>
                  ) : (
                    item.title
                  )}
                </h3>
              )}
              {item.bodyHtml && (
                <div
                  className="reader-content mt-1 text-sm"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized at write time server-side
                  dangerouslySetInnerHTML={{ __html: item.bodyHtml }}
                />
              )}
              {!item.bodyHtml && item.summaryHtml && (
                <div
                  className="reader-content mt-1 text-sm text-zinc-600 dark:text-zinc-400"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized at write time server-side
                  dangerouslySetInnerHTML={{ __html: item.summaryHtml }}
                />
              )}
              {item.imageUrl && !item.bodyHtml?.includes("<img") && (
                <img
                  src={item.imageUrl}
                  alt=""
                  loading="lazy"
                  className="mt-2 max-h-80 rounded-md object-cover"
                />
              )}
              {item.interact && (
                <div className="mt-2 flex items-center gap-4 text-xs text-zinc-500">
                  <button
                    type="button"
                    disabled={!!item.likedAt || interact.isPending}
                    onClick={(e) => {
                      e.stopPropagation();
                      interact.mutate({ id: item.id, action: "like" });
                    }}
                    className={`hover:text-amber-500 disabled:cursor-default ${item.likedAt ? "text-amber-500" : ""}`}
                    title={item.likedAt ? "Liked" : "Like"}
                  >
                    {item.likedAt ? "★ Liked" : "☆ Like"}
                  </button>
                  <button
                    type="button"
                    disabled={!!item.boostedAt || interact.isPending}
                    onClick={(e) => {
                      e.stopPropagation();
                      interact.mutate({ id: item.id, action: "boost" });
                    }}
                    className={`hover:text-emerald-500 disabled:cursor-default ${item.boostedAt ? "text-emerald-500" : ""}`}
                    title={item.boostedAt ? "Boosted" : "Boost"}
                  >
                    {item.boostedAt ? "⇄ Boosted" : "⇄ Boost"}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReplyingTo(replyingTo === item.id ? null : item.id);
                      setReplyText("");
                    }}
                    className="hover:text-sky-500"
                  >
                    ↩ Reply
                  </button>
                  {interact.isError && (
                    <span className="text-red-500">{interact.error.message}</span>
                  )}
                </div>
              )}
              {replyingTo === item.id && (
                <form
                  className="mt-2 flex gap-2"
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
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    placeholder={`Reply as your ${item.source} account…`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={interact.isPending || !replyText.trim()}
                    className="shrink-0 rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    Send
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>

        {cursor && (
          <div className="border-t border-zinc-100 px-5 py-3 text-center dark:border-zinc-800">
            <button
              type="button"
              disabled={loadMore.isPending}
              onClick={() => loadMore.mutate()}
              className="text-sm text-zinc-500 underline hover:text-zinc-900 disabled:opacity-50 dark:hover:text-zinc-100"
            >
              {loadMore.isPending ? "Loading…" : "Load more"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
