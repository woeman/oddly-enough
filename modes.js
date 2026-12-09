// Oddly Enough · reading modes. COMICS is the original funny-pages feed (app.js);
// PROTOTYPES, NEWS and UPLINK are drawn here. Routes are hashes so Back and deep links work:
//   #comics · #prototypes[/<category>[/<story>]] · #news[/cedent/<edition>[/<page>]] · #uplink
(() => {
  const MODES = ["comics", "prototypes", "news", "uplink"];
  const views = {comics: $("#main"), prototypes: $("#protoView"), news: $("#newsView"), uplink: $("#uplinkView")};
  const cache = {};
  let current = null, lastHash = null;

  async function getJSON(path) {
    if (!cache[path]) cache[path] = fetch(path).then(r => { if (!r.ok) throw new Error(path + " " + r.status); return r.json(); })
      .catch(error => { delete cache[path]; throw error; });
    return cache[path];
  }
  const failNote = (what) => `<p class="empty">${esc(what)} could not load. Please try again when connected.</p>`;
  const top = () => scrollTo({top: 0, behavior: "auto"});

  function setMode(mode) {
    for (const m of MODES) views[m].hidden = m !== mode;
    document.body.dataset.mode = mode;
    document.body.classList.toggle("mode-uplink", mode === "uplink");
    for (const a of document.querySelectorAll(".dock [data-mode]")) {
      const on = a.dataset.mode === mode;
      a.classList.toggle("dock-on", on);
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    }
    if (current === "uplink" && mode !== "uplink") window.OddlyUplink?.stop();
    if (mode !== "prototypes") closePrototypeArt();
    current = mode;
  }

  async function route() {
    const requestedHash = location.hash;
    // Back/Forward can change the chapter while a plate is open; dismiss it before routing.
    closePrototypeArt();
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    const mode = MODES.includes(parts[0]) ? parts[0] : "comics";
    const was = current;
    setMode(mode);
    if (mode === "comics") {
      document.title = "Oddly Enough · The Funny Pages";
      // #comics is the comics-only feed; the bare address keeps the original mixed feed.
      if (parts[0] === "comics" && filter !== "Comics" && location.hash !== lastHash) setFilter("Comics");
      else if (was && was !== "comics") top();
      lastHash = location.hash;
      return;
    }
    lastHash = location.hash;
    top();
    try {
      if (mode === "prototypes") await showPrototypes(parts.slice(1));
      if (mode === "news") await showNews(parts.slice(1));
      if (mode === "uplink") await showUplink(parts.slice(1));
    } catch (error) {
      if (location.hash !== requestedHash) return;
      console.warn(error);
      if (mode === "uplink") views.uplink.querySelector(".mode-status").innerHTML = failNote("Uplink");
      else views[mode].innerHTML = failNote("This section");
    }
  }

  // ---------- PROTOTYPES: Yohaku (余白), a bilingual literary edition of 25 stories ----------
  // #prototypes is the Yohaku title page. #prototypes/<category|all> filters its index by subject and
  // #prototypes/<category|all>/<story-id> opens one story. The reader lives in js/anthology.js.
  function closePrototypeArt() {
    const dialog = document.getElementById("yohakuPlateDialog");
    if (dialog?.open) dialog.close("route");
  }

  async function showPrototypes(parts) {
    const hash = location.hash;
    const isCurrent = () => current === "prototypes" && location.hash === hash;
    const {showYohaku} = await import("./js/anthology.js?v=20");
    if (isCurrent()) await showYohaku(views.prototypes, parts, {isCurrent});
  }

  // ---------- NEWS: Cedent volumes, reported stories, today's dispatches ----------
  const paras = list => list.map(p => `<p>${p}</p>`).join("");
  const linkList = (list, label = "Sources") => list.length ? `<details class="transcript sources"><summary>${esc(label)} · ${list.length}</summary><ol>${list.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.label)}</a></li>`).join("")}</ol></details>` : "";

  function cedentAllPages(ed) {
    return `<header class="paper-masthead ced compact"><p class="stamp">${esc(ed.ribbon)}</p><h2>${esc(ed.masthead)} · ${esc(ed.no)}</h2><p class="ced-tag">${esc(ed.tagline)}</p><p>${esc(ed.datebar)}</p><p class="ced-stand">${esc(ed.standfirst)}</p></header>
      <nav class="chips page-chips" aria-label="Pages of Cedent ${esc(ed.no)}">${ed.pages.map(p => `<a href="#cedent-page-${p.n}" data-scroll="cedent-page-${p.n}">${p.n} · ${esc(p.title)}</a>`).join("")}</nav>
      <div class="feed">${ed.pages.map(pg => `
        <article class="post cedent-page" id="cedent-page-${pg.n}" aria-labelledby="cedPageTitle${pg.n}">
          <div class="post-head"><span class="stamp">Cedent · ${esc(ed.no)} · page ${pg.n} of ${ed.pages.length}</span><span class="number">${esc(ed.date.toUpperCase())}</span></div>
          <h3 class="ced-page-title" id="cedPageTitle${pg.n}">${esc(pg.title)}</h3>${pg.blurb ? `<p class="standfirst">${esc(pg.blurb)}</p>` : ""}
          <div class="ced-body">${blocksHTML(pg.blocks)}</div>
        </article>`).join("")}</div>
      <p class="source">Text edition, typeset for Oddly Enough; the engravings and charts are left out.</p>`;
  }

  // Each reported story and dispatch is a collapsed dropdown. The summary line is the title plus a short
  // Kohler-style one-liner (`kohler`); the opened content starts with the plain-English summary (`plain`).
  const plainBlock = item => (item.plain && item.plain.length) ? `<div class="plain-block"><p class="block-label">In plain English</p><div class="column-body">${paras(item.plain.map(esc))}</div></div>` : "";
  const dropdownSummary = (kicker, number, title, teaser) => `<summary class="news-summary">
        <span class="news-summary-text">
          <span class="news-summary-meta"><span class="stamp">${esc(kicker)}</span><span class="number">${esc(number)}</span></span>
          <span class="news-summary-title">${esc(title)}</span>
          ${teaser ? `<span class="news-summary-teaser">${esc(teaser)}</span>` : ""}
        </span>
        <span class="news-chevron" aria-hidden="true"></span>
      </summary>`;

  function storyDropdown(s, i) {
    return `<details class="post news-card news-dropdown" id="news-${esc(s.id)}">
      ${dropdownSummary(s.kicker, `NEWS / ${String(i + 1).padStart(3, "0")}`, s.title, s.kohler)}
      <div class="news-dropdown-body">
        ${plainBlock(s)}
        <p class="standfirst">${esc(s.standfirst)}</p>
        <div class="column-body">${paras(s.report)}</div>
        <details class="transcript sources"><summary>Sources · ${s.sources.length}</summary><ol>${s.sources.map(x => `<li><b>${esc(x.code)}</b> ${esc(x.label)} · <a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(x.url).hostname.replace(/^www\./, ""))}</a></li>`).join("")}</ol></details>
        <div class="post-actions"><span class="source">${esc(s.note)}</span></div>
      </div>
    </details>`;
  }

  function satireDropdown(item, i) {
    return `<details class="post news-card satire-card news-dropdown" id="dispatch-${esc(item.id)}">
      ${dropdownSummary(item.kicker, `DISPATCH / ${String(i + 1).padStart(3, "0")}`, item.headline, item.kohler)}
      <div class="news-dropdown-body">
        ${plainBlock(item)}
        <div class="satire-block"><p class="block-label">Satire</p><div class="column-body">${paras(item.satire.map(esc))}</div></div>
        <div class="facts-block"><p class="block-label">What was reported</p><ul>${item.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>
        ${linkList(item.sources)}
      </div>
    </details>`;
  }

  async function showNews(rest) {
    const view = views.news;
    document.title = "News · Oddly Enough";
    // #news/cedent/<id>[/<page>] and the newer #news/section/<paper>/cedent/<id> both open a volume.
    let vol = "", legacyPage = 0;
    if (rest[0] === "cedent") { vol = rest[1] || ""; legacyPage = Number(rest[2]) || 0; }
    else if (rest[0] === "section" && rest[2] === "cedent") vol = rest[3] || "";
    const [news, ced, satire] = await Promise.all([
      getJSON("./data/news.json"),
      getJSON("./data/cedent/index.json"),
      getJSON("./data/news/satire-2026-12-09.json"),
    ]);
    const volMeta = ced.editions.find(e => e.id === vol);
    const volData = volMeta ? await getJSON(`./data/cedent/${encodeURIComponent(volMeta.id)}.json`) : null;
    view.innerHTML = `<div class="feed-heading mode-heading"><div><p class="edition-label">NEWS · EDITIONS, REPORTED STORIES AND DISPATCHES</p>
        <p class="feed-note">Reporting closed ${esc(news.updated)} · dispatches for ${esc(satire.date)}.</p></div></div>
      <form class="picker" aria-labelledby="cedLabel">
        <label id="cedLabel" for="cedentSelect">Sedent · Cedent volumes</label>
        <select id="cedentSelect" name="volume"><option value=""${volMeta ? "" : " selected"}>Choose a volume…</option>${ced.editions.map(e => `<option value="${esc(e.id)}"${volMeta && e.id === volMeta.id ? " selected" : ""}>Cedent ${esc(e.no)} · ${esc(e.date)}</option>`).join("")}</select>
        <p class="picker-note">${esc(ced.about)}</p>
      </form>
      <div id="cedentPanel" class="dash-panel">${volData ? cedentAllPages(volData) : ""}</div>
      <div class="feed-heading mode-heading sub" id="stories"><div><p class="edition-label">REPORTED STORIES · EDITION NO. 05, 8 DECEMBER</p>
        <p class="feed-note">Reporting closed ${esc(news.updated)}.</p></div></div>
      <div class="feed news-dropdowns">${news.stories.map(storyDropdown).join("")}</div>
      <div class="feed-heading mode-heading sub" id="dispatches"><div><p class="edition-label">${esc(satire.heading.toUpperCase())}</p>
        <p class="feed-note">${esc(satire.note)}</p></div></div>
      <div class="feed news-dropdowns">${satire.items.map(satireDropdown).join("")}</div>
      <p class="fin">REAL STORIES, REAL LINKS · SATIRE IS LABELLED · CEDENT IS SATIRE: FIGURES MARKED ● ARE REAL, THE REST ARE SAMPLE</p>`;

    const cedSel = $("#cedentSelect");
    cedSel.addEventListener("change", () => {
      const v = cedSel.value;
      const hash = v ? `#news/cedent/${v}` : "#news";
      if (location.hash !== hash) history.replaceState(null, "", hash);
      showNews(hash.replace(/^#news\/?/, "").split("/").filter(Boolean)).then(() => {
        $("#cedentSelect")?.focus({preventScroll: true});
        document.getElementById("cedentPanel")?.scrollIntoView({block: "start"});
      });
    });
    view.querySelectorAll("[data-scroll]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      document.getElementById(a.dataset.scroll)?.scrollIntoView({behavior: "smooth", block: "start"});
    }));
    if (legacyPage) document.getElementById(`cedent-page-${legacyPage}`)?.scrollIntoView({block: "start"});
  }

  function blocksHTML(blocks) {
    let html = "", list = null, dl = null;
    const close = () => { if (list) { html += `<ul>${list}</ul>`; list = null; } if (dl) { html += `<dl>${dl}</dl>`; dl = null; } };
    for (const b of blocks) {
      if (b.t === "li") { if (dl) close(); list = (list || "") + `<li>${b.x}</li>`; continue; }
      if (b.t === "dt" || b.t === "dd") { if (list) close(); dl = (dl || "") + `<${b.t}>${b.x}</${b.t}>`; continue; }
      close();
      if (b.t === "h2") html += `<h3 class="ck-sec">${b.x}</h3>`;
      else if (b.t === "h3") html += `<h3 class="ck-title">${b.x}</h3>`;
      else if (b.t === "h4" || b.t === "h5") html += `<h4>${b.x}</h4>`;
      else if (b.t === "k") html += `<p class="ck-kicker">${b.x}</p>`;
      else if (b.t === "deck") html += `<p class="ck-deck">${b.x}</p>`;
      else if (b.t === "by") html += `<p class="byline">${b.x}</p>`;
      else if (b.t === "q") html += `<blockquote>${b.x}</blockquote>`;
      else if (b.t === "note") html += `<p class="ck-note">${b.x}</p>`;
      else if (b.t === "s") html += `<p class="ck-s">${b.x}</p>`;
      else if (b.t === "table") html += `<div class="ck-table"><table>${b.rows.map((r, i) => `<tr>${r.map(c => i === 0 ? `<th scope="col">${c}</th>` : `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
      else html += `<p>${b.x}</p>`;
    }
    close();
    return html;
  }

  // ---------- UPLINK: Intergram's business feed, loaded only on first visit ----------
  let uplinkLoading = null;
  async function showUplink(rest) {
    document.title = "Uplink · Oddly Enough";
    if (!uplinkLoading) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "./uplink/uplink.css?v=18";
      document.head.append(css);
      uplinkLoading = import("./uplink/boot.js?v=18").then(m => m.boot($("#view-work")));
    }
    try { await uplinkLoading; } catch (error) { uplinkLoading = null; throw error; }
    window.OddlyUplink.show(rest);
  }

  window.oddlySetMode = setMode;
  // Pressing COMICS while already on #comics still returns to the comics-only feed.
  $('.dock a[data-mode="comics"]').addEventListener("click", () => { if (location.hash === "#comics" && filter !== "Comics") setFilter("Comics"); });
  window.addEventListener("hashchange", route);
  route();
})();
