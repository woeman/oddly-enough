// Oddly Enough · reading modes. COMICS is the original funny-pages feed (app.js);
// PROTOTYPES, NEWS and UPLINK are drawn here. Routes are hashes so Back and deep links work:
//   #comics · #prototypes[/yohaku/<language>/<story>|/thicker-papers|/<chapter>|/doomer/<language>/<strip>/<sketch>] · #news[/cedent/<edition>[/<page>]] · #uplink
(() => {
  const MODES = ["today", "comics", "prototypes", "news", "uplink"];
  const views = {today: $("#todayView"), comics: $("#main"), prototypes: $("#protoView"), news: $("#newsView"), uplink: $("#uplinkView")};
  let current = null, lastHash = null;

  const failNote = (what) => `<div class="empty-art" data-art-slot="offline" data-art-size="600x400" data-art-brief="The printing press with its plug pulled out, a cat asleep on the paper tray" aria-hidden="true"></div><p class="empty">${esc(what)} could not load. Please try again when connected.</p>`;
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
    // The bare address opens TODAY; unknown routes fall back to Comics.
    const mode = MODES.includes(parts[0]) ? parts[0] : parts.length ? "comics" : "today";
    const isNovelRoute = mode === "prototypes" && (parts[1] === "thicker-papers" || /^\d+$/.test(parts[1] || ""));
    if (!isNovelRoute) lockNovel();
    const was = current;
    setMode(mode);
    const collection = isNovelRoute ? "thicker-papers" : parts[1] === "doomer" ? "doomer" : "yohaku";
    document.dispatchEvent(new CustomEvent("oddly-section", {detail: mode === "prototypes" ? collection : mode}));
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
      if (mode === "today") await showToday();
      if (mode === "prototypes") await showPrototypes(collection, parts.slice(1));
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
    for (const id of ["novelPlateDialog"]) {
      const dialog = document.getElementById(id);
      if (dialog?.open) dialog.close("route");
    }
  }

  function prototypeNavigation(collection) {
    return `<div class="shelf-art" data-art-slot="shelf-${collection}" data-art-size="1600x300" data-art-brief="Banner for the ${collection} shelf, matching that collection’s own palette" aria-hidden="true"></div><nav class="prototype-shelf" aria-label="Prototype collections"><span>The prototype shelf</span><label for="prototypeCollection"><span>Prototype collection</span><select id="prototypeCollection">
      <option value="yohaku"${collection === "yohaku" ? " selected" : ""}>Yohaku · 余白について</option>
      <option value="thicker-papers"${collection === "thicker-papers" ? " selected" : ""}>Thicker Papers · ${novelEdition ? "Unlocked" : "Locked"}</option>
      <option value="doomer"${collection === "doomer" ? " selected" : ""}>D O O M E R · Д У М Е Р</option>
    </select></label></nav>`;
  }

  let focusCollection = false;
  views.prototypes.addEventListener("change", event => {
    if (event.target.id !== "prototypeCollection") return;
    focusCollection = true;
    location.hash = "#prototypes/" + event.target.value;
  });

  async function showPrototypes(collection, parts) {
    const hash = location.hash;
    const isCurrent = () => current === "prototypes" && location.hash === hash;
    if (collection === "doomer") {
      const {showDoomer} = await import("./js/doomer.js?v=f0f899463f");
      if (isCurrent()) await showDoomer(views.prototypes, parts.slice(1), {navigation: prototypeNavigation("doomer"), isCurrent});
    } else if (collection === "thicker-papers") {
      await showNovel(parts[0] === "thicker-papers" ? parts[1] : parts[0], isCurrent);
    } else {
      const {showYohaku} = await import("./yohaku/reader.js?v=4d20c39901");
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
        vaultModule = await import("./js/novel-vault.js?v=6b32eb9282");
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
    if (el) window.scrollTo({top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 16), behavior: "auto"});
  }

  // ---------- TODAY: one card from each section ----------
  async function showToday() {
    const {showToday: renderToday} = await import("./js/today.js?v=b790de27c8");
    if (current === "today") await renderToday(views.today, {sketches: SKETCHES, openComic});
  }

  // ---------- NEWS: compact dashboard and a section-by-section Cedent reader ----------
  async function showNews(rest) {
    const requestedHash = location.hash;
    const isCurrent = () => current === "news" && location.hash === requestedHash;
    const {showNews: renderNews} = await import("./js/news.js?v=ff1d0198d8");
    if (isCurrent()) await renderNews(views.news, rest, {isCurrent});
  }

  // ---------- UPLINK: Intergram's business feed, loaded only on first visit ----------
  let uplinkLoading = null;
  async function showUplink(rest) {
    document.title = "Uplink · Oddly Enough";
    if (!uplinkLoading) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "./uplink/uplink.css?v=e3aa89c7d5";
      document.head.append(css);
      uplinkLoading = import("./uplink/boot.js?v=6674c75e18").then(m => m.boot($("#view-work")));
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
