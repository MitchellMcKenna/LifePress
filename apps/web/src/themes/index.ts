/**
 * Themes — the declarative tier: pure CSS over a stable class contract
 * (.profile, .handle, .item, .meta, .pager, .empty, .body, .lead).
 * This is what one-click marketplace themes will be; code themes
 * (component overrides) come later.
 */

export interface Theme {
  slug: string;
  name: string;
  css: string;
}

const system: Theme = {
  slug: "system",
  name: "System",
  css: `
    :root { color-scheme: light dark; --muted: #71717a; --line: color-mix(in srgb, currentColor 14%, transparent); }
    body { font-family: system-ui, sans-serif; max-width: 42rem; margin: 2.5rem auto; padding: 0 1rem; line-height: 1.6; }
    a { color: inherit; }
    .handle, .meta { color: var(--muted); }
    .meta { font-size: 0.85rem; }
    .empty { color: var(--muted); font-style: italic; margin-top: 2rem; }
    article.item { border-top: 1px solid var(--line); padding: 1rem 0; }
    article.item h3 { margin: 0 0 0.25rem; font-size: 1.05rem; }
    article.item .body { margin: 0.25rem 0; }
    article.item .body img, article.item img.lead { max-width: 100%; height: auto; border-radius: 6px; }
    article.item img.lead { margin-top: 0.5rem; }
    nav.pager { margin: 1.5rem 0; }
    header.profile { margin-bottom: 1.5rem; }
    header.profile h1 { margin-bottom: 0.1rem; }
  `,
};

const paper: Theme = {
  slug: "paper",
  name: "Paper",
  css: `
    :root { color-scheme: light; }
    body { font-family: Georgia, "Times New Roman", serif; background: #faf6ee; color: #2c2418;
           max-width: 40rem; margin: 3rem auto; padding: 0 1.25rem; line-height: 1.75; }
    a { color: #8b2500; text-decoration-color: #d9c9a8; }
    header.profile { border-bottom: 3px double #d9c9a8; padding-bottom: 1rem; margin-bottom: 1.5rem; }
    header.profile h1 { font-size: 1.9rem; margin: 0 0 0.1rem; font-weight: normal; font-style: italic; }
    header.profile h1 a { color: inherit; text-decoration: none; }
    .handle, .meta { color: #8a7a5f; }
    .meta { font-size: 0.8rem; letter-spacing: 0.02em; }
    .empty { color: #8a7a5f; font-style: italic; margin-top: 2rem; }
    article.item { border-bottom: 1px solid #e8dfc9; padding: 1.1rem 0; }
    article.item h3 { margin: 0 0 0.3rem; font-size: 1.1rem; font-weight: normal; }
    article.item .body { margin: 0.3rem 0; }
    article.item .body img, article.item img.lead { max-width: 100%; height: auto; border: 4px solid #fff; box-shadow: 0 1px 4px rgba(60,40,10,0.2); }
    article.item img.lead { margin-top: 0.6rem; }
    nav.pager { margin: 1.75rem 0; font-style: italic; }
  `,
};

const terminal: Theme = {
  slug: "terminal",
  name: "Terminal",
  css: `
    :root { color-scheme: dark; }
    body { font-family: ui-monospace, "SF Mono", Menlo, monospace; background: #0b100c; color: #9ece9e;
           max-width: 46rem; margin: 2rem auto; padding: 0 1rem; line-height: 1.55; font-size: 0.925rem; }
    a { color: #5fdc75; }
    header.profile { border: 1px solid #24402a; padding: 0.9rem 1rem; margin-bottom: 1.25rem; }
    header.profile h1 { font-size: 1.1rem; margin: 0; }
    header.profile h1 a { text-decoration: none; }
    header.profile h1 a::before { content: "~/"; color: #3f6b49; }
    .handle, .meta { color: #57795e; }
    .meta { font-size: 0.8rem; }
    .meta::before { content: "$ "; color: #3f6b49; }
    .empty { color: #57795e; margin-top: 2rem; }
    .empty::before { content: "// "; }
    article.item { border-left: 2px solid #24402a; padding: 0.5rem 0 0.5rem 1rem; margin: 0.75rem 0; }
    article.item h3 { margin: 0 0 0.2rem; font-size: 0.95rem; font-weight: 600; }
    article.item .body { margin: 0.2rem 0; }
    article.item .body img, article.item img.lead { max-width: 100%; height: auto; filter: saturate(0.8); border: 1px solid #24402a; }
    nav.pager a::after { content: " ▮"; }
  `,
};

export const THEMES: Record<string, Theme> = { system, paper, terminal };

export function getTheme(settings: unknown): Theme {
  const slug = (settings as { theme?: string } | null)?.theme ?? "system";
  return THEMES[slug] ?? system;
}

export function listThemes(): Array<{ slug: string; name: string }> {
  return Object.values(THEMES).map(({ slug, name }) => ({ slug, name }));
}
