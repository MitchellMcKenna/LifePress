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

const aurora: Theme = {
  slug: "aurora",
  name: "Aurora",
  css: `
:root{ color-scheme:dark; --fg:#f4f0ff; --muted:#a29db8; --glass:rgba(255,255,255,.05); --glass2:rgba(255,255,255,.08); --line:rgba(255,255,255,.09); }
*{ box-sizing:border-box; } html,body{ margin:0; }
body{ font-family:"Instrument Sans",system-ui,sans-serif; color:var(--fg); background:#0a0710; line-height:1.55; -webkit-font-smoothing:antialiased; min-height:100vh; position:relative; overflow-x:hidden; padding-bottom:20px; }
body::before{ content:""; position:fixed; inset:-25% -15% auto -15%; height:85vh; z-index:0; pointer-events:none; filter:blur(30px);
  background: radial-gradient(55% 60% at 12% 8%, rgba(124,58,237,.5), transparent 70%), radial-gradient(50% 55% at 88% 4%, rgba(236,72,153,.42), transparent 70%), radial-gradient(60% 50% at 60% 42%, rgba(14,165,233,.34), transparent 72%);
  animation: aur 20s ease-in-out infinite alternate; }
@keyframes aur{ to{ transform: translate3d(0,3%,0) scale(1.15) rotate(6deg); } }
header.profile, article.item, .empty, nav.pager{ position:relative; z-index:1; }
body>:not(.lp-page){ max-width:640px; margin-left:auto; margin-right:auto; }
a{ color:#c4b5fd; }
header.profile{ padding:34px 20px 14px; }
header.profile h1{ font-family:"Space Grotesk"; font-size:2.1rem; letter-spacing:-.02em; margin:0 0 4px; line-height:1.05; }
header.profile h1 a{ text-decoration:none; background:linear-gradient(90deg,#c084fc,#f472b6,#38bdf8); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; }
.handle{ color:var(--muted); font-size:.9rem; margin:.2rem 0; }
header.profile p{ color:#cabfe0; margin:.4rem 0 0; }
.empty{ color:var(--muted); padding:40px 20px; text-align:center; }
article.item{ --svc:#8a8f98; margin:14px 12px; padding:16px 18px; border-radius:22px; background:var(--glass); border:1px solid var(--line);
  -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); box-shadow:0 12px 34px -20px rgba(0,0,0,.9); overflow:hidden;
  transition: transform .28s cubic-bezier(.2,.7,.2,1), box-shadow .28s, border-color .28s; }
article.item::before{ content:""; position:absolute; left:0; top:14px; bottom:14px; width:3px; border-radius:0 3px 3px 0; background:var(--svc); box-shadow:0 0 16px 1px var(--svc); opacity:.9; }
article.item h3{ margin:0; font-family:"Space Grotesk"; font-weight:600; font-size:1.08rem; line-height:1.32; letter-spacing:-.01em; display:flex; gap:.5rem; align-items:baseline; }
article.item h3 a{ color:var(--fg); text-decoration:none; }
article.item h3 a:hover{ text-decoration:underline; text-decoration-color:var(--svc); text-underline-offset:3px; }
article.item .body{ color:#dcd6ec; margin:.5rem 0 .2rem; }
article.item .body p{ margin:.4rem 0; }
article.item .body img, article.item img.lead{ max-width:100%; max-height:420px; width:auto; height:auto; display:block; border-radius:14px; }
article.item img.lead{ margin-top:.7rem; }
article.item:not(:has(a[href*="/service/native"])) img.lead{ width:100%; max-width:none; max-height:460px; object-fit:cover; }
.meta{ color:var(--muted); font-size:.76rem; margin:.65rem 0 0; }
.meta a{ color:var(--muted); text-decoration:none; }
.meta a:hover{ color:var(--fg); }
article.item:has(a[href*="/service/github"]){ --svc:#c9d1d9; }
article.item:has(a[href*="/service/youtube"]){ --svc:#ff2d55; }
article.item:has(a[href*="/service/reddit"]){ --svc:#ff4500; }
article.item:has(a[href*="/service/letterboxd"]){ --svc:#00e054; }
article.item:has(a[href*="/service/bluesky"]){ --svc:#3b9cff; }
article.item:has(a[href*="/service/mastodon"]){ --svc:#8c8dff; }
article.item:has(a[href*="/service/strava"]){ --svc:#fc5200; }
article.item:has(a[href*="/service/hackernews"]){ --svc:#ff7a33; }
article.item:has(a[href*="/service/rss"]){ --svc:#f6a13a; }
article.item:has(a[href*="/service/yelp"]){ --svc:#ff1a1a; }
article.item:has(a[href*="/service/foursquare"]){ --svc:#fb4b7d; }
article.item:has(a[href*="/service/swarm"]){ --svc:#ffa000; }
article.item:has(a[href*="/service/goodreads"]){ --svc:#b0895e; }
article.item:has(a[href*="/service/pinterest"]){ --svc:#ff2d4b; }
article.item:has(a[href*="/service/instapaper"]){ --svc:#9aa0a6; }
article.item:has(a[href*="/service/trakt"]){ --svc:#ed4b3e; }
article.item:has(a[href*="/service/native"]){ --svc:#e879f9; margin:18px 12px; padding:22px; border-radius:26px;
  background:linear-gradient(160deg, rgba(232,121,249,.15), rgba(56,189,248,.10)), var(--glass2);
  border:1px solid rgba(232,121,249,.30); box-shadow:0 20px 54px -24px rgba(232,121,249,.55); }
article.item:has(a[href*="/service/native"])::before{ display:none; }
article.item:has(a[href*="/service/native"]) h3{ font-size:1.26rem; }
article.item:has(a[href*="/service/native"]) .body{ font-size:1.18rem; line-height:1.5; color:#f4ecff; }
article.item:has(a[href*="/service/native"]):has(img.lead) img.lead{ width:calc(100% + 44px); max-width:none; max-height:none; margin:-22px -22px 14px; border-radius:26px 26px 0 0; }nav.pager{ text-align:center; padding:22px 0 50px; }
nav.pager a{ display:inline-block; padding:12px 26px; border-radius:999px; background:var(--glass2); border:1px solid var(--line); color:var(--fg); text-decoration:none; font-family:"Space Grotesk"; font-weight:500; }
nav.pager a:hover{ border-color:#c084fc; }
@media (min-width:820px){
  body>:not(.lp-page){ max-width:700px; }
  header.profile{ padding-top:52px; }
  header.profile h1{ font-size:2.8rem; }
  article.item:hover{ transform:translateY(-4px) scale(1.012); border-color:color-mix(in srgb, var(--svc) 50%, var(--line)); box-shadow:0 28px 64px -30px rgba(0,0,0,.9), 0 0 42px -22px var(--svc); }
  article.item:has(a[href*="/service/native"]):hover{ transform:translateY(-5px) scale(1.018); }
}

/* --- LifePress featured surfaces (glass) --- */
body:has(.lp-page){ margin-inline:auto; }
body .lp-pinned{ margin:14px 12px 18px; padding:14px 18px 4px; border-radius:24px; border:1px solid rgba(232,121,249,.28); background:linear-gradient(160deg, rgba(232,121,249,.13), rgba(56,189,248,.08)), var(--glass2); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); box-shadow:0 20px 54px -28px rgba(232,121,249,.5); }
body .lp-pinned-label{ font-family:"Space Grotesk"; font-size:.68rem; letter-spacing:.14em; text-transform:uppercase; color:#f0abfc; opacity:1; margin:.2rem 0 0; }
body .lp-pinned article.item{ margin:0; background:transparent; border:none; box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
body .lp-pinned article.item::before{ display:none; }
body details.lp-group{ margin:14px 12px; border:1px solid var(--line); border-radius:18px; background:var(--glass); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); overflow:hidden; }
body details.lp-group > summary{ padding:14px 18px; gap:.55rem; color:var(--fg); font-family:"Space Grotesk"; }
body details.lp-group > summary::-webkit-details-marker{ display:none; }
body details.lp-group > summary::before{ content:"›"; color:var(--muted); font-size:1.15em; line-height:1; transition:transform .2s ease; }
body details.lp-group[open] > summary::before{ content:"›"; transform:rotate(90deg); }
body details.lp-group[open] > summary{ border-bottom:1px solid var(--line); }
body details.lp-group .lp-group-count{ font-weight:600; color:var(--fg); }
body details.lp-group .meta{ color:var(--muted); }
body details.lp-group > article.item{ margin:8px 14px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
body details.lp-group > article.item::before{ opacity:.55; }
body .lp-shelf-label{ font-family:"Space Grotesk"; color:#f0abfc; opacity:1; letter-spacing:.14em; }
body .lp-shelf-card{ border:1px solid var(--line); border-radius:16px; background:var(--glass); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); box-shadow:0 12px 30px -22px rgba(0,0,0,.9); }
body .lp-shelf-card:hover{ border-color:#c084fc; }
body .lp-shelf-title{ font-family:"Space Grotesk"; color:var(--fg); }
body .lp-shelf-card .meta{ color:var(--muted); }
`,
};

const ledger: Theme = {
  slug: "ledger",
  name: "Ledger",
  css: `
:root{ color-scheme:light; --ink:#1e1d18; --muted:#6f6e64; --faint:#a3a296; --line:#e8e6de; --accent:#375243; --bg:#fbfaf6; }
*{ box-sizing:border-box; } html,body{ margin:0; }
body{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; background:var(--bg); color:var(--ink); max-width:40rem; margin:0 auto; padding:0 24px; line-height:1.62; -webkit-font-smoothing:antialiased; font-size:15px; }
a{ color:var(--ink); text-decoration-color:#cfcdc0; text-underline-offset:3px; }
a:hover{ color:var(--accent); }
header.profile{ padding:64px 0 26px; border-bottom:1px solid var(--ink); margin-bottom:2px; }
header.profile h1{ font-family:"EB Garamond",serif; font-weight:500; font-size:2.6rem; letter-spacing:.005em; margin:0 0 4px; line-height:1.05; }
header.profile h1 a{ color:var(--ink); text-decoration:none; }
.handle{ color:var(--faint); font-size:.66rem; text-transform:uppercase; letter-spacing:.17em; margin:.4rem 0 0; }
header.profile p{ font-family:"EB Garamond",serif; font-style:italic; font-size:1.14rem; color:#5b5a4f; margin:.6rem 0 0; }
.empty{ color:var(--muted); font-style:italic; padding:40px 0; }

.svc-ico{ display:inline-flex; flex:none; }
.svc-ico img,.svc-ico svg{ width:100%; height:100%; display:block; }
.svc-ico{ width:13px; height:13px; opacity:.8; transform:translateY(2px); }
article.item{ border-bottom:1px solid var(--line); padding:22px 0; }
article.item h3{ margin:0; font-family:"EB Garamond",serif; font-weight:500; font-size:1.32rem; line-height:1.32; display:flex; gap:.55rem; align-items:flex-start; }
article.item h3 a{ color:var(--ink); text-decoration:none; }
article.item h3 a:hover{ color:var(--accent); }
article.item .body{ margin:.4rem 0 0; color:#42413a; }
article.item .body p{ margin:.35rem 0; }
article.item .body img, article.item img.lead{ max-width:100%; max-height:440px; width:auto; height:auto; border:1px solid var(--line); border-radius:2px; }
article.item img.lead{ margin-top:.7rem; }
article.item:not(:has(a[href*="/service/native"])) img.lead{ width:100%; max-width:none; max-height:460px; object-fit:cover; }
.meta{ color:var(--faint); font-size:.64rem; text-transform:uppercase; letter-spacing:.15em; margin:.75rem 0 0; }
.meta a{ color:var(--faint); text-decoration:none; }
.meta a:hover{ color:var(--accent); }
article.item:has(a[href*="/service/native"]){ padding:30px 0; }
article.item:has(a[href*="/service/native"]) .svc-ico{ color:var(--accent); opacity:1; }
article.item:has(a[href*="/service/native"]) .body{ font-family:"EB Garamond",serif; font-size:1.44rem; line-height:1.48; color:#26251e; }
article.item:has(a[href*="/service/native"]) .body p{ margin:.5rem 0; }nav.pager{ padding:28px 0 64px; }
nav.pager a{ font-family:"EB Garamond",serif; font-style:italic; font-size:1.1rem; color:var(--accent); text-decoration:none; }
nav.pager a:hover{ text-decoration:underline; }
@media (min-width:820px){
  body{ max-width:42rem; }
  header.profile h1{ font-size:3.1rem; }
  article.item:has(a[href*="/service/native"]) .body{ font-size:1.55rem; }
}
/* with the currentColor icons patch: monochrome icons */
.svc-ico{ color: #8f8e83; }
article.item:has(a[href*="/service/native"]) .svc-ico{ color: var(--accent); }

/* --- LifePress featured surfaces (editorial) --- */
body .lp-pinned{ border:none; border-top:2px solid var(--ink); border-bottom:1px solid var(--line); border-radius:0; background:transparent; padding:4px 0 12px; margin-bottom:8px; }
body .lp-pinned-label{ font-size:.64rem; text-transform:uppercase; letter-spacing:.15em; color:var(--faint); opacity:1; margin:.7rem 0 0; }
body .lp-pinned article.item{ border-bottom:none; padding-top:.3rem; }
body details.lp-group{ border-top:1px solid var(--line); }
body details.lp-group > summary{ padding:16px 0; gap:.5rem; color:var(--muted); font-size:.64rem; text-transform:uppercase; letter-spacing:.15em; }
body details.lp-group > summary::-webkit-details-marker{ display:none; }
body details.lp-group > summary::before{ content:"+"; color:var(--accent); font-size:1.15em; line-height:1; font-weight:600; }
body details.lp-group[open] > summary::before{ content:"–"; }
body details.lp-group[open] > summary{ border-bottom:1px solid var(--line); }
body details.lp-group .lp-group-count{ font-weight:600; color:var(--ink); }
body details.lp-group .meta{ color:var(--faint); }
body details.lp-group > article.item{ margin-left:18px; }
body .lp-shelf-label{ font-size:.64rem; text-transform:uppercase; letter-spacing:.15em; color:var(--faint); opacity:1; }
body .lp-shelf-card{ border:1px solid var(--line); border-radius:3px; background:#fff; box-shadow:0 1px 0 var(--line); }
body .lp-shelf-card:hover{ border-color:var(--accent); }
body .lp-shelf-title{ font-family:"EB Garamond",serif; font-weight:500; font-size:1.04rem; color:var(--ink); }
body .lp-shelf-card .meta{ color:var(--faint); font-size:.6rem; text-transform:uppercase; letter-spacing:.12em; }
`,
};

const thread: Theme = {
  slug: "thread",
  name: "Thread",
  css: `
:root{ color-scheme:dark; --fg:#e8ecf2; --muted:#7a8395; --line:#1f2733; }
*{ box-sizing:border-box; } html,body{ margin:0; }
body{ font-family:"Space Grotesk",system-ui,sans-serif; color:var(--fg); background:radial-gradient(120% 80% at 50% -10%, #16202e, #0b0e13 58%); background-attachment:fixed; line-height:1.55; -webkit-font-smoothing:antialiased; max-width:44rem; margin:0 auto; padding:0 18px 60px; min-height:100vh; }
a{ color:#8fb4ff; }
header.profile{ padding:44px 0 22px 40px; position:relative; }
header.profile h1{ font-size:1.95rem; letter-spacing:-.02em; margin:0; }
header.profile h1 a{ color:var(--fg); text-decoration:none; }
.handle{ color:var(--muted); font-size:.86rem; margin:.2rem 0; }
header.profile p{ color:#aab3c2; margin:.4rem 0 0; }
.empty{ color:var(--muted); padding:40px 0 40px 40px; }

.svc-ico{ display:inline-flex; flex:none; }
.svc-ico img,.svc-ico svg{ width:100%; height:100%; display:block; }
.svc-ico{ width:15px; height:15px; transform:translateY(3px); opacity:.92; }
article.item{ --svc:#6b7688; position:relative; padding:0 0 26px 40px; }
article.item::before{ content:""; position:absolute; left:11px; top:6px; bottom:-6px; width:2px; background:var(--line); }
article.item:last-of-type::before{ bottom:auto; height:14px; }
article.item::after{ content:""; position:absolute; left:5px; top:5px; width:14px; height:14px; border-radius:50%; background:var(--svc); border:3px solid #0b0e13; box-shadow:0 0 0 1px var(--svc), 0 0 15px -1px var(--svc); transition: transform .25s ease; }
article.item h3{ margin:0 0 .3rem; font-size:1.05rem; font-weight:600; line-height:1.32; display:flex; gap:.5rem; align-items:flex-start; }
article.item h3 a{ color:var(--fg); text-decoration:none; }
article.item h3 a:hover{ color:var(--svc); }
article.item .body{ color:#c3cbd7; margin:.3rem 0; }
article.item .body p{ margin:.35rem 0; }
article.item .body img, article.item img.lead{ max-width:100%; max-height:420px; width:auto; height:auto; border-radius:12px; margin-top:.5rem; display:block; }
article.item:not(:has(a[href*="/service/native"])) img.lead{ width:100%; max-width:none; max-height:420px; object-fit:cover; }
.meta{ color:var(--muted); font-family:"JetBrains Mono"; font-size:.72rem; margin-top:.5rem; }
.meta a{ color:var(--muted); text-decoration:none; }
.meta a:hover{ color:var(--fg); }
article.item:has(a[href*="/service/github"]){ --svc:#c9d1d9; }
article.item:has(a[href*="/service/youtube"]){ --svc:#ff2d55; }
article.item:has(a[href*="/service/reddit"]){ --svc:#ff4500; }
article.item:has(a[href*="/service/letterboxd"]){ --svc:#00e054; }
article.item:has(a[href*="/service/bluesky"]){ --svc:#3b9cff; }
article.item:has(a[href*="/service/mastodon"]){ --svc:#8c8dff; }
article.item:has(a[href*="/service/strava"]){ --svc:#fc5200; }
article.item:has(a[href*="/service/hackernews"]){ --svc:#ff7a33; }
article.item:has(a[href*="/service/rss"]){ --svc:#f6a13a; }
article.item:has(a[href*="/service/yelp"]){ --svc:#ff1a1a; }
article.item:has(a[href*="/service/foursquare"]){ --svc:#fb4b7d; }
article.item:has(a[href*="/service/swarm"]){ --svc:#ffa000; }
article.item:has(a[href*="/service/goodreads"]){ --svc:#b0895e; }
article.item:has(a[href*="/service/pinterest"]){ --svc:#ff2d4b; }
article.item:has(a[href*="/service/instapaper"]){ --svc:#9aa0a6; }
article.item:has(a[href*="/service/trakt"]){ --svc:#ed4b3e; }
article.item:has(a[href*="/service/native"]){ --svc:#f0abfc; }
article.item:has(a[href*="/service/native"])::after{ width:20px; height:20px; left:2px; top:3px; box-shadow:0 0 0 1px var(--svc), 0 0 24px 2px var(--svc); }
article.item:has(a[href*="/service/native"]) .svc-ico{ color:#f0abfc; width:17px; height:17px; }
article.item:has(a[href*="/service/native"]) h3{ font-size:1.3rem; }
article.item:has(a[href*="/service/native"]) .body{ font-size:1.16rem; line-height:1.5; color:#eef1f6; }nav.pager{ padding:8px 0 0 40px; }
nav.pager a{ color:#8fb4ff; font-family:"JetBrains Mono"; text-decoration:none; font-size:.85rem; }
@media (min-width:820px){
  header.profile h1{ font-size:2.4rem; }
  article.item:hover::after{ transform: scale(1.28); }
  article.item:has(a[href*="/service/native"]):hover::after{ transform: scale(1.15); }
}
/* with the currentColor icons patch: */
.svc-ico{ color: var(--svc, #6b7688); }

/* --- LifePress featured surfaces (timeline) --- */
body .lp-pinned{ position:relative; border:1px solid var(--line); border-radius:14px; background:rgba(143,180,255,.05); padding:4px 16px 12px; margin:0 0 22px 40px; }
body .lp-pinned-label{ font-family:"JetBrains Mono"; font-size:.66rem; text-transform:uppercase; letter-spacing:.12em; color:#f0abfc; opacity:1; margin:.5rem 0 0; }
body .lp-pinned article.item{ padding:0; }
body .lp-pinned article.item::before, body .lp-pinned article.item::after{ display:none; }
body details.lp-group{ position:relative; border-top:none; }
body details.lp-group::before{ content:""; position:absolute; left:11px; top:6px; bottom:0; width:2px; background:var(--line); }
body details.lp-group > summary{ position:relative; padding:0 0 20px 40px; gap:.5rem; color:var(--fg); font-family:"Space Grotesk"; align-items:baseline; }
body details.lp-group > summary::-webkit-details-marker{ display:none; }
body details.lp-group > summary::before{ content:""; position:absolute; left:5px; top:5px; width:14px; height:14px; border-radius:50%; background:var(--muted); border:3px solid #0b0e13; box-shadow:0 0 0 1px var(--muted); }
body details.lp-group[open] > summary::before{ background:#8fb4ff; box-shadow:0 0 0 1px #8fb4ff, 0 0 14px -1px #8fb4ff; }
body details.lp-group .lp-group-icon{ display:none; }
body details.lp-group .lp-group-count{ font-weight:600; color:var(--fg); }
body details.lp-group .meta{ font-family:"JetBrains Mono"; color:var(--muted); }
body details.lp-group > article.item{ margin-left:0; }
body .lp-shelf-label{ font-family:"JetBrains Mono"; text-transform:uppercase; letter-spacing:.12em; color:var(--muted); opacity:1; }
body .lp-shelf-card{ border:1px solid var(--line); border-radius:12px; background:rgba(143,180,255,.04); }
body .lp-shelf-card:hover{ border-color:#8fb4ff; }
body .lp-shelf-title{ font-family:"Space Grotesk"; font-weight:600; color:var(--fg); }
body .lp-shelf-card .meta{ font-family:"JetBrains Mono"; color:var(--muted); }
`,
};

const volt: Theme = {
  slug: "volt",
  name: "Volt",
  css: `
:root{ color-scheme:dark; --bg:#141410; --card:#1d1d17; --card2:#26261e; --line:#2c2c23; --fg:#f1f1e8; --muted:#8f8f80; --volt:#d9f542; --volt-ink:#181808; }
*{ box-sizing:border-box; } html,body{ margin:0; }
body{ font-family:"Archivo",system-ui,sans-serif; background:var(--bg); color:var(--fg); line-height:1.5; -webkit-font-smoothing:antialiased; max-width:41rem; margin:0 auto; padding:0 14px 40px; }
a{ color:var(--volt); }
header.profile{ padding:48px 6px 20px; }
header.profile h1{ margin:0; font-size:clamp(2.6rem,10vw,3.4rem); font-weight:850; letter-spacing:-.045em; line-height:.98; text-transform:lowercase; }
header.profile h1 a{ color:var(--fg); text-decoration:none; background:linear-gradient(transparent 74%, color-mix(in srgb, var(--volt) 42%, transparent) 0); }
.handle{ display:inline-flex; align-items:center; gap:.5rem; margin:1rem 0 0; padding:.38rem .85rem; border:1px solid var(--line); border-radius:999px; background:var(--card); color:var(--muted); font-family:"JetBrains Mono",monospace; font-size:.7rem; }
.handle::before{ content:""; width:7px; height:7px; border-radius:50%; background:var(--volt); }
header.profile p{ color:#bdbdae; margin:.85rem 0 0; max-width:34rem; }
.empty{ color:var(--muted); padding:40px; text-align:center; }

.svc-ico{ display:inline-flex; flex:none; }
.svc-ico img,.svc-ico svg{ width:100%; height:100%; display:block; }
.svc-ico{ display:inline-grid; place-items:center; width:26px; height:26px; border-radius:8px; background:var(--card2); border:1px solid var(--line); }
.svc-ico img{ width:13px; height:13px; }
.svc-ico svg{ width:14px; height:14px; }
article.item{ --svc:#8f8f80; position:relative; background:var(--card); border:1px solid var(--line); border-radius:18px; padding:16px 18px; margin:12px 0; overflow:hidden; transition:transform .25s cubic-bezier(.2,.7,.2,1), border-color .25s; }
article.item h3{ margin:0; font-size:1.04rem; font-weight:600; letter-spacing:-.01em; line-height:1.4; display:flex; gap:.65rem; align-items:flex-start; }
article.item h3 a{ color:var(--fg); text-decoration:none; }
article.item h3 a:hover{ color:var(--volt); }
article.item .body{ color:#d4d4c6; margin:.5rem 0 0; }
article.item .body p{ margin:.35rem 0; }
article.item .body img, article.item img.lead{ max-width:100%; border-radius:10px; display:block; height:auto; }
article.item img.lead{ margin-top:.7rem; width:100%; max-height:440px; object-fit:cover; }
.meta{ color:var(--muted); font-family:"JetBrains Mono",monospace; font-size:.68rem; margin:.75rem 0 0; }
.meta a{ color:var(--muted); text-decoration:none; }
.meta a:hover{ color:var(--volt); }
article.item:has(a[href*="/service/github"]){ --svc:#c9d1d9; }
article.item:has(a[href*="/service/youtube"]){ --svc:#ff2d55; }
article.item:has(a[href*="/service/reddit"]){ --svc:#ff4500; }
article.item:has(a[href*="/service/letterboxd"]){ --svc:#00e054; }
article.item:has(a[href*="/service/bluesky"]){ --svc:#3b9cff; }
article.item:has(a[href*="/service/mastodon"]){ --svc:#8c8dff; }
article.item:has(a[href*="/service/strava"]){ --svc:#fc5200; }
article.item:has(a[href*="/service/hackernews"]){ --svc:#ff7a33; }
article.item:has(a[href*="/service/rss"]){ --svc:#f6a13a; }
article.item:has(a[href*="/service/yelp"]){ --svc:#ff1a1a; }
article.item:has(a[href*="/service/foursquare"]){ --svc:#fb4b7d; }
article.item:has(a[href*="/service/swarm"]){ --svc:#ffa000; }
article.item:has(a[href*="/service/goodreads"]){ --svc:#b0895e; }
article.item:has(a[href*="/service/pinterest"]){ --svc:#ff2d4b; }
article.item:has(a[href*="/service/instapaper"]){ --svc:#9aa0a6; }
article.item:has(a[href*="/service/trakt"]){ --svc:#ed4b3e; }
article.item:has(a[href*="/service/native"]){ background:var(--volt); border-color:var(--volt); }
article.item:has(a[href*="/service/native"]) .svc-ico{ background:rgba(0,0,0,.1); border-color:rgba(0,0,0,.14); color:var(--volt-ink); }
article.item:has(a[href*="/service/native"]) .body{ color:#20200c; font-size:1.24rem; line-height:1.42; font-weight:500; letter-spacing:-.012em; }
article.item:has(a[href*="/service/native"]) .body em{ font-style:normal; border-bottom:2px solid rgba(0,0,0,.35); }
article.item:has(a[href*="/service/native"]) .meta{ color:#63631f; }
article.item:has(a[href*="/service/native"]) .meta a{ color:#63631f; }
article.item:has(a[href*="/service/native"]) img.lead{ width:calc(100% + 36px); max-width:none; margin:14px -18px 0; border-radius:0; max-height:none; }nav.pager{ padding:26px 0 44px; text-align:center; }
nav.pager a{ display:inline-block; background:var(--volt); color:var(--volt-ink); font-weight:700; padding:13px 30px; border-radius:999px; text-decoration:none; letter-spacing:-.01em; }
nav.pager a:hover{ filter:brightness(1.07); }
@media (min-width:820px){
  body{ max-width:44rem; }
  header.profile h1{ font-size:4.2rem; }
  article.item:hover{ transform:translateY(-3px); border-color:color-mix(in srgb, var(--svc) 55%, var(--line)); }
  article.item:has(a[href*="/service/native"]):hover{ border-color:var(--volt); }
}
/* with the currentColor icons patch: brand-colored icons in chips */
.svc-ico{ color: var(--svc, #8f8f80); }
article.item:has(a[href*="/service/native"]) .svc-ico{ color: #181808; }

/* --- LifePress featured surfaces (volt) --- */
body .lp-pinned{ border:1px solid var(--volt); border-radius:18px; background:var(--card); padding:4px 18px 14px; margin:12px 0; box-shadow:0 0 0 1px rgba(217,245,66,.15); }
body .lp-pinned-label{ display:inline-block; font-family:"JetBrains Mono"; font-size:.62rem; text-transform:uppercase; letter-spacing:.1em; color:var(--volt-ink); background:var(--volt); padding:.25rem .55rem; border-radius:6px; opacity:1; margin:.75rem 0 0; }
body .lp-pinned article.item{ background:transparent; border:none; padding:6px 0 0; margin:0; }
body details.lp-group{ border:1px solid var(--line); border-radius:16px; background:var(--card); margin:12px 0; overflow:hidden; }
body details.lp-group > summary{ padding:14px 18px; gap:.6rem; color:var(--fg); font-weight:600; }
body details.lp-group > summary::-webkit-details-marker{ display:none; }
body details.lp-group > summary::before{ content:"▸"; color:var(--volt); }
body details.lp-group[open] > summary::before{ content:"▾"; }
body details.lp-group[open] > summary{ border-bottom:1px solid var(--line); }
body details.lp-group .lp-group-icon{ display:inline-grid; place-items:center; width:24px; height:24px; border-radius:7px; background:var(--card2); border:1px solid var(--line); font-size:.8em; }
body details.lp-group .lp-group-count{ font-weight:700; color:var(--fg); }
body details.lp-group .meta{ font-family:"JetBrains Mono"; color:var(--muted); }
body details.lp-group > article.item{ margin:2px 12px; }
body .lp-shelf-label{ font-family:"JetBrains Mono"; text-transform:uppercase; letter-spacing:.1em; color:var(--muted); opacity:1; }
body .lp-shelf-card{ border:1px solid var(--line); border-radius:14px; background:var(--card); }
body .lp-shelf-card:hover{ border-color:var(--volt); }
body .lp-shelf-title{ font-weight:600; color:var(--fg); }
body .lp-shelf-card .meta{ font-family:"JetBrains Mono"; color:var(--muted); }
`,
};

export const THEMES: Record<string, Theme> = {
  system,
  paper,
  terminal,
  aurora,
  ledger,
  thread,
  volt,
};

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
    .lp-page > main { grid-column: 1; grid-row: 1; min-width: 0; }
    .lp-page > aside.lp-shelf-wrap { grid-column: 2; grid-row: 1; position: sticky; top: 1.5rem; margin: 0; }
    .lp-shelf-wrap .lp-shelf { flex-direction: column; overflow: visible; }
    .lp-shelf-wrap .lp-shelf-card { flex: initial; width: auto; }
    .lp-shelf-wrap .lp-shelf-card img { height: 5rem; }
  }
`;

const FONTS_CSS = `
@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/space-grotesk-400.woff2') format('woff2');}
@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:500;font-display:swap;src:url('/fonts/space-grotesk-500.woff2') format('woff2');}
@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:600;font-display:swap;src:url('/fonts/space-grotesk-600.woff2') format('woff2');}
@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:700;font-display:swap;src:url('/fonts/space-grotesk-700.woff2') format('woff2');}
@font-face{font-family:'Instrument Sans';font-style:italic;font-weight:400;font-display:swap;src:url('/fonts/instrument-sans-400-italic.woff2') format('woff2');}
@font-face{font-family:'Instrument Sans';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/instrument-sans-400.woff2') format('woff2');}
@font-face{font-family:'Instrument Sans';font-style:normal;font-weight:500;font-display:swap;src:url('/fonts/instrument-sans-500.woff2') format('woff2');}
@font-face{font-family:'Instrument Sans';font-style:normal;font-weight:600;font-display:swap;src:url('/fonts/instrument-sans-600.woff2') format('woff2');}
@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/jetbrains-mono-400.woff2') format('woff2');}
@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:500;font-display:swap;src:url('/fonts/jetbrains-mono-500.woff2') format('woff2');}
@font-face{font-family:'EB Garamond';font-style:italic;font-weight:400;font-display:swap;src:url('/fonts/eb-garamond-400-italic.woff2') format('woff2');}
@font-face{font-family:'EB Garamond';font-style:italic;font-weight:500;font-display:swap;src:url('/fonts/eb-garamond-500-italic.woff2') format('woff2');}
@font-face{font-family:'EB Garamond';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/eb-garamond-400.woff2') format('woff2');}
@font-face{font-family:'EB Garamond';font-style:normal;font-weight:500;font-display:swap;src:url('/fonts/eb-garamond-500.woff2') format('woff2');}
@font-face{font-family:'EB Garamond';font-style:normal;font-weight:600;font-display:swap;src:url('/fonts/eb-garamond-600.woff2') format('woff2');}
@font-face{font-family:'Archivo';font-style:italic;font-weight:400;font-display:swap;src:url('/fonts/archivo-400-italic.woff2') format('woff2');}
@font-face{font-family:'Archivo';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/archivo-400.woff2') format('woff2');}
@font-face{font-family:'Archivo';font-style:normal;font-weight:500;font-display:swap;src:url('/fonts/archivo-500.woff2') format('woff2');}
@font-face{font-family:'Archivo';font-style:normal;font-weight:600;font-display:swap;src:url('/fonts/archivo-600.woff2') format('woff2');}
@font-face{font-family:'Archivo';font-style:normal;font-weight:700;font-display:swap;src:url('/fonts/archivo-700.woff2') format('woff2');}
@font-face{font-family:'Archivo';font-style:normal;font-weight:850;font-display:swap;src:url('/fonts/archivo-850.woff2') format('woff2');}
`;

export function getTheme(settings: unknown): Theme {
  const slug = (settings as { theme?: string } | null)?.theme ?? "system";
  const theme = THEMES[slug] ?? system;
  return { ...theme, css: theme.css + FEATURED_CSS + FONTS_CSS };
}

export function listThemes(): Array<{ slug: string; name: string }> {
  return Object.values(THEMES).map(({ slug, name }) => ({ slug, name }));
}
