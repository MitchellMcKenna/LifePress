import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "./api.ts";
import { ReaderCard, type ReaderItem, sourceLabel } from "./ReaderCard.tsx";

interface Author {
  id: string;
  name: string | null;
  handle: string | null;
  avatarUrl: string | null;
  url: string | null;
  source: string;
  state: string;
  following: boolean;
}

const AVA_COLORS = ["#7c5cff", "#0ea5e9", "#f59e0b", "#10b981", "#ec4899", "#64748b", "#8b5cf6"];
function avaColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVA_COLORS[h % AVA_COLORS.length] ?? "#64748b";
}

/** One subscription's page: its profile header, an unfollow control, and its
 * items. Reached by tapping an author's name/avatar (#/author/<key>). The key
 * is the same id the /following list uses (uuid for AP, rss_<connId> for RSS),
 * so the unfollow reuses DELETE /following/:id unchanged. */
export function ReaderAuthorPage({ authorKey, onBack }: { authorKey: string; onBack: () => void }) {
  const queryClient = useQueryClient();
  const [pages, setPages] = useState<ReaderItem[][]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [confirmUnfollow, setConfirmUnfollow] = useState(false);

  const query = useQuery({
    queryKey: ["reader-author", authorKey],
    queryFn: async () => {
      const res = await api.reader.author[":key"].$get({ param: { key: authorKey }, query: {} });
      if (!res.ok) throw new Error("not found");
      const data = (await res.json()) as {
        author: Author;
        items: ReaderItem[];
        nextCursor: string | null;
      };
      setPages([]);
      setCursor(data.nextCursor);
      return data;
    },
    retry: 1,
  });

  const loadMore = useMutation({
    mutationFn: async () => {
      if (!cursor) return null;
      const res = await api.reader.author[":key"].$get({
        param: { key: authorKey },
        query: { before: cursor },
      });
      return (await res.json()) as { items: ReaderItem[]; nextCursor: string | null };
    },
    onSuccess: (data) => {
      if (data) {
        setPages((p) => [...p, data.items]);
        setCursor(data.nextCursor);
      }
    },
  });

  const unfollow = useMutation({
    mutationFn: async () => {
      const res = await api.following[":id"].$delete({ param: { id: authorKey } });
      if (!res.ok) throw new Error("failed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reader"] });
      queryClient.invalidateQueries({ queryKey: ["following"] });
      queryClient.invalidateQueries({ queryKey: ["reader-unread"] });
      onBack();
    },
  });

  const author = query.data?.author;
  const items: ReaderItem[] = [...(query.data?.items ?? []), ...pages.flat()];
  const name = author?.name ?? author?.handle ?? "This source";

  return (
    <div>
      <button type="button" onClick={onBack} className="lp-ghost mb-3 px-1">
        ← Back to feed
      </button>

      {query.isLoading && <p className="lp-panel lp-panel-body text-center lp-label">Loading…</p>}
      {query.isError && (
        <p className="lp-panel lp-panel-body text-center lp-label">
          This source is gone (unfollowed or from another account).
        </p>
      )}

      {author && (
        <>
          <div className="lp-author-hd lp-panel">
            {author.avatarUrl ? (
              <img src={author.avatarUrl} alt="" className="lp-author-ava" />
            ) : (
              <span className="lp-author-ava" style={{ background: avaColor(name) }}>
                {name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="lp-author-meta">
              <b>{name}</b>
              {author.handle && <span>{author.handle}</span>}
              <span className="lp-src mt-1 self-start">{sourceLabel(author.source)}</span>
            </div>
            <div className="lp-author-acts">
              {author.url && (
                <a href={author.url} target="_blank" rel="noreferrer" className="lp-btn line sm">
                  Open ↗
                </a>
              )}
              {confirmUnfollow ? (
                <>
                  <button
                    type="button"
                    className="lp-btn danger sm"
                    disabled={unfollow.isPending}
                    onClick={() => unfollow.mutate()}
                  >
                    {unfollow.isPending ? "Unfollowing…" : "Confirm unfollow"}
                  </button>
                  <button
                    type="button"
                    className="lp-ghost"
                    onClick={() => setConfirmUnfollow(false)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="lp-btn line sm"
                  onClick={() => setConfirmUnfollow(true)}
                >
                  Unfollow
                </button>
              )}
            </div>
          </div>
          {unfollow.isError && (
            <p className="lp-label mb-3 text-[color:var(--lp-danger)]">
              Couldn't unfollow — try again.
            </p>
          )}

          {items.length === 0 && (
            <p className="lp-panel lp-panel-body text-center lp-label">
              No items from this source yet.
            </p>
          )}
          {items.map((item) => (
            <ReaderCard key={item.id} item={item} navigable />
          ))}

          {cursor && (
            <div className="py-2 text-center">
              <button
                type="button"
                disabled={loadMore.isPending}
                onClick={() => loadMore.mutate()}
                className="lp-btn line"
              >
                {loadMore.isPending ? "Loading…" : "Load older"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
