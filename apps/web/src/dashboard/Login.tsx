import { useState } from "react";
import { authClient } from "./api.ts";

export function Login({ onAuthed }: { onAuthed: () => void }) {
  const [mode, setMode] = useState<"signin" | "setup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "setup") {
        const { error } = await authClient.signUp.email({
          email,
          password,
          name: name || username,
          // @ts-expect-error additional field configured server-side
          username,
        });
        if (error) throw new Error(error.message);
      } else {
        const { error } = await authClient.signIn.email({ email, password });
        if (error) throw new Error(error.message);
      }
      onAuthed();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  const input =
    "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900";

  return (
    <div className="mx-auto max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="mb-4 text-lg font-medium">
        {mode === "setup" ? "Set up your LifePress" : "Sign in"}
      </h2>
      <form onSubmit={submit} className="space-y-3">
        {mode === "setup" && (
          <>
            <input
              className={input}
              placeholder="username (your @handle)"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              pattern="[a-z0-9_.-]+"
              required
            />
            <input
              className={input}
              placeholder="display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </>
        )}
        <input
          className={input}
          type="email"
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className={input}
          type="password"
          placeholder="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {busy ? "…" : mode === "setup" ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        type="button"
        className="mt-4 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        onClick={() => setMode(mode === "setup" ? "signin" : "setup")}
      >
        {mode === "setup" ? "Have an account? Sign in" : "First run? Set up your instance"}
      </button>
    </div>
  );
}
