/**
 * LifePress themes — turn 2 additions/updates.
 *
 * 1) ICONS PATCH (markup, theme-agnostic). The emoji icons live in pages.ts,
 *    not in theme CSS, so swapping the pencil/📺 requires one markup change.
 *    Vendor the `simple-icons` npm package (brand marks) and replace the
 *    SERVICE_ICONS emoji map with SVG spans:
 *
 *      import * as si from "simple-icons";
 *      const brand = (i: si.SimpleIcon) =>
 *        `<span class="svc-ico"><svg viewBox="0 0 24 24" fill="currentColor"><path d="${i.path}"/></svg></span>`;
 *      const PEN = `<span class="svc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
 *        stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
 *        <path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></span>`;
 *      const SERVICE_ICONS: Record<string, string> = {
 *        github: brand(si.siGithub), youtube: brand(si.siYoutube), reddit: brand(si.siReddit),
 *        letterboxd: brand(si.siLetterboxd), bluesky: brand(si.siBluesky), mastodon: brand(si.siMastodon),
 *        strava: brand(si.siStrava), rss: brand(si.siRss), hackernews: brand(si.siYcombinator),
 *        goodreads: brand(si.siGoodreads), yelp: brand(si.siYelp), swarm: brand(si.siFoursquare),
 *        foursquare: brand(si.siFoursquare), pinterest: brand(si.siPinterest),
 *        instapaper: brand(si.siInstapaper), trakt: brand(si.siTrakt), native: PEN,
 *      };
 *    ...and emit with raw() in itemCard/groupCard/shelfCard. The SVGs use
 *    currentColor, so every theme (old and new) colors them via CSS; the
 *    themes below size them via .svc-ico. Old themes without .svc-ico rules
 *    still render fine (1em inline box).
 *    NOTE: the CSS below was previewed with per-service colored icons via
 *    cdn.simpleicons.org; with the currentColor approach add
 *    `.svc-ico{ color: var(--svc); }` where brand-colored icons are wanted
 *    (thread/volt) — already included below.
 *
 * 2) THEMES: thread (v2, icons), ledger (v2, EB Garamond + Helvetica, quiet
 *    warm grays, bottle-green accent), volt (new: charcoal + acid yellow).
 *    Same class contract as before; no other markup changes.
 */

export interface Theme {
  slug: string;
  name: string;
  css: string;
}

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
article.item:has(a[href*="/service/native"]) .body{ font-size:1.16rem; line-height:1.5; color:#eef1f6; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .body, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) img.lead, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .meta{ display:none; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .body, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) img.lead, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .meta{ display:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .body, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) img.lead, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .meta{ display:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .body, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) img.lead, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .meta{ display:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .body, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) img.lead, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .meta{ display:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .body, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) img.lead, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .meta{ display:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .body, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) img.lead, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .meta{ display:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .body, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) img.lead, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .meta{ display:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .body, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) img.lead, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .meta{ display:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .body, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) img.lead, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .meta{ display:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .body, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) img.lead, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .meta{ display:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .body, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) img.lead, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .meta{ display:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .body, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) img.lead, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .meta{ display:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .body, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) img.lead, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .meta{ display:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .body, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) img.lead, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .meta{ display:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]){ padding-bottom:12px; margin-top:-4px; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3 a{ color:#aeb7c6; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .body, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) img.lead, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .meta{ display:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"])::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }
nav.pager{ padding:8px 0 0 40px; }
nav.pager a{ color:#8fb4ff; font-family:"JetBrains Mono"; text-decoration:none; font-size:.85rem; }
@media (min-width:820px){
  header.profile h1{ font-size:2.4rem; }
  article.item:hover::after{ transform: scale(1.28); }
  article.item:has(a[href*="/service/native"]):hover::after{ transform: scale(1.15); }
}
/* with the currentColor icons patch: */
.svc-ico{ color: var(--svc, #6b7688); }`,
};

const ledger: Theme = {
  slug: "ledger",
  name: "Ledger",
  css: `
@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');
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
article.item:has(a[href*="/service/native"]) .body p{ margin:.5rem 0; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .body, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) img.lead, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .meta{ display:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .body, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) img.lead, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .meta{ display:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .body, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) img.lead, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .meta{ display:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .body, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) img.lead, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .meta{ display:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .body, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) img.lead, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .meta{ display:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .body, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) img.lead, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .meta{ display:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .body, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) img.lead, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .meta{ display:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .body, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) img.lead, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .meta{ display:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .body, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) img.lead, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .meta{ display:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .body, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) img.lead, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .meta{ display:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .body, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) img.lead, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .meta{ display:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .body, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) img.lead, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .meta{ display:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .body, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) img.lead, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .meta{ display:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .body, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) img.lead, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .meta{ display:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .body, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) img.lead, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .meta{ display:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]){ padding:7px 0; border-bottom:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3 a{ color:var(--muted); }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .svc-ico{ width:11px; height:11px; opacity:.55; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .body, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) img.lead, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .meta{ display:none; }
nav.pager{ padding:28px 0 64px; }
nav.pager a{ font-family:"EB Garamond",serif; font-style:italic; font-size:1.1rem; color:var(--accent); text-decoration:none; }
nav.pager a:hover{ text-decoration:underline; }
@media (min-width:820px){
  body{ max-width:42rem; }
  header.profile h1{ font-size:3.1rem; }
  article.item:has(a[href*="/service/native"]) .body{ font-size:1.55rem; }
}
/* with the currentColor icons patch: monochrome icons */
.svc-ico{ color: #8f8e83; }
article.item:has(a[href*="/service/native"]) .svc-ico{ color: var(--accent); }`,
};

const volt: Theme = {
  slug: "volt",
  name: "Volt",
  css: `
@import url('https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,400;0,500;0,600;0,700;0,850;1,400&family=JetBrains+Mono:wght@400;500&display=swap');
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
article.item:has(a[href*="/service/native"]) img.lead{ width:calc(100% + 36px); max-width:none; margin:14px -18px 0; border-radius:0; max-height:none; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .body, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) img.lead, article.item:has(a[href*="/service/github"]) + article.item:has(a[href*="/service/github"]) .meta{ display:none; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .body, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) img.lead, article.item:has(a[href*="/service/youtube"]) + article.item:has(a[href*="/service/youtube"]) .meta{ display:none; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .body, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) img.lead, article.item:has(a[href*="/service/reddit"]) + article.item:has(a[href*="/service/reddit"]) .meta{ display:none; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .body, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) img.lead, article.item:has(a[href*="/service/letterboxd"]) + article.item:has(a[href*="/service/letterboxd"]) .meta{ display:none; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .body, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) img.lead, article.item:has(a[href*="/service/bluesky"]) + article.item:has(a[href*="/service/bluesky"]) .meta{ display:none; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .body, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) img.lead, article.item:has(a[href*="/service/mastodon"]) + article.item:has(a[href*="/service/mastodon"]) .meta{ display:none; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .body, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) img.lead, article.item:has(a[href*="/service/strava"]) + article.item:has(a[href*="/service/strava"]) .meta{ display:none; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .body, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) img.lead, article.item:has(a[href*="/service/hackernews"]) + article.item:has(a[href*="/service/hackernews"]) .meta{ display:none; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .body, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) img.lead, article.item:has(a[href*="/service/rss"]) + article.item:has(a[href*="/service/rss"]) .meta{ display:none; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .body, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) img.lead, article.item:has(a[href*="/service/yelp"]) + article.item:has(a[href*="/service/yelp"]) .meta{ display:none; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .body, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) img.lead, article.item:has(a[href*="/service/foursquare"]) + article.item:has(a[href*="/service/foursquare"]) .meta{ display:none; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .body, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) img.lead, article.item:has(a[href*="/service/swarm"]) + article.item:has(a[href*="/service/swarm"]) .meta{ display:none; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .body, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) img.lead, article.item:has(a[href*="/service/goodreads"]) + article.item:has(a[href*="/service/goodreads"]) .meta{ display:none; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .body, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) img.lead, article.item:has(a[href*="/service/pinterest"]) + article.item:has(a[href*="/service/pinterest"]) .meta{ display:none; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .body, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) img.lead, article.item:has(a[href*="/service/instapaper"]) + article.item:has(a[href*="/service/instapaper"]) .meta{ display:none; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]){ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3{ font-size:.9rem; font-weight:500; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) h3 a{ color:#b9b9a9; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .svc-ico{ width:20px; height:20px; border-radius:6px; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .svc-ico img{ width:11px; height:11px; }
article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .body, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) img.lead, article.item:has(a[href*="/service/trakt"]) + article.item:has(a[href*="/service/trakt"]) .meta{ display:none; }
nav.pager{ padding:26px 0 44px; text-align:center; }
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
article.item:has(a[href*="/service/native"]) .svc-ico{ color: #181808; }`,
};

export const TURN2_THEMES: Record<string, Theme> = { thread, ledger, volt };
