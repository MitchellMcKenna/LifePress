import { useQuery } from "@tanstack/react-query";
import { type ComponentType, useEffect, useState } from "react";
import { api, authClient } from "./api.ts";
import { Connections } from "./Connections.tsx";
import { InstancePicker } from "./InstancePicker.tsx";
import { Items } from "./Items.tsx";
import { Bell, Home, Pen, Plus, Rss, Search as SearchIcon, Sliders } from "./icons.tsx";
import { Login } from "./Login.tsx";
import { Notifications } from "./Notifications.tsx";
import { getInstanceUrl, isNative, isStandalone, setToken } from "./native.ts";
import { Reader } from "./Reader.tsx";
import { ReaderAuthorPage } from "./ReaderAuthorPage.tsx";
import { ReaderItemPage } from "./ReaderItemPage.tsx";
import { Search } from "./Search.tsx";
import { Settings } from "./Settings.tsx";

type Tab = "home" | "notifications" | "posts" | "connections" | "settings" | "search";

const TABS: Array<{
  id: Tab;
  label: string;
  short: string;
  Icon: ComponentType<{ size?: number }>;
}> = [
  { id: "home", label: "Home", short: "Home", Icon: Home },
  { id: "notifications", label: "Alerts", short: "Alerts", Icon: Bell },
  { id: "posts", label: "Posts", short: "Posts", Icon: Pen },
  { id: "connections", label: "Connections", short: "Sources", Icon: Rss },
];

const VALID_TABS = new Set<string>([
  "home",
  "notifications",
  "posts",
  "connections",
  "settings",
  "search",
]);

/** #/item/<id> (notification deep link) and #/author/<key> (a subscription's
 * page) are sub-routes of Home; everything else is a tab. */
function parseHash(): { tab: Tab; itemId: number | null; authorKey: string | null } {
  const h = window.location.hash.replace(/^#\/?/, "");
  const item = h.match(/^item\/(\d+)$/);
  if (item) return { tab: "home", itemId: Number(item[1]), authorKey: null };
  const author = h.match(/^author\/(.+)$/);
  if (author) return { tab: "home", itemId: null, authorKey: decodeURIComponent(author[1] ?? "") };
  return { tab: (VALID_TABS.has(h) ? h : "home") as Tab, itemId: null, authorKey: null };
}

/** Route state backed by location.hash so back-swipe/deep links work. */
function useRouteState(): [Tab, number | null, string | null, (t: Tab) => void] {
  const [route, setRoute] = useState(parseHash);
  useEffect(() => {
    const onPop = () => setRoute(parseHash());
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onPop);
    };
  }, []);
  const setTab = (t: Tab) => {
    if (t !== route.tab || route.itemId != null || route.authorKey != null) {
      window.history.pushState(null, "", `#/${t}`);
    }
    setRoute({ tab: t, itemId: null, authorKey: null });
  };
  return [route.tab, route.itemId, route.authorKey, setTab];
}

export function App() {
  const [tab, itemId, authorKey, setTab] = useRouteState();
  // Native: gated on a chosen instance. InstancePicker reloads after saving one,
  // so this is derived (no setter) — the reload re-reads it as true.
  const instanceReady = !isNative() || !!getInstanceUrl();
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

  // Bottom-bar FAB → jump home and open the composer via the existing
  // pending-share mechanism (Reader opens the composer when this key is set).
  const openComposer = () => {
    sessionStorage.setItem("lifepress.pendingShare", "{}");
    setTab("home");
    window.dispatchEvent(new Event("lifepress:share"));
  };

  if (!instanceReady) {
    return (
      <div className="lp-app">
        <InstancePicker />
      </div>
    );
  }

  if (session.isLoading) {
    return (
      <div className="lp-app grid min-h-screen place-items-center text-[color:var(--lp-muted)]">
        Loading…
      </div>
    );
  }

  return (
    <div className="lp-app">
      <div
        className={`lp-wrap px-5 ${standalone ? "pt-[max(1.25rem,env(safe-area-inset-top))]" : ""} ${
          session.data ? "pb-24 sm:pb-16" : "pb-16"
        }`}
      >
        <header className="lp-topbar">
          <div className="lp-brand">LifePress</div>
          {session.data && (
            <div className="lp-topright">
              <button
                type="button"
                aria-label="Search"
                className="lp-iconbtn"
                onClick={() => setTab("search")}
              >
                <SearchIcon />
              </button>
              <button
                type="button"
                aria-label="Settings"
                className="lp-iconbtn"
                onClick={() => setTab("settings")}
              >
                <Sliders />
              </button>
              <button
                type="button"
                className="lp-signout"
                onClick={async () => {
                  await authClient.signOut();
                  setToken(null);
                  session.refetch();
                }}
              >
                Sign out
              </button>
              <span className="lp-me">ME</span>
            </div>
          )}
        </header>

        {session.data ? (
          <>
            {/* Top segmented tabs: desktop/tablet only */}
            <nav className="lp-tabs">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`lp-tab ${tab === t.id ? "on" : ""}`}
                >
                  {t.short}
                  {badge(t.id) > 0 && <span className="lp-badge">{badge(t.id)}</span>}
                </button>
              ))}
            </nav>

            {tab === "home" &&
              (authorKey != null ? (
                <ReaderAuthorPage authorKey={authorKey} onBack={() => setTab("home")} />
              ) : itemId != null ? (
                <ReaderItemPage id={itemId} onBack={() => setTab("home")} />
              ) : (
                <Reader />
              ))}
            {tab === "notifications" && <Notifications />}
            {tab === "posts" && <Items />}
            {tab === "connections" && <Connections />}
            {tab === "settings" && <Settings />}
            {tab === "search" && <Search />}

            {/* Bottom tab bar + FAB: phones (app-feel; safe-area padded) */}
            <nav className="lp-tabbar">
              <div className="lp-tabbar-inner">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`lp-tb ${tab === t.id ? "on" : ""}`}
                  >
                    <t.Icon size={21} />
                    <span>{t.short}</span>
                    {badge(t.id) > 0 && <span className="lp-tbdg">{badge(t.id)}</span>}
                  </button>
                ))}
              </div>
            </nav>
            <button type="button" aria-label="Compose" className="lp-fab" onClick={openComposer}>
              <Plus size={22} />
            </button>
            {standalone && <div className="lp-homeind" />}
          </>
        ) : (
          <Login onAuthed={() => session.refetch()} />
        )}
      </div>
    </div>
  );
}
