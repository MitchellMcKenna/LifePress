import { useState } from "react";
import { normalizeInstanceInput, setInstanceUrl } from "./native.ts";

/**
 * Native-shell first screen: which LifePress instance is yours?
 * (Mastodon-client pattern; web/PWA never sees this — it's same-origin.)
 */
export function InstancePicker({ onPicked }: { onPicked: () => void }) {
  const [value, setValue] = useState("lifepress.me");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    const url = normalizeInstanceInput(value);
    if (!url) {
      setError("that doesn't look like a domain");
      return;
    }
    setChecking(true);
    setError(null);
    try {
      const res = await fetch(`${url}/healthz`, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`instance replied HTTP ${res.status}`);
      setInstanceUrl(url);
      onPicked();
    } catch (err) {
      setError(
        err instanceof Error && err.name !== "TimeoutError"
          ? `couldn't reach a LifePress instance at ${url}`
          : "timed out reaching that instance",
      );
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-sm space-y-4 px-4">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">LifePress</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Your activity stream across the internet. Which instance is yours?
        </p>
      </div>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-base dark:border-zinc-700 dark:bg-zinc-950"
          placeholder="lifepress.me"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoCapitalize="none"
          autoCorrect="off"
          inputMode="url"
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={checking}
          className="w-full rounded-md bg-zinc-900 px-3 py-2.5 text-base font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {checking ? "Checking…" : "Continue"}
        </button>
      </form>
    </div>
  );
}
