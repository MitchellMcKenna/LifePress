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

  return (
    <div className="lp-panel mx-auto max-w-sm p-6">
      <h2 className="mb-4 text-lg font-semibold">
        {mode === "setup" ? "Set up your LifePress" : "Sign in"}
      </h2>
      <form onSubmit={submit} className="space-y-3">
        {mode === "setup" && (
          <>
            <input
              className="lp-input"
              placeholder="username (your @handle)"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              pattern="[a-z0-9_.-]+"
              required
            />
            <input
              className="lp-input"
              placeholder="display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </>
        )}
        <input
          className="lp-input"
          type="email"
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="lp-input"
          type="password"
          placeholder="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        {error && <p className="text-sm text-[color:var(--lp-danger)]">{error}</p>}
        <button type="submit" disabled={busy} className="lp-btn w-full">
          {busy ? "…" : mode === "setup" ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        type="button"
        className="lp-ghost mt-4"
        onClick={() => setMode(mode === "setup" ? "signin" : "setup")}
      >
        {mode === "setup" ? "Have an account? Sign in" : "First run? Set up your instance"}
      </button>
    </div>
  );
}
