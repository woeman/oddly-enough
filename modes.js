// Oddly Enough · reading modes. COMICS is the original funny-pages feed (app.js);
// PROTOTYPES, NEWS and UPLINK are drawn here. Routes are hashes so Back and deep links work:
//   #comics · #prototypes[/<paper>] · #news[/cedent/<edition>[/<page>]] · #uplink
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
    current = mode;
  }

  async function route() {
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
      if (mode === "prototypes") await showPrototypes(parts[1]);
      if (mode === "news") await showNews(parts.slice(1));
      if (mode === "uplink") await showUplink(parts.slice(1));
    } catch (error) {
      console.warn(error);
      if (mode === "uplink") views.uplink.querySelector(".mode-status").innerHTML = failNote("Uplink");
      else views[mode].innerHTML = failNote("This section");
    }
  }

  // ---------- PROTOTYPES: the thicker-papers edition ----------
  const PAPER_STYLE = {"the-kitchen-table": "kt", "the-sunday-ledger": "sl", "the-pay-packet": "pp", "the-last-straw": "ls"};
  const paras = list => list.map(p => `<p>${p}</p>`).join("");

  async function showPrototypes(paperId) {
    const view = views.prototypes;
    if (!view.innerHTML.trim()) view.innerHTML = '<p class="loading">Setting the type…</p>';
    const data = await getJSON("./data/prototypes.json");
    const ed = data.edition;
    const paper = data.papers.find(p => p.id === paperId);
    document.title = (paper ? paper.name + " · " : "") + "Prototypes · Oddly Enough";
    const head = `<div class="feed-heading mode-heading"><div><p class="edition-label">PROTOTYPES · ${esc(ed.label.toUpperCase())}</p>
      <p class="feed-note">${esc(ed.name)} No. ${esc(ed.no)}, “${esc(ed.title)}” · ${esc(ed.date)}</p></div></div>`;
    if (!paper) {
      view.innerHTML = head + `<p class="mode-intro">One week of real news, read from four political positions. Pick a paper. The columnists are invented; the facts are reported and sourced.</p>
        <section class="paper-grid" aria-label="The four papers">${data.papers.map((p, i) => `
          <a class="post paper-card ${PAPER_STYLE[p.id]}" href="#prototypes/${esc(p.id)}">
            <div class="post-head"><span class="stamp">${esc(p.position)}</span><span class="number">PAPER / ${String(i + 1).padStart(2, "0")}</span></div>
            <h2 class="paper-mast">${esc(p.name)}</h2>
            <ul class="paper-heads">${p.pieces.map(x => `<li>${esc(x.title)}</li>`).join("")}</ul>
            <span class="paper-open">Read ${esc(p.name)} →</span></a>`).join("")}
        </section>
        <section class="post numbers-box" aria-labelledby="numbersTitle"><div class="post-head"><span class="stamp">The edition in three numbers</span></div>
          <h2 id="numbersTitle">Three numbers</h2><div class="numbers">${data.numbers.map(n => `<div><b>${esc(n.figure)}</b><h3>${esc(n.title)}</h3><p>${n.text}</p></div>`).join("")}</div></section>
        <p class="fin">${esc(ed.note.toUpperCase())}</p>`;
      return;
    }
    const i = data.papers.indexOf(paper);
    const prev = data.papers[(i + 3) % 4], next = data.papers[(i + 1) % 4];
    view.innerHTML = head + `<nav class="crumbs" aria-label="Prototype navigation"><a href="#prototypes">← All four papers</a><span><a href="#prototypes/${esc(prev.id)}">‹ ${esc(prev.name)}</a> · <a href="#prototypes/${esc(next.id)}">${esc(next.name)} ›</a></span></nav>
      <header class="paper-masthead ${PAPER_STYLE[paper.id]}"><p class="stamp">${esc(paper.position)}</p><h1>${esc(paper.name)}</h1><p>${esc(ed.date)} · No. ${esc(ed.no)} · “${esc(ed.title)}”</p></header>
      <div class="feed">${paper.pieces.map(x => `
        <article class="post column ${PAPER_STYLE[paper.id]}" id="${esc(x.id)}">
          <div class="post-head"><span class="stamp">${esc(x.topicKicker)} · ${esc(x.kicker)}</span><span class="number">${esc(x.topic)}</span></div>
          <h2>${esc(x.title)}</h2><p class="byline">By ${esc(x.by)}</p>
          <div class="column-body">${paras(x.body)}</div>
          ${x.draws ? `<p class="draws"><b>Draws on</b> ${x.draws}</p>` : ""}
        </article>`).join("")}
        <aside class="post thinkers ${PAPER_STYLE[paper.id]}" aria-labelledby="thinkersTitle">
          <div class="post-head"><span class="stamp">Thinkers cited</span><span class="number">${paper.thinkers.length} NAMES</span></div>
          <h2 id="thinkersTitle">Why these authors?</h2>
          <dl>${paper.thinkers.map(t => `<div><dt>${esc(t.name)} <small>${esc(t.meta.split(" · ")[0])}</small></dt>
            <dd><p class="work">${t.work}</p><p>${esc(t.argument)}</p><p class="why"><b>Why here:</b> ${esc(t.why)}</p></dd></div>`).join("")}</dl>
        </aside></div>
      <p class="fin">${esc(ed.note.toUpperCase())}</p>`;
  }

  // ---------- NEWS: reported stories and the Sedent (Cedent) editions ----------
  async function showNews(rest) {
    const view = views.news;
    if (!view.innerHTML.trim()) view.innerHTML = '<p class="loading">Fetching the wires…</p>';
    if (rest[0] === "cedent" && rest[1]) return showCedent(rest[1], Number(rest[2]) || 1);
    document.title = "News · Oddly Enough";
    const [news, ced] = await Promise.all([getJSON("./data/news.json"), getJSON("./data/cedent/index.json")]);
    view.innerHTML = `<div class="feed-heading mode-heading"><div><p class="edition-label">NEWS · REPORTED, SOURCED, UNSPUN</p>
      <p class="feed-note">Reporting closed ${esc(news.updated)}.</p></div></div>
      <div class="feed">${news.stories.map((s, i) => `
        <article class="post news-card" id="news-${esc(s.id)}">
          <div class="post-head"><span class="stamp">${esc(s.kicker)}</span><span class="number">NEWS / ${String(i + 1).padStart(3, "0")}</span></div>
          <h2>${esc(s.title)}</h2><p class="standfirst">${esc(s.standfirst)}</p>
          <div class="column-body">${paras(s.report.slice(0, 1))}</div>
          ${s.report.length > 1 ? `<details class="transcript"><summary>Read the full report</summary><div class="column-body">${paras(s.report.slice(1))}</div></details>` : ""}
          <details class="transcript sources"><summary>Sources · ${s.sources.length}</summary><ol>${s.sources.map(x => `<li><b>${esc(x.code)}</b> ${esc(x.label)} · <a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(x.url).hostname.replace(/^www\./, ""))}</a></li>`).join("")}</ol></details>
          <div class="post-actions"><span class="source">${esc(s.note)}</span></div>
        </article>`).join("")}
      </div>
      <div class="feed-heading mode-heading sub" id="sedent"><div><p class="edition-label">SEDENT · THE SATIRICAL FINANCIAL PAPER</p>
        <p class="feed-note">${esc(ced.about)}</p></div></div>
      <div class="feed edition-list">${ced.editions.map(e => `
        <a class="post edition-card" href="#news/cedent/${esc(e.id)}">
          <div class="post-head"><span class="stamp">Cedent · ${esc(e.no)}</span><span class="number">${esc(e.date.toUpperCase())}</span></div>
          <h2>${esc(e.lead || "Edition " + e.no)}</h2>
          <p class="source">${e.pages.length} pages · about ${Number(e.words).toLocaleString("en-AU")} words · ${e.pages.map(esc).join(" · ")}</p>
          <span class="paper-open">Read ${esc(e.no)} →</span></a>`).join("")}
      </div><p class="fin">REAL STORIES, REAL LINKS · CEDENT IS SATIRE: FIGURES MARKED ● ARE REAL, THE REST ARE SAMPLE</p>`;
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

  async function showCedent(id, page) {
    const view = views.news;
    const [ced, ed] = await Promise.all([getJSON("./data/cedent/index.json"), getJSON(`./data/cedent/${encodeURIComponent(id)}.json`)]);
    const pg = ed.pages[Math.min(Math.max(page, 1), ed.pages.length) - 1];
    document.title = `Cedent ${ed.no} · ${pg.title} · Oddly Enough`;
    view.innerHTML = `<nav class="crumbs" aria-label="Edition navigation"><a href="#news">← News</a>
        <span>${ced.editions.map(e => e.id === ed.id ? `<b aria-current="page">${esc(e.no)}</b>` : `<a href="#news/cedent/${esc(e.id)}">${esc(e.no)}</a>`).join(" · ")}</span></nav>
      <header class="paper-masthead ced"><p class="stamp">${esc(ed.ribbon)}</p><h1>${esc(ed.masthead)}</h1><p class="ced-tag">${esc(ed.tagline)}</p>
        <p>${esc(ed.datebar)}</p><p class="ced-stand">${esc(ed.standfirst)}</p></header>
      <nav class="chips page-chips" aria-label="Pages of Cedent ${esc(ed.no)}">${ed.pages.map(p => `<a href="#news/cedent/${esc(ed.id)}/${p.n}" class="${p.n === pg.n ? "active" : ""}"${p.n === pg.n ? ' aria-current="page"' : ""}>${p.n} · ${esc(p.title)}</a>`).join("")}</nav>
      <article class="post cedent-page" aria-labelledby="cedPageTitle">
        <div class="post-head"><span class="stamp">Cedent · ${esc(ed.no)} · page ${pg.n} of ${ed.pages.length}</span><span class="number">${esc(ed.date.toUpperCase())}</span></div>
        <h2 id="cedPageTitle">${esc(pg.title)}</h2>${pg.blurb ? `<p class="standfirst">${esc(pg.blurb)}</p>` : ""}
        <div class="ced-body">${blocksHTML(pg.blocks)}</div>
        <div class="post-actions"><span class="source">Text edition, typeset for Oddly Enough; the engravings and charts are left out.</span></div>
      </article>
      <nav class="crumbs pager" aria-label="Page turner">${pg.n > 1 ? `<a href="#news/cedent/${esc(ed.id)}/${pg.n - 1}">‹ Page ${pg.n - 1}</a>` : "<span></span>"}${pg.n < ed.pages.length ? `<a href="#news/cedent/${esc(ed.id)}/${pg.n + 1}">Page ${pg.n + 1} ›</a>` : ""}</nav>`;
  }

  // ---------- UPLINK: Intergram's business feed, loaded only on first visit ----------
  let uplinkLoading = null;
  async function showUplink(rest) {
    document.title = "Uplink · Oddly Enough";
    if (!uplinkLoading) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "./uplink/uplink.css?v=11";
      document.head.append(css);
      uplinkLoading = import("./uplink/boot.js?v=11").then(m => m.boot($("#view-work")));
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
