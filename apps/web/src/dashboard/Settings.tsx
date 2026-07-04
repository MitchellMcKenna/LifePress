import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api.ts";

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

  return (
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
  );
}
