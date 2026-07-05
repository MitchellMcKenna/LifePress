import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api.ts";

const STATE_STYLES: Record<string, string> = {
  accepted: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  unfollowing: "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950";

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

  const retry = useMutation({
    mutationFn: async (id: string) => api.following[":id"].retry.$post({ param: { id } }),
    onSettled: invalidate,
  });
  const unfollow = useMutation({
    mutationFn: async (id: string) => api.following[":id"].$delete({ param: { id } }),
    onSettled: invalidate,
  });

  const rows = followingQuery.data?.following ?? [];

  const Wrapper = embedded ? "div" : ("section" as const);

  return (
    <Wrapper
      className={
        embedded
          ? ""
          : "rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      }
    >
      {!embedded && (
        <header className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
          <h2 className="font-medium">Following</h2>
        </header>
      )}

      <div className="space-y-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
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
          <button
            type="submit"
            disabled={resolve.isPending}
            className="shrink-0 rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {resolve.isPending ? "Looking up…" : "Look up"}
          </button>
        </form>
        {error && <p className="text-sm text-red-500">{error}</p>}

        {feedPreview && (
          <div className="flex items-start gap-3 rounded-md bg-zinc-50 p-3 dark:bg-zinc-950/50">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-orange-100 text-lg dark:bg-orange-900/40">
              📡
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {feedPreview.title ?? new URL(feedPreview.url).hostname}
              </p>
              <p className="truncate text-xs text-zinc-500">
                RSS feed ·{" "}
                <a className="underline" href={feedPreview.url} target="_blank" rel="noreferrer">
                  {feedPreview.url}
                </a>
              </p>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                New posts will appear in your private Reader.
              </p>
            </div>
            {already ? (
              <span className="text-xs text-zinc-500">already following</span>
            ) : (
              <button
                type="button"
                disabled={followFeed.isPending}
                onClick={() => followFeed.mutate(feedPreview)}
                className="shrink-0 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                {followFeed.isPending ? "Following…" : "Follow"}
              </button>
            )}
          </div>
        )}

        {preview && (
          <div className="flex items-start gap-3 rounded-md bg-zinc-50 p-3 dark:bg-zinc-950/50">
            {preview.avatarUrl && (
              <img src={preview.avatarUrl} alt="" className="h-12 w-12 rounded-full" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium">{preview.name ?? preview.handle}</p>
              <p className="text-xs text-zinc-500">
                {preview.handle}{" "}
                <a className="underline" href={preview.url} target="_blank" rel="noreferrer">
                  view profile
                </a>
              </p>
              {preview.summaryHtml && (
                <div
                  className="mt-1 text-xs text-zinc-600 dark:text-zinc-400"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized server-side
                  dangerouslySetInnerHTML={{ __html: preview.summaryHtml }}
                />
              )}
            </div>
            {already ? (
              <span className="text-xs text-zinc-500">already {already}</span>
            ) : (
              <button
                type="button"
                disabled={follow.isPending}
                onClick={() => follow.mutate(preview.actorUri)}
                className="shrink-0 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                Follow
              </button>
            )}
          </div>
        )}
      </div>

      {rows.length === 0 && !followingQuery.isLoading && (
        <p className="px-5 py-6 text-center text-sm text-zinc-400">
          Not following anyone yet — look up a fediverse handle above.
        </p>
      )}
      <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-3 px-5 py-3">
            <div className="flex min-w-0 items-center gap-3">
              {row.avatarUrl ? (
                <img src={row.avatarUrl} alt="" className="h-8 w-8 rounded-full" />
              ) : row.kind === "rss" ? (
                <div className="grid h-8 w-8 place-items-center rounded-full bg-orange-100 text-sm dark:bg-orange-900/40">
                  📡
                </div>
              ) : (
                <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-700" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{row.name ?? row.handle}</p>
                <p className="truncate text-xs text-zinc-500">{row.handle ?? row.actorUri}</p>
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
            <div className="flex shrink-0 gap-2 text-xs">
              {row.kind === "ap" && (row.state === "pending" || row.state === "rejected") && (
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  onClick={() => retry.mutate(row.id)}
                >
                  Retry
                </button>
              )}
              <button
                type="button"
                className="rounded border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
                onClick={() => {
                  if (confirm(`Unfollow ${row.name ?? row.handle}?`)) unfollow.mutate(row.id);
                }}
              >
                Unfollow
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}
