import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api, apiFetch } from "./api.ts";
import { Image as ImageIcon } from "./icons.tsx";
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

  return (
    <section className="lp-panel">
      <header className="lp-panel-head" style={{ justifyContent: "flex-start" }}>
        <b className="lp-title">Compose</b>
        <div className="flex gap-1.5">
          {(["note", "link", "photo"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`lp-chip ${kind === k ? "solid" : ""}`}
            >
              {k}
            </button>
          ))}
        </div>
      </header>
      <form
        className="lp-panel-body space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          setPosted(null);
          post.mutate();
        }}
      >
        {kind === "link" && (
          <input
            className="lp-input"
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
                className="lp-btn line"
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
                className="block text-sm text-[color:var(--lp-muted)]"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
              />
            )}
            <input
              className="lp-input"
              placeholder="Alt text (describe the photo)"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
            />
          </>
        )}
        <textarea
          className="lp-textarea"
          placeholder={
            kind === "note"
              ? "What's happening? (markdown ok, #tags work)"
              : "Say something about it (optional)"
          }
          value={text}
          onChange={(e) => setText(e.target.value)}
          required={kind === "note"}
        />
        <div className="lp-compose-actions">
          <button
            type="button"
            className="lp-iconbtn"
            title="Attach photo"
            onClick={() => setKind("photo")}
          >
            <ImageIcon />
          </button>
          {publishTargets.length > 0 && (
            <>
              <span className="lp-vdiv" />
              <span className="lp-label">Also post to</span>
              {publishTargets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCrosspostTo((v) => ({ ...v, [t.id]: !v[t.id] }))}
                  className={`lp-chip ${crosspostTo[t.id] ? "on" : ""}`}
                >
                  {t.displayName ?? t.service}
                </button>
              ))}
            </>
          )}
          <span className="lp-spacer" />
          <span className="lp-count">{text.length}</span>
          <button type="submit" disabled={post.isPending} className="lp-btn">
            {post.isPending ? "Posting…" : "Publish"}
          </button>
        </div>
        {error && <p className="text-sm text-[color:var(--lp-danger)]">{error}</p>}
        {posted && (
          <p className="text-sm text-[color:var(--lp-volt-text)]">
            Posted!{" "}
            <a className="underline" href={`/@me/items/${posted}`} target="_blank" rel="noreferrer">
              View
            </a>{" "}
            — delivering to followers.
          </p>
        )}
      </form>
    </section>
  );
}
