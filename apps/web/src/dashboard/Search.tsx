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

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-base dark:border-zinc-700 dark:bg-zinc-950";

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
    <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="space-y-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
        <input
          // biome-ignore lint/a11y/noAutofocus: search is the sole purpose of this view
          autoFocus
          className={inputClass}
          placeholder="Search your reader and posts…"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          autoCapitalize="none"
        />
        <div className="flex gap-1 text-xs">
          {(["all", "reader", "posts"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={`rounded-full border px-3 py-1 ${
                scope === s
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-300 dark:border-zinc-700"
              }`}
            >
              {s === "all" ? "Everything" : s === "reader" ? "Reader" : "My posts"}
            </button>
          ))}
        </div>
      </div>

      {q.length >= 2 && results.length === 0 && !search.isFetching && (
        <p className="px-5 py-10 text-center text-sm text-zinc-400">No matches for “{q}”.</p>
      )}
      {q.length < 2 && (
        <p className="px-5 py-10 text-center text-sm text-zinc-400">
          Type to search everything you've read and posted.
        </p>
      )}

      <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {results.map((hit) => (
          <li key={`${hit.kind}-${hit.id}`} className="px-5 py-3">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span
                className={`rounded-full px-1.5 py-0.5 ${
                  hit.kind === "post"
                    ? "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
                    : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800"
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
          </li>
        ))}
      </ul>
    </section>
  );
}
