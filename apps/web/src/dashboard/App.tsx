import { useQuery } from "@tanstack/react-query";
import { authClient } from "./api.ts";
import { Composer } from "./Composer.tsx";
import { Connections } from "./Connections.tsx";
import { Items } from "./Items.tsx";
import { Login } from "./Login.tsx";
import { Settings } from "./Settings.tsx";

export function App() {
  const session = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const { data } = await authClient.getSession();
      return data;
    },
  });

  if (session.isLoading) {
    return <div className="grid min-h-screen place-items-center text-zinc-400">Loading…</div>;
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="mb-8 flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">
            LifePress <span className="font-normal text-zinc-400">dashboard</span>
          </h1>
          {session.data && (
            <button
              type="button"
              className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              onClick={async () => {
                await authClient.signOut();
                session.refetch();
              }}
            >
              Sign out
            </button>
          )}
        </header>
        {session.data ? (
          <div className="space-y-6">
            <Composer />
            <Connections />
            <Items />
            <Settings />
          </div>
        ) : (
          <Login onAuthed={() => session.refetch()} />
        )}
      </div>
    </div>
  );
}
