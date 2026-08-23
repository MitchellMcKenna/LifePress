import { type UseQueryResult, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api } from "./api.ts";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  paused: "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  error: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  reauth_required: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};

interface SetupField {
  key: string;
  label: string;
  placeholder?: string;
  secret?: boolean;
  required?: boolean;
}
interface ServiceInfo {
  service: string;
  displayName: string;
  auth: string;
  connectable: boolean;
  setup: { fields: SetupField[]; help?: string; helpUrl?: string };
}
interface ConnectionRow {
  id: string;
  service: string;
  displayName: string | null;
  config: Record<string, unknown>;
  destination: string;
  flows: string[] | null;
  hasCredential: boolean;
  canPublish: boolean;
  status: string;
  lastPolledAt: string | null;
  nextPollAt: string | null;
  errorCount: number;
  lastError: string | null;
}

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

const inputClass = "lp-input";

/** Optional per-source title filter. Collapsed unless one is already set. */
function TitleFilter({
  value,
  onChange,
  connectionId,
}: {
  value: string;
  onChange: (v: string) => void;
  /** Existing connections can preview against their own stored items. */
  connectionId?: string;
}) {
  const [open, setOpen] = useState(!!value);
  // Typing a regex goes through invalid states ("Most (") — settle before
  // asking the server what it would keep.
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setSettled(value), 350);
    return () => clearTimeout(t);
  }, [value]);

  const preview = useQuery({
    queryKey: ["filter-preview", connectionId, settled],
    enabled: open && !!connectionId,
    queryFn: async () => {
      const res = await api.connections[":id"]["filter-preview"].$get({
        param: { id: connectionId as string },
        query: { pattern: settled },
      });
      if (!res.ok) throw new Error("preview failed");
      return res.json();
    },
    retry: false,
  });

  return (
    <div className="text-xs">
      <button type="button" onClick={() => setOpen(!open)} className="lp-ghost underline">
        {open ? "\u25be Hide title filter" : "\u25b8 Add a title filter"}
      </button>
      {open && (
        <div className="mt-2">
          <input
            className={inputClass}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Keep titles matching this regex, e.g. Most (Pirated|Torrented) Movies"
          />
          <p className="mt-1 text-[color:var(--lp-muted)]">
            Case-insensitive. Blank keeps every entry.
          </p>
          {connectionId && <FilterPreview query={preview} pattern={settled} />}
        </div>
      )}
    </div>
  );
}

/** Shows which of a feed's recent stored items the current pattern would keep. */
function FilterPreview({
  query,
  pattern,
}: {
  query: UseQueryResult<{
    total: number;
    matched: number;
    items: { title: string | null; matched: boolean }[];
  }>;
  pattern: string;
}) {
  if (query.isError) return <p className="mt-2 text-red-500">Not a valid pattern yet.</p>;
  const data = query.data;
  if (!data) return <p className="mt-2 text-[color:var(--lp-muted)]">Checking recent items…</p>;
  if (data.total === 0) {
    return (
      <p className="mt-2 text-[color:var(--lp-muted)]">
        No items stored from this feed yet, so there is nothing to preview.
      </p>
    );
  }
  const kept = data.items.filter((i) => i.matched);
  return (
    <div className="mt-2 rounded-lg bg-[color:var(--lp-panel2)] p-2">
      <p className="text-[color:var(--lp-muted)]">
        {pattern ? (
          <>
            Would keep <b>{data.matched}</b> of the last {data.total} items
          </>
        ) : (
          <>Keeping all {data.total} recent items</>
        )}
      </p>
      {pattern && data.matched === 0 && (
        <p className="mt-1 text-amber-500">Nothing matches — this filter would drop everything.</p>
      )}
      <ul className="mt-1 space-y-0.5">
        {kept.slice(0, 8).map((i, n) => (
          <li key={`${n}-${i.title ?? ""}`} className="truncate">
            {i.title ?? "(untitled)"}
          </li>
        ))}
      </ul>
      {kept.length > 8 && (
        <p className="mt-1 text-[color:var(--lp-muted)]">and {kept.length - 8} more</p>
      )}
    </div>
  );
}

/** Collapsible "How to set this up" help block. */
function SetupHelp({ help, helpUrl }: { help?: string | undefined; helpUrl?: string | undefined }) {
  const [open, setOpen] = useState(false);
  if (!help) return null;
  return (
    <div className="text-xs">
      <button type="button" onClick={() => setOpen(!open)} className="lp-ghost underline">
        {open ? "▾ Hide setup help" : "▸ How to set this up"}
      </button>
      {open && (
        <div className="mt-2 whitespace-pre-line rounded-lg bg-[color:var(--lp-panel2)] p-3 text-[color:var(--lp-muted)]">
          {help}
          {helpUrl && (
            <div className="mt-1">
              <a className="underline" href={helpUrl} target="_blank" rel="noreferrer">
                Learn more →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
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
  const [editingId, setEditingId] = useState<string | null>(null);

  const rows = (connectionsQuery.data?.connections ?? []) as ConnectionRow[];
  const services = (servicesQuery.data?.services ?? []) as ServiceInfo[];

  return (
    <section className="lp-panel">
      <header className="lp-panel-head">
        <b className="lp-title">Connections</b>
        <button type="button" onClick={() => setAdding(!adding)} className="lp-btn sm">
          {adding ? "Close" : "+ Add"}
        </button>
      </header>

      {adding && (
        <AddConnection
          services={services}
          onAdded={() => {
            setAdding(false);
            invalidate();
          }}
        />
      )}

      {rows.length === 0 && !connectionsQuery.isLoading && (
        <p className="lp-panel-body text-center lp-label">
          No connections yet — add your first source above.
        </p>
      )}

      <div className="lp-divide">
        {rows.map((row) => (
          <div key={row.id} className="px-4 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {row.service === "rss" ? (
                    // Feed title opens that feed's own page (#/author/rss_<connId>),
                    // the same route ReaderCard's author button uses.
                    <button
                      type="button"
                      className="font-medium underline decoration-dotted underline-offset-2"
                      title={`View items from ${row.displayName ?? row.service}`}
                      onClick={() => {
                        window.location.hash = `#/author/rss_${row.id}`;
                      }}
                    >
                      {row.displayName ?? row.service}
                    </button>
                  ) : (
                    <span className="font-medium">{row.displayName ?? row.service}</span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${STATUS_STYLES[row.status] ?? ""}`}
                  >
                    {row.status}
                  </span>
                  {(row.flows ?? [row.destination]).includes("reader") && (
                    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                      reader
                    </span>
                  )}
                  {(row.flows ?? [row.destination]).includes("timeline") &&
                    (row.service === "mastodon" || row.service === "bluesky") && (
                      <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
                        timeline
                      </span>
                    )}
                  {row.canPublish && (
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
                      crosspost
                    </span>
                  )}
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
              <div className="lp-ops">
                <button
                  type="button"
                  className="lp-op"
                  onClick={() => setEditingId(editingId === row.id ? null : row.id)}
                >
                  {editingId === row.id ? "Close" : "Edit"}
                </button>
                <button
                  type="button"
                  className="lp-op"
                  onClick={() => patch.mutate({ id: row.id, action: "poll-now" })}
                >
                  Poll now
                </button>
                <button
                  type="button"
                  className="lp-op"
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
                  className="lp-op del"
                  onClick={() => {
                    if (confirm(`Delete ${row.displayName ?? row.service}? Items are kept.`)) {
                      remove.mutate(row.id);
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
            {editingId === row.id && (
              <EditConnection
                row={row}
                service={services.find((s) => s.service === row.service)}
                onDone={() => {
                  setEditingId(null);
                  invalidate();
                }}
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/** Services that can feed the private Reader instead of the public timeline */
const READER_CAPABLE = new Set(["rss", "mastodon", "bluesky"]);
const SOCIAL = new Set(["mastodon", "bluesky"]);

function AddConnection({ services, onAdded }: { services: ServiceInfo[]; onAdded: () => void }) {
  const [service, setService] = useState(services[0]?.service ?? "rss");
  const [values, setValues] = useState<Record<string, string>>({});
  const [displayName, setDisplayName] = useState("");
  // rss: single destination radio; social: independent flow checkboxes
  const [destination, setDestination] = useState<"timeline" | "reader">("timeline");
  const [flowTimeline, setFlowTimeline] = useState(true);
  const [flowReader, setFlowReader] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = services.find((s) => s.service === service);
  const fields = selected?.setup.fields ?? [];
  const [titleRegex, setTitleRegex] = useState("");
  const social = SOCIAL.has(service);

  const add = useMutation({
    mutationFn: async () => {
      const config: Record<string, string> = {};
      let accessToken: string | undefined;
      for (const f of fields) {
        const v = values[f.key] ?? "";
        if (v === "") continue;
        if (f.secret) accessToken = v;
        else config[f.key] = v;
      }
      const flows = social
        ? [...(flowTimeline ? ["timeline"] : []), ...(flowReader ? ["reader"] : [])]
        : undefined;
      if (social && flows && flows.length === 0) throw new Error("pick at least one option");
      const pattern = titleRegex.trim();
      const res = await api.connections.$post({
        json: {
          service,
          ...(displayName ? { displayName } : {}),
          ...(accessToken ? { accessToken } : {}),
          ...(social
            ? { flows: flows as ("timeline" | "reader")[] }
            : { destination: READER_CAPABLE.has(service) ? destination : "timeline" }),
          config: pattern ? { ...config, filters: { title_regex: pattern } } : config,
        },
      });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "failed");
    },
    onSuccess: onAdded,
    onError: (err) => setError(err.message),
  });

  return (
    <div className="space-y-3 border-b border-[color:var(--lp-line)] bg-[color:var(--lp-bg)] px-4 py-4">
      <div className="flex flex-wrap gap-2">
        {services.map((s) => (
          <button
            key={s.service}
            type="button"
            disabled={!s.connectable}
            onClick={() => {
              setService(s.service);
              setValues({});
              setError(null);
            }}
            title={s.connectable ? "" : "Not configured on this instance"}
            className={`lp-chip disabled:opacity-40 ${service === s.service ? "solid" : ""}`}
          >
            {s.displayName}
          </button>
        ))}
      </div>

      {selected && <SetupHelp help={selected.setup.help} helpUrl={selected.setup.helpUrl} />}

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
              className={inputClass}
              type={f.secret ? "password" : "text"}
              placeholder={f.placeholder ?? f.label}
              aria-label={f.label}
              value={values[f.key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              required={f.required}
            />
          ))}
          <input
            className={inputClass}
            placeholder="Label (optional)"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
          {social && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                What should this {service} connection do? (pick one or both)
              </p>
              <div className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={flowTimeline}
                    onChange={(e) => setFlowTimeline(e.target.checked)}
                  />
                  Add my {service} posts to my public timeline
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={flowReader}
                    onChange={(e) => setFlowReader(e.target.checked)}
                  />
                  Read my home feed privately (Reader)
                </label>
              </div>
              <p className="text-xs text-zinc-500">
                Both pull {service} → LifePress. Posting LifePress → {service} (crossposting) is
                separate: set it per-post in the composer.
              </p>
            </div>
          )}
          {service === "rss" && (
            <div className="flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-400">
              <label className="flex items-center gap-1.5">
                <input
                  type="radio"
                  name="destination"
                  checked={destination === "timeline"}
                  onChange={() => setDestination("timeline")}
                />
                Add to my public timeline
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="radio"
                  name="destination"
                  checked={destination === "reader"}
                  onChange={() => setDestination("reader")}
                />
                Read privately (Reader)
              </label>
            </div>
          )}
          {error && <p className="text-sm text-[color:var(--lp-danger)]">{error}</p>}
          <TitleFilter value={titleRegex} onChange={setTitleRegex} />
          <button type="submit" disabled={add.isPending} className="lp-btn sm">
            Add connection
          </button>
        </form>
      )}
    </div>
  );
}

function EditConnection({
  row,
  service,
  onDone,
}: {
  row: ConnectionRow;
  service: ServiceInfo | undefined;
  onDone: () => void;
}) {
  const fields = service?.setup.fields ?? [];
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of fields) {
      if (!f.secret) init[f.key] = String((row.config as Record<string, unknown>)[f.key] ?? "");
    }
    return init;
  });
  const [titleRegex, setTitleRegex] = useState(() =>
    String(
      ((row.config as Record<string, unknown>).filters as Record<string, unknown> | undefined)
        ?.title_regex ?? "",
    ),
  );
  const social = row.service === "mastodon" || row.service === "bluesky";
  const readerCapable = READER_CAPABLE.has(row.service);
  const currentFlows = row.flows ?? [row.destination];
  const [displayName, setDisplayName] = useState(row.displayName ?? "");
  const [destination, setDestination] = useState<"timeline" | "reader">(
    row.destination === "reader" ? "reader" : "timeline",
  );
  const [flowTimeline, setFlowTimeline] = useState(currentFlows.includes("timeline"));
  const [flowReader, setFlowReader] = useState(currentFlows.includes("reader"));
  const [error, setError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: async () => {
      const config: Record<string, string> = {};
      let accessToken: string | undefined;
      for (const f of fields) {
        const v = values[f.key];
        if (v === undefined) continue;
        if (f.secret) {
          if (v !== "") accessToken = v; // only set token if the user typed one
        } else config[f.key] = v;
      }
      const flows = social
        ? [...(flowTimeline ? ["timeline"] : []), ...(flowReader ? ["reader"] : [])]
        : undefined;
      if (social && flows && flows.length === 0) throw new Error("pick at least one option");
      const res = await api.connections[":id"].$patch({
        param: { id: row.id },
        json: {
          displayName: displayName || row.service,
          config: { ...config, filters: { title_regex: titleRegex.trim() } },
          ...(accessToken ? { accessToken } : {}),
          ...(social
            ? { flows: flows as ("timeline" | "reader")[] }
            : readerCapable
              ? { destination }
              : {}),
        },
      });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "failed");
    },
    onSuccess: onDone,
    onError: (err) => setError(err.message),
  });

  return (
    <form
      className="mt-3 space-y-2 rounded-lg bg-[color:var(--lp-bg)] p-3"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        save.mutate();
      }}
    >
      {service && <SetupHelp help={service.setup.help} helpUrl={service.setup.helpUrl} />}
      <input
        className={inputClass}
        placeholder="Label"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
      />
      {fields.map((f) => (
        <input
          key={f.key}
          className={inputClass}
          type={f.secret ? "password" : "text"}
          placeholder={
            f.secret && row.hasCredential
              ? "•••••• (leave blank to keep current)"
              : (f.placeholder ?? f.label)
          }
          aria-label={f.label}
          value={values[f.key] ?? ""}
          onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
        />
      ))}
      {social && (
        <div className="space-y-1">
          <div className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={flowTimeline}
                onChange={(e) => setFlowTimeline(e.target.checked)}
              />
              Add my {row.service} posts to my public timeline
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={flowReader}
                onChange={(e) => setFlowReader(e.target.checked)}
              />
              Read my home feed privately (Reader)
            </label>
          </div>
          <p className="text-xs text-zinc-500">
            Pick one or both. Crossposting (LifePress → {row.service}) is separate: set it per-post
            in the composer.
          </p>
          {flowReader && !row.hasCredential && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Add the {row.service === "mastodon" ? "access token (read scope)" : "app password"}{" "}
              above to read your home feed.
            </p>
          )}
        </div>
      )}
      {readerCapable && !social && (
        <div className="flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-400">
          <label className="flex items-center gap-1.5">
            <input
              type="radio"
              name={`dest-${row.id}`}
              checked={destination === "timeline"}
              onChange={() => setDestination("timeline")}
            />
            Add to my public timeline
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="radio"
              name={`dest-${row.id}`}
              checked={destination === "reader"}
              onChange={() => setDestination("reader")}
            />
            Read privately (Reader)
          </label>
        </div>
      )}
      {error && <p className="text-sm text-[color:var(--lp-danger)]">{error}</p>}
      <TitleFilter value={titleRegex} onChange={setTitleRegex} connectionId={row.id} />
      <button type="submit" disabled={save.isPending} className="lp-btn sm">
        Save
      </button>
    </form>
  );
}
