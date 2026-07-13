/**
 * LifePress lifestream themes — pure CSS over the stable class contract
 * (.profile, .handle, .item, .meta, .pager, .empty, .body, .lead). No markup changes.
 *
 * Paste these three consts into apps/web/src/themes/index.ts alongside
 * system/paper/terminal, then add them to the THEMES record:
 *
 *   export const THEMES: Record<string, Theme> = { system, paper, terminal, aurora, ledger, thread };
 *
 * Shared behaviours (all three):
 *  - Microblog (native) posts get extra visual weight over syndicated items.
 *  - Runs of the same feed collapse: the first item is a full card, the rest
 *    become compact continuation rows (e.g. 6 GitHub pushes in a row).
 *  - Each item carries a per-service brand accent via a --svc custom property
 *    set with :has(a[href*="/service/<name>"]); content stays dominant.
 *  - Photo posts (verb "photo", native) render full-bleed; other services'
 *    thumbnails/posters fill width and cap height.
 *
 * Known limitation: "liked" vs "favorited" (YouTube) can't be distinguished in
 * pure CSS because the verb is text inside .meta, not a class/attribute. To size
 * favorites larger than likes, expose the verb on the article — e.g.
 * <article class="item" data-verb="favorited"> — then target [data-verb].
 */

export interface Theme {
  slug: string;
  name: string;
  css: string;
}

const aurora: Theme = {
  slug: "aurora",
  name: "Aurora",
  css: `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap');
:root{ color-scheme:dark; --fg:#f4f0ff; --muted:#a29db8; --glass:rgba(255,255,255,.05); --glass2:rgba(255,255,255,.08); --line:rgba(255,255,255,.09); }
*{ box-sizing:border-box; } html,body{ margin:0; }
body{ font-family:"Instrument Sans",system-ui,sans-serif; color:var(--fg); background:#0a0710; line-height:1.55; -webkit-font-smoothing:antialiased; min-height:100vh; position:relative; overflow-x:hidden; padding-bottom:20px; }
body::before{ content:""; position:fixed; inset:-25% -15% auto -15%; height:85vh; z-index:0; pointer-events:none; filter:blur(30px);
  background: radial-gradient(55% 60% at 12% 8%, rgba(124,58,237,.5), transparent 70%), radial-gradient(50% 55% at 88% 4%, rgba(236,72,153,.42), transparent 70%), radial-gradient(60% 50% at 60% 42%, rgba(14,165,233,.34), transparent 72%);
  animation: aur 20s ease-in-out infinite alternate; }
@keyframes aur{ to{ transform: translate3d(0,3%,0) scale(1.15) rotate(6deg); } }
header.profile, article.item, .empty, nav.pager{ position:relative; z-index:1; }
body>*{ max-width:640px; margin-left:auto; margin-right:auto; }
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
article.item:has(a[href*="/service/native"]):has(img.lead) img.lead{ width:calc(100% + 44px); max-width:none; max-height:none; margin:-22px -22px 14px; border-radius:26px 26px 0 0; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .body, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) img.lead, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .meta{ display:none; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .body, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) img.lead, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .meta{ display:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .body, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) img.lead, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .meta{ display:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .body, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) img.lead, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .meta{ display:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .body, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) img.lead, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .meta{ display:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .body, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) img.lead, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .meta{ display:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .body, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) img.lead, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .meta{ display:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .body, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) img.lead, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .meta{ display:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .body, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) img.lead, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .meta{ display:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .body, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) img.lead, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .meta{ display:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .body, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) img.lead, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .meta{ display:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .body, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) img.lead, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .meta{ display:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .body, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) img.lead, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .meta{ display:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .body, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) img.lead, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .meta{ display:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .body, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) img.lead, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .meta{ display:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]){ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3{ font-size:.92rem; font-weight:500; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .body, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) img.lead, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .meta{ display:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"])::before{ top:8px; bottom:8px; width:2px; opacity:.55; }
nav.pager{ text-align:center; padding:22px 0 50px; }
nav.pager a{ display:inline-block; padding:12px 26px; border-radius:999px; background:var(--glass2); border:1px solid var(--line); color:var(--fg); text-decoration:none; font-family:"Space Grotesk"; font-weight:500; }
nav.pager a:hover{ border-color:#c084fc; }
@media (min-width:820px){
  body>*{ max-width:700px; }
  header.profile{ padding-top:52px; }
  header.profile h1{ font-size:2.8rem; }
  article.item:hover{ transform:translateY(-4px) scale(1.012); border-color:color-mix(in srgb, var(--svc) 50%, var(--line)); box-shadow:0 28px 64px -30px rgba(0,0,0,.9), 0 0 42px -22px var(--svc); }
  article.item:has(a[href*="/service/native"]):hover{ transform:translateY(-5px) scale(1.018); }
}`,
};

const ledger: Theme = {
  slug: "ledger",
  name: "Ledger",
  css: `
@import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap');
:root{ color-scheme:light; --ink:#1b1b18; --muted:#8a8a84; --line:#ececea; --accent:#3a54d9; --bg:#fdfdfb; }
*{ box-sizing:border-box; } html,body{ margin:0; }
body{ font-family:"IBM Plex Sans",system-ui,sans-serif; background:var(--bg); color:var(--ink); max-width:41rem; margin:0 auto; padding:0 22px; line-height:1.62; -webkit-font-smoothing:antialiased; }
a{ color:var(--accent); }
header.profile{ padding:56px 0 22px; border-bottom:1px solid var(--line); margin-bottom:6px; }
header.profile h1{ font-family:"Newsreader"; font-weight:500; font-size:2.2rem; letter-spacing:-.01em; margin:0 0 3px; }
header.profile h1 a{ color:var(--ink); text-decoration:none; }
.handle{ color:var(--muted); font-size:.86rem; margin:.15rem 0; }
header.profile p{ color:#54544d; margin:.5rem 0 0; }
.empty{ color:var(--muted); font-style:italic; padding:40px 0; }
article.item{ --svc:#c4c4be; border-bottom:1px solid var(--line); padding:20px 0 20px 18px; position:relative; }
article.item::before{ content:""; position:absolute; left:0; top:27px; width:7px; height:7px; border-radius:50%; background:var(--svc); }
article.item h3{ margin:0; font-family:"Newsreader"; font-weight:500; font-size:1.16rem; line-height:1.38; }
article.item h3 a{ color:var(--ink); text-decoration:none; }
article.item h3 a:hover{ color:var(--accent); }
article.item .body{ margin:.35rem 0; color:#34342e; }
article.item .body p{ margin:.4rem 0; }
article.item .body img, article.item img.lead{ max-width:100%; max-height:440px; width:auto; height:auto; border-radius:8px; box-shadow:0 1px 0 #ececea; }
article.item img.lead{ margin-top:.6rem; }
article.item:not(:has(a[href*="/service/native"])) img.lead{ width:100%; max-width:none; max-height:480px; object-fit:cover; }
.meta{ color:var(--muted); font-size:.75rem; margin-top:.5rem; letter-spacing:.01em; }
.meta a{ color:var(--muted); text-decoration:none; }
.meta a:hover{ color:var(--accent); }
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
article.item:has(a[href*="/service/native"]){ --svc:var(--accent); padding:28px 0 28px 0; }
article.item:has(a[href*="/service/native"])::before{ display:none; }
article.item:has(a[href*="/service/native"]) h3{ font-size:1.45rem; }
article.item:has(a[href*="/service/native"]) .body{ font-family:"Newsreader"; font-size:1.34rem; line-height:1.52; color:#232320; }
article.item:has(a[href*="/service/native"]) .body p{ margin:.5rem 0; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .body, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) img.lead, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .meta{ display:none; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .body, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) img.lead, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .meta{ display:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .body, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) img.lead, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .meta{ display:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .body, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) img.lead, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .meta{ display:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .body, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) img.lead, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .meta{ display:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .body, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) img.lead, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .meta{ display:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .body, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) img.lead, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .meta{ display:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .body, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) img.lead, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .meta{ display:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .body, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) img.lead, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .meta{ display:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .body, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) img.lead, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .meta{ display:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .body, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) img.lead, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .meta{ display:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .body, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) img.lead, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .meta{ display:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .body, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) img.lead, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .meta{ display:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .body, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) img.lead, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .meta{ display:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .body, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) img.lead, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .meta{ display:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"])::before{ top:15px; width:5px; height:5px; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]){ padding:7px 0 7px 18px; border-bottom:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3 a{ color:#55554f; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .body, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) img.lead, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .meta{ display:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"])::before{ top:15px; width:5px; height:5px; }
nav.pager{ padding:26px 0 60px; }
nav.pager a{ color:var(--accent); text-decoration:none; font-family:"Newsreader"; font-style:italic; font-size:1.05rem; }
@media (min-width:820px){
  body{ max-width:44rem; }
  header.profile h1{ font-size:2.6rem; }
  article.item:has(a[href*="/service/native"]) h3{ font-size:1.65rem; }
  article.item:has(a[href*="/service/native"]) .body{ font-size:1.42rem; }
  article.item img.lead{ transition: transform .3s ease; }
  article.item:hover img.lead{ transform: scale(1.01); }
}`,
};

const thread: Theme = {
  slug: "thread",
  name: "Thread",
  css: `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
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
article.item{ --svc:#6b7688; position:relative; padding:0 0 26px 40px; }
article.item::before{ content:""; position:absolute; left:11px; top:6px; bottom:-6px; width:2px; background:var(--line); }
article.item:last-of-type::before{ bottom:auto; height:14px; }
article.item::after{ content:""; position:absolute; left:5px; top:5px; width:14px; height:14px; border-radius:50%; background:var(--svc); border:3px solid #0b0e13; box-shadow:0 0 0 1px var(--svc), 0 0 15px -1px var(--svc); transition: transform .25s ease; }
article.item h3{ margin:0 0 .3rem; font-size:1.05rem; font-weight:600; line-height:1.32; display:flex; gap:.45rem; align-items:baseline; }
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
article.item:has(a[href*="/service/native"]) h3{ font-size:1.3rem; }
article.item:has(a[href*="/service/native"]) .body{ font-size:1.16rem; line-height:1.5; color:#eef1f6; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .body, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) img.lead, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .meta{ display:none; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .body, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) img.lead, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .meta{ display:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .body, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) img.lead, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .meta{ display:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .body, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) img.lead, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .meta{ display:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .body, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) img.lead, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .meta{ display:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .body, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) img.lead, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .meta{ display:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .body, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) img.lead, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .meta{ display:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .body, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) img.lead, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .meta{ display:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .body, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) img.lead, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .meta{ display:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .body, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) img.lead, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .meta{ display:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .body, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) img.lead, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .meta{ display:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .body, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) img.lead, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .meta{ display:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .body, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) img.lead, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .meta{ display:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .body, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) img.lead, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .meta{ display:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .body, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) img.lead, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .meta{ display:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .body, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) img.lead, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .meta{ display:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
nav.pager{ padding:8px 0 0 40px; }
nav.pager a{ color:#8fb4ff; font-family:"JetBrains Mono"; text-decoration:none; font-size:.85rem; }
@media (min-width:820px){
  header.profile h1{ font-size:2.4rem; }
  article.item:hover::after{ transform: scale(1.28); }
  article.item:has(a[href*="/service/native"]):hover::after{ transform: scale(1.15); }
}`,
};

export const NEW_THEMES = { aurora, ledger, thread };
