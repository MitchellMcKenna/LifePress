import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api } from "./api.ts";

interface Hit {
  id: number;
  kind: string; // reader | post
  title: string | null;
  snippet: string;
  url: string | null;
  author: string | null;
  source: string | null;
  publishedAt: string;
}

export function Search() {
  const [raw, setRaw] = useState("");
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<"all" | "reader" | "posts">("all");

  // debounce the query
  useEffect(() => {
    const t = setTimeout(() => setQ(raw.trim()), 250);
    return () => clearTimeout(t);
  }, [raw]);

  const search = useQuery({
    queryKey: ["search", q, scope],
    queryFn: async () => {
      const res = await api.search.$get({ query: { q, scope } });
      return (await res.json()).results as Hit[];
    },
    enabled: q.length >= 2,
  });

  const results = search.data ?? [];

  return (
    <section className="lp-panel">
      <div className="lp-panel-body space-y-3 border-b border-[color:var(--lp-line)]">
        <input
          // biome-ignore lint/a11y/noAutofocus: search is the sole purpose of this view
          autoFocus
          className="lp-input"
          placeholder="Search your reader and posts…"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          autoCapitalize="none"
        />
        <div className="flex flex-wrap gap-1.5">
          {(["all", "reader", "posts"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={`lp-chip ${scope === s ? "on" : ""}`}
            >
              {s === "all" ? "Everything" : s === "reader" ? "Reader" : "My posts"}
            </button>
          ))}
        </div>
      </div>

      {q.length >= 2 && results.length === 0 && !search.isFetching && (
        <p className="lp-panel-body text-center lp-label">No matches for “{q}”.</p>
      )}
      {q.length < 2 && (
        <p className="lp-panel-body text-center lp-label">
          Type to search everything you've read and posted.
        </p>
      )}

      <div className="lp-divide">
        {results.map((hit) => (
          <div key={`${hit.kind}-${hit.id}`} className="px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-[color:var(--lp-muted)]">
              <span
                className={`rounded-full px-2 py-0.5 ${
                  hit.kind === "post"
                    ? "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
                    : "bg-[color:var(--lp-panel2)] text-[color:var(--lp-muted)]"
                }`}
              >
                {hit.kind === "post" ? "your post" : (hit.source ?? "reader")}
              </span>
              {hit.author && <span>{hit.author}</span>}
            </div>
            <p className="mt-0.5 text-sm">
              {hit.url ? (
                <a href={hit.url} target="_blank" rel="noreferrer" className="hover:underline">
                  {hit.title ? <span className="font-medium">{hit.title} — </span> : null}
                  {hit.snippet}
                </a>
              ) : (
                <>
                  {hit.title ? <span className="font-medium">{hit.title} — </span> : null}
                  {hit.snippet}
                </>
              )}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
