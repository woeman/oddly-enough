// Oddly Enough · reading modes. COMICS is the original funny-pages feed (app.js);
// PROTOTYPES, NEWS and UPLINK are drawn here. Routes are hashes so Back and deep links work:
//   #comics · #prototypes · #news[/section/<section>][/cedent/<edition>[/<page>]] · #news/cedent/<edition>[/<page>] · #uplink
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

  // ---------- PROTOTYPES: "Thicker Papers", the satirical novel prototype ----------
  // data/prototypes/ holds thicker-papers-vol-1.json and index.json copied byte-for-byte from
  // woeman/sunday-papers site/prototypes/. The rendering follows sunday-papers site/prototypes.js:
  // the work header, the chapter list, and the chapters with ⁂ section breaks and hard line breaks.
  const NOVEL = {dir: "./data/prototypes/"};
  const NUM_WORDS = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
  const numWord = n => NUM_WORDS[n] || String(n);
  const roman = n => { let o = ""; for (const [v, l] of [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (n >= v) { o += l; n -= v; } return o || "I"; };
  // *italic* and **bold** inside a paragraph; everything else is plain text
  const novelInline = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
  const isNovelBreak = p => typeof p === "string" && /^(-{3,}|(\*?\*\s*){2,}\*?\*)$/.test(p.trim().replace(/\\/g, ""));
  function novelParagraphs(list) {
    let first = true;
    return list.map(p => {
      if (p && typeof p === "object") return p.h ? `<h4 class="novel-sub">${novelInline(p.h)}</h4>` : "";
      if (isNovelBreak(p)) { first = true; return `<p class="novel-break" role="separator" aria-label="Section break">⁂</p>`; }
      const cls = first ? ' class="novel-first"' : ""; first = false;
      // A newline inside a paragraph is a hard line break in the manuscript
      return `<p${cls}>${novelInline(p).replace(/\n/g, "<br>")}</p>`;
    }).join("");
  }

  function novelChapter(work, ch) {
    return `<article class="post novel-chapter" id="novel-ch-${ch.n}" data-n="${ch.n}" aria-labelledby="novel-t-${ch.n}">
      <p class="novel-running"><span>${esc(work.title)}</span><span>Folio ${roman(ch.n)}</span></p>
      <header class="novel-head">
        ${ch.plate ? `<p class="novel-plate"><span>Plate, to be engraved:</span> ${esc(ch.plate)}</p>` : ""}
        <p class="novel-num"><span aria-hidden="true">✦</span> Chapter ${numWord(ch.n)} <span aria-hidden="true">✦</span></p>
        <h3 class="novel-title" id="novel-t-${ch.n}">${esc(ch.title)}</h3>
        ${ch.scope ? `<p class="novel-scope">${esc(ch.scope)}</p>` : ""}
      </header>
      ${ch.authorNote ? `<p class="novel-slip"><span>Author’s note</span> ${esc(ch.authorNote)}</p>` : ""}
      <div class="novel-text" lang="en-AU">${novelParagraphs(ch.paragraphs || [])}</div>
      <p class="novel-end" aria-hidden="true">· · ·</p>
      <nav class="crumbs novel-pager" aria-label="Chapter navigation">${ch.n > 1 ? `<a href="#prototypes/${ch.n - 1}">‹ Chapter ${numWord(ch.n - 1)}</a>` : `<a href="#prototypes">‹ Contents</a>`}${ch.n < work.chapters.length ? `<a href="#prototypes/${ch.n + 1}">Chapter ${numWord(ch.n + 1)} ›</a>` : "<span></span>"}</nav>
    </article>`;
  }

  let novelShown = null;
  async function showPrototypes(arg) {
    const view = views.prototypes;
    const chapter = Number(arg) || 0;
    if (novelShown && view.querySelector(".novel-work")) {
      if (chapter) scrollToNovelChapter(chapter);
      return;
    }
    const shelf = await getJSON(`${NOVEL.dir}index.json`);
    const entry = (shelf.works || [])[0];
    const work = await getJSON(`${NOVEL.dir}${entry.src}`);
    document.title = `${work.title} · Prototypes · Oddly Enough`;
    const words = work.chapters.reduce((s, c) => s + (c.paragraphs || []).filter(p => typeof p === "string" && !isNovelBreak(p)).join(" ").split(/\s+/).filter(Boolean).length, 0);
    view.innerHTML = `<header class="novel-front">
        <p class="edition-label">PROTOTYPES · ${esc(entry.kicker || "").toUpperCase()}</p>
        <p class="novel-eyebrow"><span aria-hidden="true">✦</span> Prototype · not for circulation <span aria-hidden="true">✦</span></p>
        <h2 class="novel-name">${esc(work.title)}</h2>
        <p class="novel-sub-title">${esc(work.subtitle || "")}</p>
        <p class="novel-blurb">${esc(entry.blurb || "")}</p>
        <p class="novel-meta">${work.chapters.length} chapters · about ${words.toLocaleString("en-AU")} words · revision ${esc(work.revision || "")}</p>
      </header>
      <nav class="novel-contents" aria-label="Chapters"><p class="novel-contents-label">Contents</p><ol>${work.chapters.map(c => `<li><a href="#prototypes/${c.n}" data-novel-n="${c.n}"><span class="novel-contents-n">Chapter ${numWord(c.n)}</span><span class="novel-contents-t">${esc(c.title)}</span></a></li>`).join("")}</ol></nav>
      <div class="feed novel-work">${work.chapters.map(c => novelChapter(work, c)).join("")}</div>
      <p class="fin">A PROTOTYPE FROM SUNDAY PAPERS · REVISION ${esc((work.revision || "").toUpperCase())} · DRAFT PAGES, NOT FOR CIRCULATION</p>`;
    novelShown = work.id;
    view.querySelectorAll("[data-novel-n]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      const n = Number(a.dataset.novelN);
      history.pushState(null, "", `#prototypes/${n}`);
      scrollToNovelChapter(n);
    }));
    if (chapter) requestAnimationFrame(() => scrollToNovelChapter(chapter));
  }
  function scrollToNovelChapter(n) {
    const el = document.getElementById(`novel-ch-${n}`);
    if (el) window.scrollTo({top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 12), behavior: "auto"});
  }

  // The latest Sunday Papers newspaper edition, copied byte-for-byte into data/editions/<date>/; the NEWS dashboard reads it.
  const EDITION = {date: "2026-12-09"};

  // ---------- NEWS: dashboard (latest edition by paper), Cedent volumes, stories, today's dispatches ----------
  const paras = list => list.map(p => `<p>${p}</p>`).join("");
  const PAPERS = [
    {id: "kitchen-table", name: "The Kitchen Table", style: "kt", position: "Centre-left · measured"},
    {id: "sunday-ledger", name: "The Sunday Ledger", style: "sl", position: "Centre-right · measured"},
    {id: "pay-packet", name: "The Pay Packet", style: "pp", position: "Hard left · derisive satire"},
    {id: "last-straw", name: "The Last Straw", style: "ls", position: "Hard right · derisive satire"},
  ];
  const SECTIONS = [...PAPERS, {id: "three-numbers", name: "The Three Numbers", style: "ced", position: "The edition in three figures"}];
  const htmlCache = {};
  function getHTML(path) {
    if (!htmlCache[path]) htmlCache[path] = fetch(path).then(r => { if (!r.ok) throw new Error(path + " " + r.status); return r.text(); })
      .then(text => new DOMParser().parseFromString(text, "text/html"))
      .catch(error => { delete htmlCache[path]; throw error; });
    return htmlCache[path];
  }
  const txt = el => el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  const inner = el => el ? el.innerHTML.trim() : "";

  // Reads the four-paper grid and the shared reporting straight out of the edition file (an unchanged copy).
  function editionSections(doc) {
    return [...doc.querySelectorAll("section.sheet")].map(sheet => ({
      id: sheet.id,
      kicker: txt(sheet.querySelector(".kicker")),
      title: txt(sheet.querySelector("h1")),
      report: [...sheet.querySelectorAll(".columns p")].map(inner),
      sources: [...sheet.querySelectorAll(".sourceblock a")].map(a => ({label: txt(a), url: a.getAttribute("href")})),
      judgement: inner(sheet.querySelector(".judgement")).replace(/^<b>Editorial check:<\/b>\s*/, ""),
      pieces: [...sheet.querySelectorAll(".four .piece")].map(piece => {
        const bys = [...piece.querySelectorAll(".by")].map(txt);
        return {
          id: piece.id,
          paper: bys[0] || "",
          title: txt(piece.querySelector("h3")),
          deck: txt(piece.querySelector(".deck")),
          by: bys[1] || "",
          body: [...piece.querySelectorAll(":scope > p")].filter(p => !p.matches(".deck,.by,.brief")).map(inner),
          draws: inner(piece.querySelector(".brief")).replace(/^<b>Draws on:<\/b>\s*/, ""),
        };
      }),
    }));
  }

  const linkList = (list, label = "Sources") => list.length ? `<details class="transcript sources"><summary>${esc(label)} · ${list.length}</summary><ol>${list.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.label)}</a></li>`).join("")}</ol></details>` : "";

  function paperPanel(paper, pages) {
    const mine = pages.map(pg => ({pg, piece: pg.pieces.find(x => x.paper.startsWith(paper.name))})).filter(x => x.piece);
    return `<header class="paper-masthead ${paper.style} compact"><p class="stamp">${esc(paper.position)}</p><h2>${esc(paper.name)}</h2><p>Four readings from edition No. ${esc(EDITION_NO)}</p></header>
      <div class="feed">${mine.map(({pg, piece}) => `
        <article class="post column ${paper.style}" id="dash-${esc(piece.id)}">
          <div class="post-head"><span class="stamp">${esc(pg.kicker)}</span><span class="number">${esc(pg.title)}</span></div>
          <h2>${esc(piece.title)}</h2>${piece.deck ? `<p class="standfirst">${esc(piece.deck)}</p>` : ""}
          ${piece.by ? `<p class="byline">By ${esc(piece.by)}</p>` : ""}
          <div class="column-body">${paras(piece.body)}</div>
          ${piece.draws ? `<p class="draws"><b>Draws on</b> ${piece.draws}</p>` : ""}
          <details class="transcript"><summary>The shared reporting on this story</summary>
            <div class="column-body">${paras(pg.report)}</div>${pg.judgement ? `<p class="ck-note"><b>Editorial check:</b> ${pg.judgement}</p>` : ""}${linkList(pg.sources)}</details>
        </article>`).join("")}</div>`;
  }
  let EDITION_NO = "06";

  // No. 06 prints no "three numbers" box, so these three figures are taken from the edition's own shared reporting.
  function numbersPanel(pages) {
    const page = id => pages.find(p => p.id === id);
    const grab = (id, re) => { const pg = page(id); const m = pg ? pg.report.map(r => r.replace(/<[^>]+>/g, "")).join(" ").match(re) : null; return {pg, value: m ? m[1] : ""}; };
    const a = grab("p1", /cash rate target at ([\d.]+%)/);
    const b = grab("p3", /(€[\d.]+\s*million) in new civilian-shelter commitments/);
    const c = grab("p4", /survey of [\d,]+ travellers: (\d+%) thought overseas travel felt riskier/);
    const items = [
      {figure: a.value, title: "The cash rate, held", text: `On 8 December the RBA unanimously kept the cash rate target at ${a.value}.`, pg: a.pg},
      {figure: b.value, title: "New civilian-shelter commitments", text: `A Finland summit produced ${b.value} in new civilian-shelter commitments, Reuters reported on 8 December.`, pg: b.pg},
      {figure: c.value, title: "Travel feels riskier", text: `The Insurance Council of Australia’s 7 December media release reports a survey of 1,001 travellers: ${c.value} thought overseas travel felt riskier than usual.`, pg: c.pg},
    ];
    return `<section class="post numbers-box" aria-labelledby="dashNumbersTitle">
      <div class="post-head"><span class="stamp">The edition in three numbers</span><span class="number">NO. ${esc(EDITION_NO)}</span></div>
      <h2 id="dashNumbersTitle">Three numbers</h2>
      <div class="numbers">${items.map(n => `<div><b>${esc(n.figure)}</b><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>${linkList(n.pg ? n.pg.sources : [])}</div>`).join("")}</div>
      <p class="ck-note">Edition No. ${esc(EDITION_NO)} has no printed “three numbers” box. These three figures are taken from its own shared reporting on its lead, world conflicts and insurance desk pages, each with that page’s sources.</p>
    </section>`;
  }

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

  function satireCard(item, i) {
    return `<article class="post news-card satire-card" id="dispatch-${esc(item.id)}">
      <div class="post-head"><span class="stamp">${esc(item.kicker)}</span><span class="number">DISPATCH / ${String(i + 1).padStart(3, "0")}</span></div>
      <h2>${esc(item.headline)}</h2>
      <div class="satire-block"><p class="block-label">Satire</p><div class="column-body">${paras(item.satire.map(esc))}</div></div>
      <div class="facts-block"><p class="block-label">What was reported</p><ul>${item.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>
      ${linkList(item.sources)}
    </article>`;
  }

  async function showNews(rest) {
    const view = views.news;
    document.title = "News · Oddly Enough";
    let section = SECTIONS[0].id, vol = "", legacyPage = 0;
    if (rest[0] === "cedent") { vol = rest[1] || ""; legacyPage = Number(rest[2]) || 0; }
    else if (rest[0] === "section") { section = rest[1] || section; if (rest[2] === "cedent") vol = rest[3] || ""; }
    else if (rest[0]) section = rest[0];
    if (!SECTIONS.some(x => x.id === section)) section = SECTIONS[0].id;
    const [doc, meta, news, ced, satire] = await Promise.all([
      getHTML(`./data/editions/${EDITION.date}/original.html`),
      getJSON(`./data/editions/${EDITION.date}/edition.json`),
      getJSON("./data/news.json"),
      getJSON("./data/cedent/index.json"),
      getJSON("./data/news/satire-2026-12-09.json"),
    ]);
    EDITION_NO = meta.no;
    const pages = editionSections(doc);
    const sec = SECTIONS.find(x => x.id === section);
    const paper = PAPERS.find(x => x.id === sec.id);
    const volMeta = ced.editions.find(e => e.id === vol);
    const volData = volMeta ? await getJSON(`./data/cedent/${encodeURIComponent(volMeta.id)}.json`) : null;
    view.innerHTML = `<div class="feed-heading mode-heading"><div><p class="edition-label">NEWS · DASHBOARD, EDITIONS AND DISPATCHES</p>
        <p class="feed-note">Dashboard from ${esc(meta.name)} No. ${esc(meta.no)}, ${esc(new Date(meta.date + "T12:00:00").toLocaleDateString("en-AU", {day: "numeric", month: "long", year: "numeric"}))} · dispatches for ${esc(satire.date)}.</p></div></div>
      <form class="picker" aria-labelledby="dashLabel">
        <label id="dashLabel" for="dashSelect">Dashboard · choose a paper</label>
        <select id="dashSelect" name="section">${SECTIONS.map(x => `<option value="${esc(x.id)}"${x.id === sec.id ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select>
      </form>
      <div id="dashPanel" class="dash-panel">${paper ? paperPanel(paper, pages) : numbersPanel(pages)}</div>
      <form class="picker" aria-labelledby="cedLabel">
        <label id="cedLabel" for="cedentSelect">Sedent · Cedent volumes</label>
        <select id="cedentSelect" name="volume"><option value=""${volMeta ? "" : " selected"}>Choose a volume…</option>${ced.editions.map(e => `<option value="${esc(e.id)}"${volMeta && e.id === volMeta.id ? " selected" : ""}>Cedent ${esc(e.no)} · ${esc(e.date)}</option>`).join("")}</select>
        <p class="picker-note">${esc(ced.about)}</p>
      </form>
      <div id="cedentPanel" class="dash-panel">${volData ? cedentAllPages(volData) : ""}</div>
      <div class="feed-heading mode-heading sub" id="stories"><div><p class="edition-label">REPORTED STORIES · EDITION NO. 05, 8 DECEMBER</p>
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
      <div class="feed-heading mode-heading sub" id="dispatches"><div><p class="edition-label">${esc(satire.heading.toUpperCase())}</p>
        <p class="feed-note">${esc(satire.note)}</p></div></div>
      <div class="feed">${satire.items.map(satireCard).join("")}</div>
      <p class="fin">REAL STORIES, REAL LINKS · SATIRE IS LABELLED · CEDENT IS SATIRE: FIGURES MARKED ● ARE REAL, THE REST ARE SAMPLE</p>`;

    const dash = $("#dashSelect"), cedSel = $("#cedentSelect");
    let focusId = null;
    const go = event => {
      focusId = event.target.id;
      const s = dash.value, v = cedSel.value;
      const hash = (v || s !== SECTIONS[0].id) ? `#news/section/${s}${v ? `/cedent/${v}` : ""}` : "#news";
      if (location.hash !== hash) history.replaceState(null, "", hash);
      const y = window.scrollY;
      showNews(hash.replace(/^#news\/?/, "").split("/").filter(Boolean)).then(() => {
        window.scrollTo(0, y);
        if (focusId) $("#" + focusId)?.focus({preventScroll: true});
      });
    };
    dash.addEventListener("change", go);
    cedSel.addEventListener("change", go);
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
      css.href = "./uplink/uplink.css?v=13";
      document.head.append(css);
      uplinkLoading = import("./uplink/boot.js?v=13").then(m => m.boot($("#view-work")));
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
