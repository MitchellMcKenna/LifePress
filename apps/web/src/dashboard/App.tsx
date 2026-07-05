import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, authClient } from "./api.ts";
import { Composer } from "./Composer.tsx";
import { Connections } from "./Connections.tsx";
import { Items } from "./Items.tsx";
import { Login } from "./Login.tsx";
import { Reader } from "./Reader.tsx";
import { Settings } from "./Settings.tsx";

type Tab = "reader" | "publish" | "connections" | "settings";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "reader", label: "Reader" },
  { id: "publish", label: "Publish" },
  { id: "connections", label: "Connections" },
  { id: "settings", label: "Settings" },
];

export function App() {
  const [tab, setTab] = useState<Tab>("reader");
  const session = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const { data } = await authClient.getSession();
      return data;
    },
  });

  // Lightweight unread badge (shares the reader query key/cache)
  const unread = useQuery({
    queryKey: ["reader-unread"],
    queryFn: async () => {
      const res = await api.reader.$get({ query: { unread: "1" } });
      return (await res.json()).unreadCount;
    },
    enabled: !!session.data,
    refetchInterval: 90_000,
  });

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
            <button
              type="button"
              className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              onClick={async () => {
                await authClient.signOut();
                session.refetch();
              }}
            >
              Sign out
            </button>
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
                  {t.id === "reader" && (unread.data ?? 0) > 0 && (
                    <span className="ml-1.5 rounded-full bg-sky-500 px-1.5 py-0.5 text-xs text-white">
                      {unread.data}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            {tab === "reader" && <Reader />}
            {tab === "publish" && (
              <div className="space-y-6">
                <Composer />
                <Items />
              </div>
            )}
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
