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

/** Shared structural CSS for burst groups + the pinned hero, appended to
 * every theme (over the same class contract) so folding/pinning look right
 * regardless of theme. Themes can still override these classes. */
const FEATURED_CSS = `
  details.lp-group { border-top: 1px solid var(--line, rgba(128,128,128,0.2)); }
  details.lp-group > summary { cursor: pointer; padding: 0.85rem 0; list-style: none;
    display: flex; align-items: baseline; gap: 0.4rem; }
  details.lp-group > summary::-webkit-details-marker { display: none; }
  details.lp-group > summary::before { content: "▸"; opacity: 0.5; margin-right: 0.15rem; }
  details.lp-group[open] > summary::before { content: "▾"; }
  details.lp-group .lp-group-count { font-weight: 600; }
  details.lp-group[open] > summary { border-bottom: 1px dashed var(--line, rgba(128,128,128,0.2)); }
  details.lp-group > article.item { margin-left: 1rem; }
  .lp-pinned { border: 1px solid var(--line, rgba(128,128,128,0.35)); border-radius: 8px;
    padding: 0 1rem 0.5rem; margin-bottom: 1.25rem;
    background: color-mix(in srgb, currentColor 4%, transparent); }
  .lp-pinned-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em;
    opacity: 0.65; margin: 0.6rem 0 0; }
  .lp-pinned article.item { border-top: none; padding-top: 0.25rem; }
  /* Featured shelf: horizontal carousel on mobile, right sidebar on desktop */
  .lp-shelf-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em;
    opacity: 0.65; margin: 0 0 0.5rem; }
  .lp-shelf { display: flex; gap: 0.75rem; overflow-x: auto; padding-bottom: 0.5rem;
    scroll-snap-type: x mandatory; }
  .lp-shelf-card { flex: 0 0 13rem; scroll-snap-align: start; display: flex; flex-direction: column;
    gap: 0.25rem; padding: 0.75rem; border: 1px solid var(--line, rgba(128,128,128,0.25));
    border-radius: 8px; text-decoration: none;
    background: color-mix(in srgb, currentColor 3%, transparent); }
  .lp-shelf-card img { width: 100%; height: 6rem; object-fit: cover; border-radius: 5px; }
  .lp-shelf-title { font-weight: 600; font-size: 0.95rem; line-height: 1.3;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .lp-shelf-wrap { margin-bottom: 1.5rem; }
  @media (min-width: 60rem) {
    body:has(.lp-page) { max-width: 64rem; }
    .lp-page { display: grid; grid-template-columns: 1fr 15rem; gap: 2.5rem; align-items: start; }
    .lp-page > main { grid-column: 1; min-width: 0; }
    .lp-page > aside.lp-shelf-wrap { grid-column: 2; position: sticky; top: 1.5rem; margin: 0; }
    .lp-shelf-wrap .lp-shelf { flex-direction: column; overflow: visible; }
    .lp-shelf-wrap .lp-shelf-card { flex: initial; width: auto; }
    .lp-shelf-wrap .lp-shelf-card img { height: 5rem; }
  }
`;

export function getTheme(settings: unknown): Theme {
  const slug = (settings as { theme?: string } | null)?.theme ?? "system";
  const theme = THEMES[slug] ?? system;
  return { ...theme, css: theme.css + FEATURED_CSS };
}

export function listThemes(): Array<{ slug: string; name: string }> {
  return Object.values(THEMES).map(({ slug, name }) => ({ slug, name }));
}
