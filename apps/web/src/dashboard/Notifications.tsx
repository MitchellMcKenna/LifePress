import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api.ts";
import { enablePush, isNative, testReaderNotify } from "./native.ts";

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
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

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
    <section className="lp-panel">
      <header className="lp-panel-head">
        <b className="lp-title">Notifications</b>
        <button type="button" onClick={() => readAll.mutate()} className="lp-ghost">
          Mark all read
        </button>
      </header>

      {isNative() && pushState !== "enabled" && (
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--lp-line)] px-4 py-3 text-sm">
          <p className="text-[color:var(--lp-muted)]">
            {pushState === "denied"
              ? "Notifications are off — enable them in Settings → LifePress."
              : "Get notified when someone replies, boosts, or follows you."}
          </p>
          {pushState === "idle" && (
            <button type="button" onClick={onEnablePush} className="lp-btn sm shrink-0">
              Enable notifications
            </button>
          )}
        </div>
      )}

      {isNative() && (
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--lp-line)] px-4 py-3 text-sm">
          <p className="text-[color:var(--lp-muted)]">
            {testResult ?? "Feed notifications run in the background — send a test to verify."}
          </p>
          <button
            type="button"
            className="lp-btn sm shrink-0"
            disabled={testing}
            onClick={async () => {
              setTesting(true);
              setTestResult(await testReaderNotify());
              setTesting(false);
            }}
          >
            {testing ? "Testing…" : "Test notifications"}
          </button>
        </div>
      )}

      {items.length === 0 && !feed.isLoading && (
        <p className="lp-panel-body text-center lp-label">
          No notifications yet. When someone favorites, boosts, replies to, or follows you from the
          fediverse, it shows up here.
        </p>
      )}

      <ul className="lp-divide">
        {items.map((n) => (
          <li
            key={n.id}
            className={`flex gap-3 px-4 py-3 ${n.readAt ? "opacity-60" : ""}`}
            onClick={() => {
              if (!n.readAt) markRead.mutate(n.id);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !n.readAt) markRead.mutate(n.id);
            }}
          >
            <div className="mt-0.5 w-5 shrink-0 text-center text-[color:var(--lp-volt-text)]">
              {ICON[n.type] ?? "•"}
            </div>
            {n.actorAvatarUrl ? (
              <img src={n.actorAvatarUrl} alt="" className="h-9 w-9 shrink-0 rounded-full" />
            ) : (
              <div className="h-9 w-9 shrink-0 rounded-full bg-[color:var(--lp-panel2)]" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <span className="font-medium">{n.actorName ?? n.actorHandle ?? "Someone"}</span>{" "}
                <span className="text-[color:var(--lp-muted)]">{VERB[n.type] ?? n.type}</span>{" "}
                <span className="text-xs text-[color:var(--lp-muted)]">
                  · {timeAgo(n.createdAt)}
                </span>
              </p>
              {n.actorHandle && (
                <p className="truncate text-xs text-[color:var(--lp-muted)]">{n.actorHandle}</p>
              )}
              {n.type === "reply" && n.replyBodyHtml && (
                <div
                  className="reader-content mt-1 rounded-lg bg-[color:var(--lp-bg)] p-2 text-sm"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized at write time server-side
                  dangerouslySetInnerHTML={{ __html: n.replyBodyHtml }}
                />
              )}
              {n.type !== "reply" && n.targetSnippet && (
                <p className="mt-0.5 truncate text-xs text-[color:var(--lp-muted)]">
                  “{n.targetSnippet}”
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      {cursor && (
        <div className="border-t border-[color:var(--lp-line)] px-4 py-3 text-center">
          <button
            type="button"
            disabled={loadMore.isPending}
            onClick={() => loadMore.mutate()}
            className="lp-btn line"
          >
            {loadMore.isPending ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </section>
  );
}
