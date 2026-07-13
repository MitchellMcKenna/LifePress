/* Turn 2: refined Thread + Ledger, new "Volt" theme, and LifePress app surfaces
   (reader / publishing / Capacitor iOS). Exposes window.LP2. */
(function () {
  const SVC = {
    github: "#c9d1d9", youtube: "#ff2d55", reddit: "#ff4500", letterboxd: "#00e054",
    bluesky: "#3b9cff", mastodon: "#8c8dff", strava: "#fc5200", hackernews: "#ff7a33",
    rss: "#f6a13a", yelp: "#ff1a1a", foursquare: "#fb4b7d", swarm: "#ffa000",
    goodreads: "#b0895e", pinterest: "#ff2d4b", instapaper: "#9aa0a6", trakt: "#ed4b3e",
    native: "#f0abfc",
  };
  const SLUG = { hackernews: "ycombinator", swarm: "foursquare" };
  const PEN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
  function ico(service, hex) {
    if (service === "native") return `<span class="svc-ico">${PEN}</span>`;
    const slug = SLUG[service] || service;
    return `<span class="svc-ico"><img src="https://cdn.simpleicons.org/${slug}/${String(hex).replace("#", "")}" alt="" loading="lazy"/></span>`;
  }

  function img(w, h, c1, c2, label) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0' stop-color='${c1}'/><stop offset='1' stop-color='${c2}'/></linearGradient>
      <pattern id='s' width='14' height='14' patternUnits='userSpaceOnUse' patternTransform='rotate(35)'>
      <rect width='7' height='14' fill='rgba(255,255,255,.06)'/></pattern></defs>
      <rect width='${w}' height='${h}' fill='url(#g)'/><rect width='${w}' height='${h}' fill='url(#s)'/>
      <text x='16' y='${h - 16}' font-family='monospace' font-size='12' fill='rgba(255,255,255,.72)'>${label}</text></svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  function sampleItems() {
    return [
      { service: "native", verb: "wrote", title: null,
        bodyHtml: "<p>Rebuilt my lifestream this weekend. The whole point of self-hosting is that <em>everything</em> — the stars, the checkins, the half-finished notes — lands in one place I actually own. Ten years of me, un-siloed.</p>" },
      { service: "native", verb: "photo", title: null,
        bodyHtml: "<p>Golden hour over the bridge on tonight's ride.</p>",
        imageUrl: img(900, 620, "#7c3aed", "#f472b6", "photo — bridge at dusk") },
      { service: "github", verb: "starred", title: "Starred sindresorhus/ky", url: "#" },
      { service: "github", verb: "pushed", title: "Pushed 3 commits to mitch/lifepress (main)", url: "#" },
      { service: "github", verb: "pushed", title: "Pushed 1 commit to mitch/dotfiles (main)", url: "#" },
      { service: "github", verb: "starred", title: "Starred tailwindlabs/tailwindcss", url: "#" },
      { service: "github", verb: "released", title: "Released v2.1.0 of mitch/lifepress", url: "#" },
      { service: "youtube", verb: "favorited", title: "Favorited: The design of everyday APIs — Rich Hickey", url: "#",
        imageUrl: img(640, 360, "#ff2d55", "#7a0f22", "video — 42:11") },
      { service: "youtube", verb: "liked", title: "Liked: Building a modular synth from scratch — Aphex Labs", url: "#",
        imageUrl: img(640, 360, "#334155", "#0f172a", "video — 18:04") },
      { service: "youtube", verb: "liked", title: "Liked: lo-fi beats to debug to (3 hr loop)", url: "#",
        imageUrl: img(640, 360, "#0ea5e9", "#155e75", "video — 3:01:22") },
      { service: "native", verb: "wrote", title: null,
        bodyHtml: "<p>Note to self: the best interface for your own data is the one that gets out of the way.</p>" },
      { service: "letterboxd", verb: "rated", title: "Past Lives ★★★★½", url: "#",
        summaryHtml: "<p>Ached in the quietest way. Twenty-four years compressed into a look across a bar table.</p>",
        imageUrl: img(300, 450, "#00e054", "#065f36", "poster") },
      { service: "reddit", verb: "commented", title: null,
        bodyHtml: "<p>This matches my experience exactly — the moment you stop treating the feed as a river and start treating it as an archive, the whole thing changes. r/selfhosted</p>" },
      { service: "reddit", verb: "upvoted", title: "Upvoted: “I replaced 6 SaaS tools with one Raspberry Pi”", url: "#" },
      { service: "foursquare", verb: "checked in", title: "Checked in at Blue Bottle Coffee — Ferry Building", url: "#" },
      { service: "goodreads", verb: "reviewed", title: "Finished “The Overstory” — Richard Powers ★★★★", url: "#",
        summaryHtml: "<p>A novel shaped like a tree. Slow to root, impossible to stop once the canopy closes over you.</p>",
        imageUrl: img(300, 450, "#b0895e", "#5c4326", "cover") },
    ];
  }

  function itemCard(item, username, dayOffset, hexFor) {
    const icon = ico(item.service, hexFor(item.service));
    const d = new Date(Date.now() - dayOffset * 86400000);
    const date = d.toISOString().slice(0, 10);
    const permalink = `/@${username}/items/x`;
    const headline = item.title
      ? `<h3>${icon}<a href="${item.url ?? permalink}" rel="noopener">${item.title}</a></h3>`
      : `<h3>${icon}</h3>`;
    const body = (!item.title && item.bodyHtml)
      ? `<div class="body">${item.bodyHtml}</div>`
      : (item.summaryHtml && item.service !== "github")
        ? `<div class="body">${item.summaryHtml}</div>` : "";
    const showLead = item.imageUrl && (item.title || item.verb === "photo");
    return `<article class="item">
      ${headline} ${body}
      ${showLead ? `<img class="lead" src="${item.imageUrl}" alt="" loading="lazy" />` : ""}
      <p class="meta"><a href="${permalink}">${date}</a> · ${item.verb} · via
      <a href="/@${username}/service/${item.service}">${item.service}</a></p>
    </article>`;
  }

  function colorRules(mapProp) {
    return Object.entries(SVC).filter(([s]) => s !== "native")
      .map(([s, col]) => `article.item:has(a[href*="/service/${s}"]){ ${mapProp}:${col}; }`).join("\n");
  }
  function runRules(fn) {
    return Object.keys(SVC).filter((s) => s !== "native").map((s) => {
      const A = `article.item:has(a[href*="/service/${s}"])`;
      return fn(A);
    }).join("\n");
  }

  const ICON_BASE = `
.svc-ico{ display:inline-flex; flex:none; }
.svc-ico img,.svc-ico svg{ width:100%; height:100%; display:block; }`;

  // ---------- THREAD v2 (same theme, real icons instead of emoji) ----------
  const THREAD2 = `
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
${ICON_BASE}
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
${colorRules("--svc")}
article.item:has(a[href*="/service/native"]){ --svc:#f0abfc; }
article.item:has(a[href*="/service/native"])::after{ width:20px; height:20px; left:2px; top:3px; box-shadow:0 0 0 1px var(--svc), 0 0 24px 2px var(--svc); }
article.item:has(a[href*="/service/native"]) .svc-ico{ color:#f0abfc; width:17px; height:17px; }
article.item:has(a[href*="/service/native"]) h3{ font-size:1.3rem; }
article.item:has(a[href*="/service/native"]) .body{ font-size:1.16rem; line-height:1.5; color:#eef1f6; }
${runRules((A) => `${A} + ${A}{ padding-bottom:12px; margin-top:-4px; }
${A} + ${A} h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
${A} + ${A} h3 a{ color:#aeb7c6; }
${A} + ${A} .svc-ico{ width:12px; height:12px; opacity:.7; transform:translateY(3px); }
${A} + ${A} .body, ${A} + ${A} img.lead, ${A} + ${A} .meta{ display:none; }
${A} + ${A}::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }`)}
nav.pager{ padding:8px 0 0 40px; }
nav.pager a{ color:#8fb4ff; font-family:"JetBrains Mono"; text-decoration:none; font-size:.85rem; }
@media (min-width:820px){
  header.profile h1{ font-size:2.4rem; }
  article.item:hover::after{ transform: scale(1.28); }
  article.item:has(a[href*="/service/native"]):hover::after{ transform: scale(1.15); }
}`;

  // ---------- LEDGER v2 (EB Garamond + Helvetica; quiet warm grays) ----------
  const LEDGER2 = `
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
${ICON_BASE}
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
${runRules((A) => `${A} + ${A}{ padding:7px 0; border-bottom:none; }
${A} + ${A} h3{ font-family:"Helvetica Neue",Helvetica,Arial,sans-serif; font-size:.86rem; font-weight:400; color:var(--muted); }
${A} + ${A} h3 a{ color:var(--muted); }
${A} + ${A} .svc-ico{ width:11px; height:11px; opacity:.55; }
${A} + ${A} .body, ${A} + ${A} img.lead, ${A} + ${A} .meta{ display:none; }`)}
nav.pager{ padding:28px 0 64px; }
nav.pager a{ font-family:"EB Garamond",serif; font-style:italic; font-size:1.1rem; color:var(--accent); text-decoration:none; }
nav.pager a:hover{ text-decoration:underline; }
@media (min-width:820px){
  body{ max-width:42rem; }
  header.profile h1{ font-size:3.1rem; }
  article.item:has(a[href*="/service/native"]) .body{ font-size:1.55rem; }
}`;

  // ---------- VOLT (new: charcoal + acid yellow, big display type) ----------
  const VOLT = `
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
${ICON_BASE}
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
${colorRules("--svc")}
article.item:has(a[href*="/service/native"]){ background:var(--volt); border-color:var(--volt); }
article.item:has(a[href*="/service/native"]) .svc-ico{ background:rgba(0,0,0,.1); border-color:rgba(0,0,0,.14); color:var(--volt-ink); }
article.item:has(a[href*="/service/native"]) .body{ color:#20200c; font-size:1.24rem; line-height:1.42; font-weight:500; letter-spacing:-.012em; }
article.item:has(a[href*="/service/native"]) .body em{ font-style:normal; border-bottom:2px solid rgba(0,0,0,.35); }
article.item:has(a[href*="/service/native"]) .meta{ color:#63631f; }
article.item:has(a[href*="/service/native"]) .meta a{ color:#63631f; }
article.item:has(a[href*="/service/native"]) img.lead{ width:calc(100% + 36px); max-width:none; margin:14px -18px 0; border-radius:0; max-height:none; }
${runRules((A) => `${A} + ${A}{ background:transparent; border-color:transparent; padding:6px 18px; margin:2px 0; border-radius:10px; }
${A} + ${A} h3{ font-size:.9rem; font-weight:500; }
${A} + ${A} h3 a{ color:#b9b9a9; }
${A} + ${A} .svc-ico{ width:20px; height:20px; border-radius:6px; }
${A} + ${A} .svc-ico img{ width:11px; height:11px; }
${A} + ${A} .body, ${A} + ${A} img.lead, ${A} + ${A} .meta{ display:none; }`)}
nav.pager{ padding:26px 0 44px; text-align:center; }
nav.pager a{ display:inline-block; background:var(--volt); color:var(--volt-ink); font-weight:700; padding:13px 30px; border-radius:999px; text-decoration:none; letter-spacing:-.01em; }
nav.pager a:hover{ filter:brightness(1.07); }
@media (min-width:820px){
  body{ max-width:44rem; }
  header.profile h1{ font-size:4.2rem; }
  article.item:hover{ transform:translateY(-3px); border-color:color-mix(in srgb, var(--svc) 55%, var(--line)); }
  article.item:has(a[href*="/service/native"]):hover{ border-color:var(--volt); }
}`;

  const THEME_CSS = { thread2: THREAD2, ledger2: LEDGER2, volt: VOLT };
  const HEX_FOR = {
    thread2: (s) => SVC[s],
    ledger2: () => "8f8e83",
    volt: (s) => SVC[s],
  };

  function buildDoc2(themeKey) {
    const u = "mitch";
    const items = sampleItems();
    const hexFor = HEX_FOR[themeKey];
    const body = `<header class="profile">
        <h1><a href="/@${u}">Mitch Ellery</a></h1>
        <p class="handle">@${u}@mitch.example · 42 followers</p>
        <p>Designer, cyclist, occasional writer. Everything I do online, in one stream.</p>
      </header>
      ${items.map((it, i) => itemCard(it, u, i, hexFor)).join("")}
      <nav class="pager"><a href="?before=x">Older →</a></nav>`;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <title>Mitch Ellery</title><style>${THEME_CSS[themeKey]}</style></head><body>${body}</body></html>`;
  }

  /* ================= LifePress app (dashboard) surfaces ================= */

  const I = {
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    heartFill: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    repeat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
    reply: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
    pen: PEN,
    rss: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1" fill="currentColor"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="21" y1="4" x2="14" y2="4"/><line x1="10" y1="4" x2="3" y2="4"/><line x1="21" y1="12" x2="12" y2="12"/><line x1="8" y1="12" x2="3" y2="12"/><line x1="21" y1="20" x2="16" y2="20"/><line x1="12" y1="20" x2="3" y2="20"/><line x1="14" y1="2" x2="14" y2="6"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="16" y1="18" x2="16" y2="22"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
    image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20"/><path d="M2 12h20"/></svg>`,
  };

  const APP_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
:root{ --bg:#111113; --panel:#18181c; --panel2:#1f1f25; --line:#28282f; --fg:#ededf2; --muted:#8b8b96; --volt:#d9f542; --ink:#16160a; }
*{ box-sizing:border-box; } html,body{ margin:0; }
body{ font-family:"Archivo",system-ui,sans-serif; background:var(--bg); color:var(--fg); line-height:1.5; -webkit-font-smoothing:antialiased; font-size:14px; }
svg{ width:16px; height:16px; }
.wrap{ max-width:660px; margin:0 auto; padding:0 20px 60px; }
.topbar{ display:flex; align-items:center; justify-content:space-between; gap:16px; padding:20px 0 18px; }
.brand{ display:flex; align-items:center; gap:9px; font-weight:700; font-size:16px; letter-spacing:-.02em; }
.brand::before{ content:""; width:11px; height:11px; border-radius:3px; background:var(--volt); }
.topright{ display:flex; align-items:center; gap:10px; color:var(--muted); }
.iconbtn{ display:grid; place-items:center; width:34px; height:34px; border-radius:10px; background:var(--panel); border:1px solid var(--line); color:var(--muted); }
.me{ width:34px; height:34px; border-radius:50%; background:linear-gradient(135deg,#7c5cff,#f472b6); display:grid; place-items:center; font-size:12px; font-weight:700; color:#fff; }
.tabs{ display:flex; gap:4px; background:var(--panel); border:1px solid var(--line); border-radius:12px; padding:4px; margin-bottom:16px; }
.tab{ flex:1; display:flex; align-items:center; justify-content:center; gap:7px; padding:8px 10px; border-radius:9px; color:var(--muted); font-weight:500; font-size:13px; }
.tab.on{ background:var(--volt); color:var(--ink); font-weight:700; }
.tab .badge{ min-width:17px; height:17px; padding:0 5px; border-radius:9px; background:var(--volt); color:var(--ink); font-size:10.5px; font-weight:700; display:grid; place-items:center; }
.tab.on .badge{ background:var(--ink); color:var(--volt); }
.filters{ display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:14px; }
.chip{ display:inline-flex; align-items:center; gap:6px; padding:5px 11px; border-radius:999px; border:1px solid var(--line); background:var(--panel); color:var(--muted); font-size:12px; font-weight:500; }
.chip.on{ border-color:var(--volt); color:var(--fg); }
.chip.on::before{ content:""; width:6px; height:6px; border-radius:50%; background:var(--volt); }
.chip .n{ color:var(--muted); font-family:"JetBrains Mono",monospace; font-size:10.5px; }
.spacer{ flex:1; }
.ghost{ background:none; border:none; color:var(--muted); font-size:12px; font-weight:500; display:inline-flex; align-items:center; gap:5px; }
.card{ position:relative; background:var(--panel); border:1px solid var(--line); border-radius:16px; padding:14px 16px; margin-bottom:10px; }
.card.read{ opacity:.62; }
.boost{ display:flex; align-items:center; gap:6px; color:var(--muted); font-size:11.5px; margin:0 0 8px; }
.boost svg{ width:12px; height:12px; }
.row{ display:flex; align-items:center; gap:10px; }
.ava{ width:36px; height:36px; border-radius:50%; display:grid; place-items:center; font-size:12px; font-weight:700; color:#fff; flex:none; }
.who{ min-width:0; display:flex; flex-direction:column; }
.who b{ font-size:13.5px; font-weight:600; }
.who span{ color:var(--muted); font-size:11.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.src{ margin-left:auto; color:var(--muted); font-family:"JetBrains Mono",monospace; font-size:10px; text-transform:uppercase; letter-spacing:.08em; padding:3px 8px; border:1px solid var(--line); border-radius:6px; flex:none; }
.time{ color:var(--muted); font-size:11.5px; flex:none; }
.dot{ width:7px; height:7px; border-radius:50%; background:var(--volt); flex:none; }
.txt{ color:#cfcfc5; margin:9px 0 0; font-size:13.5px; }
.txt p{ margin:5px 0; }
.txt b.t{ color:var(--fg); font-size:14.5px; font-weight:600; display:block; }
.card img.pic{ width:100%; border-radius:10px; margin-top:9px; display:block; max-height:240px; object-fit:cover; }
.acts{ display:flex; align-items:center; gap:4px; margin-top:10px; }
.act{ display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:9px; background:none; border:none; color:var(--muted); font-size:12px; font-weight:500; }
.act.on{ color:var(--volt); }
.act:hover{ background:var(--panel2); }
.acts .end{ margin-left:auto; }
.replybox{ display:flex; gap:8px; margin-top:10px; }
.replybox input{ flex:1; background:var(--bg); border:1px solid var(--line); border-radius:10px; padding:9px 12px; color:var(--fg); font-family:inherit; font-size:13px; }
.btn{ display:inline-flex; align-items:center; gap:7px; background:var(--volt); color:var(--ink); border:none; border-radius:10px; padding:9px 16px; font-weight:700; font-size:13px; font-family:inherit; }
.btn.sm{ padding:7px 13px; font-size:12px; }
.btn.line{ background:none; border:1px solid var(--line); color:var(--muted); font-weight:500; }
a{ color:var(--volt); }`;

  /* Light mode: same structure, warm paper palette; solid yellow fills keep
     dark ink text, yellow-as-text switches to olive for contrast. */
  const LIGHT_CSS = `
:root{ --bg:#f5f5ef; --panel:#fffffc; --panel2:#eeeee4; --line:#e2e2d5; --fg:#1d1d16; --muted:#77776c; --ink:#16160a; }
body{ background:var(--bg); color:var(--fg); }
.card{ box-shadow:0 1px 2px rgba(30,30,20,.05); }
.txt{ color:#4a4a40; }
.dot{ background:#aabf12; }
.act.on{ color:#74850f; }
.act:hover{ background:var(--panel2); }
.iconbtn{ background:#fff; }
.replybox input{ background:#fff; }
.chip.on::before{ background:#aabf12; }
.tabbar{ background:rgba(250,250,244,.92); }
.tb.on{ color:#5c690b; }
.tbdg{ background:#1d1d16; color:var(--volt); }
.homeind{ background:rgba(0,0,0,.3); }
.fab{ box-shadow:0 12px 30px -8px rgba(110,120,15,.4); }
.itemrow .m .ok, .itemrow .m .pen{ color:#74850f; }`;

  function appShell(inner, opts = {}) {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <title>LifePress</title><style>${APP_CSS}${opts.extraCss || ""}${opts.light ? LIGHT_CSS : ""}</style></head><body>${inner}</body></html>`;
  }

  function ava(initials, bg) {
    return `<span class="ava" style="background:${bg}">${initials}</span>`;
  }
  function tabs(active, badges = { home: 4, alerts: 3 }) {
    const t = (id, label, badge) =>
      `<div class="tab ${active === id ? "on" : ""}">${label}${badge ? `<span class="badge">${badge}</span>` : ""}</div>`;
    return `<nav class="tabs">${t("home", "Home", badges.home)}${t("alerts", "Alerts", badges.alerts)}${t("posts", "Posts")}${t("sources", "Sources")}</nav>`;
  }
  function topbar() {
    return `<header class="topbar"><div class="brand">LifePress</div>
      <div class="topright"><span class="iconbtn">${I.search}</span><span class="iconbtn">${I.sliders}</span><span class="me">ME</span></div></header>`;
  }

  function readerCards(compact) {
    const pic1 = img(640, 300, "#2f4858", "#0b1c26", "article hero — via RSS");
    const pic2 = img(640, 340, "#4c1d95", "#1e1b4b", "photo — from Bluesky");
    return `
    <article class="card">
      <div class="row"><span class="dot"></span>${ava("LO", "#7c5cff")}
        <div class="who"><b>Lena Okafor</b><span>@lena@hachyderm.io</span></div>
        <span class="src">Fediverse</span><span class="time">12m</span></div>
      <div class="txt"><p>Finally moved the blog off the platform treadmill and onto my own domain. POSSE feels like exhaling. Write once, syndicate everywhere, own the archive.</p></div>
      <div class="acts"><button class="act">${I.heart} 3</button><button class="act">${I.repeat}</button><button class="act">${I.reply} Reply</button><button class="act end">${I.check} Read</button></div>
    </article>
    <article class="card">
      <div class="boost">${I.repeat} Boosted by Sam Reyes</div>
      <div class="row"><span class="dot"></span>${ava("KT", "#0ea5e9")}
        <div class="who"><b>Kai Tanaka</b><span>@kai.bsky.social</span></div>
        <span class="src">Bluesky</span><span class="time">1h</span></div>
      <div class="txt"><p>Shipped the winter photo set — 36 frames from the coast.</p></div>
      <img class="pic" src="${pic2}" alt=""/>
      <div class="acts"><button class="act on">${I.heartFill} 18</button><button class="act on">${I.repeat} 4</button><button class="act">${I.reply} Reply</button><button class="act end">${I.check} Read</button></div>
    </article>
    <article class="card">
      <div class="row"><span class="dot"></span>${ava("AW", "#f59e0b")}
        <div class="who"><b>A Working Library</b><span>aworkinglibrary.com</span></div>
        <span class="src">RSS</span><span class="time">3h</span></div>
      <div class="txt"><b class="t">Writing as thinking, revisited</b><p>Notes on why the act of writing remains the cheapest simulator we have for our own ideas${compact ? "…" : " — and what that means for tools that promise to write for us."}</p></div>
      ${compact ? "" : `<img class="pic" src="${pic1}" alt=""/>`}
      <div class="acts"><button class="act">${I.heart}</button><button class="act">${I.reply} Reply</button><button class="act end">${I.check} Read</button></div>
    </article>
    <article class="card">
      <div class="row"><span class="dot"></span>${ava("MB", "#10b981")}
        <div class="who"><b>Maya Brooks</b><span>@maya@mastodon.social</span></div>
        <span class="src">Fediverse</span><span class="time">5h</span></div>
      <div class="txt"><p>@mitch the lifestream idea finally clicked for me — it's a diary that writes itself.</p></div>
      <div class="replybox"><input value="Exactly — the microblog is the spine, everything else is" /><button class="btn sm">Reply</button></div>
    </article>
    <article class="card read">
      <div class="row">${ava("VG", "#64748b")}
        <div class="who"><b>Vera Codes</b><span>veracodes.dev</span></div>
        <span class="src">RSS</span><span class="time">1d</span></div>
      <div class="txt"><b class="t">SQLite is all you need (still)</b></div>
      <div class="acts"><button class="act">${I.heart}</button><button class="act end">${I.check} Unread</button></div>
    </article>`;
  }

  function readerDoc(light) {
    const inner = `<div class="wrap">${topbar()}${tabs("home")}
      <div class="filters">
        <span class="chip on">All</span><span class="chip">Social</span><span class="chip">News</span>
        <span style="width:1px;height:18px;background:var(--line);margin:0 2px;"></span>
        <span class="chip on">Fediverse <span class="n">8</span></span>
        <span class="chip on">Bluesky <span class="n">3</span></span>
        <span class="chip">RSS <span class="n">5</span></span>
        <span class="spacer"></span>
        <button class="ghost">Unread only</button>
        <button class="ghost">${I.check} Mark all read</button>
      </div>
      ${readerCards(false)}
      <div style="text-align:center;padding:8px 0 20px;"><button class="btn line">Load older</button></div>
    </div>`;
    return appShell(inner, { light });
  }

  function publishDoc(light) {
    const thumb = img(120, 120, "#7c3aed", "#f472b6", "");
    const row = (title, meta, extra, dim) => `
      <div class="itemrow${dim ? " dim" : ""}">
        <div class="min"><p class="t">${title}</p><p class="m">${meta}</p></div>
        <div class="ops">${extra || ""}<button class="op">Hide</button><button class="op del">Delete</button></div>
      </div>`;
    const inner = `<div class="wrap">${topbar()}${tabs("posts")}
      <section class="card" style="padding:0;">
        <header style="display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid var(--line);">
          <b style="font-size:14px;">Compose</b>
          <div style="display:flex;gap:5px;">
            <span class="chip on" style="background:var(--volt);border-color:var(--volt);color:var(--ink);font-weight:700;">note</span>
            <span class="chip">link</span><span class="chip">photo</span>
          </div>
        </header>
        <div style="padding:14px 16px;">
          <div style="background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:12px 14px;min-height:84px;color:var(--fg);font-size:14.5px;line-height:1.55;">Spent the morning tuning the burst-grouping heuristic — six GitHub pushes now fold into one quiet row instead of six loud cards. Small change, calmer timeline.<span style="display:inline-block;width:1.5px;height:16px;background:var(--volt);vertical-align:-3px;margin-left:1px;"></span></div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:12px;">
            <span class="iconbtn" title="Attach photo">${I.image}</span>
            <span style="width:1px;height:18px;background:var(--line);"></span>
            <span style="color:var(--muted);font-size:12px;">Also post to</span>
            <span class="chip on">Mastodon</span>
            <span class="chip on">Bluesky</span>
            <span class="spacer"></span>
            <span style="color:var(--muted);font-family:'JetBrains Mono',monospace;font-size:11px;">212</span>
            <button class="btn">Publish</button>
          </div>
        </div>
      </section>
      <section class="card" style="padding:0;margin-top:14px;">
        <header style="display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--line);">
          <b style="font-size:14px;">Recent items</b><span style="color:var(--muted);font-size:12px;">Timeline shows public items only</span>
        </header>
        ${row("Note — “Spent the weekend rebuilding my lifestream…”", `<span class="pen">✎</span>native · 2026-07-11 · federated <span class="ok">✓</span> · mastodon ✓ · bluesky ✓`)}
        ${row(`<img src="${thumb}" class="th" alt=""/> Photo — Golden hour over the bridge`, "native · 2026-07-10 · federated <span class='ok'>✓</span>")}
        ${row("Starred sindresorhus/ky", "github · 2026-07-10 · federated <span class='ok'>✓</span>")}
        ${row("Liked: lo-fi beats to debug to (3 hr loop)", "youtube · 2026-07-09 · hidden", "", true)}
        ${row("Checked in at Blue Bottle Coffee — Ferry Building", "swarm · 2026-07-09 · federated <span class='ok'>✓</span>")}
        ${row("Past Lives ★★★★½", "letterboxd · 2026-07-08 · federated <span class='ok'>✓</span>")}
      </section>
    </div>`;
    const extraCss = `
      .itemrow{ display:flex; align-items:center; justify-content:space-between; gap:14px; padding:11px 16px; border-bottom:1px solid var(--line); }
      .itemrow:last-child{ border-bottom:none; }
      .itemrow.dim .min{ opacity:.5; }
      .itemrow .t{ margin:0; font-size:13.5px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; display:flex; align-items:center; gap:8px; }
      .itemrow .th{ width:26px; height:26px; border-radius:6px; object-fit:cover; }
      .itemrow .m{ margin:2px 0 0; color:var(--muted); font-family:'JetBrains Mono',monospace; font-size:10.5px; }
      .itemrow .m .ok{ color:var(--volt); }
      .itemrow .m .pen{ color:var(--volt); margin-right:4px; }
      .itemrow .min{ min-width:0; }
      .ops{ display:flex; gap:6px; flex:none; }
      .op{ background:none; border:1px solid var(--line); border-radius:8px; color:var(--muted); font-size:11.5px; padding:5px 10px; font-family:inherit; }
      .op.del{ color:#f87171; border-color:rgba(248,113,113,.3); }`
      + (light ? "\n.op.del{ color:#c04343; border-color:rgba(192,67,67,.35); }" : "");
    return appShell(inner, { extraCss, light });
  }

  function iosDoc(light) {
    const inner = `
    <div class="statusbar">
      <span class="sb-time">9:41</span>
      <span class="sb-right">
        <svg viewBox="0 0 18 12" width="17" height="11"><rect x="0" y="7" width="3" height="5" rx="1" fill="currentColor"/><rect x="5" y="5" width="3" height="7" rx="1" fill="currentColor"/><rect x="10" y="2.5" width="3" height="9.5" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" opacity=".35"/></svg>
        <svg viewBox="0 0 25 12" width="25" height="12"><rect x="0.5" y="0.5" width="21" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor"/><rect x="23" y="4" width="2" height="4" rx="1" fill="currentColor" opacity=".5"/></svg>
      </span>
    </div>
    <div class="apphead">
      <div class="brand">LifePress</div>
      <div class="topright"><span class="iconbtn">${I.search}</span><span class="iconbtn" style="position:relative;">${I.bell}<span class="bdg">3</span></span></div>
    </div>
    <div class="filters" style="padding:0 16px;flex-wrap:nowrap;overflow:hidden;">
      <span class="chip on">All</span><span class="chip">Social</span><span class="chip">News</span>
      <span class="spacer"></span><button class="ghost">Unread</button>
    </div>
    <div class="feed">${readerCards(true)}</div>
    <button class="fab">${I.plus}</button>
    <nav class="tabbar">
      <div class="tb on">${I.home}<span>Home</span><span class="tbdg">4</span></div>
      <div class="tb">${I.bell}<span>Alerts</span><span class="tbdg">3</span></div>
      <div class="tb">${I.pen}<span>Posts</span></div>
      <div class="tb">${I.rss}<span>Sources</span></div>
    </nav>
    <div class="homeind"></div>`;
    const extraCss = `
      body{ padding:0; }
      .statusbar{ display:flex; align-items:center; justify-content:space-between; padding:calc(14px + env(safe-area-inset-top, 0px)) 28px 6px; font-size:14px; font-weight:600; }
      .sb-right{ display:flex; align-items:center; gap:6px; }
      .apphead{ display:flex; align-items:center; justify-content:space-between; padding:8px 16px 12px; }
      .apphead .brand{ font-size:19px; }
      .bdg{ position:absolute; top:-4px; right:-4px; min-width:16px; height:16px; padding:0 4px; border-radius:8px; background:var(--volt); color:var(--ink); font-size:9.5px; font-weight:800; display:grid; place-items:center; }
      .feed{ padding:12px 12px calc(120px + env(safe-area-inset-bottom, 0px)); }
      .fab{ position:fixed; right:18px; bottom:calc(92px + env(safe-area-inset-bottom, 0px)); width:54px; height:54px; border-radius:50%; background:var(--volt); color:var(--ink); border:none; display:grid; place-items:center; box-shadow:0 12px 30px -8px rgba(217,245,66,.45); }
      .fab svg{ width:22px; height:22px; }
      .tabbar{ position:fixed; left:0; right:0; bottom:0; display:flex; background:rgba(17,17,19,.92); -webkit-backdrop-filter:blur(16px); backdrop-filter:blur(16px); border-top:1px solid var(--line); padding:6px 8px calc(6px + env(safe-area-inset-bottom, 18px)); }
      .tb{ position:relative; flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; padding:7px 0 4px; color:var(--muted); font-size:10px; font-weight:600; border-radius:12px; }
      .tb svg{ width:21px; height:21px; }
      .tb.on{ color:var(--volt); }
      .tbdg{ position:absolute; top:2px; left:calc(50% + 6px); min-width:15px; height:15px; padding:0 4px; border-radius:8px; background:var(--volt); color:var(--ink); font-size:9px; font-weight:800; display:grid; place-items:center; }
      .homeind{ position:fixed; bottom:8px; left:50%; transform:translateX(-50%); width:134px; height:5px; border-radius:3px; background:rgba(255,255,255,.32); z-index:10; }`;
    return appShell(inner, { extraCss, light });
  }

  window.LP2 = { buildDoc2, THEME_CSS, readerDoc, publishDoc, iosDoc };
})();
