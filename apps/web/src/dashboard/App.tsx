import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api, authClient } from "./api.ts";
import { Connections } from "./Connections.tsx";
import { InstancePicker } from "./InstancePicker.tsx";
import { Items } from "./Items.tsx";
import { Login } from "./Login.tsx";
import { Notifications } from "./Notifications.tsx";
import { getInstanceUrl, isNative, isStandalone, setToken } from "./native.ts";
import { Reader } from "./Reader.tsx";
import { Search } from "./Search.tsx";
import { Settings } from "./Settings.tsx";

type Tab = "home" | "notifications" | "posts" | "connections" | "settings" | "search";

const TABS: Array<{ id: Tab; label: string; short: string }> = [
  { id: "home", label: "Home", short: "Home" },
  { id: "notifications", label: "Alerts", short: "Alerts" },
  { id: "posts", label: "Posts", short: "Posts" },
  { id: "connections", label: "Connections", short: "Sources" },
];

const VALID_TABS = new Set<string>([
  "home",
  "notifications",
  "posts",
  "connections",
  "settings",
  "search",
]);

function tabFromHash(): Tab {
  const h = window.location.hash.replace(/^#\/?/, "");
  return (VALID_TABS.has(h) ? h : "home") as Tab;
}

/** Tab state backed by location.hash so back-swipe/deep links work. */
function useTabState(): [Tab, (t: Tab) => void] {
  const [tab, setTabState] = useState<Tab>(tabFromHash);
  useEffect(() => {
    const onPop = () => setTabState(tabFromHash());
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onPop);
    };
  }, []);
  const setTab = (t: Tab) => {
    if (t !== tab) window.history.pushState(null, "", `#/${t}`);
    setTabState(t);
  };
  return [tab, setTab];
}

export function App() {
  const [tab, setTab] = useTabState();
  const [instanceReady, setInstanceReady] = useState(() => !isNative() || !!getInstanceUrl());
  const standalone = isStandalone();

  const session = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const { data } = await authClient.getSession();
      return data;
    },
    enabled: instanceReady,
  });

  // Lightweight unread badges
  const unread = useQuery({
    queryKey: ["reader-unread"],
    queryFn: async () => {
      const res = await api.reader.$get({ query: { unread: "1" } });
      return (await res.json()).unreadCount;
    },
    enabled: !!session.data,
    refetchInterval: 90_000,
  });
  const alerts = useQuery({
    queryKey: ["notifications-unread"],
    queryFn: async () => {
      const res = await api.notifications.$get({ query: {} });
      return (await res.json()).unreadCount;
    },
    enabled: !!session.data,
    refetchInterval: 90_000,
  });
  const badge = (id: Tab): number =>
    id === "home" ? (unread.data ?? 0) : id === "notifications" ? (alerts.data ?? 0) : 0;

  if (!instanceReady) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <InstancePicker onPicked={() => setInstanceReady(true)} />
      </div>
    );
  }

  if (session.isLoading) {
    return <div className="grid min-h-screen place-items-center text-zinc-400">Loading…</div>;
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div
        className={`mx-auto max-w-3xl px-4 ${standalone ? "pt-[max(1.5rem,env(safe-area-inset-top))]" : "py-10"} ${
          session.data ? "pb-24 sm:pb-10" : "pb-10"
        }`}
      >
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">
            LifePress <span className="hidden font-normal text-zinc-400 sm:inline">dashboard</span>
          </h1>
          {session.data && (
            <div className="flex items-center gap-4 text-sm">
              <button
                type="button"
                aria-label="Search"
                className={`${tab === "search" ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-500"} hover:text-zinc-900 dark:hover:text-zinc-100`}
                onClick={() => setTab("search")}
              >
                Search
              </button>
              <button
                type="button"
                className={`${tab === "settings" ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-500"} hover:text-zinc-900 dark:hover:text-zinc-100`}
                onClick={() => setTab("settings")}
              >
                Settings
              </button>
              <button
                type="button"
                className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                onClick={async () => {
                  await authClient.signOut();
                  setToken(null);
                  session.refetch();
                }}
              >
                Sign out
              </button>
            </div>
          )}
        </header>

        {session.data ? (
          <>
            {/* Top segmented tabs: desktop/tablet only */}
            <nav className="mb-6 hidden gap-1 rounded-lg bg-zinc-200/60 p-1 sm:flex dark:bg-zinc-800/60">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ${
                    tab === t.id
                      ? "bg-white shadow-sm dark:bg-zinc-900"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  {t.label}
                  {badge(t.id) > 0 && (
                    <span className="ml-1.5 rounded-full bg-sky-500 px-1.5 py-0.5 text-xs text-white">
                      {badge(t.id)}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            {tab === "home" && <Reader />}
            {tab === "notifications" && <Notifications />}
            {tab === "posts" && <Items />}
            {tab === "connections" && <Connections />}
            {tab === "settings" && <Settings />}
            {tab === "search" && <Search />}

            {/* Bottom tab bar: phones (app-feel; safe-area padded) */}
            <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden dark:border-zinc-800 dark:bg-zinc-900/95">
              <div className="mx-auto flex max-w-3xl">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                      tab === t.id
                        ? "text-zinc-900 dark:text-zinc-100"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    <span aria-hidden className="text-base leading-none">
                      {t.id === "home"
                        ? "⌂"
                        : t.id === "notifications"
                          ? "♡"
                          : t.id === "posts"
                            ? "✎"
                            : "⇄"}
                    </span>
                    {t.short}
                    {badge(t.id) > 0 && (
                      <span className="absolute top-1 right-1/2 translate-x-4 rounded-full bg-sky-500 px-1 text-[10px] leading-4 text-white">
                        {badge(t.id)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </nav>
          </>
        ) : (
          <Login onAuthed={() => session.refetch()} />
        )}
      </div>
    </div>
  );
}
