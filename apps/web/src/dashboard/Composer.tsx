import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api, apiFetch } from "./api.ts";
import { consumePendingShare, isNative, pickPhoto } from "./native.ts";

type Kind = "note" | "link" | "photo";

export function Composer() {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<Kind>("note");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [posted, setPosted] = useState<string | null>(null);
  const [crosspostTo, setCrosspostTo] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const prefill = () => {
      const share = consumePendingShare();
      if (!share) return;
      if (share.url) {
        setKind("link");
        setUrl(share.url);
        if (share.text) setText(share.text);
      } else if (share.text) {
        setKind("note");
        setText(share.text);
      }
    };
    prefill();
    window.addEventListener("lifepress:share", prefill);
    return () => window.removeEventListener("lifepress:share", prefill);
  }, []);

  const connectionsQuery = useQuery({
    queryKey: ["connections"],
    queryFn: async () => (await api.connections.$get()).json(),
  });
  const publishTargets = (connectionsQuery.data?.connections ?? []).filter((c) => c.canPublish);

  const post = useMutation({
    mutationFn: async () => {
      let body: Parameters<typeof api.posts.$post>[0]["json"];
      if (kind === "note") {
        body = { kind, text };
      } else if (kind === "link") {
        body = { kind, url, ...(text ? { text } : {}) };
      } else {
        if (!file) throw new Error("choose a photo first");
        const form = new FormData();
        form.append("file", file);
        if (alt) form.append("alt", alt);
        const up = await apiFetch("/api/v1/media", { method: "POST", body: form });
        if (!up.ok) throw new Error((await up.json()).error ?? "upload failed");
        const { media } = (await up.json()) as { media: { id: string } };
        body = { kind, mediaIds: [media.id], ...(text ? { text } : {}) };
      }
      const targets = publishTargets
        .filter((t) => crosspostTo[t.id])
        .map((t) => t.id)
        .join(",");
      const res = await api.posts.$post({
        json: body,
        query: targets ? { crosspost: targets } : {},
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error ?? `HTTP ${res.status}`);
      }
      return res.json();
    },
    onSuccess: (data) => {
      setText("");
      setUrl("");
      setFile(null);
      setAlt("");
      setPosted("publicId" in data ? data.publicId : null);
      queryClient.invalidateQueries({ queryKey: ["items"] });
    },
    onError: (err) => setError(err.message),
  });

  const input =
    "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950";

  return (
    <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="flex items-center gap-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
        <h2 className="font-medium">Compose</h2>
        <div className="flex gap-1">
          {(["note", "link", "photo"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-full border px-3 py-0.5 text-xs ${
                kind === k
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-300 dark:border-zinc-700"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </header>
      <form
        className="space-y-3 px-5 py-4"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          setPosted(null);
          post.mutate();
        }}
      >
        {kind === "link" && (
          <input
            className={input}
            type="url"
            placeholder="https://…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
          />
        )}
        {kind === "photo" && (
          <>
            {isNative() ? (
              <button
                type="button"
                className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700"
                onClick={async () => {
                  const picked = await pickPhoto();
                  if (picked) setFile(picked);
                }}
              >
                {file ? `📷 ${file.name} — change` : "📷 Take or choose a photo"}
              </button>
            ) : (
              <input
                type="file"
                accept="image/*"
                className="block text-sm"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
              />
            )}
            <input
              className={input}
              placeholder="Alt text (describe the photo)"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
            />
          </>
        )}
        <textarea
          className={`${input} min-h-24`}
          placeholder={
            kind === "note"
              ? "What's happening? (markdown ok, #tags work)"
              : "Say something about it (optional)"
          }
          value={text}
          onChange={(e) => setText(e.target.value)}
          required={kind === "note"}
        />
        {publishTargets.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
            <span>Also post to:</span>
            {publishTargets.map((t) => (
              <label key={t.id} className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={!!crosspostTo[t.id]}
                  onChange={(e) => setCrosspostTo((v) => ({ ...v, [t.id]: e.target.checked }))}
                />
                {t.displayName ?? t.service}
              </label>
            ))}
          </div>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {posted && (
          <p className="text-sm text-emerald-600">
            Posted!{" "}
            <a className="underline" href={`/@me/items/${posted}`} target="_blank" rel="noreferrer">
              View
            </a>{" "}
            — delivering to followers.
          </p>
        )}
        <button
          type="submit"
          disabled={post.isPending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {post.isPending ? "Posting…" : "Post"}
        </button>
      </form>
    </section>
  );
}
