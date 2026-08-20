import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { api } from "./api.ts";
import { type ReaderItem, ReaderCard } from "./ReaderCard.tsx";

/** Single reader item, reached from a notification tap (#/item/<id>).
 * Independent of the feed's pagination/filters, so the deep link always
 * lands even when the article isn't on the feed's first page. */
export function ReaderItemPage({ id, onBack }: { id: number; onBack: () => void }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["reader-item", id],
    queryFn: async () => {
      const res = await api.reader[":id"].$get({ param: { id: String(id) } });
      if (!res.ok) throw new Error("not found");
      return (await res.json()) as { item: ReaderItem };
    },
    retry: 1,
  });

  // Opening the item from a notification counts as reading it.
  const item = query.data?.item;
  useEffect(() => {
    if (item && !item.readAt) {
      api.reader[":id"]
        .$patch({ param: { id: String(item.id) }, json: { action: "read" } })
        .then(() => {
          queryClient.invalidateQueries({ queryKey: ["reader"] });
          queryClient.invalidateQueries({ queryKey: ["reader-item", item.id] });
          queryClient.invalidateQueries({ queryKey: ["reader-unread"] });
        });
    }
  }, [item, queryClient]);

  return (
    <div>
      <button type="button" onClick={onBack} className="lp-ghost mb-3 px-1">
        ← Back to feed
      </button>
      {query.isLoading && <p className="lp-panel lp-panel-body text-center lp-label">Loading…</p>}
      {query.isError && (
        <p className="lp-panel lp-panel-body text-center lp-label">
          This item is gone (deleted or from another account).
        </p>
      )}
      {item && <ReaderCard item={item} />}
    </div>
  );
}
