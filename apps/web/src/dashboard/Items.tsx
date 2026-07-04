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
    <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
        <h2 className="font-medium">Recent items</h2>
      </header>
      {rows.length === 0 && (
        <p className="px-5 py-8 text-center text-sm text-zinc-400">No items yet.</p>
      )}
      <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {rows.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-4 px-5 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm">
                {item.title ?? `(${item.verb} via ${item.service})`}
              </p>
              <p className="text-xs text-zinc-500">
                {item.service} · {new Date(item.publishedAt).toISOString().slice(0, 10)}
                {item.visibility !== "public" && " · hidden"}
                {item.federatedAt && " · federated ✓"}
              </p>
            </div>
            <div className="flex shrink-0 gap-2 text-xs">
              <button
                type="button"
                className="rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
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
                className="rounded border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
                onClick={() => {
                  if (confirm("Delete this item? Followers will receive a retraction.")) {
                    patch.mutate({ id: item.id, action: "delete" });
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
  );
}
