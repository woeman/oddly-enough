// D O O M E R · a bilingual anthology of small catastrophes, laid out like the Yohaku reader:
// a title page with an overview and contents, then one page per sketch, then the facts.
// Content lives in data/doomer/: anthology.json lists the strips, each strip is one JSON file.
// Routes: #prototypes/doomer[/<en|ru>[/<strip-id>/<section-id|facts>]]
const DATA_ROOT = "./data/doomer/";
const LANGS = ["en", "ru"];
const LANG_KEY = "oddly-doomer-language";
const SIZE_KEY = "oddly-doomer-size";
const LAST_KEY = "oddly-doomer-last";
const UI = {
  en: {archive: "Archive", open: "Read the comic", pdf: "Phone PDF", introduction: "Read the full introduction", chapters: "Jump to a sketch", contents: "Contents", start: "Begin, if you must", resume: "Carry on reading", enlarge: "Enlarge picture", close: "Close", keys: "Use the arrow keys to turn the page.", back: "Contents", prev: "Previous", next: "Next", facts: "Behind the sketches", sources: "Sources", source: "Read the source", larger: "Larger type", end: "The end, for now", imprint: "Oddly Enough · Prototypes", sketch: "Sketch", aside: "A word from the narrator", language: "Reading language"},
  ru: {archive: "Архив", open: "Читать комикс", pdf: "PDF для телефона", introduction: "Вступление целиком", chapters: "Перейти к зарисовке", contents: "Содержание", start: "Начать, если угодно", resume: "Читать дальше", enlarge: "Увеличить рисунок", close: "Закрыть", keys: "Страницы можно листать стрелками на клавиатуре.", back: "Содержание", prev: "Назад", next: "Далее", facts: "Как было на самом деле", sources: "Источники", source: "Источник", larger: "Крупнее", end: "Конец — до поры", imprint: "Oddly Enough · Прототипы", sketch: "Набросок", aside: "Слово рассказчика", language: "Язык чтения"}
};
const MONTHS = {
  en: ["January","February","March","April","May","June","July","August","September","October","November","December"],
  ru: ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"]
};

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
// Strips may mark italics with *asterisks*; everything else is plain text.
const rich = text => esc(text).replace(/\*([^*]+)\*/g, "<em>$1</em>");
const two = n => String(n).padStart(2, "0");
const pick = (value, lang) => value == null ? "" : typeof value === "string" ? value : (value[lang] ?? value.en ?? "");
const route = (lang, strip, page) => "#prototypes/doomer/" + lang + (strip ? "/" + encodeURIComponent(strip) + "/" + encodeURIComponent(page) : "");
function pageLink(lang, page) {
  const edition = page.strip.edition;
  const number = edition?.pages[page.id];
  if (number) return edition.reader + "?lang=" + lang + "#" + number;
  return route(lang, page.strip.id, page.id);
}

function illustratedIssue(strip, pages, lang) {
  const issue = strip.edition, t = UI[lang];
  const first = pages.find(page => page.strip === strip);
  const chapters = pages.filter(page => page.strip === strip && (page.section?.number > 0 || page.facts));
  const other = lang === "ru" ? "en" : "ru";
  return `<article class="dm-edition">
    <div class="dm-edition-plate"><img src="${esc(issue.plate)}" alt="${esc(pick(issue.alt, lang))}" loading="lazy" decoding="async"></div>
    <div class="dm-edition-copy">
      <time datetime="${esc(strip.date)}">${esc(dateLabel(strip.date, lang))}</time>
      <h3><a href="${esc(pageLink(lang, first))}">${esc(pick(strip.title, lang))}</a></h3>
      <p class="dm-edition-script" lang="${other}">${esc(pick(strip.title, other))}</p>
      <p class="dm-edition-blurb">${esc(pick(issue.blurb, lang))}</p>
      <div class="dm-edition-actions"><a class="dm-read" href="${esc(pageLink(lang, first))}">${esc(t.open)} <span aria-hidden="true">→</span></a>
        <a class="dm-pdf" href="${esc(issue.pdf)}">${esc(t.pdf)}</a></div>
      <details class="dm-chapters"><summary>${esc(t.chapters)}</summary>
        <ul>${chapters.map(p => `<li><a href="${esc(pageLink(lang, p))}">${esc(pageTitle(p, lang))}</a></li>`).join("")}</ul>
      </details>
    </div>
  </article>`;
}
function dateLabel(iso, lang) {
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m || !d) return String(iso);
  return lang === "ru" ? `${d} ${MONTHS.ru[m - 1]} ${y} г.` : `${d} ${MONTHS.en[m - 1]} ${y}`;
}
function preference() { try { return localStorage.getItem(LANG_KEY) === "ru" ? "ru" : "en"; } catch { return "en"; } }
function remember(lang) { try { localStorage.setItem(LANG_KEY, lang); } catch {} }

let dataPromise = null;
async function fetchJSON(path) {
  const response = await fetch(DATA_ROOT + path + "?v=1a92d04ef2", {cache: "no-cache"}); // stamp:doomer-data
  if (!response.ok) throw new Error(`DOOMER ${path} ${response.status}`);
  return response.json();
}
function getData() {
  if (!dataPromise) dataPromise = (async () => {
    const book = await fetchJSON("anthology.json");
    const strips = await Promise.all(book.strips.map(id => fetchJSON("strips/" + encodeURIComponent(id) + ".json")));
    // Reading order: every section of every strip, then that strip's facts.
    const pages = [];
    for (const strip of strips) {
      for (const section of strip.sections) pages.push({strip, section, id: section.id});
      if (strip.facts?.items?.length) pages.push({strip, facts: true, id: "facts"});
    }
    return {book, strips, pages};
  })().catch(error => { dataPromise = null; throw error; });
  return dataPromise;
}

function pageTitle(page, lang) { return page.facts ? UI[lang].facts : pick(page.section.title, lang); }
function folio(page, lang) {
  if (page.facts) return dateLabel(page.strip.date, lang);
  const n = page.section.number;
  return Number.isInteger(n) && n > 0 ? `${UI[lang].sketch} ${two(n)}` : dateLabel(page.strip.date, lang);
}

// Each picture is also a button that opens it full screen (see openPicture).
function figure(card, alt, eager, lang) {
  const size = card.width && card.height ? ` width="${card.width}" height="${card.height}"` : "";
  return `<figure class="dm-figure"><button type="button" class="dm-zoom" data-picture="${esc(card.picture)}" aria-label="${esc(UI[lang].enlarge)} · ${esc(alt)}"><img src="${esc(card.picture)}" alt="${esc(alt)}"${size} decoding="async" loading="${eager ? "eager" : "lazy"}"></button></figure>`;
}

function cardHTML(card, index, section, lang) {
  const paragraphs = (card[lang] || card.en || []).map(p => `<p>${rich(p)}</p>`).join("");
  const label = `${two(section.number ?? 0)} / ${two(index + 1)}`;
  if (card.kind === "aside") {
    return `<aside class="dm-card dm-aside" aria-label="${esc(UI[lang].aside)}"><span class="dm-label">${label}</span>${paragraphs}</aside>`;
  }
  const art = card.picture ? figure(card, pick(card.alt, lang) || card.scene || "", index < 2, lang) : "";
  return `<section class="dm-card${art ? "" : " dm-card-text"}" aria-label="${label}">${art}<span class="dm-label">${label}</span><div class="dm-prose">${paragraphs}</div></section>`;
}

function factsHTML(strip, lang) {
  const t = UI[lang];
  const items = strip.facts.items.map(item => {
    const section = strip.sections.find(s => s.id === item.section);
    const head = section ? `${two(section.number)} / ${pick(section.title, lang)}` : "";
    return `<div class="dm-fact"><span class="dm-label">${esc(head)}</span><p>${rich(item[lang] || item.en)}</p>${item.source ? `<a href="${esc(item.source)}" target="_blank" rel="noopener">${esc(t.source)} →</a>` : ""}</div>`;
  }).join("");
  const sources = (strip.sources || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>${s.publisher ? `, ${esc(s.publisher)}` : ""}</li>`).join("");
  return `<div class="dm-facts">${strip.facts.intro ? `<p class="dm-facts-intro">${rich(pick(strip.facts.intro, lang))}</p>` : ""}${items}${sources ? `<h2>${esc(t.sources)}</h2><ul class="dm-sources" lang="en">${sources}</ul>` : ""}</div>`;
}

// Strips with "layout": "yohaku" are read like the Yohaku prototype: one quiet column of prose on paper,
// using Yohaku's own classes from yohaku/reader.css. Cards run on as paragraphs, the narrator's asides
// are set off as quotations, and the facts follow in the same column.
function yohakuPage(page, lang, before, after, size) {
  const t = UI[lang], other = lang === "en" ? "ru" : "en", strip = page.strip;
  const sketches = strip.sections.filter(s => s.number > 0).length;
  const folio = page.facts ? dateLabel(strip.date, lang) : `${t.sketch} ${two(page.section.number)} / ${two(sketches)}`;
  let body;
  if (page.facts) {
    const items = strip.facts.items.map(item => {
      const section = strip.sections.find(s => s.id === item.section);
      return `<p><strong>${esc(section ? pick(section.title, lang) : "")}.</strong> ${rich(item[lang] || item.en)}${item.source ? ` <a href="${esc(item.source)}" target="_blank" rel="noopener">${esc(t.source)} →</a>` : ""}</p>`;
    }).join("");
    body = `${strip.facts.intro ? `<p><em>${rich(pick(strip.facts.intro, lang))}</em></p>` : ""}${items}`;
  } else {
    body = page.section.cards.map((card, index) => {
      const paragraphs = (card[lang] || card.en || []).map(p => `<p>${rich(p)}</p>`).join("");
      if (card.kind === "aside") return `<blockquote aria-label="${esc(t.aside)}">${paragraphs}</blockquote>`;
      if (!card.picture) return paragraphs;
      const plate = figure(card, pick(card.alt, lang), index === 0, lang);
      return `<div class="dm-illustrated-beat">${plate}<div>${paragraphs}</div></div>`;
    }).join("");
  }
  const prev = before ? `<a href="${route(lang, before.strip.id, before.id)}">← ${esc(t.prev)}<strong>${esc(pageTitle(before, lang))}</strong></a>` : `<a href="${route(lang)}">← ${esc(t.contents)}</a>`;
  const next = after ? `<a href="${route(lang, after.strip.id, after.id)}">${esc(t.next)} →<strong>${esc(pageTitle(after, lang))}</strong></a>` : `<a href="${route(lang)}">${esc(t.end)} ↗</a>`;
  // The prose keeps its book measure. Illustrated beats add a facing plate on wide screens.
  const style = `<style>.yh-book:has(.dm-yohaku){--yh-ink:#23343d;--yh-muted:#62635d;--yh-rule:#cfc9bb;--yh-copper:#8f502d;--novel-ink:var(--yh-ink);margin-top:0}.dm-yohaku.yh-story{display:block}.dm-yohaku :is(.yh-title,.yh-text-tools,.yh-prose,.yh-turn){grid-column:auto;max-width:39rem;margin-inline:auto}.dm-yohaku .yh-prose blockquote{margin:1.6em 0;padding:.1em 0 .1em 1.1em;border-left:2px solid var(--yh-rule,#cfc9bb);color:var(--yh-muted,#62635d);font-style:italic}.dm-yohaku .yh-prose blockquote em{font-style:normal}.dm-yohaku .yh-prose a{color:var(--yh-copper,#8f502d);text-decoration:underline;text-underline-offset:3px}</style>`;
  return `${style}<article class="yh-story dm-yohaku">
    <header class="yh-title"><span class="yh-folio">${esc(folio)}</span><h1 tabindex="-1">${esc(pageTitle(page, lang))}</h1><span lang="${other}">${esc(pageTitle(page, other))}</span></header>
    <div class="yh-text-tools"><button type="button" class="yh-size" aria-pressed="${size === "large"}">${esc(t.larger)}</button></div>
    <div class="yh-prose">${body}</div>
    <nav class="yh-turn" aria-label="${esc(t.contents)}">${prev}${next}</nav>
  </article>`;
}

function lastRead(pages) {
  let saved = "";
  try { saved = localStorage.getItem(LAST_KEY) || ""; } catch {}
  return pages.find(p => p.strip.id + "/" + p.id === saved) || null;
}

// Warm the browser cache with the next page's pictures so turning the page feels instant.
function prefetch(page) {
  for (const card of page.section?.cards || []) if (card.picture) { const img = new Image(); img.decoding = "async"; img.src = card.picture; }
}

// The picture viewer: a native dialog, so Escape, focus return and the backdrop come for free.
function openPicture(view, button, lang) {
  const img = button.querySelector("img");
  let dialog = view.querySelector(".dm-viewer");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.className = "dm-viewer";
    dialog.lang = lang;
    dialog.setAttribute("aria-label", UI[lang].enlarge);
    dialog.innerHTML = `<form method="dialog"><button class="dm-viewer-close" aria-label="${esc(UI[lang].close)}">×</button></form><img alt=""><p></p>`;
    dialog.addEventListener("click", event => { if (event.target === dialog || event.target.tagName === "IMG") dialog.close(); });
    dialog.addEventListener("close", () => { document.body.classList.remove("dm-viewer-open"); dialog.returnTo?.focus({preventScroll: true}); });
    view.append(dialog);
  }
  const big = dialog.querySelector("img");
  big.src = img.currentSrc || img.src;
  big.alt = img.alt;
  dialog.querySelector("p").textContent = img.alt;
  dialog.returnTo = button;
  document.body.classList.add("dm-viewer-open");
  dialog.showModal();
}

// One set of page-level listeners for the whole session; they act only while DOOMER is showing.
let reader = null;
const showing = () => reader && reader.view.isConnected && !reader.view.hidden && (reader.view.dataset.prototype === "doomer" || !!reader.view.querySelector(".dm-yohaku"));
function updateProgress() {
  if (!showing()) return;
  const bar = reader.view.querySelector(".dm-progress span");
  if (!bar) return;
  const article = reader.view.querySelector(".dm-story");
  const rect = article.getBoundingClientRect();
  const total = Math.max(1, rect.height - innerHeight * 0.6);
  bar.style.transform = `scaleX(${Math.min(1, Math.max(0, -rect.top / total))})`;
}
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  addEventListener("scroll", () => requestAnimationFrame(updateProgress), {passive: true});
  addEventListener("resize", updateProgress, {passive: true});
  document.addEventListener("keydown", event => {
    if (!showing() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest?.("input, textarea, select, [contenteditable], dialog[open]") || document.querySelector(".dm-viewer[open]")) return;
    const target = event.key === "ArrowLeft" ? reader.prev : event.key === "ArrowRight" ? reader.next : null;
    if (!target) return;
    event.preventDefault();
    location.hash = target;
  });
}

export async function showDoomer(view, parts, {navigation, isCurrent}) {
  const data = await getData();
  if (!isCurrent()) return;
  const {book, strips, pages} = data;
  let lang = LANGS.includes(parts[0]) ? parts[0] : preference();
  const stripID = parts[1], pageID = parts[2];
  let at = stripID ? pages.findIndex(p => p.strip.id === stripID && p.id === pageID) : -1;
  if (stripID && at < 0) at = Math.max(0, pages.findIndex(p => p.strip.id === stripID));
  // Keep previously shared prototype chapter links pointing at the published comic.
  if (at >= 0 && pages[at].strip.edition?.pages[pages[at].id]) {
    location.replace(pageLink(lang, pages[at]));
    return;
  }
  view.dataset.prototype = "doomer";
  try { view.dataset.typeSize = localStorage.getItem(SIZE_KEY) === "large" ? "large" : "normal"; } catch { view.dataset.typeSize = "normal"; }

  function render() {
    document.body.classList.remove("dm-viewer-open");
    const t = UI[lang], other = lang === "en" ? "ru" : "en";
    const page = at >= 0 ? pages[at] : null;
    const title = pick(book.title, lang);
    document.title = (page ? pageTitle(page, lang) + " · " : "") + "D O O M E R · Oddly Enough";
    const langSwitch = `<div class="dm-langs" role="group" aria-label="${esc(t.language)}">${LANGS.map(l => `<button type="button" lang="${l}" data-lang="${l}" aria-pressed="${l === lang}">${l === "en" ? "English" : "Русский"}</button>`).join("")}</div>`;
    const tools = `<div class="dm-tools">${page ? `<a class="dm-back" href="${route(lang)}">← ${esc(t.back)}</a>` : `<span class="dm-imprint">${esc(t.imprint)}</span>`}${langSwitch}</div>`;
    let html;
    if (!page) {
      // Newest strip first in the contents; reading order stays chronological.
      const contents = [...strips].reverse().map(strip => {
        if (strip.edition) return illustratedIssue(strip, pages, lang);
        const front = strip.frontispiece;
        const frieze = front ? figure(front, pick(front.alt, lang), false, lang) : "";
        const entries = pages.filter(p => p.strip === strip).map(p => {
          const plate = p.section?.cards.find(card => card.picture);
          const end = plate ? `<img class="dm-index-plate" src="${esc(plate.picture)}" alt="" width="${plate.width}" height="${plate.height}" loading="lazy" decoding="async">` : "↗";
          return `<li><a href="${route(lang, strip.id, p.id)}"><span class="dm-no">${p.facts ? "§" : two(p.section.number ?? 0)}</span><span>${esc(pageTitle(p, lang))}<small lang="${other}">${esc(pageTitle(p, other))}</small></span><span aria-hidden="true">${end}</span></a></li>`;
        }).join("");
        return `<section class="dm-issue"><h3><span>${esc(dateLabel(strip.date, lang))}</span>${esc(pick(strip.title, lang))}</h3>${strip.dek ? `<p class="dm-dek">${rich(pick(strip.dek, lang))}</p>` : ""}${frieze}<ol>${entries}</ol></section>`;
      }).join("");
      const first = pages.find(page => page.strip === strips[strips.length - 1]);
      const resume = lastRead(pages);
      html = `<header class="dm-cover">
        <div class="dm-cover-art"><img src="${esc(book.cover.picture)}" alt="${esc(pick(book.cover.alt, lang))}" width="${book.cover.width}" height="${book.cover.height}" fetchpriority="high" decoding="async"></div>
        <div class="dm-cover-type">
          <h1 aria-label="${esc(title.replace(/\s+/g, ""))}">${esc(title)}</h1>
          <span class="dm-subtitle">${esc(pick(book.subtitle, lang))}</span>
          <span class="dm-other" lang="${other}">${esc(pick(book.title, other))} · ${esc(pick(book.subtitle, other))}</span>
          <div class="dm-overview"><p>${rich(book.overview[lang][0])}</p>
            <details><summary>${esc(t.introduction)}</summary>${book.overview[lang].slice(1).map(p => `<p>${rich(p)}</p>`).join("")}</details>
          </div>
          <div class="dm-starts">${first ? `<a class="dm-start" href="${esc(pageLink(lang, first))}">${esc(t.start)} <span aria-hidden="true">→</span></a>` : ""}${resume && resume !== first ? `<a class="dm-start dm-resume" href="${esc(pageLink(lang, resume))}">${esc(t.resume)} · ${esc(pageTitle(resume, lang))} <span aria-hidden="true">→</span></a>` : ""}</div>
        </div>
      </header>
      <nav class="dm-index" aria-labelledby="dmContents"><h2 id="dmContents">${esc(t.archive)}</h2>${contents}</nav>`;
    } else {
      const before = pages[at - 1], after = pages[at + 1];
      const prev = before ? `<a href="${route(lang, before.strip.id, before.id)}">← ${esc(t.prev)}<strong>${esc(pageTitle(before, lang))}</strong></a>` : `<a href="${route(lang)}">← ${esc(t.contents)}</a>`;
      const next = after ? `<a href="${route(lang, after.strip.id, after.id)}">${esc(t.next)} →<strong>${esc(pageTitle(after, lang))}</strong></a>` : `<a href="${route(lang)}">${esc(t.end)} ↗</a>`;
      const section = page.section;
      const body = page.facts ? factsHTML(page.strip, lang) : section.cards.map((card, i) => cardHTML(card, i, section, lang)).join("");
      const setting = section?.setting ? `<p class="dm-setting">${esc(pick(section.setting, lang))}</p>` : "";
      html = `<article class="dm-story${page.facts ? " dm-story-facts" : ""}">
        <header class="dm-title"><span class="dm-folio">${esc(folio(page, lang))}</span><h1 tabindex="-1">${esc(pageTitle(page, lang))}</h1><span lang="${other}">${esc(pageTitle(page, other))}</span>${setting}</header>
        <div class="dm-text-tools"><button type="button" class="dm-size" aria-pressed="${view.dataset.typeSize === "large"}">${esc(t.larger)}</button></div>
        <div class="dm-cards${page.facts ? "" : " dm-cards-sketch"}">${body}</div>
        <nav class="dm-turn" aria-label="${esc(t.contents)}" aria-describedby="dmKeys">${prev}${next}</nav>
        <p class="dm-keys" id="dmKeys">${esc(t.keys)}</p>
      </article>`;
    }
    const progress = page ? `<div class="dm-progress" aria-hidden="true"><span></span></div>` : "";
    const yohaku = page?.strip.layout === "yohaku";
    // Stay a DOOMER page so the shell keeps the chosen backdrop around the frame (Yohaku's own
    // stylesheet hides it for the Yohaku prototype); the Yohaku look comes from its classes alone.
    view.dataset.prototype = "doomer";
    if (yohaku) {
      const back = `<a class="yh-back" href="${route(lang)}">← ${esc(t.back)}</a>`;
      const switcher = `<div class="yh-langs" role="group" aria-label="${esc(t.language)}">${LANGS.map(l => `<button type="button" lang="${l}" data-lang="${l}" aria-pressed="${l === lang}">${l === "en" ? "English" : "Русский"}</button>`).join("")}</div>`;
      view.innerHTML = `${navigation}<div class="yh-book" lang="${lang === "ru" ? "ru" : "en-AU"}"><div class="yh-tools">${back}${switcher}</div>${yohakuPage(page, lang, pages[at - 1], pages[at + 1], view.dataset.typeSize)}</div>`;
    } else {
      view.innerHTML = `${navigation}<div class="dm-book" lang="${lang === "ru" ? "ru" : "en-AU"}">${progress}${tools}${html}</div>`;
    }
    reader = {view, prev: page ? (pages[at - 1] ? route(lang, pages[at - 1].strip.id, pages[at - 1].id) : route(lang)) : null, next: page && pages[at + 1] ? route(lang, pages[at + 1].strip.id, pages[at + 1].id) : null, lang};
    if (page) { try { localStorage.setItem(LAST_KEY, page.strip.id + "/" + page.id); } catch {} }
    if (page && pages[at + 1]) prefetch(pages[at + 1]);
    for (const button of view.querySelectorAll(".dm-zoom")) button.addEventListener("click", () => openPicture(view, button, lang));
    updateProgress();
    for (const button of view.querySelectorAll("[data-lang]")) button.addEventListener("click", () => {
      if (lang === button.dataset.lang) return;
      lang = button.dataset.lang;
      remember(lang);
      history.replaceState(null, "", page ? route(lang, page.strip.id, page.id) : route(lang));
      render();
      view.querySelector(`[data-lang="${lang}"]`).focus({preventScroll: true});
    });
    view.querySelector(".dm-size, .yh-size")?.addEventListener("click", event => {
      const large = view.dataset.typeSize !== "large";
      view.dataset.typeSize = large ? "large" : "normal";
      event.currentTarget.setAttribute("aria-pressed", String(large));
      try { localStorage.setItem(SIZE_KEY, view.dataset.typeSize); } catch {}
    });
  }
  remember(lang);
  listen();
  render();
}
