import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api.ts";
import { enablePush, isNative } from "./native.ts";

interface Notif {
  id: number;
  type: string;
  actorName: string | null;
  actorHandle: string | null;
  actorUrl: string | null;
  actorAvatarUrl: string | null;
  targetSnippet: string | null;
  targetUri: string | null;
  replyUrl: string | null;
  replyBodyHtml: string | null;
  createdAt: string;
  readAt: string | null;
}

const VERB: Record<string, string> = {
  like: "favorited your post",
  boost: "boosted your post",
  reply: "replied to your post",
  follow: "followed you",
};
const ICON: Record<string, string> = { like: "★", boost: "⇄", reply: "↩", follow: "＋" };

function timeAgo(iso: string): string {
  const diffS = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diffS < 3600) return `${Math.max(1, Math.round(diffS / 60))}m`;
  if (diffS < 86400) return `${Math.round(diffS / 3600)}h`;
  return `${Math.round(diffS / 86400)}d`;
}

export function Notifications() {
  const queryClient = useQueryClient();
  const [pushState, setPushState] = useState<"idle" | "enabled" | "denied">(
    () => (localStorage.getItem("lifepress.push") as "enabled") ?? "idle",
  );

  async function onEnablePush() {
    const ok = await enablePush(async (deviceToken) => {
      await api["push-devices"].$post({ json: { deviceToken, platform: "ios" } });
    });
    setPushState(ok ? "enabled" : "denied");
    if (ok) localStorage.setItem("lifepress.push", "enabled");
  }
  const [pages, setPages] = useState<Notif[][]>([]);
  const [cursor, setCursor] = useState<string | null>(null);

  const feed = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await api.notifications.$get({ query: {} });
      const data = await res.json();
      setPages([]);
      setCursor(data.nextCursor);
      return data;
    },
    refetchInterval: 60_000,
  });

  const loadMore = useMutation({
    mutationFn: async () => {
      if (!cursor) return null;
      const res = await api.notifications.$get({ query: { before: cursor } });
      return res.json();
    },
    onSuccess: (data) => {
      if (data) {
        setPages((p) => [...p, data.notifications as Notif[]]);
        setCursor(data.nextCursor);
      }
    },
  });

  const readAll = useMutation({
    mutationFn: async () => api.notifications["read-all"].$post(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
  const markRead = useMutation({
    mutationFn: async (id: number) =>
      api.notifications[":id"].$patch({ param: { id: String(id) }, json: { action: "read" } }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const items: Notif[] = [...((feed.data?.notifications ?? []) as Notif[]), ...pages.flat()];

  return (
    <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
        <h2 className="font-medium">Notifications</h2>
        <button
          type="button"
          onClick={() => readAll.mutate()}
          className="rounded border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          Mark all read
        </button>
      </header>

      {isNative() && pushState !== "enabled" && (
        <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-3 text-sm dark:border-zinc-800">
          <p className="text-zinc-600 dark:text-zinc-400">
            {pushState === "denied"
              ? "Notifications are off — enable them in Settings → LifePress."
              : "Get notified when someone replies, boosts, or follows you."}
          </p>
          {pushState === "idle" && (
            <button
              type="button"
              onClick={onEnablePush}
              className="shrink-0 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              Enable notifications
            </button>
          )}
        </div>
      )}

      {items.length === 0 && !feed.isLoading && (
        <p className="px-5 py-10 text-center text-sm text-zinc-400">
          No notifications yet. When someone favorites, boosts, replies to, or follows you from the
          fediverse, it shows up here.
        </p>
      )}

      <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {items.map((n) => (
          <li
            key={n.id}
            className={`flex gap-3 px-5 py-3 ${n.readAt ? "opacity-60" : ""}`}
            onClick={() => {
              if (!n.readAt) markRead.mutate(n.id);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !n.readAt) markRead.mutate(n.id);
            }}
          >
            <div className="mt-0.5 w-5 shrink-0 text-center text-zinc-400">
              {ICON[n.type] ?? "•"}
            </div>
            {n.actorAvatarUrl ? (
              <img src={n.actorAvatarUrl} alt="" className="h-8 w-8 shrink-0 rounded-full" />
            ) : (
              <div className="h-8 w-8 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-700" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <span className="font-medium">{n.actorName ?? n.actorHandle ?? "Someone"}</span>{" "}
                <span className="text-zinc-500">{VERB[n.type] ?? n.type}</span>{" "}
                <span className="text-xs text-zinc-400">· {timeAgo(n.createdAt)}</span>
              </p>
              {n.actorHandle && <p className="truncate text-xs text-zinc-500">{n.actorHandle}</p>}
              {n.type === "reply" && n.replyBodyHtml && (
                <div
                  className="reader-content mt-1 rounded-md bg-zinc-50 p-2 text-sm dark:bg-zinc-950/50"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized at write time server-side
                  dangerouslySetInnerHTML={{ __html: n.replyBodyHtml }}
                />
              )}
              {n.type !== "reply" && n.targetSnippet && (
                <p className="mt-0.5 truncate text-xs text-zinc-500">“{n.targetSnippet}”</p>
              )}
            </div>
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
  );
}
