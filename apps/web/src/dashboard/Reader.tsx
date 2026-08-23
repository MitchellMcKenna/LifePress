import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api } from "./api.ts";
import { Composer } from "./Composer.tsx";
import { Following } from "./Following.tsx";
import { Check } from "./icons.tsx";
import { type ReaderItem, ReaderCard, sourceLabel } from "./ReaderCard.tsx";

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

  const readAll = useMutation({
    mutationFn: async () => api.reader["read-all"].$post(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["reader"] }),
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

  /** Chip tap: everything on → solo that source ("just RSS" in one tap);
   * tapping the soloed chip again → back to all; otherwise plain toggle. */
  const toggleSource = (source: string) =>
    setDisabledSources((prev) => {
      const all = sources.map((s) => s.source);
      const others = all.filter((s) => s !== source);
      if (prev.size === 0) return new Set(others); // solo
      if (!prev.has(source) && others.every((s) => prev.has(s))) return new Set(); // un-solo
      const next = new Set(prev);
      if (next.has(source)) next.delete(source);
      else next.add(source);
      return next;
    });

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
                  onClick={() => toggleSource(s.source)}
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

      {items.map((item) => (
        <ReaderCard key={item.id} item={item} navigable />
      ))}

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
