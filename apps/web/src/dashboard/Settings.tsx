import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api } from "./api.ts";

type Featured = {
  kind: "none" | "native" | "type" | "service";
  value?: string | undefined;
  mode: "pin" | "shelf";
  freshDays: number | null;
};

const DEFAULT_FEATURED: Featured = { kind: "type", value: "Article", mode: "pin", freshDays: 30 };

/** Featured source <-> a single <select> value. */
function encodeSource(f: Featured): string {
  if (f.kind === "none") return "none";
  if (f.kind === "native") return "native";
  return `${f.kind}:${f.value}`;
}
function decodeSource(v: string, mode: "pin" | "shelf", freshDays: number | null): Featured {
  if (v === "none") return { kind: "none", mode, freshDays: null };
  if (v === "native") return { kind: "native", mode, freshDays };
  const [kind, value] = v.split(":");
  return { kind: kind as "type" | "service", value, mode, freshDays };
}

export function Settings() {
  const queryClient = useQueryClient();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await api.me.$get()).json(),
  });

  const setTheme = useMutation({
    mutationFn: async (theme: string) => api.me.$patch({ json: { theme } }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
  });

  const themes = me.data?.themes ?? [];
  const current =
    ((me.data?.user?.settings as { theme?: string } | undefined)?.theme ?? "system") || "system";
  const username = me.data?.user?.username;
  const savedDomain = (me.data?.user as { domain?: string | null } | undefined)?.domain ?? "";
  const publicHost = (me.data as { publicHost?: string } | undefined)?.publicHost ?? "lifepress.me";

  const [domain, setDomain] = useState("");
  const [domainErr, setDomainErr] = useState<string | null>(null);
  useEffect(() => setDomain(savedDomain), [savedDomain]);

  const saveDomain = useMutation({
    mutationFn: async (value: string) => {
      const res = await api.me.$patch({ json: { domain: value } });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "failed");
    },
    onSuccess: () => {
      setDomainErr(null);
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (e) => setDomainErr(e.message),
  });

  // --- Featured & timeline presentation ---
  const settings = (me.data?.user?.settings ?? {}) as {
    featured?: Featured;
    grouping?: boolean;
  };
  const services = (me.data as { services?: string[] } | undefined)?.services ?? [];
  const savedFeatured = settings.featured ?? DEFAULT_FEATURED;
  const savedGrouping = settings.grouping !== false;
  const savedSource = encodeSource(savedFeatured);
  const savedMode = savedFeatured.mode ?? "pin";
  const savedFreshDays = savedFeatured.freshDays;

  const [grouping, setGrouping] = useState(true);
  const [source, setSource] = useState("type:Article");
  const [mode, setMode] = useState<"pin" | "shelf">("pin");
  const [freshDays, setFreshDays] = useState<number | null>(30);
  useEffect(() => setGrouping(savedGrouping), [savedGrouping]);
  useEffect(() => setSource(savedSource), [savedSource]);
  useEffect(() => setMode(savedMode), [savedMode]);
  useEffect(() => setFreshDays(savedFreshDays), [savedFreshDays]);

  const savePresentation = useMutation({
    mutationFn: async () =>
      api.me.$patch({ json: { grouping, featured: decodeSource(source, mode, freshDays) } }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
  });
  const presentationDirty =
    grouping !== savedGrouping ||
    source !== savedSource ||
    mode !== savedMode ||
    freshDays !== savedFreshDays;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <header className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
          <h2 className="font-medium">Theme</h2>
          {username && (
            <a
              className="text-sm text-zinc-500 underline hover:text-zinc-900 dark:hover:text-zinc-100"
              href={`/@${username}`}
              target="_blank"
              rel="noreferrer"
            >
              View my page →
            </a>
          )}
        </header>
        <div className="flex flex-wrap gap-2 px-5 py-4">
          {themes.map((t) => (
            <button
              key={t.slug}
              type="button"
              disabled={setTheme.isPending}
              onClick={() => setTheme.mutate(t.slug)}
              className={`rounded-full border px-4 py-1.5 text-sm ${
                current === t.slug
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-300 dark:border-zinc-700"
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <header className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
          <h2 className="font-medium">Custom domain</h2>
        </header>
        <div className="space-y-3 px-5 py-4">
          <p className="text-sm text-zinc-500">
            Serve your public page on your own domain. Point its DNS (A record) at this instance,
            then set it here. Your fediverse handle stays{" "}
            <span className="font-mono">
              @{username}@{publicHost}
            </span>{" "}
            — the custom domain is a vanity front with a canonical link back.
          </p>
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              saveDomain.mutate(domain);
            }}
          >
            <input
              className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              placeholder="yourdomain.com"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
            />
            <button
              type="submit"
              disabled={saveDomain.isPending || domain === savedDomain}
              className="shrink-0 rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              Save
            </button>
            {savedDomain && (
              <button
                type="button"
                onClick={() => saveDomain.mutate("")}
                className="shrink-0 rounded-md border border-red-200 px-3 py-2 text-sm text-red-600 dark:border-red-900"
              >
                Remove
              </button>
            )}
          </form>
          {domainErr && <p className="text-sm text-red-500">{domainErr}</p>}
          {savedDomain && !domainErr && (
            <p className="text-sm text-emerald-600">
              Live at{" "}
              <a
                className="underline"
                href={`https://${savedDomain}`}
                target="_blank"
                rel="noreferrer"
              >
                {savedDomain}
              </a>{" "}
              (once DNS + TLS are set up on the instance).
            </p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <header className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
          <h2 className="font-medium">Timeline</h2>
        </header>
        <div className="space-y-5 px-5 py-4">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1"
              checked={grouping}
              onChange={(e) => setGrouping(e.target.checked)}
            />
            <span>
              <span className="text-sm font-medium">Group bursts</span>
              <span className="block text-sm text-zinc-500">
                Fold runs of the same source on one day (10 commits, a batch of tweets) into one
                expandable card. Photos and long-form always stay full-size.
              </span>
            </span>
          </label>

          <div className="space-y-2">
            <p className="text-sm font-medium">Featured</p>
            <p className="text-sm text-zinc-500">
              Highlight the latest from one source at the top of your page while it's fresh, either
              pinned above the stream or as a shelf (a sidebar on desktop, a carousel on mobile).
            </p>
            <div className="flex flex-wrap gap-2">
              <select
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              >
                <option value="none">Off</option>
                <option value="type:Article">My blog posts</option>
                <option value="type:Image">My photos</option>
                <option value="type:Video">My videos</option>
                <option value="native">My own posts</option>
                {services
                  .filter((s) => s !== "native")
                  .map((s) => (
                    <option key={s} value={`service:${s}`}>
                      Only: {s}
                    </option>
                  ))}
              </select>
              <select
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950"
                value={mode}
                onChange={(e) => setMode(e.target.value as "pin" | "shelf")}
                disabled={source === "none"}
              >
                <option value="pin">pinned</option>
                <option value="shelf">as a shelf</option>
              </select>
              <select
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950"
                value={freshDays === null ? "always" : String(freshDays)}
                onChange={(e) =>
                  setFreshDays(e.target.value === "always" ? null : Number(e.target.value))
                }
                disabled={source === "none"}
              >
                <option value="7">for 1 week</option>
                <option value="30">for 1 month</option>
                <option value="60">for 2 months</option>
                <option value="always">always</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => savePresentation.mutate()}
            disabled={!presentationDirty || savePresentation.isPending}
            className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Save
          </button>
        </div>
      </section>
    </div>
  );
}
