import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api, apiFetch } from "./api.ts";
import { ensureNotifyPermission } from "./native.ts";

const STATE_STYLES: Record<string, string> = {
  accepted: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  unfollowing: "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

const inputClass = "lp-input";

interface ResolvedActor {
  actorUri: string;
  handle: string | null;
  name: string | null;
  summaryHtml: string | null;
  avatarUrl: string | null;
  url: string;
}

export function Following({ embedded = false }: { embedded?: boolean } = {}) {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["following"] });

  const followingQuery = useQuery({
    queryKey: ["following"],
    queryFn: async () => (await api.following.$get()).json(),
    refetchInterval: 20_000, // pending → accepted usually lands in seconds
  });

  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<ResolvedActor | null>(null);
  const [feedPreview, setFeedPreview] = useState<{ url: string; title: string | null } | null>(
    null,
  );
  const [already, setAlready] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<string | null>(null);

  const resolve = useMutation({
    mutationFn: async () => {
      const res = await api.following.resolve.$post({ json: { query } });
      if (!res.ok) {
        throw new Error(((await res.json()) as { error?: string }).error ?? "failed");
      }
      return res.json() as Promise<{
        actor?: ResolvedActor;
        feed?: { url: string; title: string | null };
        alreadyFollowing: string | null;
      }>;
    },
    onSuccess: (data) => {
      setPreview(data.actor ?? null);
      setFeedPreview(data.feed ?? null);
      setAlready(data.alreadyFollowing);
      setError(null);
    },
    onError: (err) => {
      setPreview(null);
      setFeedPreview(null);
      setError(err.message);
    },
  });

  const followFeed = useMutation({
    mutationFn: async (feed: { url: string; title: string | null }) => {
      const res = await api.connections.$post({
        json: {
          service: "rss",
          destination: "reader",
          displayName: feed.title ?? new URL(feed.url).hostname.replace(/^(www|feeds?)\./, ""),
          config: { feed_url: feed.url },
        },
      });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "failed");
    },
    onSuccess: () => {
      setFeedPreview(null);
      setError(null);
      setQuery("");
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["connections"] });
      queryClient.invalidateQueries({ queryKey: ["reader"] });
    },
    onError: (err) => setError(err.message),
  });

  const follow = useMutation({
    mutationFn: async (actorUri: string) => {
      const res = await api.following.$post({ json: { actorUri } });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "failed");
    },
    onSuccess: () => {
      setPreview(null);
      setQuery("");
      invalidate();
    },
    onError: (err) => setError(err.message),
  });

  const importOpml = useMutation({
    mutationFn: async (file: File) => {
      const opml = await file.text();
      const res = await api.connections["import-opml"].$post({
        json: { opml, destination: "reader" },
      });
      if (!res.ok) {
        throw new Error(((await res.json()) as { error?: string }).error ?? "import failed");
      }
      return res.json() as Promise<{ imported: number; skipped: number; limited: number }>;
    },
    onSuccess: (r) => {
      const bits = [`Imported ${r.imported} feed${r.imported === 1 ? "" : "s"}`];
      if (r.skipped) bits.push(`${r.skipped} already added`);
      if (r.limited) bits.push(`${r.limited} skipped (plan limit)`);
      setImportResult(bits.join(" · "));
      setError(null);
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["connections"] });
      queryClient.invalidateQueries({ queryKey: ["reader"] });
    },
    onError: (err) => {
      setImportResult(null);
      setError(err.message);
    },
  });

  const exportOpml = async () => {
    const res = await apiFetch("/api/v1/connections/export-opml");
    if (!res.ok) {
      setError("export failed");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "lifepress-subscriptions.opml";
    link.click();
    URL.revokeObjectURL(url);
  };

  const retry = useMutation({
    mutationFn: async (id: string) => api.following[":id"].retry.$post({ param: { id } }),
    onSettled: invalidate,
  });
  const unfollow = useMutation({
    mutationFn: async (id: string) => api.following[":id"].$delete({ param: { id } }),
    onSettled: invalidate,
  });

  // Per-feed push opt-in (rss rows carry the connection id as "rss_<uuid>")
  const toggleNotify = useMutation({
    mutationFn: async ({ id, on }: { id: string; on: boolean }) => {
      if (on) ensureNotifyPermission(); // no-op on web; iOS needs a user gesture
      return api.connections[":id"].$patch({
        param: { id: id.replace(/^rss_/, "") },
        json: { notifyOnNew: on },
      });
    },
    onSettled: invalidate,
  });
  // Title filter (rss only). Hidden until the 🔎 op opens the editor for a row.
  const [filterFor, setFilterFor] = useState<string | null>(null);
  const setFilter = useMutation({
    mutationFn: async ({ id, pattern }: { id: string; pattern: string }) => {
      const res = await api.connections[":id"].$patch({
        param: { id: id.replace(/^rss_/, "") },
        json: { config: { filters: { title_regex: pattern } } },
      });
      if (!res.ok) {
        const body = (await res.json()) as unknown as { error?: string };
        throw new Error(body.error ?? "could not save filter");
      }
      setFilterFor(null);
    },
    onError: (err) => setError(err.message),
    onSettled: invalidate,
  });
  const notifyAll = useMutation({
    mutationFn: async (enabled: boolean) => {
      if (enabled) ensureNotifyPermission();
      return api.connections["notify-all"].$post({ json: { enabled } });
    },
    onSettled: invalidate,
  });

  const rows = followingQuery.data?.following ?? [];
  const rssRows = rows.filter((r) => r.kind === "rss");
  const allNotify = rssRows.length > 0 && rssRows.every((r) => r.notifyOnNew);

  const Wrapper = embedded ? "div" : ("section" as const);

  return (
    <Wrapper className={embedded ? "" : "lp-panel"}>
      {!embedded && (
        <header className="lp-panel-head">
          <b className="lp-title">Following</b>
        </header>
      )}

      <div className="space-y-3 border-b border-[color:var(--lp-line)] px-4 py-4">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            resolve.mutate();
          }}
        >
          <input
            className={inputClass}
            placeholder="@user@mastodon.social, an RSS feed or site URL, or @you.bsky.social@bsky.brid.gy"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            required
          />
          <button type="submit" disabled={resolve.isPending} className="lp-btn sm shrink-0">
            {resolve.isPending ? "Looking up…" : "Look up"}
          </button>
        </form>
        {error && <p className="text-sm text-[color:var(--lp-danger)]">{error}</p>}

        <div className="flex flex-wrap items-center gap-2">
          <label className="lp-btn sm shrink-0 cursor-pointer">
            {importOpml.isPending ? "Importing…" : "Import OPML"}
            {/* No `accept` filter: iOS's Files picker grays out .opml files
                because their UTI isn't public.xml, so an accept list of
                .opml/.xml/text-xml disables the very file we want. We validate
                the contents on import instead (bad files get a clean error). */}
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) importOpml.mutate(file);
                e.target.value = "";
              }}
            />
          </label>
          <button type="button" className="lp-btn sm shrink-0" onClick={exportOpml}>
            Export OPML
          </button>
          <span className="text-xs text-[color:var(--lp-muted)]">
            Move feeds in or out of Feedly, feeder.co, or any RSS reader.
          </span>
        </div>
        {importResult && <p className="text-sm text-[color:var(--lp-muted)]">{importResult}</p>}

        {feedPreview && (
          <div className="flex items-start gap-3 rounded-lg bg-[color:var(--lp-bg)] p-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-orange-100 text-lg dark:bg-orange-900/40">
              📡
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {feedPreview.title ?? new URL(feedPreview.url).hostname}
              </p>
              <p className="truncate text-xs text-[color:var(--lp-muted)]">
                RSS feed ·{" "}
                <a className="underline" href={feedPreview.url} target="_blank" rel="noreferrer">
                  {feedPreview.url}
                </a>
              </p>
              <p className="mt-1 text-xs text-[color:var(--lp-muted)]">
                New posts will appear in your private Reader.
              </p>
            </div>
            {already ? (
              <span className="text-xs text-[color:var(--lp-muted)]">already following</span>
            ) : (
              <button
                type="button"
                disabled={followFeed.isPending}
                onClick={() => followFeed.mutate(feedPreview)}
                className="lp-btn sm shrink-0"
              >
                {followFeed.isPending ? "Following…" : "Follow"}
              </button>
            )}
          </div>
        )}

        {preview && (
          <div className="flex items-start gap-3 rounded-lg bg-[color:var(--lp-bg)] p-3">
            {preview.avatarUrl && (
              <img src={preview.avatarUrl} alt="" className="h-12 w-12 rounded-full" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium">{preview.name ?? preview.handle}</p>
              <p className="text-xs text-[color:var(--lp-muted)]">
                {preview.handle}{" "}
                <a className="underline" href={preview.url} target="_blank" rel="noreferrer">
                  view profile
                </a>
              </p>
              {preview.summaryHtml && (
                <div
                  className="mt-1 text-xs text-[color:var(--lp-muted)]"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized server-side
                  dangerouslySetInnerHTML={{ __html: preview.summaryHtml }}
                />
              )}
            </div>
            {already ? (
              <span className="text-xs text-[color:var(--lp-muted)]">already {already}</span>
            ) : (
              <button
                type="button"
                disabled={follow.isPending}
                onClick={() => follow.mutate(preview.actorUri)}
                className="lp-btn sm shrink-0"
              >
                Follow
              </button>
            )}
          </div>
        )}
      </div>

      {rssRows.length > 0 && (
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--lp-line)] px-4 py-2">
          <span className="text-xs text-[color:var(--lp-muted)]">
            🔔 = notify when a feed pulls in new entries
          </span>
          <button
            type="button"
            className="lp-op"
            disabled={notifyAll.isPending}
            onClick={() => notifyAll.mutate(!allNotify)}
          >
            {allNotify ? "Mute all feeds" : "Notify on all feeds"}
          </button>
        </div>
      )}

      {rows.length === 0 && !followingQuery.isLoading && (
        <p className="px-4 py-6 text-center lp-label">
          Not following anyone yet — look up a fediverse handle above.
        </p>
      )}
      <div className="lp-divide">
        {rows.map((row) => (
          <div key={row.id} className="px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {row.avatarUrl ? (
                  <img src={row.avatarUrl} alt="" className="h-8 w-8 rounded-full" />
                ) : row.kind === "rss" ? (
                  <div className="grid h-8 w-8 place-items-center rounded-full bg-orange-100 text-sm dark:bg-orange-900/40">
                    📡
                  </div>
                ) : (
                  <div className="h-8 w-8 rounded-full bg-[color:var(--lp-panel2)]" />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.name ?? row.handle}</p>
                  <p className="truncate text-xs text-[color:var(--lp-muted)]">
                    {row.handle ?? row.actorUri}
                  </p>
                </div>
                {row.kind === "rss" ? (
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                    rss
                  </span>
                ) : (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${STATE_STYLES[row.state] ?? ""}`}
                  >
                    {row.state}
                  </span>
                )}
              </div>
              <div className="lp-ops">
                {row.kind === "rss" && (
                  <button
                    type="button"
                    className="lp-op"
                    title={
                      row.titleFilter
                        ? `Only titles matching /${row.titleFilter}/i`
                        : "Filter entries by title"
                    }
                    aria-pressed={!!row.titleFilter}
                    onClick={() => setFilterFor(filterFor === row.id ? null : row.id)}
                  >
                    🔎
                  </button>
                )}
                {row.kind === "rss" && (
                  <button
                    type="button"
                    className="lp-op"
                    title={row.notifyOnNew ? "Notifying on new entries" : "Notify on new entries"}
                    aria-pressed={row.notifyOnNew}
                    disabled={toggleNotify.isPending}
                    onClick={() => toggleNotify.mutate({ id: row.id, on: !row.notifyOnNew })}
                  >
                    {row.notifyOnNew ? "🔔" : "🔕"}
                  </button>
                )}
                {row.kind === "ap" && (row.state === "pending" || row.state === "rejected") && (
                  <button type="button" className="lp-op" onClick={() => retry.mutate(row.id)}>
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  className="lp-op del"
                  onClick={() => {
                    if (confirm(`Unfollow ${row.name ?? row.handle}?`)) unfollow.mutate(row.id);
                  }}
                >
                  Unfollow
                </button>
              </div>
            </div>
            {filterFor === row.id && (
              <form
                className="mt-2 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  setError(null);
                  const pattern = new FormData(e.currentTarget).get("pattern");
                  setFilter.mutate({ id: row.id, pattern: String(pattern ?? "") });
                }}
              >
                <input
                  name="pattern"
                  className={inputClass}
                  defaultValue={row.titleFilter}
                  placeholder="Keep titles matching this regex — blank keeps everything"
                />
                <button type="submit" className="lp-op" disabled={setFilter.isPending}>
                  Save
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </Wrapper>
  );
}
