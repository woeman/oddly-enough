// Oddly Enough · reading modes. COMICS is the original funny-pages feed (app.js);
// PROTOTYPES, NEWS and UPLINK are drawn here. Routes are hashes so Back and deep links work:
//   #comics · #prototypes[/yohaku/<language>/<story>|/thicker-papers|/<chapter>|/anthology/<category>/<story>] · #news[/cedent/<edition>[/<page>]] · #uplink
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
    const isNovelRoute = mode === "prototypes" && (parts[1] === "thicker-papers" || /^\d+$/.test(parts[1] || ""));
    if (!isNovelRoute) lockNovel();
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

  // ---------- PROTOTYPES: independently browsable illustrated collections ----------
  function closePrototypeArt() {
    for (const id of ["novelPlateDialog", "anthologyPlateDialog"]) {
      const dialog = document.getElementById(id);
      if (dialog?.open) dialog.close("route");
    }
  }

  function prototypeNavigation(collection) {
    return `<nav class="prototype-shelf" aria-label="Prototype collections"><span>The prototype shelf</span><label for="prototypeCollection"><span>Prototype collection</span><select id="prototypeCollection">
      <option value="yohaku"${collection === "yohaku" ? " selected" : ""}>Yohaku · 余白について</option>
      <option value="thicker-papers"${collection === "thicker-papers" ? " selected" : ""}>Thicker Papers · ${novelEdition ? "Unlocked" : "Locked"}</option>
      <option value="anthology"${collection === "anthology" ? " selected" : ""}>Satirical Anthology · 25 stories</option>
    </select></label></nav>`;
  }

  let focusCollection = false;
  views.prototypes.addEventListener("change", event => {
    if (event.target.id !== "prototypeCollection") return;
    focusCollection = true;
    location.hash = "#prototypes/" + event.target.value;
  });

  async function showPrototypes(parts) {
    const hash = location.hash;
    const isCurrent = () => current === "prototypes" && location.hash === hash;
    if (parts[0] === "anthology") {
      const {showAnthology} = await import("./js/anthology.js?v=19");
      if (isCurrent()) await showAnthology(views.prototypes, parts.slice(1), {navigation: prototypeNavigation("anthology"), isCurrent});
    } else if (parts[0] === "thicker-papers" || /^\d+$/.test(parts[0] || "")) {
      await showNovel(parts[0] === "thicker-papers" ? parts[1] : parts[0], isCurrent);
    } else {
      const {showYohaku} = await import("./yohaku/reader.js?v=20");
      if (isCurrent()) await showYohaku(views.prototypes, parts[0] === "yohaku" ? parts.slice(1) : [], {navigation:prototypeNavigation("yohaku"), isCurrent});
    }
    if (isCurrent() && focusCollection) {
      views.prototypes.querySelector("#prototypeCollection")?.focus({preventScroll: true});
      focusCollection = false;
    }
  }

  let novelEdition = null;
  let vaultModule;
  let unlockEpoch = 0;
  function lockNovel() {
    unlockEpoch++;
    if (novelEdition) {
      closePrototypeArt();
      views.prototypes.replaceChildren();
      vaultModule.releaseEdition(novelEdition);
      novelEdition = null;
      novelShown = false;
    }
  }
  window.addEventListener("pagehide", lockNovel);
  window.addEventListener("pageshow", event => { if (event.persisted) route(); });

  function showNovelGate(arg, isCurrent) {
    const view = views.prototypes;
    view.dataset.prototype = "thicker-papers";
    view.innerHTML = prototypeNavigation("thicker-papers") +
      '<section class="novel-lock-box"><h2>Thicker Papers</h2><p>Volume One · Private prototype</p>' +
      '<form><label for="novelPassword">Password</label><input id="novelPassword" name="password" type="password" autocomplete="current-password" required>' +
      '<button type="submit">Unlock Thicker Papers</button><p role="status" aria-live="polite"></p></form></section>';
    const form = view.querySelector("form");
    const status = form.querySelector("[role=status]");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const field = form.elements.password;
      const submit = form.querySelector("button");
      if (submit.disabled || !field.value) return;
      const epoch = ++unlockEpoch;
      submit.disabled = true;
      status.textContent = "Opening the private edition…";
      try {
        vaultModule = await import("./js/novel-vault.js?v=20");
        const edition = await vaultModule.unlockEdition(field.value);
        field.value = "";
        if (epoch !== unlockEpoch || !isCurrent() || !form.isConnected) {
          vaultModule.releaseEdition(edition);
          return;
        }
        novelEdition = edition;
        await showNovel(arg, isCurrent);
        view.querySelector(".novel-relock")?.focus({preventScroll:true});
      } catch (error) {
        if (!form.isConnected) return;
        field.value = "";
        status.textContent = error.name === "OperationError" ? "Incorrect password." : "The private edition could not open. Check your connection and try again.";
        field.focus();
      } finally {
        submit.disabled = false;
      }
    });
  }

  function novelPlate(index) {
    const p = novelEdition.plates[index];
    return `<figure class="novel-plate${index === 0 ? " novel-frontispiece" : ""}">
      <button class="novel-plate-button" type="button" data-novel-plate="${index}" aria-label="View ${esc(p.label.toLowerCase())}: ${esc(p.title)}">
        <img src="${p.src}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" loading="${index === 0 ? "eager" : "lazy"}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ""}>
        <span class="novel-plate-open" aria-hidden="true">View plate <span>↗</span></span>
      </button>
      <figcaption><span class="novel-plate-number">${esc(p.label)}</span><span>${esc(p.caption)}</span></figcaption>
    </figure>`;
  }

  const isRule = line => /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line);
  const isStarBreak = line => /^\s*(\\\*\s*){2,}\\\*\s*$/.test(line) || /^\s*(\*\s+){2,}\*\s*$/.test(line);

  function mdInline(text) {
    let h = esc(text);
    h = h.replace(/\\\*/g, "\u0000");                       // escaped asterisks stay literal
    h = h.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>");
    h = h.replace(/(^|[^_\w])_([^_\n]+?)_(?!_)/g, "$1<em>$2</em>");
    return h.replace(/\u0000/g, "*");
  }

  function renderMarkdown(md) {
    const lines = md.replace(/\r\n?/g, "\n").split("\n");
    const out = [], chapters = [];
    let para = [], quote = [], first = true;
    const flushPara = () => {
      if (!para.length) return;
      let html = "";
      para.forEach((line, i) => {
        const hard = / {2,}$/.test(line) || /\\$/.test(line);
        html += mdInline(line.replace(/ {2,}$/, "").replace(/\\$/, ""));
        if (i < para.length - 1) html += hard ? "<br>" : "\n";
      });
      const cls = first ? ' class="novel-first"' : "";
      first = false;
      out.push(`<p${cls}>${html}</p>`);
      para = [];
    };
    const flushQuote = () => {
      if (!quote.length) return;
      out.push(`<blockquote>${quote.map(mdInline).join("<br>")}</blockquote>`);
      quote = [];
    };
    for (const raw of lines) {
      const line = raw;
      const t = line.trim();
      if (!t) { flushPara(); flushQuote(); continue; }
      if (/^\*\[Illustration:.*\]\*$/.test(t) && novelEdition.plates[chapters.length]) {
        flushPara(); flushQuote();
        out.push(novelPlate(chapters.length));
        first = true;
        continue;
      }
      if (/^\*\[Author's note:.*\]\*$/.test(t)) {
        flushPara(); flushQuote();
        out.push(`<aside class="novel-author-note" aria-label="Author's note">${mdInline(t)}</aside>`);
        continue;
      }
      const h = t.match(/^(#{1,4})\s+(.*?)\s*#*$/);
      if (h) {
        flushPara(); flushQuote();
        const level = h[1].length;
        if (level === 2) {
          const id = `novel-ch-${chapters.length + 1}`;
          chapters.push({id, text: h[2].replace(/\*/g, "")});
          out.push(`<h3 class="novel-chapter-title" id="${id}">${mdInline(h[2])}</h3>`);
        } else if (level === 1) out.push(`<h2 class="novel-volume-title">${mdInline(h[2])}</h2>`);
        else out.push(`<h4 class="novel-sub">${mdInline(h[2])}</h4>`);
        first = true;
        continue;
      }
      if (isStarBreak(t)) { flushPara(); flushQuote(); out.push(`<p class="novel-break" role="separator" aria-label="Section break">⁂</p>`); first = true; continue; }
      if (isRule(t)) { flushPara(); flushQuote(); out.push(`<hr class="novel-rule">`); first = true; continue; }
      if (/^>\s?/.test(t)) { flushPara(); quote.push(t.replace(/^>\s?/, "")); continue; }
      flushQuote();
      para.push(line);
    }
    flushPara(); flushQuote();
    return {html: out.join("\n"), chapters};
  }

  let novelShown = false;
  async function showNovel(arg, isCurrent) {
    const view = views.prototypes;
    document.title = "Thicker Papers · Volume One · Prototypes · Oddly Enough";
    if (!novelEdition) { showNovelGate(arg, isCurrent); return; }
    if (novelShown && view.querySelector(".novel-body")) { if (arg) jumpToNovel(arg); return; }
    const md = novelEdition.markdown;
    if (!isCurrent()) return;
    const {html, chapters} = renderMarkdown(md);
    const words = md.replace(/[#*_\\>-]/g, " ").split(/\s+/).filter(Boolean).length;
    view.dataset.prototype = "thicker-papers";
    view.innerHTML = `${prototypeNavigation("thicker-papers")}<button type="button" class="novel-relock">Lock Thicker Papers</button><header class="novel-front">
        <div class="novel-imprint"><span>Dismal Studio</span><span>Volume One · v6</span></div>
        <p class="novel-eyebrow">An illustrated record</p>
        <h2 class="novel-name">Thicker Papers</h2>
        <p class="novel-sub-title">A satirical novel of the college diploma system</p>
        ${novelPlate(0)}
        <div class="novel-front-footer"><p class="novel-meta">${chapters.length} chapters · about ${words.toLocaleString("en-AU")} words<br>Prototype · not for circulation</p><a class="novel-begin" href="#prototypes/1" data-novel-jump="novel-ch-1">Open the record <span aria-hidden="true">↓</span></a></div>
      </header>
      ${chapters.length ? `<nav class="novel-contents" aria-label="Chapters" id="novelContents"><p class="novel-contents-label">Contents <span>Four chapters. Five plates.</span></p><ol>${chapters.map((c, i) => `<li><a href="#prototypes/${i + 1}" data-novel-jump="${c.id}"><span class="novel-contents-n">${String(i + 1).padStart(2, "0")}</span><span class="novel-contents-t">${esc(c.text.replace(/^Chapter [^:]+:\s*/, ""))}</span><span class="novel-contents-arrow" aria-hidden="true">↗</span></a></li>`).join("")}</ol></nav>` : ""}
      <article class="post novel-body" lang="en-AU">${html}</article>
      <footer class="novel-colophon"><span aria-hidden="true">❦</span><p>Thicker Papers · Volume One</p><p>Revision v6 · Draft pages, not for circulation</p><a href="#prototypes/thicker-papers" data-novel-top>Return to the cover ↑</a></footer>
      <dialog class="novel-plate-dialog" id="novelPlateDialog" aria-labelledby="novelPlateTitle">
        <div class="novel-dialog-head"><div><p class="novel-dialog-label">Thicker Papers · Illustrated record</p><h2 id="novelPlateTitle"></h2></div><button class="novel-dialog-close" type="button" aria-label="Close illustration" autofocus>Close ×</button></div>
        <div class="novel-dialog-stage" tabindex="0" aria-label="Illustration; scroll to explore at full size"><img alt=""></div>
        <div class="novel-dialog-footer"><p class="novel-dialog-caption"></p><button class="novel-dialog-zoom" type="button" aria-pressed="false">Full size</button></div>
      </dialog>`;
    novelShown = true;
    view.querySelector(".novel-relock").addEventListener("click", () => {
      lockNovel();
      route();
      view.querySelector("#novelPassword")?.focus({preventScroll:true});
    });
    view.querySelectorAll("[data-novel-jump]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      history.pushState(null, "", a.getAttribute("href"));
      jumpToNovel(a.dataset.novelJump.replace("novel-ch-", ""));
    }));
    view.querySelector("[data-novel-top]").addEventListener("click", e => {
      e.preventDefault();
      history.pushState(null, "", "#prototypes/thicker-papers");
      top();
      view.querySelector(".novel-begin").focus({preventScroll: true});
    });
    bindNovelPlates(view);
    if (arg) requestAnimationFrame(() => jumpToNovel(arg));
  }

  function bindNovelPlates(view) {
    const dialog = view.querySelector("#novelPlateDialog");
    const img = dialog.querySelector("img");
    const stage = dialog.querySelector(".novel-dialog-stage");
    const zoom = dialog.querySelector(".novel-dialog-zoom");
    let opener = null;
    view.querySelectorAll("[data-novel-plate]").forEach(button => button.addEventListener("click", () => {
      const p = novelEdition.plates[Number(button.dataset.novelPlate)];
      opener = button;
      dialog.querySelector("#novelPlateTitle").textContent = `${p.label} · ${p.title}`;
      dialog.querySelector(".novel-dialog-caption").textContent = p.caption;
      img.src = p.src;
      img.alt = p.alt;
      img.width = p.width;
      img.height = p.height;
      dialog.classList.remove("novel-art-actual");
      zoom.setAttribute("aria-pressed", "false");
      zoom.textContent = "Full size";
      dialog.returnValue = "";
      dialog.showModal();
      document.body.classList.add("novel-art-open");
      stage.scrollTo(0, 0);
    }));
    zoom.addEventListener("click", () => {
      const actual = dialog.classList.toggle("novel-art-actual");
      zoom.setAttribute("aria-pressed", String(actual));
      zoom.textContent = actual ? "Fit plate" : "Full size";
      stage.scrollTo(0, 0);
    });
    dialog.querySelector(".novel-dialog-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", e => {
      const r = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
    });
    dialog.addEventListener("close", () => {
      document.body.classList.remove("novel-art-open");
      if (current === "prototypes" && dialog.returnValue !== "route") opener?.focus({preventScroll: true});
    });
  }

  function jumpToNovel(n) {
    const el = document.getElementById(String(n).startsWith("novel-ch-") ? n : `novel-ch-${n}`);
    const head = document.querySelector(".topbar")?.getBoundingClientRect().height || 0;
    if (el) window.scrollTo({top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - head - 16), behavior: "auto"});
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
