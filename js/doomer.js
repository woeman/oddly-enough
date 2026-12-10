// D O O M E R · a bilingual anthology of small catastrophes, laid out like the Yohaku reader:
// a title page with an overview and contents, then one page per sketch, then the facts.
// Content lives in data/doomer/: anthology.json lists the strips, each strip is one JSON file.
// Routes: #prototypes/doomer[/<en|ru>[/<strip-id>/<section-id|facts>]]
const DATA_ROOT = "./data/doomer/";
const LANGS = ["en", "ru"];
const LANG_KEY = "oddly-doomer-language";
const SIZE_KEY = "oddly-doomer-size";
const UI = {
  en: {contents: "Contents", start: "Begin, if you must", back: "Contents", prev: "Previous", next: "Next", facts: "Behind the sketches", sources: "Sources", source: "Read the source", larger: "Larger type", end: "The end, for now", imprint: "Oddly Enough · Prototypes", sketch: "Sketch", aside: "A word from the narrator", language: "Reading language"},
  ru: {contents: "Содержание", start: "Начать, если угодно", back: "Содержание", prev: "Назад", next: "Далее", facts: "Как было на самом деле", sources: "Источники", source: "Источник", larger: "Крупнее", end: "Конец — до поры", imprint: "Oddly Enough · Прототипы", sketch: "Набросок", aside: "Слово рассказчика", language: "Язык чтения"}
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
function dateLabel(iso, lang) {
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m || !d) return String(iso);
  return lang === "ru" ? `${d} ${MONTHS.ru[m - 1]} ${y} г.` : `${d} ${MONTHS.en[m - 1]} ${y}`;
}
function preference() { try { return localStorage.getItem(LANG_KEY) === "ru" ? "ru" : "en"; } catch { return "en"; } }
function remember(lang) { try { localStorage.setItem(LANG_KEY, lang); } catch {} }

let dataPromise = null;
async function fetchJSON(path) {
  const response = await fetch(DATA_ROOT + path);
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

function figure(card, alt, eager) {
  const size = card.width && card.height ? ` width="${card.width}" height="${card.height}"` : "";
  return `<figure class="dm-figure"><img src="${esc(card.picture)}" alt="${esc(alt)}"${size} decoding="async" loading="${eager ? "eager" : "lazy"}"></figure>`;
}

function cardHTML(card, index, section, lang) {
  const paragraphs = (card[lang] || card.en || []).map(p => `<p>${rich(p)}</p>`).join("");
  const label = `${two(section.number ?? 0)} / ${two(index + 1)}`;
  if (card.kind === "aside") {
    return `<aside class="dm-card dm-aside" aria-label="${esc(UI[lang].aside)}"><span class="dm-label">${label}</span>${paragraphs}</aside>`;
  }
  const art = card.picture ? figure(card, pick(card.alt, lang) || card.scene || "", index === 0) : "";
  return `<section class="dm-card" aria-label="${label}">${art}<span class="dm-label">${label}</span><div class="dm-prose">${paragraphs}</div></section>`;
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

export async function showDoomer(view, parts, {navigation, isCurrent}) {
  const data = await getData();
  if (!isCurrent()) return;
  const {book, strips, pages} = data;
  let lang = LANGS.includes(parts[0]) ? parts[0] : preference();
  const stripID = parts[1], pageID = parts[2];
  let at = stripID ? pages.findIndex(p => p.strip.id === stripID && p.id === pageID) : -1;
  if (stripID && at < 0) at = Math.max(0, pages.findIndex(p => p.strip.id === stripID));
  view.dataset.prototype = "doomer";
  try { view.dataset.typeSize = localStorage.getItem(SIZE_KEY) === "large" ? "large" : "normal"; } catch { view.dataset.typeSize = "normal"; }

  function render() {
    const t = UI[lang], other = lang === "en" ? "ru" : "en";
    const page = at >= 0 ? pages[at] : null;
    const title = pick(book.title, lang);
    document.title = (page ? pageTitle(page, lang) + " · " : "") + "DOOMER · Oddly Enough";
    const langSwitch = `<div class="dm-langs" role="group" aria-label="${esc(t.language)}">${LANGS.map(l => `<button type="button" lang="${l}" data-lang="${l}" aria-pressed="${l === lang}">${l === "en" ? "English" : "Русский"}</button>`).join("")}</div>`;
    const tools = `<div class="dm-tools">${page ? `<a class="dm-back" href="${route(lang)}">← ${esc(t.back)}</a>` : `<span class="dm-imprint">${esc(t.imprint)}</span>`}${langSwitch}</div>`;
    let html;
    if (!page) {
      // Newest strip first in the contents; reading order stays chronological.
      const contents = [...strips].reverse().map(strip => {
        const entries = pages.filter(p => p.strip === strip).map(p => `<li><a href="${route(lang, strip.id, p.id)}"><span class="dm-no">${p.facts ? "§" : two(p.section.number ?? 0)}</span><span>${esc(pageTitle(p, lang))}<small lang="${other}">${esc(pageTitle(p, other))}</small></span><span aria-hidden="true">↗</span></a></li>`).join("");
        return `<section class="dm-issue"><h3><span>${esc(dateLabel(strip.date, lang))}</span>${esc(pick(strip.title, lang))}</h3>${strip.dek ? `<p class="dm-dek">${rich(pick(strip.dek, lang))}</p>` : ""}<ol>${entries}</ol></section>`;
      }).join("");
      const first = pages[0];
      html = `<header class="dm-cover">
        <div class="dm-cover-art"><img src="${esc(book.cover.picture)}" alt="${esc(pick(book.cover.alt, lang))}" width="${book.cover.width}" height="${book.cover.height}" fetchpriority="high" decoding="async"></div>
        <div class="dm-cover-type">
          <h1 aria-label="${esc(title.replace(/\s+/g, ""))}">${esc(title)}</h1>
          <span class="dm-subtitle">${esc(pick(book.subtitle, lang))}</span>
          <span class="dm-other" lang="${other}">${esc(pick(book.title, other))} · ${esc(pick(book.subtitle, other))}</span>
          <div class="dm-overview">${(book.overview[lang] || []).map(p => `<p>${rich(p)}</p>`).join("")}</div>
          ${first ? `<a class="dm-start" href="${route(lang, first.strip.id, first.id)}">${esc(t.start)} <span aria-hidden="true">→</span></a>` : ""}
        </div>
      </header>
      <nav class="dm-index" aria-labelledby="dmContents"><h2 id="dmContents">${esc(t.contents)}</h2>${contents}</nav>`;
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
        <div class="dm-cards">${body}</div>
        <nav class="dm-turn" aria-label="${esc(t.contents)}">${prev}${next}</nav>
      </article>`;
    }
    view.innerHTML = `${navigation}<div class="dm-book" lang="${lang === "ru" ? "ru" : "en-AU"}">${tools}${html}</div>`;
    for (const button of view.querySelectorAll("[data-lang]")) button.addEventListener("click", () => {
      if (lang === button.dataset.lang) return;
      lang = button.dataset.lang;
      remember(lang);
      history.replaceState(null, "", page ? route(lang, page.strip.id, page.id) : route(lang));
      render();
      view.querySelector(`[data-lang="${lang}"]`).focus({preventScroll: true});
    });
    view.querySelector(".dm-size")?.addEventListener("click", event => {
      const large = view.dataset.typeSize !== "large";
      view.dataset.typeSize = large ? "large" : "normal";
      event.currentTarget.setAttribute("aria-pressed", String(large));
      try { localStorage.setItem(SIZE_KEY, view.dataset.typeSize); } catch {}
    });
  }
  remember(lang);
  render();
}
