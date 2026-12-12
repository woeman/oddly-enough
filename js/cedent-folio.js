import {wireMarketCharts} from "./cedent-charts.js?v=6d86241ce4";
// The issue markup and charts are bundled in the edition JSON. Shadow DOM
// keeps the newspaper's type and rules independent of the observatory app shell.
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pickerDate = new Intl.DateTimeFormat("en-AU", {day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const shortSections = ["Front page","Shop Floor","Penthouse & Pier","Markets","Nightcap","Colophon"];
const spotNames = ["the-chip-dossier","escape-of-water","wind-trigger","checking-the-wires","whisky-on-ice","the-brass-pressman"];

// Where you were in an edition: the page, the story and how far into it, kept on this device.
function readPlace(id) {
  try { const place = JSON.parse(localStorage.getItem("cedent-place:" + id) || "null"); return place && Date.now() - place.at < 30 * 864e5 ? place : null; }
  catch { return null; }
}

class CedentFolio extends HTMLElement {
  disconnectedCallback() {
    clearInterval(this.metricTimer);
    this.stopStories?.();
    this.stopPaging?.();
    if (this.openPrint) window.removeEventListener("beforeprint", this.openPrint);
  }
  render(archive, issue, pageNumber, anchor) {
    const page = issue.pages.find(p => String(p.n) === String(pageNumber)) || issue.pages[0];
    const route = n => "#news/cedent/" + issue.id + "/" + n;
    const root = this.attachShadow({mode:"open"});
    const pageIndex = issue.pages.indexOf(page);
    const prev = issue.pages[pageIndex-1], next = issue.pages[pageIndex+1];
    const sectionName = p => p.shortTitle || shortSections[p.n-1] || p.title;
    const blocksEd = issue.pages.some(p => p.blocks);
    const links = issue.pages.map(p => '<a href="'+route(p.n)+'" '+(p.n===page.n?'aria-current="page"':'')+'>'+(blocksEd?'<span class="tab-no">'+String(p.n).padStart(2,"0")+'</span> ':'')+esc(sectionName(p))+'</a>').join("");
    // Block editions: one bar under the masthead with Contents, the sections, Aa (reading settings) and a
    // bookmark back to where you were. On a phone it shows the date instead of the sections, and a row under
    // it turns the section.
    const shortDate = issue.dateISO ? new Intl.DateTimeFormat("en-AU",{weekday:"short",day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(issue.dateISO+"T00:00:00Z")).replace(/,/g,"") : (issue.date||"");
    const bar = '<div class="folio-bar"><button type="button" class="bar-contents" aria-label="Contents"><span class="bar-icon" aria-hidden="true">☰</span><span class="bar-label">Contents</span></button><span class="bar-date">'+esc(shortDate)+' · '+esc(issue.no)+'</span><nav class="section-tabs" aria-label="Sections">'+links+'</nav><button type="button" class="bar-aa" aria-expanded="false" aria-controls="aaPanel" aria-label="Reading settings">Aa</button><a class="bar-mark" hidden aria-label="Back to where you were reading" title="Back to where you were reading"><svg viewBox="0 0 12 16" width="12" height="16" aria-hidden="true"><path d="M1 1h10v14L6 11 1 15z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a></div>'+
      '<div class="aa-panel" id="aaPanel" hidden><div class="aa-row aa-size" role="group" aria-label="Text size"><span>Text</span><button type="button" data-size="-1" aria-label="Smaller text">A−</button><button type="button" data-size="0">Reset</button><button type="button" data-size="1" aria-label="Larger text">A+</button></div></div>'+
      '<nav class="sec-pager" aria-label="Sections"><a href="'+(prev?route(prev.n):'#news')+'" aria-label="'+esc(prev?sectionName(prev):'News desk')+'">←</a><span><b>'+page.n+' / '+issue.pages.length+'</b> '+esc(sectionName(page))+'</span><a href="'+(next?route(next.n):'#news')+'" aria-label="'+esc(next?sectionName(next):'News desk')+'">→</a></nav>';
    const volumeOptions = archive.editions.map(e=>'<option value="'+esc(e.id)+'" '+(e.id===issue.id?'selected':'')+'>'+esc(e.no + " · " + (e.dateISO ? pickerDate.format(new Date(e.dateISO + "T00:00:00Z")) : e.date))+'</option>').join("");
    const pressCSS = './data/cedent/press/'+issue.id+'.css?v=a60c205ba5'; // stamp:news-data
    const deskSpot = page.art?.desk ?? 'art/cedent/spot-'+spotNames[page.n-1]+'.webp';
    // Block editions (written as plain text and laid out here) all share one stylesheet, so a new
    // edition needs no stylesheet of its own. Hand-set editions keep their own press stylesheet.
    const blocks = issue.pages.some(p => p.blocks);
    const sheet = blocks ? './cedent-blocks.css?v=1365e14add' : pressCSS;
    // A motto written as "Latin Words English words" is set as the Latin, then its translation.
    const motto = String(issue.ribbon || "").split(/\s+·\s+|\s+[—–]\s+/).length > 1 ? String(issue.ribbon).split(/\s+·\s+|\s+[—–]\s+/)
      : (String(issue.ribbon || "").match(/^(.+?)\s+([A-Z][^\s]*\s+[a-z].*)$/)?.slice(1) || [String(issue.ribbon || "")]);
    root.innerHTML = '<link rel="stylesheet" href="'+sheet+'"><link rel="stylesheet" href="./cedent-folio.css?v=ab625d2cd5">'+
      '<div class="folio'+(page.stories?' has-stories':'')+(blocksEd?' blocks':'')+'"><nav class="utility" aria-label="Edition controls"><a href="#news">← Oddly Enough / News</a><label>Edition <select aria-label="Cedent edition">'+volumeOptions+'</select></label></nav>'+
      '<header class="folio-mast"><div class="wing-art left"></div><div class="titlelock"><a href="'+route(1)+'" aria-label="Cedent front page">Cedent</a><span>'+esc(issue.tagline)+'</span></div><div class="wing-art right"></div></header>'+
      '<div class="dateline"><strong>'+esc(issue.no)+'</strong><time datetime="'+esc(issue.dateISO)+'">'+esc(issue.date)+'</time></div>'+
      (blocksEd ? bar : '<nav class="section-tabs" aria-label="Sections">'+links+'</nav>')+(page.stories||'')+'<details class="mobile-sections"><summary>'+esc(sectionName(page))+' <span>Sections ▾</span></summary><nav aria-label="Sections">'+links+'</nav></details>'+
      '<div class="newsprint">'+(page.n===1?'':'<header class="desk-heading"><div><p>Cedent · '+esc(issue.no)+' / '+page.n+'</p><h1 tabindex="-1">'+esc(page.title)+'</h1>'+(page.blurb?'<div>'+esc(page.blurb)+'</div>':'')+'</div><img src="'+esc(deskSpot)+'" alt="" width="120" height="100"></header>')+
      (page.n === 1 && page.blocks ? '<div class="edition-intro"><p class="motto">'+motto.map((line,i)=>'<span'+(i?' class="motto-en"':'')+'>'+esc(line)+'</span>').join("")+'</p><p class="datebar">'+esc(issue.datebar)+'</p><p class="standfirst">'+esc(issue.standfirst)+'</p></div>' : '')+
      page.html+'</div><nav class="folio-pager" aria-label="Turn the page"><a href="'+(prev?route(prev.n):'#news')+'">← '+esc(prev?sectionName(prev):'News desk')+'</a><span>'+page.n+' / '+issue.pages.length+'</span><a href="'+(next?route(next.n):'#news')+'">'+esc(next?sectionName(next):'News desk')+' →</a></nav></div>';
    // Expose editable text roles to the reader's section-specific ink preferences.
    for (const [role, selector] of Object.entries({
      body:'p,li,dd,td,blockquote', label:'small,time,figcaption,summary,label,.dateline',
      link:'a,button,select', heading:'h1,h2,h3,h4,h5,h6,h1 a,h2 a,h3 a,.titlelock a'
    })) {
      for (const element of root.querySelectorAll(selector)) element.part.add(role);
    }
    for (const side of ["left", "right"]) {
      if (page.art?.[side]) {
        const url = new URL(page.art[side], document.baseURI);
        root.querySelector(".wing-art."+side).style.backgroundImage = 'url("'+url.href+'")';
      }
    }
    document.title = page.title + " · Cedent " + issue.no + " · Oddly Enough";
    root.querySelector("select").onchange = e => { location.hash = "#news/cedent/" + encodeURIComponent(e.target.value); };
    const folds = [...root.querySelectorAll("details.jfold")];
    if (matchMedia("(min-width:1024px)").matches) {
      folds.filter(el=>!el.classList.contains("pr-jump")).forEach(el=>{el.open=true;});
    }
    this.openPrint = () => folds.forEach(el=>{el.open=true;});
    window.addEventListener("beforeprint",this.openPrint);
    if (page.n===1 && issue.metrics?.length) this.wireMetrics(root, issue.metrics);
    const primary = root.querySelector("h1");
    if (primary) primary.tabIndex = -1;
    const strip = root.querySelector(".ck-stories");
    if (root.querySelector(".block-edition")) this.wirePaging(root, issue, page, prev, next, anchor);
    if (strip) this.wireStories(root, strip, issue, page);
    if (blocksEd) this.wireBar(root, issue, page);
    // A card's small picture opens whole on a tap.
    root.addEventListener("click", event => {
      const img = event.target.closest?.(".ck-brief-head img");
      if (!img) return;
      event.preventDefault();
      let box = root.querySelector("dialog.ck-lightbox");
      if (!box) {
        box = document.createElement("dialog");
        box.className = "ck-lightbox";
        box.addEventListener("click", () => box.close());
        root.querySelector(".folio").append(box);
      }
      box.innerHTML = '<figure><img src="'+esc(img.currentSrc || img.src)+'" alt="'+esc(img.alt)+'">'+(img.alt ? '<figcaption>'+esc(img.alt)+'</figcaption>' : '')+'</figure>';
      box.showModal?.();
    });
    // Market cards and the rate table open their price charts (js/cedent-charts.js).
    wireMarketCharts(root, issue);
    const anchorOK = /^block-\d+$/.test(anchor);
    const target = anchorOK ? root.querySelector('[data-block="'+anchor+'"]') : null;
    if (target) {
      this.showStoryOf?.(target);
      for (let p=target.parentElement;p;p=p.parentElement) if(p.tagName==="DETAILS")p.open=true;
      target.tabIndex=-1;
      const goal = target.closest(".ck-brief") || target;
      const jump=()=>{if(this.isConnected && location.hash.endsWith("/"+anchor)){target.focus({preventScroll:true});goal.scrollIntoView({block:"start",behavior:"instant"});
        // Coming back to a story you were reading returns you to the very line you had reached.
        const place = readPlace(issue.id);
        if (place && String(place.page) === String(page.n) && place.block === anchor && place.into > 0) scrollTo({top: goal.getBoundingClientRect().top + scrollY + place.into, behavior:"instant"});}};
      Promise.all([...root.querySelectorAll('link[rel=stylesheet]')].map(link=>new Promise(done=>{
        if(link.sheet)done();else{link.addEventListener("load",done,{once:true});link.addEventListener("error",done,{once:true});}
      }))).then(()=>requestAnimationFrame(jump));
    } else if(pageNumber) primary?.focus({preventScroll:true});
  }
  // The Stories strip: it stays under the news tabs, names the story on screen, jumps to any story,
  // and remembers where you are so the Dashboard tab (and a reload) brings you back to the same line.
  wireStories(root, strip, issue, page) {
    const details = strip.querySelector("details");
    const now = strip.querySelector(".ck-stories-now");
    const resume = strip.querySelector(".ck-resume");
    const links = new Map([...strip.querySelectorAll("a[data-jump]")].map(a => [a.dataset.jump, a]));
    const heads = [...root.querySelectorAll(".block-edition [data-block]")];
    const box = head => head.closest(".ck-brief") || head;
    const route = block => "#news/cedent/" + issue.id + "/" + page.n + (block ? "/" + block : "");
    const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stick = 0;
    const measure = () => {
      const tabs = this.parentElement?.querySelector(":scope > .news-tabs");
      const css = tabs && getComputedStyle(tabs);
      // The exact height, not a rounded one, so no sliver of the story shows between the tabs and the strip.
      stick = css && css.position === "sticky" ? (parseFloat(css.top) || 0) + tabs.getBoundingClientRect().height : 0;
      this.style.setProperty("--ck-stick", stick + "px");
      this.style.setProperty("--ck-strip", strip.offsetHeight + "px");
    };
    // The story on screen: the lowest one that has reached the strip. Cards side by side share a row;
    // there the one you jumped to wins, or else the first in the row.
    let jumped = (location.hash.match(/\/(block-\d+)$/) || [])[1] || "";
    const current = () => {
      const line = strip.getBoundingClientRect().bottom + 16;
      let row = [], rowTop = -Infinity;
      for (const head of heads) {
        if (!head.getClientRects().length) continue;
        const top = box(head).getBoundingClientRect().top;
        if (top > line) continue;
        if (Math.abs(top - rowTop) < 2) row.push(head);
        else if (top > rowTop) { row = [head]; rowTop = top; }
      }
      // Reading a story at a time, the story on screen is the first one on the page until you scroll into it.
      return row.find(head => head.dataset.block === jumped) || row[0] ||
        (root.querySelector(".ck-paged") ? heads.find(head => head.getClientRects().length) : null) || null;
    };
    let shown = "", saveTimer = 0, frame = 0;
    const save = pick => {
      if (!this.isConnected || !location.hash.startsWith("#news/cedent/" + issue.id)) return;
      const block = pick?.dataset.block || "";
      const place = {page: page.n, block, into: pick ? Math.round(scrollY - (box(pick).getBoundingClientRect().top + scrollY)) : Math.round(scrollY), at: Date.now()};
      try { localStorage.setItem("cedent-place:" + issue.id, JSON.stringify(place)); sessionStorage.setItem("news-cedent-href", route(block)); } catch {}
      if (location.hash !== route(block)) history.replaceState(null, "", route(block));
    };
    const update = () => {
      frame = 0;
      const pick = current();
      const id = pick?.dataset.block || "";
      if (id !== shown) {
        shown = id;
        now.textContent = (id && links.get(id)?.textContent) || page.shortTitle || page.title;
        for (const [key, link] of links) link.toggleAttribute("aria-current", key === id);
      }
      // Once the strip sits under the tabs it gets a solid edge above it and a soft one below it.
      strip.classList.toggle("stuck", strip.getBoundingClientRect().top <= stick + 1);
      if (scrollY > 200) resume.hidden = true;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => save(current()), 350);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    this.refreshStory = () => { jumped = ""; onScroll(); };
    const onKey = event => { if (event.key === "Escape" && details.open) { details.open = false; details.querySelector("summary").focus(); } };
    const onOutside = event => { if (details.open && !event.composedPath().includes(strip)) details.open = false; };
    addEventListener("scroll", onScroll, {passive:true});
    addEventListener("resize", measure);
    addEventListener("keydown", onKey);
    document.addEventListener("click", onOutside);
    this.stopStories = () => { removeEventListener("scroll", onScroll); removeEventListener("resize", measure); removeEventListener("keydown", onKey); document.removeEventListener("click", onOutside); clearTimeout(saveTimer); };
    // The news tabs are added just after the edition, so measure once they are in place.
    requestAnimationFrame(() => { measure(); update(); });
    // Opened fresh (no story named), offer to carry on from where you left off.
    const place = readPlace(issue.id);
    if (place?.block && !/\/block-\d+$/.test(location.hash)) {
      const pg = issue.pages.find(p => String(p.n) === String(place.page));
      const label = [...strip.querySelectorAll('a[href$="/' + place.page + '/' + place.block + '"]')][0]?.textContent;
      if (pg && label) { resume.href = "#news/cedent/" + issue.id + "/" + place.page + "/" + place.block; resume.textContent = "Carry on reading: " + label; resume.hidden = false; }
    }
    root.addEventListener("click", event => {
      const link = event.target.closest?.("a[data-jump]");
      if (!link) return;
      const head = root.querySelector('[data-block="'+link.dataset.jump+'"]');
      if (!head) return;
      event.preventDefault();
      details.open = false;
      this.showStoryOf?.(head);
      jumped = head.dataset.block;
      const goal = box(head);
      goal.scrollIntoView({block:"start", behavior: reduce() ? "instant" : "smooth"});
      // Pictures loading on the way can move the story; once the scroll settles, finish the jump exactly.
      const settle = () => { const top = goal.getBoundingClientRect().top; if (Math.abs(top - parseFloat(getComputedStyle(goal).scrollMarginTop || 0)) > 12) goal.scrollIntoView({block:"start", behavior:"instant"}); };
      if ("onscrollend" in window) addEventListener("scrollend", settle, {once:true}); else setTimeout(settle, 1200);
      history.replaceState(null, "", link.getAttribute("href"));
    });
  }
  // Page-by-page reading (the default): one story, or one set of short items, on screen at a time. Swipe
  // sideways on a phone, use the arrow keys, or the Previous and Next buttons; the Stories list still jumps
  // anywhere. A reader who prefers one long page switches to scrolling, and the choice is kept on this device.
  // The bar: Contents opens the Stories list; Aa opens the reading settings (a story at a time or the whole
  // section, text size, and the edition's motto); the bookmark returns to the place you last read.
  wireBar(root, issue, page) {
    const panel = root.querySelector(".aa-panel"), aa = root.querySelector(".bar-aa");
    const intro = root.querySelector(".edition-intro");
    if (intro) panel.append(intro);
    const mode = root.querySelector(".ck-mode");
    if (mode) panel.prepend(mode);
    const sizeKey = "cedent-text-size";
    const setSize = n => { const v = Math.max(-2, Math.min(4, n)); this.style.setProperty("--ck-scale", String(1 + v * .08)); try { localStorage.setItem(sizeKey, String(v)); } catch {} return v; };
    let size = setSize(Number((() => { try { return localStorage.getItem(sizeKey); } catch { return 0; } })()) || 0);
    panel.querySelector(".aa-size").addEventListener("click", event => {
      const b = event.target.closest("button[data-size]");
      if (b) size = setSize(Number(b.dataset.size) ? size + Number(b.dataset.size) : 0);
    });
    const toggle = open => { panel.hidden = !open; aa.setAttribute("aria-expanded", String(open)); };
    aa.addEventListener("click", () => toggle(panel.hidden));
    root.querySelector(".bar-contents").addEventListener("click", event => {
      const details = root.querySelector(".ck-stories details");
      if (!details) return;
      event.stopPropagation();
      details.open = !details.open;
      if (details.open) { details.scrollIntoView({block: "nearest"}); details.querySelector("summary").focus({preventScroll: true}); }
    });
    const place = readPlace(issue.id), mark = root.querySelector(".bar-mark");
    if (place?.block && mark) {
      mark.href = "#news/cedent/" + issue.id + "/" + place.page + "/" + place.block;
      mark.hidden = String(place.page) === String(page.n) && location.hash.endsWith("/" + place.block);
    }
    const onKey = event => { if (event.key === "Escape" && !panel.hidden) { toggle(false); aa.focus(); } };
    addEventListener("keydown", onKey);
    const stop = this.stopStories;
    this.stopStories = () => { stop?.(); removeEventListener("keydown", onKey); };
  }
  wirePaging(root, issue, page, prev, next, anchor) {
    const edition = root.querySelector(".block-edition");
    const newsprint = root.querySelector(".newsprint");
    const modeKey = "cedent-read-mode";
    const readMode = () => { try { return localStorage.getItem(modeKey) === "scroll" ? "scroll" : "pages"; } catch { return "pages"; } };
    const route = n => "#news/cedent/" + issue.id + "/" + n;
    const sectionName = p => p.shortTitle || p.title;
    const length = el => el.textContent.replace(/\s+/g, " ").trim().length;
    const headed = el => !!el.querySelector("h2, h3, h4, .ck-kicker, .ck-brief-title");
    const small = el => el.matches(".ck-story") && !el.querySelector("h3") && length(el) < 450;
    // Group the section's blocks into pages: a section banner goes with what follows it, the mailbag and
    // the reading list go with what comes before them, and runs of short briefs share a page.
    const units = [];
    let banner = [], chain = false;
    for (const el of [...edition.children]) {
      // The section's front page is always a page of its own, the first.
      if (el.matches(".ck-front")) { units.push([el]); continue; }
      const last = units[units.length - 1];
      const size = length(el);
      if (el.matches(".ck-mailbag, .ck-reading") && last) { last.push(el); continue; }
      if ((headed(el) && size < 60) || el.matches(".ck-opener")) { banner.push(el); continue; }
      if (last && !banner.length && small(el) && !headed(el)) { last.push(el); continue; }
      if (last && !banner.length && chain && (small(el) || el.matches(".ck-briefs-figures")) &&
        last.reduce((sum, u) => sum + length(u), 0) + size < 1700) { last.push(el); chain = small(el); continue; }
      units.push([...banner, el]);
      chain = small(el);
      banner = [];
    }
    if (banner.length) units.length ? units[units.length - 1].push(...banner) : units.push(banner);
    if (units.length < 2) return;
    const unitOf = el => units.findIndex(unit => unit.some(part => part === el || part.contains(el)));
    const clean = text => text.replace(/\s+/g, " ").trim();
    const title = unit => {
      if (unit.some(part => part.matches(".ck-front"))) return "Front of " + sectionName(page);
      if (unit.some(part => part.matches(".ck-briefs-figures"))) return "The markets in figures";
      for (const part of unit) {
        // A headline before a section heading before a kicker, whatever order they come in.
        const head = [".ck-title, h3", ".ck-sec, h2", "h4, .ck-brief-title", ".ck-kicker"].map(sel => part.matches(sel) ? part : part.querySelector(sel)).find(Boolean);
        if (!head) continue;
        let text = clean(head.textContent).replace(/\s*●\s*/g, " ");
        if (text.length > 48 && text.includes(" · ")) text = text.split(" · ")[0];
        if (text.length > 64) text = text.slice(0, 62).replace(/\s+\S*$/, "") + "…";
        if (text.length >= 3) return text;
      }
      return "Short items";
    };
    // The controls: a reading-mode switch above the story, and a page turner below it.
    edition.insertAdjacentHTML("beforebegin", '<div class="ck-mode" role="group" aria-label="How to read this section"><span>Read</span><button type="button" data-mode="pages">A story at a time</button><button type="button" data-mode="scroll">The whole section</button></div>');
    edition.insertAdjacentHTML("afterend", '<nav class="ck-turn" aria-label="Turn the story"><p class="ck-turn-count" aria-live="polite"></p><div class="ck-turn-row"><a class="ck-turn-prev" href=""><span class="ck-turn-dir">← Previous</span><span class="ck-turn-what"></span></a><a class="ck-turn-next" href=""><span class="ck-turn-dir">Next →</span><span class="ck-turn-what"></span></a></div><p class="ck-turn-hint">Swipe sideways to turn the story.</p></nav>');
    const switcher = root.querySelector(".ck-mode"), turner = root.querySelector(".ck-turn");
    const count = turner.querySelector(".ck-turn-count");
    const prevLink = turner.querySelector(".ck-turn-prev"), nextLink = turner.querySelector(".ck-turn-next");
    // The Stories strip gets its own Previous and Next arrows, so turning never needs a scroll to the bottom.
    const strip = root.querySelector(".ck-stories");
    strip?.insertAdjacentHTML("beforeend", '<div class="ck-strip-turn"><button type="button" data-turn="-1" aria-label="Previous story">‹</button><span></span><button type="button" data-turn="1" aria-label="Next story">›</button></div>');
    const stripCount = strip?.querySelector(".ck-strip-turn span");
    const folio = root.querySelector(".folio");
    const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = 0;
    const firstBlock = unit => unit.map(part => part.matches("[data-block]") ? part : part.querySelector("[data-block]")).find(Boolean)?.dataset.block || "";
    const offset = () => (parseFloat(getComputedStyle(this).getPropertyValue("--ck-stick")) || 0) + (strip?.offsetHeight || 0) + 6;
    const label = (i, dir) => {
      if (units[i]) return title(units[i]);
      const p = dir < 0 ? prev : next;
      return p ? (dir < 0 ? "Back to " : "On to ") + sectionName(p) : "The news desk";
    };
    const href = dir => {
      const i = at + dir;
      if (units[i]) return route(page.n) + (firstBlock(units[i]) ? "/" + firstBlock(units[i]) : "");
      const p = dir < 0 ? prev : next;
      return p ? route(p.n) + (dir < 0 ? "/end" : "") : "#news";
    };
    const paint = () => {
      const paged = readMode() === "pages";
      folio.classList.toggle("ck-paged", paged);
      for (const button of switcher.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.dataset.mode === readMode()));
      units.forEach((unit, i) => unit.forEach(part => part.classList.toggle("ck-off", paged && i !== at)));
      turner.hidden = !paged;
      if (strip) strip.querySelector(".ck-strip-turn").hidden = !paged;
      count.textContent = (at + 1) + " of " + units.length + " in " + sectionName(page);
      if (stripCount) stripCount.textContent = (at + 1) + "/" + units.length;
      prevLink.href = href(-1); nextLink.href = href(1);
      prevLink.querySelector(".ck-turn-what").textContent = label(at - 1, -1);
      nextLink.querySelector(".ck-turn-what").textContent = label(at + 1, 1);
    };
    const toTop = () => {
      const goal = switcher.getBoundingClientRect().top + scrollY - offset();
      if (scrollY > goal) scrollTo({top: Math.max(0, goal), behavior: "instant"});
    };
    const show = (i, dir = 0) => {
      at = Math.max(0, Math.min(units.length - 1, i));
      paint();
      this.refreshStory?.();
      if (dir && !reduce()) for (const part of units[at]) { part.classList.remove("ck-in-next", "ck-in-prev"); void part.offsetWidth; part.classList.add(dir > 0 ? "ck-in-next" : "ck-in-prev"); }
    };
    const turn = dir => {
      if (readMode() !== "pages") return;
      const i = at + dir;
      if (!units[i]) { location.hash = href(dir); return; }
      show(i, dir);
      toTop();
      const block = firstBlock(units[at]);
      const place = {page: page.n, block, into: 0, at: Date.now()};
      try { localStorage.setItem("cedent-place:" + issue.id, JSON.stringify(place)); sessionStorage.setItem("news-cedent-href", route(page.n) + (block ? "/" + block : "")); } catch {}
      history.replaceState(null, "", route(page.n) + (block ? "/" + block : ""));
    };
    this.showStoryOf = el => { const i = unitOf(el); if (i >= 0 && i !== at) show(i); };
    show(anchor === "end" ? units.length - 1 : 0);
    if (anchor === "end") history.replaceState(null, "", route(page.n) + (firstBlock(units[at]) ? "/" + firstBlock(units[at]) : ""));
    turner.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (!link || readMode() !== "pages") return;
      const dir = link === nextLink ? 1 : -1;
      if (!units[at + dir]) return;
      event.preventDefault();
      turn(dir);
    });
    strip?.querySelector(".ck-strip-turn").addEventListener("click", event => {
      const button = event.target.closest("button[data-turn]");
      if (button) turn(Number(button.dataset.turn));
    });
    switcher.addEventListener("click", event => {
      const button = event.target.closest("button[data-mode]");
      if (!button || button.dataset.mode === readMode()) return;
      // Keep the story you are on in view when switching.
      const keep = units[at][0];
      try { localStorage.setItem(modeKey, button.dataset.mode); } catch {}
      if (button.dataset.mode === "pages") {
        const line = offset() + 20;
        const seen = units.findIndex(unit => unit.some(part => part.getBoundingClientRect().bottom > line));
        show(seen < 0 ? at : seen);
        toTop();
      } else {
        paint();
        scrollTo({top: keep.getBoundingClientRect().top + scrollY - offset(), behavior: "instant"});
      }
      button.focus({preventScroll: true});
    });
    // Swipe left for the next story, right for the one before. A swipe on a table or other strip that
    // scrolls sideways, or from the screen's edge (the phone's own back gesture), is left alone.
    let start = null;
    const sideways = el => {
      for (let node = el; node && node !== newsprint; node = node.parentElement) {
        if (node.scrollWidth > node.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(node).overflowX)) return true;
      }
      return false;
    };
    const onStart = event => {
      const touch = event.touches[0];
      start = event.touches.length === 1 && readMode() === "pages" && touch.clientX > 24 && touch.clientX < innerWidth - 24 && !sideways(event.target)
        ? {x: touch.clientX, y: touch.clientY, t: Date.now()} : null;
    };
    const onEnd = event => {
      if (!start) return;
      const touch = event.changedTouches[0], dx = touch.clientX - start.x, dy = touch.clientY - start.y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && Date.now() - start.t < 900) turn(dx < 0 ? 1 : -1);
      start = null;
    };
    newsprint.addEventListener("touchstart", onStart, {passive: true});
    newsprint.addEventListener("touchend", onEnd, {passive: true});
    const onKey = event => {
      if (readMode() !== "pages" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !this.isConnected) return;
      const focus = this.shadowRoot.activeElement || document.activeElement;
      if (focus && /^(INPUT|SELECT|TEXTAREA)$/.test(focus.tagName)) return;
      if (event.key === "ArrowRight") { event.preventDefault(); turn(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); turn(-1); }
    };
    addEventListener("keydown", onKey);
    this.stopPaging = () => removeEventListener("keydown", onKey);
  }
  wireMetrics(root, metrics) {
    const get=id=>root.getElementById(id);
    if(!get("hNext") || !get("hPrev"))return;
    const dots=get("hDots");let i=0;
    dots.replaceChildren(...metrics.map(()=>document.createElement("i")));
    const show=step=>{
      i=(i+step+metrics.length)%metrics.length;const m=metrics[i];
      get("hLabel").textContent=m.l;get("hVal").innerHTML=esc(m.v)+"<small>"+esc(m.u)+"</small>";
      get("hDelta").innerHTML=m.d;get("hGag").textContent=m.g;
      [...dots.children].forEach((d,n)=>d.className=n===i?"on":"");
    };
    const turn=step=>{clearInterval(this.metricTimer);show(step);};
    get("hPrev").onclick=()=>turn(-1);get("hNext").onclick=()=>turn(1);
    show(0);
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches)this.metricTimer=setInterval(()=>{
      if(!document.hidden&&this.offsetParent)show(1);
    },6000);
  }
}
if(!customElements.get("cedent-folio"))customElements.define("cedent-folio",CedentFolio);

export function renderFolio(view, archive, issue, page, anchor) {
  const folio=document.createElement("cedent-folio");
  view.dataset.newsView="folio";
  view.replaceChildren(folio);
  folio.render(archive,issue,page,anchor);
}
