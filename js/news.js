// The news desk: a compact dated index and a separate, section-by-section Cedent reader.
// Publication dates are archive metadata. They are never inferred from the visitor's clock.
import {renderFolio} from "./cedent-folio.js?v=8e81b54b9a";

import {resolveStories, showFrameworks, showPeeved, showInterim, addTabs, ensureNewsCSS} from "./news-instruments.js?v=99941d7198";

const cache = new Map();
const requests = new WeakMap();
let readerFocus = "";
const state = {
  publication: "all", topic: "all", date: "all",
  openStories: new Set(), openDates: new Map(), openBriefs: new Set(), teaserOpen: false,
};
const publications = [
  ["all", "All publications"], ["cedent", "Cedent"],
  ["reported", "Reported stories"], ["dispatches", "Daily dispatches"],
];
const topics = [
  ["all", "All topics"], ["economy", "Economy & households"],
  ["technology", "Technology & cyber"], ["world", "World conflicts"],
  ["politics", "Politics & governance"], ["insurance", "Insurance & risk"],
];
const storyTopics = {
  p1: ["economy"], p2: ["technology", "politics"], p3: ["world", "politics"],
  "woolworths-cyber": ["technology"], "auspost-breach": ["technology"],
  "afd-saxony-anhalt": ["politics"], "aoc-senate": ["politics"],
  "riyadh-missile": ["world"], "spy-charge": ["politics"], "bracket-creep": ["economy"],
};
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));
const paras = list => (list || []).map(p => `<p>${p}</p>`).join("");
const number = n => Number(n).toLocaleString("en-AU");
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function archiveDate(item, fallback = "") {
  const value = item.dateISO || item.publishedAt || item.date || item.updated || fallback;
  if (/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value)) return value.slice(0, 10);
  const match = String(value).match(/\b(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b/);
  return match ? `${match[3]}-${String(months.indexOf(match[2]) + 1).padStart(2, "0")}-${match[1].padStart(2, "0")}` : "";
}

function dateLabel(iso) {
  if (!iso) return "Undated";
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

async function getJSON(path) {
  if (!cache.has(path)) {
    // Revalidate edition data and separate it from earlier app-shell HTTP caches.
    cache.set(path, fetch(`${path}?v=e3cc27e38c`, {cache: "no-cache"}).then(response => { // stamp:news-data
      if (!response.ok) throw new Error(`${path}: ${response.status}`);
      return response.json();
    }).catch(error => { cache.delete(path); throw error; }));
  }
  return cache.get(path);
}

function optionList(options, selected) {
  return options.map(([value, label]) => `<option value="${esc(value)}"${value === selected ? " selected" : ""}>${esc(label)}</option>`).join("");
}

function sourceList(list = []) {
  return list.length ? `<details class="transcript sources"><summary>Sources · ${list.length}</summary><ol>${list.map(source => `<li>${source.code ? `<b>${esc(source.code)}</b> ` : ""}<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.label)}</a></li>`).join("")}</ol></details>` : "";
}

function plainBlock(item) {
  return item.plain?.length ? `<div class="plain-block"><p class="block-label">In plain English</p><div class="column-body">${paras(item.plain.map(esc))}</div></div>` : "";
}

function summary(kicker, type, title, teaser) {
  return `<summary class="news-summary"><span class="news-summary-text"><span class="news-summary-meta"><span class="stamp">${esc(kicker)}</span><span class="news-type">${esc(type)}</span></span><span class="news-summary-title">${esc(title)}</span>${teaser ? `<span class="news-summary-teaser">${esc(teaser)}</span>` : ""}</span><span class="news-chevron" aria-hidden="true"></span></summary>`;
}

function storyHTML(record) {
  const item = record.item;
  const dispatch = record.publication === "dispatches";
  return `<details class="post news-card news-dropdown${dispatch ? " satire-card" : ""}" id="${esc(record.id)}" data-record="${esc(record.id)}"${state.openStories.has(record.id) ? " open" : ""}>
    ${summary(item.kicker, dispatch ? "Dispatch · Satire" : "Reported story", item.title || item.headline, item.kohler)}
    <div class="news-dropdown-body">
      <p class="news-note">Published ${esc(dateLabel(record.date))}${dispatch ? " · Satirical commentary with linked reporting" : ""}</p>
      ${plainBlock(item)}
      ${dispatch ? `<div class="satire-block"><p class="block-label">Satire</p><div class="column-body">${paras((item.satire || []).map(esc))}</div></div><div class="facts-block"><p class="block-label">What was reported</p><ul>${(item.facts || []).map(fact => `<li>${esc(fact)}</li>`).join("")}</ul></div>` : `<p class="standfirst">${esc(item.standfirst)}</p><div class="column-body">${paras(item.report)}</div>`}
      ${sourceList(item.sources)}
      ${item.note ? `<p class="news-note">${esc(item.note)}</p>` : ""}
    </div>
  </details>`;
}

function editionHTML(record) {
  const ed = record.item;
  return `<article class="news-edition-row" id="${esc(record.id)}"><div><p class="news-type">Cedent · Satirical newspaper</p><h3><a href="#news/cedent/${encodeURIComponent(ed.id)}">Cedent ${esc(ed.no)}</a></h3><p>${esc(ed.lead)}</p><p class="news-latest-meta">${ed.pages.length} sections${ed.words ? ` · ${number(ed.words)} words` : ""}</p></div><a class="news-link" href="#news/cedent/${encodeURIComponent(ed.id)}" aria-label="Read Cedent ${esc(ed.no)}">Read edition <span aria-hidden="true">↗</span></a></article>`;
}

function recordsFor(news, ced, satire) {
  const records = [];
  ced.editions.forEach(ed => records.push({id: `cedent-${ed.id}`, publication: "cedent", date: archiveDate(ed), topics: ed.topics || ["insurance", "economy"], item: ed}));
  (news.stories || []).forEach(item => records.push({id: `news-${item.id}`, publication: "reported", date: archiveDate(item, archiveDate(news)), topics: item.topics || storyTopics[item.id] || [], item}));
  (satire.items || []).forEach(item => records.push({id: `dispatch-${item.id}`, publication: "dispatches", date: archiveDate(item, archiveDate(satire)), topics: item.topics || storyTopics[item.id] || [], item}));
  return records.sort((a, b) => b.date.localeCompare(a.date));
}

function captureOpen(view) {
  for (const detail of view.querySelectorAll("details[data-record]")) {
    detail.open ? state.openStories.add(detail.dataset.record) : state.openStories.delete(detail.dataset.record);
  }
  for (const detail of view.querySelectorAll("details[data-date]")) state.openDates.set(detail.dataset.date, detail.open);
  for (const detail of view.querySelectorAll("details[data-brief]")) {
    detail.open ? state.openBriefs.add(detail.dataset.brief) : state.openBriefs.delete(detail.dataset.brief);
  }
}

function renderArchive(view, records) {
  captureOpen(view);
  const filtered = records.filter(record =>
    (state.publication === "all" || record.publication === state.publication) &&
    (state.topic === "all" || record.topics.includes(state.topic)) &&
    (state.date === "all" || record.date === state.date)
  );
  const dates = [...new Set(filtered.map(record => record.date))];
  view.querySelector(".news-results-count").textContent = `${filtered.length} of ${records.length} items · Newest first`;
  const archive = view.querySelector(".news-archive");
  archive.innerHTML = filtered.length ? dates.map((date, i) => {
    const entries = filtered.filter(record => record.date === date);
    const open = state.openDates.has(date) ? state.openDates.get(date) : i === 0;
    return `<details class="news-date-group" data-date="${esc(date)}"${open ? " open" : ""}><summary class="news-date-summary"><time${date ? ` datetime="${esc(date)}"` : ""}>${esc(dateLabel(date))}</time><span>${entries.length} ${entries.length === 1 ? "item" : "items"}${i === 0 ? " · Newest" : ""}</span></summary><div class="news-date-items">${entries.map(record => record.publication === "cedent" ? editionHTML(record) : storyHTML(record)).join("")}</div></details>`;
  }).join("") : '<div class="news-empty"><h3>No items match these filters.</h3><p>Choose another publication, topic or date, or show the full archive.</p><button type="button" class="news-reset" data-reset>Show all items</button></div>';
  for (const detail of archive.querySelectorAll("details[data-record]")) detail.addEventListener("toggle", () => {
    if (!view.contains(detail)) return;
    detail.open ? state.openStories.add(detail.dataset.record) : state.openStories.delete(detail.dataset.record);
  });
  for (const detail of archive.querySelectorAll("details[data-date]")) detail.addEventListener("toggle", () => {
    if (view.contains(detail)) state.openDates.set(detail.dataset.date, detail.open);
  });
}

// The front is a teaser, a rail of headlines and the day's glossary. The Cedent edition itself lives on
// its own page, so the dashboard shows one picture, one headline and one line of the brief.
function teaserHTML(latest, ced, desk, current, stories) {
  const href = `#news/cedent/${encodeURIComponent(latest.id)}`;
  const picks = (latest.briefings || []).slice(0, 3);
  const dek = picks.length ? `In this issue: ${picks.map(pick => pick.title).join(" · ")}` : (ced.about || "");
  const panel = picks.map((pick, index) => {
    const page = Math.max(1, Math.min(latest.pages.length, Number(pick.page) || 1));
    const analysis = stories.find(story => story.brief === index);
    const anchor = /^block-\d+$/.test(pick.anchor || "") ? `/${pick.anchor}` : "";
    return `<li><h3 class="news-teaser-item">${esc(pick.title)}</h3><p class="news-brief-summary">${esc(pick.summary)}</p><p class="news-brief-reason"><strong>Why it matters</strong> ${esc(pick.reason)}</p><a class="news-link" href="${href}/${page}${anchor}">Read the section <span aria-hidden="true">↗</span></a>${analysis ? ` <a class="news-link" href="#news/frameworks/${encodeURIComponent(analysis.id)}">See it through the frameworks</a>` : ""}</li>`;
  }).join("");
  return `<article class="news-latest news-teaser" aria-labelledby="newsTeaserTitle">${current && desk.leadArt ? `<a class="edition-engraving" href="${href}" aria-label="Open Cedent ${esc(latest.no)}"><img src="${esc(desk.leadArt)}" alt="${esc(desk.leadArtAlt)}" width="1250" height="833"></a>` : ""}<p class="news-eyebrow">Cedent ${esc(latest.no)} · ${latest.format === "illustrated" ? "Illustrated edition" : "Satirical newspaper"} · Satire</p><h2 id="newsTeaserTitle">${esc(latest.lead)}</h2>${dek ? `<p class="news-teaser-dek">${esc(dek)}</p>` : ""}<div class="news-teaser-actions">${panel ? `<button type="button" class="news-link news-teaser-toggle" aria-expanded="${state.teaserOpen}" aria-controls="newsTeaserPanel">Inside the edition</button>` : ""}<a class="news-link" href="${href}">Read Cedent <span aria-hidden="true">↗</span></a></div>${panel ? `<div class="news-teaser-panel" id="newsTeaserPanel" role="region" aria-label="Inside the edition"${state.teaserOpen ? "" : " hidden"}><ol class="news-teaser-list">${panel}</ol></div>` : ""}</article>`;
}

// Up to ten smaller headlines: the edition's own stories first, then reported stories and dispatches.
function railItems(latest, stories, records) {
  const items = stories.map(story => ({kicker: `Cedent ${latest.no}`, title: story.title, href: story.href}));
  for (const record of records) {
    if (record.publication === "cedent") continue;
    items.push({kicker: record.publication === "dispatches" ? "Dispatch" : "Reported", title: record.item.title || record.item.headline, record: record.id});
  }
  return items.filter(item => item.title).slice(0, 10);
}

function railHTML(items) {
  if (!items.length) return "";
  return `<nav class="news-rail" aria-labelledby="newsRailTitle"><h2 id="newsRailTitle" class="news-rail-title">Headlines</h2><ol class="news-rail-list">${items.map(item => `<li>${item.href
    ? `<a class="news-rail-item" href="${esc(item.href)}">`
    : `<button type="button" class="news-rail-item" data-open-record="${esc(item.record)}">`}<span class="news-type">${esc(item.kicker)}</span><span class="news-rail-headline">${esc(item.title)}</span>${item.href ? "</a>" : "</button>"}</li>`).join("")}</ol></nav>`;
}

// Terms and definitions are written text in data/news/glossary.json; each term is a phrase that
// appears in the edition's own stories in desk.json. Shown only for the edition they were written for.
function glossaryHTML(extra, desk, stories) {
  if (!extra || extra.edition !== desk.edition) return "";
  const terms = (extra.glossary || []).filter(entry => entry.term && entry.define).slice(0, 4);
  const quote = extra.quote?.text ? extra.quote : null;
  if (!terms.length && !quote) return "";
  const source = id => stories.find(story => story.id === id);
  return `<section class="news-glossary-wrap" aria-label="Glossary and quote of the day">${terms.length ? `<div class="news-glossary" aria-labelledby="newsGlossaryTitle"><h2 id="newsGlossaryTitle">Glossary of the day</h2><p class="news-glossary-note">The terms are the stories’ own. The definitions are the paper’s opinion.</p><dl class="news-glossary-grid">${terms.map(entry => {
    const story = source(entry.story);
    return `<div class="news-glossary-pair"><dt>${esc(entry.term)}</dt><dd>${esc(entry.define)}${story ? ` <a class="news-glossary-from" href="#news/frameworks/${encodeURIComponent(story.id)}">As used in: ${esc(story.title)}</a>` : ""}</dd></div>`;
  }).join("")}</dl></div>` : ""}${quote ? `<figure class="news-quote"><p class="news-quote-line">${esc(quote.text)}</p><figcaption>Quote of the day${quote.note ? ` · ${esc(quote.note)}` : ""}</figcaption></figure>` : ""}</section>`;
}

function showDashboard(view, news, ced, satire, desk, extra) {
  document.title = "News dashboard · Oddly Enough";
  view.dataset.newsView = "dashboard";
  const records = recordsFor(news, ced, satire);
  const editions = [...ced.editions].sort((a, b) => archiveDate(b).localeCompare(archiveDate(a)));
  const latest = editions[0];
  const current = latest && desk.edition === latest.id;
  const stories = resolveStories(desk, latest);
  const dates = [...new Set(records.map(record => record.date))];
  // Drop a stale filter if a later publication update removed its date entirely.
  if (state.date !== "all" && !dates.includes(state.date)) state.date = "all";
  view.innerHTML = `<div class="news-desk">
    <div class="desk-banner" data-art-slot="news-dashboard-banner" data-art-size="1600x300" data-art-brief="Engraved newsroom banner in the Cedent etching style: compositors, a ticker tape, a rate chart pinned to the wall" aria-hidden="true"></div><header class="desk-dateline"><h1>Dashboard</h1><time datetime="${esc(dates[0] || "")}">${esc(dateLabel(dates[0]))}</time></header>
    <section class="news-dashboard desk-front" aria-label="Latest edition and headlines">
      ${latest ? teaserHTML(latest, ced, desk, current, stories) : ""}
      ${railHTML(railItems(latest, stories, records))}
      ${current && desk.metrics?.length ? '<aside class="desk-figures" aria-label="Key figures"><edition-figures></edition-figures></aside>' : ""}
    </section>
    <section aria-labelledby="newsArchiveTitle"><h2 id="newsArchiveTitle">Browse the archive</h2><details class="news-filter-toggle"${state.publication !== "all" || state.topic !== "all" || state.date !== "all" ? " open" : ""}><summary>Filter the archive</summary><form class="news-filters" aria-label="Filter the news archive">
      <label class="news-filter" for="newsPublication"><span>Publication</span><select id="newsPublication" name="publication">${optionList(publications, state.publication)}</select></label>
      <label class="news-filter" for="newsTopic"><span>Topic</span><select id="newsTopic" name="topic">${optionList(topics, state.topic)}</select></label>
      <label class="news-filter" for="newsDate"><span>Publication date</span><select id="newsDate" name="date">${optionList([["all", "All dates · Newest first"], ...dates.map(date => [date, dateLabel(date)])], state.date)}</select></label>
      <button class="news-reset" type="button" data-reset>Reset filters</button>
    </form></details><p class="news-results-count" role="status" aria-live="polite" aria-atomic="true"></p><div class="news-archive"></div></section>
    ${glossaryHTML(extra, desk, stories)}
    <p class="news-note">Reported stories last updated ${esc(news.updated)}. Dates in the archive refer to the saved editions.</p><p class="news-note">Dispatches: ${esc(satire.note)}</p>
  </div>`;
  view.querySelector("edition-figures")?.setup(desk.metrics, desk.charts, stories);
  addTabs(view, "dashboard");
  const form = view.querySelector(".news-filters");
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("change", event => {
    const field = event.target;
    if (!["publication", "topic", "date"].includes(field.name)) return;
    state[field.name] = field.value;
    renderArchive(view, records);
  });
  const syncFilters = () => {
    for (const name of ["publication", "topic", "date"]) form.elements[name].value = state[name];
  };
  // Delegate only inside this rendered desk, so subsequent routes cannot accumulate handlers.
  view.querySelector(".news-desk").addEventListener("click", event => {
    const toggle = event.target.closest(".news-teaser-toggle");
    if (toggle) {
      state.teaserOpen = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(state.teaserOpen));
      view.querySelector("#newsTeaserPanel").hidden = !state.teaserOpen;
      return;
    }
    const reset = event.target.closest("[data-reset]");
    if (reset) {
      state.publication = state.topic = state.date = "all";
      syncFilters();
      renderArchive(view, records);
      form.elements.publication.focus({preventScroll: true});
    }
    const opener = event.target.closest("[data-open-record]");
    if (!opener) return;
    const record = records.find(record => record.id === opener.dataset.openRecord);
    if (!record) return;
    captureOpen(view);
    state.publication = state.topic = state.date = "all";
    syncFilters();
    // Preserve any currently open items, then open the selected guide's story and date group.
    renderArchive(view, records);
    const detail = view.querySelector(`[data-record="${record.id}"]`);
    if (!detail) return;
    const group = detail.closest("details[data-date]");
    group.open = true;
    detail.open = true;
    state.openDates.set(record.date, true);
    state.openStories.add(record.id);
    detail.querySelector("summary").focus({preventScroll: true});
    detail.scrollIntoView({block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  });
  renderArchive(view, records);
}

// Authored Cedent HTML and report paragraphs come from the repository's existing editions.
// Preserve those paragraphs, inline citations, tables and typographic marks as published.
function blocksHTML(blocks) {
  let html = "", list = null, dl = null;
  const close = () => {
    if (list) { html += `<ul>${list}</ul>`; list = null; }
    if (dl) { html += `<dl>${dl}</dl>`; dl = null; }
  };
  for (const [index, block] of blocks.entries()) {
    if (block.t === "li") { if (dl) close(); list = (list || "") + `<li>${block.x}</li>`; continue; }
    if (block.t === "dt" || block.t === "dd") { if (list) close(); dl = (dl || "") + `<${block.t}>${block.x}</${block.t}>`; continue; }
    close();
    if (block.t === "h2") html += `<h2 class="ck-sec" id="block-${index}" tabindex="-1">${block.x}</h2>`;
    else if (block.t === "h3") html += `<h3 class="ck-title" id="block-${index}" tabindex="-1">${block.x}</h3>`;
    else if (block.t === "h4" || block.t === "h5") html += `<h4>${block.x}</h4>`;
    else if (block.t === "k") html += `<p class="ck-kicker">${block.x}</p>`;
    else if (block.t === "deck") html += `<p class="ck-deck">${block.x}</p>`;
    else if (block.t === "by") html += `<p class="byline">${block.x}</p>`;
    else if (block.t === "q") html += `<blockquote>${block.x}</blockquote>`;
    else if (block.t === "note") html += `<p class="ck-note">${block.x}</p>`;
    else if (block.t === "s") html += `<p class="ck-s">${block.x}</p>`;
    else if (block.t === "table") html += `<div class="ck-table" tabindex="0" role="region" aria-label="Scrollable data table"><table>${block.rows.map((row, i) => `<tr>${row.map(cell => i === 0 ? `<th scope="col">${cell}</th>` : `<td>${cell}</td>`).join("")}</tr>`).join("")}</table></div>`;
    else html += `<p>${block.x}</p>`;
  }
  close();
  return html;
}

function readerHTML(view, ced, edition, requestedPage, requestedAnchor = "") {
  const pages = edition.pages;
  if (!pages?.length) throw new Error("This Cedent edition has no sections.");
  const page = pages.find(page => String(page.n) === String(requestedPage)) || pages[0];
  const pageIndex = pages.indexOf(page);
  const previous = pages[pageIndex - 1], next = pages[pageIndex + 1];
  const route = n => `#news/cedent/${encodeURIComponent(edition.id)}/${n}`;
  const editions = [...ced.editions].sort((a, b) => archiveDate(b).localeCompare(archiveDate(a)));
  document.title = `${page.title} · Cedent ${edition.no} · Oddly Enough`;
  view.dataset.newsView = "reader";
  view.innerHTML = `<div class="cedent-reader">
    <nav class="cedent-reader-nav" aria-label="News navigation"><a class="news-link" href="#news">← Back to the news desk</a><span class="news-type">Satirical newspaper</span></nav>
    <header class="paper-masthead ced compact"><p class="stamp">${esc(edition.ribbon)}</p><h2>Cedent · ${esc(edition.no)}</h2><p class="ced-tag">${esc(edition.tagline)}</p><p>${esc(edition.datebar)}</p><p class="ced-stand">${esc(edition.standfirst)}</p></header>
    <div class="cedent-controls"><label class="news-filter" for="cedentSelect"><span>Cedent edition</span><select id="cedentSelect">${optionList(editions.map(ed => [ed.id, `Cedent ${ed.no} · ${ed.date}`]), edition.id)}</select></label><label class="news-filter" for="cedentSection"><span>Section</span><select id="cedentSection">${optionList(pages.map(pg => [String(pg.n), `${pg.n} · ${pg.title}`]), String(page.n))}</select></label></div>
    <details class="cedent-contents"><summary>Contents · ${pages.length} sections</summary><nav aria-label="Cedent sections">${pages.map(pg => `<a class="cedent-page-link" href="${route(pg.n)}"${pg.n === page.n ? ' aria-current="page"' : ""}>${pg.n} · ${esc(pg.title)}</a>`).join("")}</nav></details>
    <article class="post cedent-section" id="cedent-page-${page.n}" aria-labelledby="cedentSectionTitle"><header class="cedent-section-heading"><p class="news-eyebrow">Cedent ${esc(edition.no)} · Section ${pageIndex + 1} of ${pages.length}</p><h1 id="cedentSectionTitle" tabindex="-1">${esc(page.title)}</h1>${page.blurb ? `<p class="standfirst">${esc(page.blurb)}</p>` : ""}</header><div class="ced-body">${blocksHTML(page.blocks)}</div></article>
    <nav class="cedent-pager" aria-label="Previous and next Cedent sections">${previous ? `<a class="news-link" href="${route(previous.n)}">← ${esc(previous.title)}</a>` : '<a class="news-link" href="#news">← News desk</a>'}${next ? `<a class="news-link" href="${route(next.n)}">${esc(next.title)} →</a>` : '<a class="news-link" href="#news">Return to the news desk →</a>'}</nav>
    <p class="news-note">Text edition, typeset for Oddly Enough; the engravings and charts are left out. Cedent is satire: figures marked ● are labelled as real and sourced in the edition; other figures may be sample.</p>
  </div>`;
  view.querySelector("#cedentSelect").addEventListener("change", event => {
    readerFocus = "cedentSelect";
    location.hash = `#news/cedent/${encodeURIComponent(event.target.value)}`;
  });
  view.querySelector("#cedentSection").addEventListener("change", event => {
    readerFocus = "cedentSection";
    location.hash = route(event.target.value);
  });
  view.querySelector(".cedent-reader").addEventListener("click", event => {
    if (event.target.closest('.cedent-contents a, .cedent-pager a[href^="#news/cedent/"]')) readerFocus = "cedentSectionTitle";
  });
  const blockMatch = /^block-(\d+)$/.exec(requestedAnchor);
  const anchorBlock = blockMatch ? page.blocks[Number(blockMatch[1])] : null;
  const headingTarget = anchorBlock && ["h2", "h3"].includes(anchorBlock.t) ? requestedAnchor : "";
  const focusId = headingTarget || readerFocus || (requestedPage ? "cedentSectionTitle" : "");
  readerFocus = "";
  if (focusId) {
    const hash = location.hash;
    requestAnimationFrame(() => {
      if (location.hash !== hash || view.dataset.newsView !== "reader") return;
      const target = view.querySelector(`#${focusId}`);
      target?.focus({preventScroll: true});
      target?.scrollIntoView({block: "start", behavior: "auto"});
    });
  }
}

export async function showNews(view, rest = [], {isCurrent = () => true} = {}) {
  ensureNewsCSS();
  const request = (requests.get(view) || 0) + 1;
  requests.set(view, request);
  const active = () => requests.get(view) === request && isCurrent();
  captureOpen(view);
  let volume = "", page = "", anchor = "";
  if (rest[0] === "cedent") { volume = rest[1] || ""; page = rest[2] || ""; anchor = rest[3] || ""; }
  else if (rest[0] === "section" && rest[2] === "cedent") { volume = rest[3] || ""; page = rest[4] || ""; anchor = rest[5] || ""; }
  try {
    const ced = await getJSON("./data/cedent/index.json");
    if (!active()) return;
    // The Cedent tab opens the newest edition.
    if (rest[0] === "cedent" && !volume) volume = [...ced.editions].sort((a, b) => archiveDate(b).localeCompare(archiveDate(a)))[0]?.id || "";
    if (volume) {
      const metadata = ced.editions.find(ed => ed.id === volume);
      if (!metadata) {
        document.title = "Edition not found · Oddly Enough";
        view.dataset.newsView = "reader";
        view.innerHTML = '<div class="news-empty"><h1>That Cedent edition is not in the archive.</h1><p>Choose an available edition from the news desk.</p><a class="news-link" href="#news">Back to the news desk</a></div>';
        return;
      }
      const illustrated = metadata.format === "illustrated";
      const edition = await getJSON(`./data/cedent/${illustrated ? "press/" : ""}${encodeURIComponent(metadata.id)}.json`);
      if (!active()) return;
      if (illustrated) renderFolio(view, ced, edition, page, anchor);
      else readerHTML(view, ced, edition, page, anchor);
      addTabs(view, "cedent");
      return;
    }
    if (rest[0] === "interim") {
      cache.delete("./data/news/interim.json");
      const feed = await getJSON("./data/news/interim.json");
      const newest = [...ced.editions].sort((a, b) => archiveDate(b).localeCompare(archiveDate(a)))[0];
      if (active()) showInterim(view, feed, rest[1], newest);
      return;
    }
    const desk = await getJSON("./data/news/desk.json").catch(() => ({}));
    if (!active()) return;
    if (rest[0] === "peeved") { showPeeved(view, desk.peevedEditions || [], rest[1]); return; }
    if (rest[0] === "frameworks") {
      const edition = ced.editions.find(ed => ed.id === desk.edition);
      const [defs, concepts] = await Promise.all([
        getJSON("./data/news/frameworks.json").then(f => f.frameworks || []).catch(() => []),
        getJSON("./data/news/concepts.json").then(c => c.concepts || {}).catch(() => ({})),
      ]);
      if (!active()) return;
      showFrameworks(view, resolveStories(desk, edition), edition, defs, rest[1], rest[2], concepts);
      return;
    }
    const [news, satire, extra] = await Promise.all([getJSON("./data/news.json"), getJSON("./data/news/satire-2026-12-09.json"), getJSON("./data/news/glossary.json").catch(() => null)]);
    if (active()) showDashboard(view, news, ced, satire, desk, extra);
  } catch (error) {
    if (!active()) return;
    console.warn("The news desk could not load", error);
    view.innerHTML = '<div class="news-empty" role="alert"><h1>The news desk could not load.</h1><p>Check your connection and try again. Previously opened editions may be available offline.</p><button type="button" class="news-link" data-retry>Try again</button><a class="news-link" href="#news">News desk</a></div>';
    view.querySelector("[data-retry]").addEventListener("click", () => showNews(view, rest, {isCurrent}), {once: true});
  }
}
