import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api.ts";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  paused: "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  error: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  reauth_required: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};

function relative(iso: string | null): string {
  if (!iso) return "never";
  const diffS = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const abs = Math.abs(diffS);
  if (abs < 90) return rtf.format(Math.round(diffS), "second");
  if (abs < 5400) return rtf.format(Math.round(diffS / 60), "minute");
  if (abs < 129600) return rtf.format(Math.round(diffS / 3600), "hour");
  return rtf.format(Math.round(diffS / 86400), "day");
}

export function Connections() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["connections"] });

  const connectionsQuery = useQuery({
    queryKey: ["connections"],
    queryFn: async () => (await api.connections.$get()).json(),
    refetchInterval: 30_000,
  });
  const servicesQuery = useQuery({
    queryKey: ["services"],
    queryFn: async () => (await api.services.$get()).json(),
  });

  const patch = useMutation({
    mutationFn: async (vars: { id: string; action: "pause" | "resume" | "poll-now" }) =>
      api.connections[":id"].$patch({ param: { id: vars.id }, json: { action: vars.action } }),
    onSettled: invalidate,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => api.connections[":id"].$delete({ param: { id } }),
    onSettled: invalidate,
  });

  const [adding, setAdding] = useState(false);

  const rows = connectionsQuery.data?.connections ?? [];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <header className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
          <h2 className="font-medium">Connections</h2>
          <button
            type="button"
            onClick={() => setAdding(!adding)}
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {adding ? "Close" : "+ Add"}
          </button>
        </header>

        {adding && (
          <AddConnection
            services={servicesQuery.data?.services ?? []}
            onAdded={() => {
              setAdding(false);
              invalidate();
            }}
          />
        )}

        {rows.length === 0 && !connectionsQuery.isLoading && (
          <p className="px-5 py-8 text-center text-sm text-zinc-400">
            No connections yet — add your first source above.
          </p>
        )}

        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {rows.map((row) => (
            <li key={row.id} className="flex items-start justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{row.displayName ?? row.service}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${STATUS_STYLES[row.status] ?? ""}`}
                  >
                    {row.status}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-zinc-500">
                  {row.service} · last poll {relative(row.lastPolledAt)} · next{" "}
                  {relative(row.nextPollAt)}
                </p>
                {row.lastError && (
                  <p className="mt-1 truncate text-xs text-red-500" title={row.lastError}>
                    {row.errorCount}× — {row.lastError}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 gap-2 text-xs">
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  onClick={() => patch.mutate({ id: row.id, action: "poll-now" })}
                >
                  Poll now
                </button>
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  onClick={() =>
                    patch.mutate({
                      id: row.id,
                      action: row.status === "paused" ? "resume" : "pause",
                    })
                  }
                >
                  {row.status === "paused" ? "Resume" : "Pause"}
                </button>
                <button
                  type="button"
                  className="rounded border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
                  onClick={() => {
                    if (confirm(`Delete ${row.displayName ?? row.service}? Items are kept.`)) {
                      remove.mutate(row.id);
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

interface ServiceInfo {
  service: string;
  displayName: string;
  auth: string;
  connectable: boolean;
}

const CONFIG_FIELDS: Record<string, Array<{ key: string; label: string; placeholder: string }>> = {
  rss: [{ key: "feed_url", label: "Feed URL", placeholder: "https://example.com/feed.xml" }],
  github: [{ key: "username", label: "GitHub username", placeholder: "octocat" }],
  mastodon: [
    { key: "instance", label: "Instance", placeholder: "mastodon.social" },
    { key: "handle", label: "Handle (without @)", placeholder: "mitch" },
  ],
  bluesky: [{ key: "handle", label: "Handle", placeholder: "mitch.bsky.social" }],
  hackernews: [{ key: "username", label: "HN username", placeholder: "pg" }],
};

const CREDENTIAL_FIELDS: Record<string, { label: string; placeholder: string }> = {
  mastodon: {
    label: "Access token (optional — enables crossposting)",
    placeholder: "Settings → Development → New application → your access token",
  },
  bluesky: {
    label: "App password (optional — enables crossposting)",
    placeholder: "Settings → App passwords",
  },
};

function AddConnection({ services, onAdded }: { services: ServiceInfo[]; onAdded: () => void }) {
  const [service, setService] = useState("rss");
  const [configValues, setConfigValues] = useState<Record<string, string>>({});
  const [displayName, setDisplayName] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [error, setError] = useState<string | null>(null);

  const selected = services.find((s) => s.service === service);
  const fields = CONFIG_FIELDS[service] ?? [];
  const credentialField = CREDENTIAL_FIELDS[service];

  const add = useMutation({
    mutationFn: async () => {
      const config = Object.fromEntries(
        fields.map((f) => [f.key, configValues[f.key] ?? ""]).filter(([, v]) => v !== ""),
      );
      const res = await api.connections.$post({
        json: {
          service,
          ...(displayName ? { displayName } : {}),
          ...(accessToken ? { accessToken } : {}),
          config,
        },
      });
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
    },
    onSuccess: onAdded,
    onError: (err) => setError(err.message),
  });

  const input =
    "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950";

  return (
    <div className="space-y-3 border-b border-zinc-100 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-950/50">
      <div className="flex flex-wrap gap-2">
        {services.map((s) => (
          <button
            key={s.service}
            type="button"
            disabled={!s.connectable}
            onClick={() => setService(s.service)}
            title={s.connectable ? "" : "Not configured on this instance"}
            className={`rounded-full border px-3 py-1 text-sm disabled:opacity-40 ${
              service === s.service
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                : "border-zinc-300 dark:border-zinc-700"
            }`}
          >
            {s.displayName}
          </button>
        ))}
      </div>

      {selected?.auth === "oauth2" ? (
        <a
          href={`/auth/connect/${service}`}
          className="inline-block rounded-md bg-orange-600 px-3 py-2 text-sm font-medium text-white hover:bg-orange-500"
        >
          Connect {selected.displayName} →
        </a>
      ) : (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            add.mutate();
          }}
        >
          {fields.map((f) => (
            <input
              key={`${service}-${f.key}`}
              className={input}
              placeholder={f.placeholder}
              aria-label={f.label}
              value={configValues[f.key] ?? ""}
              onChange={(e) => setConfigValues((v) => ({ ...v, [f.key]: e.target.value }))}
              required
            />
          ))}
          {credentialField && (
            <input
              className={input}
              type="password"
              placeholder={credentialField.label}
              title={credentialField.placeholder}
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
            />
          )}
          <input
            className={input}
            placeholder="Label (optional)"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={add.isPending}
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Add connection
          </button>
        </form>
      )}
    </div>
  );
}
