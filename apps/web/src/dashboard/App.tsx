import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, authClient } from "./api.ts";
import { Connections } from "./Connections.tsx";
import { Items } from "./Items.tsx";
import { Login } from "./Login.tsx";
import { Notifications } from "./Notifications.tsx";
import { Reader } from "./Reader.tsx";
import { Settings } from "./Settings.tsx";

type Tab = "home" | "notifications" | "posts" | "connections" | "settings";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "home", label: "Home" },
  { id: "notifications", label: "Alerts" },
  { id: "posts", label: "Posts" },
  { id: "connections", label: "Connections" },
];

export function App() {
  const [tab, setTab] = useState<Tab>("home");
  const session = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const { data } = await authClient.getSession();
      return data;
    },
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

  if (session.isLoading) {
    return <div className="grid min-h-screen place-items-center text-zinc-400">Loading…</div>;
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">
            LifePress <span className="font-normal text-zinc-400">dashboard</span>
          </h1>
          {session.data && (
            <div className="flex items-center gap-4 text-sm">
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
            <nav className="mb-6 flex gap-1 rounded-lg bg-zinc-200/60 p-1 dark:bg-zinc-800/60">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex-1 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium sm:px-3 sm:text-sm ${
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
          </>
        ) : (
          <Login onAuthed={() => session.refetch()} />
        )}
      </div>
    </div>
  );
}
