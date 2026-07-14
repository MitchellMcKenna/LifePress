import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api.ts";

export function Items() {
  const queryClient = useQueryClient();
  const itemsQuery = useQuery({
    queryKey: ["items"],
    queryFn: async () => (await api.items.$get()).json(),
    refetchInterval: 30_000,
  });
  const patch = useMutation({
    mutationFn: async (vars: { id: number; action: "hide" | "unhide" | "delete" }) =>
      api.items[":id"].$patch({ param: { id: String(vars.id) }, json: { action: vars.action } }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["items"] }),
  });

  const rows = (itemsQuery.data?.items ?? []).filter((i) => !i.deletedAt);

  return (
    <section className="lp-panel">
      <header className="lp-panel-head">
        <b className="lp-title">Recent items</b>
        <span className="lp-label">Timeline shows public items only</span>
      </header>
      {rows.length === 0 && <p className="lp-panel-body text-center lp-label">No items yet.</p>}
      <div className="lp-divide">
        {rows.map((item) => (
          <div key={item.id} className={`lp-itemrow ${item.visibility !== "public" ? "dim" : ""}`}>
            <div className="lp-min">
              <p className="lp-t">{item.title ?? `(${item.verb} via ${item.service})`}</p>
              <p className="lp-m">
                {item.service} · {new Date(item.publishedAt).toISOString().slice(0, 10)}
                {item.visibility !== "public" && " · hidden"}
                {item.federatedAt && (
                  <>
                    {" · federated "}
                    <span className="ok">✓</span>
                  </>
                )}
              </p>
            </div>
            <div className="lp-ops">
              <button
                type="button"
                className="lp-op"
                onClick={() =>
                  patch.mutate({
                    id: item.id,
                    action: item.visibility === "public" ? "hide" : "unhide",
                  })
                }
              >
                {item.visibility === "public" ? "Hide" : "Unhide"}
              </button>
              <button
                type="button"
                className="lp-op del"
                onClick={() => {
                  if (confirm("Delete this item? Followers will receive a retraction.")) {
                    patch.mutate({ id: item.id, action: "delete" });
                  }
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
