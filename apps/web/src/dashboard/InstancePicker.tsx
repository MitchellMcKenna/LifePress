import { useState } from "react";
import { normalizeInstanceInput, setInstanceUrl } from "./native.ts";

/**
 * Native-shell first screen: which LifePress instance is yours?
 * (Mastodon-client pattern; web/PWA never sees this — it's same-origin.)
 */
export function InstancePicker() {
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
      // Reload so api.ts rebuilds its API + auth clients bound to this instance
      // (they're module singletons captured at first import).
      window.location.reload();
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
        <div className="lp-brand justify-center text-2xl">LifePress</div>
        <p className="mt-2 text-sm text-[color:var(--lp-muted)]">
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
          className="lp-input"
          placeholder="lifepress.me"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoCapitalize="none"
          autoCorrect="off"
          inputMode="url"
        />
        {error && <p className="text-sm text-[color:var(--lp-danger)]">{error}</p>}
        <button type="submit" disabled={checking} className="lp-btn w-full">
          {checking ? "Checking…" : "Continue"}
        </button>
      </form>
    </div>
  );
}
