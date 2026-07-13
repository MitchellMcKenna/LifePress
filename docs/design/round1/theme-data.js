/* Shared: sample timeline + the three candidate LifePress theme CSS strings.
   The CSS strings are the actual deliverable (paste-ready into themes/index.ts).
   Exposes window.LP = { buildDoc(themeKey), THEME_CSS }. */
(function () {
  const SVC = {
    github: "#c9d1d9", youtube: "#ff2d55", reddit: "#ff4500", letterboxd: "#00e054",
    bluesky: "#3b9cff", mastodon: "#8c8dff", strava: "#fc5200", hackernews: "#ff7a33",
    rss: "#f6a13a", yelp: "#ff1a1a", foursquare: "#fb4b7d", swarm: "#ffa000",
    goodreads: "#b0895e", pinterest: "#ff2d4b", instapaper: "#9aa0a6", trakt: "#ed4b3e",
    native: "#e879f9",
  };
  const ICONS = { github:"⌨️", rss:"📰", strava:"🏃", youtube:"📺", mastodon:"🐘",
    bluesky:"🦋", letterboxd:"🎬", hackernews:"🟧", reddit:"👽", native:"✏️" };

  function img(w, h, c1, c2, label) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0' stop-color='${c1}'/><stop offset='1' stop-color='${c2}'/></linearGradient>
      <pattern id='s' width='14' height='14' patternUnits='userSpaceOnUse' patternTransform='rotate(35)'>
      <rect width='7' height='14' fill='rgba(255,255,255,.06)'/></pattern></defs>
      <rect width='${w}' height='${h}' fill='url(#g)'/><rect width='${w}' height='${h}' fill='url(#s)'/>
      <text x='16' y='${h-16}' font-family='monospace' font-size='12' fill='rgba(255,255,255,.72)'>${label}</text></svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  function sampleItems() {
    return [
      { service:"native", verb:"wrote", title:null,
        bodyHtml:"<p>Rebuilt my lifestream this weekend. The whole point of self-hosting is that <em>everything</em> — the stars, the checkins, the half-finished notes — lands in one place I actually own. Ten years of me, un-siloed.</p>" },
      { service:"native", verb:"photo", title:null,
        bodyHtml:"<p>Golden hour over the bridge on tonight's ride.</p>",
        imageUrl:img(900,620,"#7c3aed","#f472b6","photo — bridge at dusk") },
      { service:"github", verb:"starred", title:"Starred sindresorhus/ky", url:"#" },
      { service:"github", verb:"pushed", title:"Pushed 3 commits to mitch/lifepress (main)", url:"#" },
      { service:"github", verb:"pushed", title:"Pushed 1 commit to mitch/dotfiles (main)", url:"#" },
      { service:"github", verb:"starred", title:"Starred tailwindlabs/tailwindcss", url:"#" },
      { service:"github", verb:"released", title:"Released v2.1.0 of mitch/lifepress", url:"#" },
      { service:"youtube", verb:"favorited", title:"Favorited: The design of everyday APIs — Rich Hickey", url:"#",
        imageUrl:img(640,360,"#ff2d55","#7a0f22","video — 42:11") },
      { service:"youtube", verb:"liked", title:"Liked: Building a modular synth from scratch — Aphex Labs", url:"#",
        imageUrl:img(640,360,"#334155","#0f172a","video — 18:04") },
      { service:"youtube", verb:"liked", title:"Liked: lo-fi beats to debug to (3 hr loop)", url:"#",
        imageUrl:img(640,360,"#0ea5e9","#155e75","video — 3:01:22") },
      { service:"native", verb:"wrote", title:null,
        bodyHtml:"<p>Note to self: the best interface for your own data is the one that gets out of the way.</p>" },
      { service:"letterboxd", verb:"rated", title:"Past Lives ★★★★½", url:"#",
        summaryHtml:"<p>Ached in the quietest way. Twenty-four years compressed into a look across a bar table.</p>",
        imageUrl:img(300,450,"#00e054","#065f36","poster") },
      { service:"reddit", verb:"commented", title:null,
        bodyHtml:"<p>This matches my experience exactly — the moment you stop treating the feed as a river and start treating it as an archive, the whole thing changes. r/selfhosted</p>" },
      { service:"reddit", verb:"upvoted", title:"Upvoted: “I replaced 6 SaaS tools with one Raspberry Pi”", url:"#" },
      { service:"foursquare", verb:"checked in", title:"Checked in at Blue Bottle Coffee — Ferry Building", url:"#" },
      { service:"goodreads", verb:"reviewed", title:"Finished “The Overstory” — Richard Powers ★★★★", url:"#",
        summaryHtml:"<p>A novel shaped like a tree. Slow to root, impossible to stop once the canopy closes over you.</p>",
        imageUrl:img(300,450,"#b0895e","#5c4326","cover") },
    ];
  }

  function itemCard(item, username, dayOffset) {
    const icon = ICONS[item.service] ?? "🔗";
    const d = new Date(Date.now() - dayOffset*86400000);
    const date = d.toISOString().slice(0,10);
    const permalink = `/@${username}/items/x`;
    const headline = item.title
      ? `<h3>${icon} <a href="${item.url ?? permalink}" rel="noopener">${item.title}</a></h3>`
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
    return Object.entries(SVC).filter(([s])=>s!=="native")
      .map(([s,col]) => `article.item:has(a[href*="/service/${s}"]){ ${mapProp}:${col}; }`).join("\n");
  }
  function runRules(fn) {
    return Object.keys(SVC).filter(s=>s!=="native").map(s => {
      const A = `article.item:has(a[href*="/service/${s}"])`;
      return fn(A);
    }).join("\n");
  }

  // ---------- AURORA ----------
  const AURORA = `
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
${colorRules("--svc")}
article.item:has(a[href*="/service/native"]){ --svc:#e879f9; margin:18px 12px; padding:22px; border-radius:26px;
  background:linear-gradient(160deg, rgba(232,121,249,.15), rgba(56,189,248,.10)), var(--glass2);
  border:1px solid rgba(232,121,249,.30); box-shadow:0 20px 54px -24px rgba(232,121,249,.55); }
article.item:has(a[href*="/service/native"])::before{ display:none; }
article.item:has(a[href*="/service/native"]) h3{ font-size:1.26rem; }
article.item:has(a[href*="/service/native"]) .body{ font-size:1.18rem; line-height:1.5; color:#f4ecff; }
article.item:has(a[href*="/service/native"]):has(img.lead) img.lead{ width:calc(100% + 44px); max-width:none; max-height:none; margin:-22px -22px 14px; border-radius:26px 26px 0 0; }
${runRules(A => `${A} + ${A}{ margin:-4px 12px 4px; padding:9px 16px 9px 20px; border-radius:12px; background:rgba(255,255,255,.03); box-shadow:none; -webkit-backdrop-filter:none; backdrop-filter:none; }
${A} + ${A} h3{ font-size:.92rem; font-weight:500; }
${A} + ${A} .body, ${A} + ${A} img.lead, ${A} + ${A} .meta{ display:none; }
${A} + ${A}::before{ top:8px; bottom:8px; width:2px; opacity:.55; }`)}
nav.pager{ text-align:center; padding:22px 0 50px; }
nav.pager a{ display:inline-block; padding:12px 26px; border-radius:999px; background:var(--glass2); border:1px solid var(--line); color:var(--fg); text-decoration:none; font-family:"Space Grotesk"; font-weight:500; }
nav.pager a:hover{ border-color:#c084fc; }
@media (min-width:820px){
  body>*{ max-width:700px; }
  header.profile{ padding-top:52px; }
  header.profile h1{ font-size:2.8rem; }
  article.item:hover{ transform:translateY(-4px) scale(1.012); border-color:color-mix(in srgb, var(--svc) 50%, var(--line)); box-shadow:0 28px 64px -30px rgba(0,0,0,.9), 0 0 42px -22px var(--svc); }
  article.item:has(a[href*="/service/native"]):hover{ transform:translateY(-5px) scale(1.018); }
}`;

  // ---------- LEDGER ----------
  const LEDGER = `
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
${colorRules("--svc")}
article.item:has(a[href*="/service/native"]){ --svc:var(--accent); padding:28px 0 28px 0; }
article.item:has(a[href*="/service/native"])::before{ display:none; }
article.item:has(a[href*="/service/native"]) h3{ font-size:1.45rem; }
article.item:has(a[href*="/service/native"]) .body{ font-family:"Newsreader"; font-size:1.34rem; line-height:1.52; color:#232320; }
article.item:has(a[href*="/service/native"]) .body p{ margin:.5rem 0; }
${runRules(A => `${A} + ${A}{ padding:7px 0 7px 18px; border-bottom:none; }
${A} + ${A} h3{ font-family:"IBM Plex Sans",system-ui,sans-serif; font-size:.95rem; font-weight:400; color:#55554f; }
${A} + ${A} h3 a{ color:#55554f; }
${A} + ${A} .body, ${A} + ${A} img.lead, ${A} + ${A} .meta{ display:none; }
${A} + ${A}::before{ top:15px; width:5px; height:5px; }`)}
nav.pager{ padding:26px 0 60px; }
nav.pager a{ color:var(--accent); text-decoration:none; font-family:"Newsreader"; font-style:italic; font-size:1.05rem; }
@media (min-width:820px){
  body{ max-width:44rem; }
  header.profile h1{ font-size:2.6rem; }
  article.item:has(a[href*="/service/native"]) h3{ font-size:1.65rem; }
  article.item:has(a[href*="/service/native"]) .body{ font-size:1.42rem; }
  article.item img.lead{ transition: transform .3s ease; }
  article.item:hover img.lead{ transform: scale(1.01); }
}`;

  // ---------- THREAD ----------
  const THREAD = `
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
${colorRules("--svc")}
article.item:has(a[href*="/service/native"]){ --svc:#f0abfc; }
article.item:has(a[href*="/service/native"])::after{ width:20px; height:20px; left:2px; top:3px; box-shadow:0 0 0 1px var(--svc), 0 0 24px 2px var(--svc); }
article.item:has(a[href*="/service/native"]) h3{ font-size:1.3rem; }
article.item:has(a[href*="/service/native"]) .body{ font-size:1.16rem; line-height:1.5; color:#eef1f6; }
${runRules(A => `${A} + ${A}{ padding-bottom:12px; margin-top:-4px; }
${A} + ${A} h3{ font-size:.92rem; font-weight:500; color:#aeb7c6; }
${A} + ${A} h3 a{ color:#aeb7c6; }
${A} + ${A} .body, ${A} + ${A} img.lead, ${A} + ${A} .meta{ display:none; }
${A} + ${A}::after{ width:8px; height:8px; left:8px; top:7px; background:#0b0e13; border:2px solid var(--svc); box-shadow:none; }`)}
nav.pager{ padding:8px 0 0 40px; }
nav.pager a{ color:#8fb4ff; font-family:"JetBrains Mono"; text-decoration:none; font-size:.85rem; }
@media (min-width:820px){
  header.profile h1{ font-size:2.4rem; }
  article.item:hover::after{ transform: scale(1.28); }
  article.item:has(a[href*="/service/native"]):hover::after{ transform: scale(1.15); }
}`;

  const THEME_CSS = { aurora: AURORA, ledger: LEDGER, thread: THREAD };

  function buildDoc(themeKey) {
    const u = "mitch";
    const items = sampleItems();
    const body = `<header class="profile">
        <h1><a href="/@${u}">Mitch Ellery</a></h1>
        <p class="handle">@${u}@mitch.example · 42 followers</p>
        <p>Designer, cyclist, occasional writer. Everything I do online, in one stream.</p>
      </header>
      ${items.map((it,i) => itemCard(it, u, i)).join("")}
      <nav class="pager"><a href="?before=x">Older →</a></nav>`;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <title>Mitch Ellery</title><style>${THEME_CSS[themeKey]}</style></head><body>${body}</body></html>`;
  }

  window.LP = { buildDoc, THEME_CSS };
})();
