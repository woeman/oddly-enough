// The news desk: a compact dated index and a separate, section-by-section Cedent reader.
// Publication dates are archive metadata. They are never inferred from the visitor's clock.
import {renderFolio} from "./cedent-folio.js?v=ff49b9dd20";

import {issuePictures, pictureCardHTML, setupPictureCard} from "./cedent-pictures.js?v=b8268fa5bd";
import {resolveStories, showFrameworks, showPeeved, showInterim, addTabs, ensureNewsCSS} from "./news-instruments.js?v=16c7996f1c";

const cache = new Map();
const requests = new WeakMap();
let readerFocus = "";
const state = {
  publication: "all", topic: "all", date: "all",
  openStories: new Set(), openDates: new Map(), openBriefs: new Set(),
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
    cache.set(path, fetch(`${path}?v=a60c205ba5`, {cache: "no-cache"}).then(response => { // stamp:news-data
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

// The front: the edition's engraving and lead with one obvious way into the full Cedent, a scrolling
// box of the day's headlines beside it, then the sarcastic glossary and a quote under both.
// The lead engraving rotates through the curated plates in desk.leadArts.
// The day picks the opening plate, so a reload doesn't restart the cycle on the same picture.
function leadArtHTML(desk, latest, href) {
  const arts = desk.leadArts?.length ? desk.leadArts : desk.leadArt ? [{src: desk.leadArt, alt: desk.leadArtAlt}] : [];
  if (!arts.length) return desk.leadSlot?.id ? `<div class="lead-slot" data-art-slot="${esc(desk.leadSlot.id)}" data-art-size="${esc(desk.leadSlot.size)}" data-art-brief="${esc(desk.leadSlot.brief)}" aria-hidden="true"></div>` : "";
  const start = Math.floor(Date.now() / 864e5) % arts.length;
  const art = arts[start];
  const link = a => a.page ? `#news/cedent/${encodeURIComponent(latest.id)}/${encodeURIComponent(a.page)}` : href;
  const dots = arts.length > 1 ? `<span class="lead-dots" role="group" aria-label="Choose an illustration">${arts.map((a, i) => `<button type="button" data-lead="${i}" aria-label="${esc(a.title || `Illustration ${i + 1}`)}"${i === start ? ' aria-current="true"' : ""}></button>`).join("")}</span><button type="button" class="lead-pause" aria-pressed="false" aria-label="Pause the illustrations"></button>` : "";
  return `<figure class="lead-rotator" data-start="${start}"><div class="lead-frame"><a class="edition-engraving" href="${esc(link(art))}" aria-label="Open the page this illustration comes from"><img src="${esc(art.src)}" alt="${esc(art.alt || "")}" width="1250" height="833"${art.pos ? ` style="object-position:${esc(art.pos)}"` : ""}></a>${dots ? `<div class="lead-controls">${dots}</div>` : ""}</div>${art.title ? `<figcaption><a class="lead-cap" href="${esc(link(art))}">${esc(art.title)}</a></figcaption>` : ""}</figure>`;
}

function setupLeadRotator(view, desk, latest, href) {
  const fig = view.querySelector(".lead-rotator");
  const arts = desk.leadArts;
  if (!fig || !arts || arts.length < 2) return;
  const img = fig.querySelector("img"), frame = fig.querySelector(".edition-engraving"), cap = fig.querySelector(".lead-cap");
  const dots = [...fig.querySelectorAll("[data-lead]")], pauseBtn = fig.querySelector(".lead-pause");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const link = a => a.page ? `#news/cedent/${encodeURIComponent(latest.id)}/${encodeURIComponent(a.page)}` : href;
  let index = Number(fig.dataset.start) || 0, hovering = false, paused = reduced, timer = 0, token = 0;
  const preload = i => { const pic = new Image(); pic.src = arts[i].src; return pic; };
  const show = async i => {
    const art = arts[i], mine = ++token, pic = preload(i);
    try { await pic.decode(); } catch { /* show it anyway */ }
    if (mine !== token || !img.isConnected) return;
    const swap = () => {
      img.src = art.src; img.alt = art.alt || ""; img.style.objectPosition = art.pos || "";
      frame.href = link(art);
      if (cap) { cap.textContent = art.title || ""; cap.href = link(art); }
      img.classList.remove("is-fading");
    };
    index = i;
    dots.forEach((dot, n) => dot.toggleAttribute("aria-current", n === i));
    if (reduced) return swap();
    img.classList.add("is-fading");
    setTimeout(swap, 420);
    preload((i + 1) % arts.length);
  };
  const tick = () => {
    if (!fig.isConnected) return clearInterval(timer);
    if (!paused && !hovering && !document.hidden) show((index + 1) % arts.length);
  };
  const setPaused = value => {
    paused = value;
    pauseBtn.setAttribute("aria-pressed", String(value));
    pauseBtn.setAttribute("aria-label", value ? "Play the illustrations" : "Pause the illustrations");
  };
  setPaused(paused);
  dots.forEach(dot => dot.addEventListener("click", () => show(Number(dot.dataset.lead))));
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  fig.addEventListener("pointerenter", () => { hovering = true; });
  fig.addEventListener("pointerleave", () => { hovering = false; });
  fig.addEventListener("focusin", () => { hovering = true; });
  fig.addEventListener("focusout", () => { hovering = false; });
  preload((index + 1) % arts.length);
  timer = setInterval(tick, 7000);
}

function teaserHTML(latest, ced, desk, current, pictures = []) {
  const href = `#news/cedent/${encodeURIComponent(latest.id)}`;
  // The newest issue's pictures, one at a time (tap for the next); the desk's lead art if there are none.
  const art = pictures.length > 1 ? pictureCardHTML(pictures, latest) : current ? leadArtHTML(desk, latest, href) : "";
  return `<article class="news-latest news-teaser" aria-labelledby="newsTeaserTitle">${art}<p class="news-eyebrow">Cedent ${esc(latest.no)} · ${latest.format === "illustrated" ? "Illustrated edition" : "Satirical newspaper"} · ${esc(latest.date || "")}</p><h2 id="newsTeaserTitle">${esc(latest.lead)}</h2><a class="news-cedent-cta" href="${href}"><span class="news-cedent-cta-kicker">The full paper</span><span class="news-cedent-cta-label">Read Cedent ${esc(latest.no)}</span><span class="news-cedent-cta-meta">${latest.pages?.length ? `${latest.pages.length} pages · ` : ""}${latest.words ? `${Number(latest.words).toLocaleString("en-AU")} words · ` : ""}illustrated satire</span><span class="news-cedent-cta-arrow" aria-hidden="true">→</span></a></article>`;
}

// First sentence of a paragraph, clipped to a line or two.
const firstLine = text => {
  const plain = String(text || "").replace(/<[^>]+>/g, "").trim();
  const sentence = (plain.match(/^.*?[.!?](?=\s|$)/) || [plain])[0];
  return sentence.length > 120 ? sentence.slice(0, 117).replace(/\s+\S*$/, "") + "…" : sentence;
};

// Up to fifteen headlines: the edition's own stories first, then reported stories and dispatches.
function railItems(latest, stories, records) {
  const items = stories.map(story => ({kicker: `Cedent ${latest.no}`, title: story.title, desc: story.tldr?.line || story.summary || "", href: story.href, today: true}));
  for (const record of records) {
    if (record.publication === "cedent") continue;
    const item = record.item;
    items.push({kicker: record.publication === "dispatches" ? `Dispatch${item.kicker ? " · " + item.kicker.split("·")[0].trim() : ""}` : `Reported${item.kicker ? " · " + item.kicker.split("·")[0].trim() : ""}`,
      title: item.title || item.headline, desc: firstLine(item.standfirst || item.summary || (item.satire || [])[0] || (item.report || [])[0]), record: record.id});
  }
  return items.filter(item => item.title).slice(0, 15);
}

// Today's stories (the edition's own) come first, under a count in words; older reported stories and
// dispatches follow under "Earlier this week", folded away on a phone and open on a wider screen.
const COUNT_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
function railHTML(items) {
  if (!items.length) return "";
  const row = item => `<li>${item.href
    ? `<a class="news-rail-item" href="${esc(item.href)}">`
    : `<button type="button" class="news-rail-item" data-open-record="${esc(item.record)}">`}<span class="news-type">${esc(item.kicker)}</span><span class="news-rail-headline">${esc(item.title)}</span>${item.desc ? `<span class="news-rail-desc">${esc(item.desc)}</span>` : ""}${item.href ? "</a>" : "</button>"}</li>`;
  const today = items.filter(item => item.today), earlier = items.filter(item => !item.today);
  const wide = typeof matchMedia === "function" && matchMedia("(min-width: 721px)").matches;
  const title = today.length ? `Today’s ${COUNT_WORDS[today.length] || today.length}` : "Headlines";
  const note = today.length && earlier.length ? `+ ${earlier.length} earlier` : `${items.length} stories`;
  const older = earlier.length ? `<li class="news-rail-earlier-wrap"><details class="news-rail-earlier"${wide || !today.length ? " open" : ""}><summary>Earlier this week · ${earlier.length}</summary><ol>${earlier.map(row).join("")}</ol></details></li>` : "";
  return `<nav class="news-rail" aria-labelledby="newsRailTitle"><h2 id="newsRailTitle" class="news-rail-title">${esc(title)} <span>${esc(note)}</span></h2><ol class="news-rail-list" tabindex="0">${today.map(row).join("")}${older}</ol></nav>`;
}

// Terms and definitions are written text in data/news/glossary.json; each term is a phrase that
// appears in the edition's own stories in desk.json. Shown only for the edition they were written for.
function glossaryHTML(extra, desk, stories) {
  if (!extra || extra.edition !== desk.edition) return "";
  const terms = (extra.glossary || []).filter(entry => entry.term && entry.define).slice(0, 8);
  const quote = extra.quote?.text ? extra.quote : null;
  if (!terms.length && !quote) return "";
  const source = id => stories.find(story => story.id === id);
  return `<section class="news-glossary-wrap" aria-label="Glossary and quote of the day">${terms.length ? `<div class="news-glossary" aria-labelledby="newsGlossaryTitle"><h2 id="newsGlossaryTitle">Glossary of the day</h2><p class="news-glossary-note">The day’s key words, defined with no respect whatsoever. The terms are the stories’ own; the definitions are the paper’s opinion.</p><dl class="news-glossary-grid">${terms.map(entry => {
    const story = source(entry.story);
    return `<div class="news-glossary-pair"><dt>${esc(entry.term)}</dt><dd>${esc(entry.define)}${story ? ` <a class="news-glossary-from" href="#news/frameworks/${encodeURIComponent(story.id)}">As used in: ${esc(story.title)}</a>` : ""}</dd></div>`;
  }).join("")}</dl></div>` : ""}${quote ? `<figure class="news-quote"><p class="news-quote-line">${esc(quote.text)}</p><figcaption>Quote of the day${quote.note ? ` · ${esc(quote.note)}` : ""}</figcaption></figure>` : ""}</section>`;
}

// "Since the paper": the newest interim updates, as a slim list under the lead story.
const sydneyShort = new Intl.DateTimeFormat("en-AU", {timeZone: "Australia/Sydney", weekday: "short", hour: "numeric", minute: "2-digit"});
function sinceThePaper(view) {
  getJSON("./data/news/interim.json").then(feed => {
    const host = view.querySelector(".news-teaser");
    if (!host || !host.isConnected) return;
    const updates = (feed.updates || []).filter(u => u.id && u.headline && Number.isFinite(Date.parse(u.publishedAt)))
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 3);
    host.querySelector(".dash-interim")?.remove();
    // Nothing since the paper: show nothing, rather than an empty panel.
    if (!updates.length) return;
    host.insertAdjacentHTML("beforeend", `<section class="dash-interim" aria-label="Since the paper"><h3>Since the paper</h3><ul>${updates.map(u => `<li><time datetime="${esc(u.publishedAt)}">${esc(sydneyShort.format(new Date(u.publishedAt)))}</time> <a href="#news/interim/${encodeURIComponent(u.id)}">${esc(u.headline)}</a></li>`).join("")}</ul></section>`);
  }).catch(() => {});
}

function showDashboard(view, news, ced, satire, desk, extra, issue = null) {
  document.title = "News dashboard · Oddly Enough";
  view.dataset.newsView = "dashboard";
  const records = recordsFor(news, ced, satire);
  const editions = [...ced.editions].sort((a, b) => archiveDate(b).localeCompare(archiveDate(a)));
  const latest = editions[0];
  const current = latest && desk.edition === latest.id;
  const stories = resolveStories(desk, latest);
  const dates = [...new Set(records.map(record => record.date))];
  const pictures = latest?.layout === "blocks" ? issuePictures(issue, latest.id) : [];
  // Drop a stale filter if a later publication update removed its date entirely.
  if (state.date !== "all" && !dates.includes(state.date)) state.date = "all";
  view.innerHTML = `<div class="news-desk">
    <div class="desk-banner" data-art-slot="news-dashboard-banner" data-art-size="1600x300" data-art-brief="Engraved newsroom banner in the Cedent etching style: compositors, a ticker tape, a rate chart pinned to the wall" aria-hidden="true"></div><header class="desk-dateline"><h1>Dashboard</h1><time datetime="${esc(dates[0] || "")}">${esc(dateLabel(dates[0]))}</time></header>
    <section class="news-dashboard desk-front" aria-label="Latest edition and headlines">
      ${latest ? teaserHTML(latest, ced, desk, current, pictures) : ""}
      ${railHTML(railItems(latest, stories, records))}
      ${current && desk.metrics?.length ? '<aside class="desk-figures" aria-label="Key figures"><edition-figures></edition-figures></aside>' : ""}
      ${glossaryHTML(extra, desk, stories)}
    </section>
    <section aria-labelledby="newsArchiveTitle"><h2 id="newsArchiveTitle">Browse the archive</h2><details class="news-filter-toggle"${state.publication !== "all" || state.topic !== "all" || state.date !== "all" ? " open" : ""}><summary>Filter the archive</summary><form class="news-filters" aria-label="Filter the news archive">
      <label class="news-filter" for="newsPublication"><span>Publication</span><select id="newsPublication" name="publication">${optionList(publications, state.publication)}</select></label>
      <label class="news-filter" for="newsTopic"><span>Topic</span><select id="newsTopic" name="topic">${optionList(topics, state.topic)}</select></label>
      <label class="news-filter" for="newsDate"><span>Publication date</span><select id="newsDate" name="date">${optionList([["all", "All dates · Newest first"], ...dates.map(date => [date, dateLabel(date)])], state.date)}</select></label>
      <button class="news-reset" type="button" data-reset>Reset filters</button>
    </form></details><p class="news-results-count" role="status" aria-live="polite" aria-atomic="true"></p><div class="news-archive"></div></section>
    <p class="news-note">Reported stories last updated ${esc(news.updated)}. Dates in the archive refer to the saved editions.</p><p class="news-note">Dispatches: ${esc(satire.note)}</p>
  </div>`;
  view.querySelector("edition-figures")?.setup(desk.metrics, desk.charts, stories);
  sinceThePaper(view);
  if (pictures.length > 1) setupPictureCard(view, pictures);
  else if (latest && current) setupLeadRotator(view, desk, latest, `#news/cedent/${encodeURIComponent(latest.id)}`);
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
function issuePlate(plate, caption = "", beside = false) {
  if (plate.only) return issuePlate({ ...plate, only: null }, caption, beside).replace(/class="edition-plate /, `class="edition-plate ${plate.only} `);
  if (plate.preview) {
    const src = esc(plate.src), preview = esc(plate.preview);
    return `<figure class="edition-plate wide"><a href="${src}" target="_blank" rel="noopener"><img src="${preview}" srcset="${preview} 720w, ${src} ${plate.width}w" sizes="(max-width: 760px) 94vw, 720px" width="${plate.width}" height="${plate.height}" style="--w:${Number(plate.width) || 4};--h:${Number(plate.height) || 3}" alt="${esc(plate.alt)}" loading="lazy" decoding="async"></a></figure>`;
  }
  // A lead plate is a story's title picture: full column width under the headline, in a thin double frame.
  if (plate.lead) return `<figure class="edition-plate lead"><img src="${esc(plate.src)}" width="${esc(plate.width)}" height="${esc(plate.height)}" style="--w:${Number(plate.width) || 16};--h:${Number(plate.height) || 9}" alt="${esc(plate.alt)}" decoding="async">${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
  return `<figure class="edition-plate ${plate.wide ? "wide" : "spot"}${beside ? " beside" : ""}"><img src="${esc(plate.src)}" width="${esc(plate.width)}" height="${esc(plate.height)}" style="--w:${Number(plate.width) || 4};--h:${Number(plate.height) || 3}" alt="${esc(plate.alt)}">${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
}

// Illustrated block editions: group the flat block list into stories, and set runs of short
// illustrated items (market figures, quotes, briefs) side by side as cards on wider screens.
const MARKET_ART = [[/^S&P\s*500/i, "sp500"], [/^Nasdaq/i, "nasdaq"], [/^Nikkei/i, "nikkei"], [/^Hang Seng/i, "hang-seng"],
  [/^FTSE/i, "ftse"], [/^Gold\b/i, "gold"], [/^Iron ore/i, "iron-ore"], [/^VIX\b/i, "vix"], [/^Austral\w*\s*10/i, "au-10-year"],
  [/^US\s*10/i, "us-10-year"], [/^Bitcoin/i, "bitcoin"]];
// Each market card's price history (data/cedent/markets-history.json, drawn by js/cedent-charts.js).
const MARKET_KEYS = [...MARKET_ART, [/^Dow\b/i, "dow"], [/^ASX\s*200/i, "asx200"], [/^AUD\s*\/\s*USD/i, "audusd"], [/^Brent/i, "brent"]];
// "Inside Today" only repeats the sections the Contents already lists, so it is left out of the page.
const insideToday = block => block?.t === "h2" && /^Inside Today\b/i.test(plainText(block.x || ""));
function blocksHTML(blocks, plates = null, mailbag = "", backPages = "", route = "") {
  if (!plates) return blockRunHTML(blocks.map((block, index) => [index, block]), null);
  // A short note that only names the table under it (the Royal Gazette of Rate Decisions) is that table's own
  // section heading, so it starts a section instead of reading as a footnote to the card above it.
  blocks = blocks.map((block, index) => block.t === "note" && blocks[index + 1]?.t === "table" && !/<a\b/.test(block.x || "") &&
    plainText(block.x).length <= 60 ? { ...block, t: "h2" } : block);
  // The Crown's mailbag (more letters, from data/cedent/letters.json) follows the edition's own letters.
  const lettersAt = mailbag ? blocks.findIndex(block => block.t === "h2" && /Letters to the Crown/i.test(block.x || "")) : -1;
  let mailed = false;
  const mail = groupsDone => {
    if (mailed || lettersAt < 0 || !groupsDone.some(group => group.some(([index]) => index === lettersAt))) return "";
    mailed = true;
    return mailbag;
  };
  const heading = (block, index) => ["k", "h2", "h3", "h4"].includes(block.t) && blocks[index - 1]?.t !== "k";
  const spotNote = (block, index) => block.t === "note" && plates[index] && !plates[index].wide && !plates[index].preview;
  const groups = [];
  for (const [index, block] of blocks.entries()) {
    if (!groups.length || heading(block, index) || spotNote(block, index) || colophon(block)) groups.push([]);
    groups[groups.length - 1].push([index, block]);
  }
  for (let i = groups.length - 1; i >= 0; i--) if (insideToday(groups[i][0][1])) groups.splice(i, 1);
  // A market tile (a figure heading, its price line and an as-at line) is a card even without a picture.
  const tile = group => group[0][1].t === "h2" && /class="real"/.test(group[0][1].x || "") && group.some(([, block]) => block.t === "s") &&
    group.length <= 4 && !group.some(([, block]) => ["h3", "h4", "table", "art", "li"].includes(block.t));
  // A market card the edition drew no picture for takes the standing engraving for that market (from
  // art/cedent/markets), so the board shows no empty frames.
  plates = { ...plates };
  for (const group of groups) {
    if (!tile(group) || group.some(([index]) => plates[index])) continue;
    const [index, block] = group[0], name = plainText(block.x).replace(/[●·].*$/, "").trim();
    const slug = MARKET_ART.find(([pattern]) => pattern.test(name))?.[1];
    if (slug) plates[index] = { src: `art/cedent/markets/${slug}-2.webp`, width: 320, height: 320, alt: `Picture for the ${name} card` };
  }
  const brief = group => {
    const art = group.filter(([index]) => plates[index]);
    const text = group.map(([, block]) => block.x || "").join(" ").replace(/<[^>]+>/g, "");
    if (!art.length) return tile(group) && text.length <= 400;
    return art.length === 1 && !plates[art[0][0]].wide && !plates[art[0][0]].preview && !plates[art[0][0]].lead && text.length <= 700 &&
      !group.some(([, block]) => ["h3", "table", "art"].includes(block.t));
  };
  // A section banner (an h2 that introduces the next kicker or headline) stays in the reading column.
  const card = i => brief(groups[i]) && !(groups[i][0][1].t === "h2" && ["k", "h3"].includes(groups[i + 1]?.[0][1].t));
  // A card shows a small picture beside its heading (tap it for the full picture), then its text,
  // so several cards fit on a phone screen.
  const briefHTML = (group, small = true, kind = "") => {
    const [artIndex] = group.find(([index]) => plates[index]) || [];
    let head = 0;
    while (head < group.length && ["k", "h2", "h4"].includes(group[head][1].t)) head++;
    if (!head) head = 1;
    const rest = artIndex === undefined ? plates : { ...plates, [artIndex]: null };
    const body = blockRunHTML(group.slice(head), rest);
    const marketKey = kind === "figures" && tile(group) ? MARKET_KEYS.find(([pattern]) => pattern.test(plainText(group[0][1].x).replace(/[●·].*$/, "").trim()))?.[1] : "";
    return `<section class="ck-brief${small ? "" : " ck-wide"}${artIndex === undefined ? " ck-noart" : ""}"${marketKey ? ` data-market="${marketKey}"` : ""}><div class="ck-brief-head">${artIndex === undefined ? (kind === "figures" && small ? '<span class="ck-slot ck-d" aria-hidden="true"></span>' : "") : issuePlate(plates[artIndex])}<div class="ck-brief-title">${blockRunHTML(group.slice(0, head), rest)}</div></div>${body ? `<div class="ck-brief-rest">${body}</div>` : ""}</section>`;
  };
  // A longer short item (a rates table, the letters) can join a run of cards as a full-width card.
  const member = i => card(i) || (groups[i].some(([index]) => plates[index] && !plates[index].wide && !plates[index].preview && !plates[index].lead) &&
    !groups[i].some(([, block]) => ["h3", "art"].includes(block.t) || colophon(block)) && groups[i][0][1].t !== "k");
  // Market figures first, then the satire (overheard quotes, letters, laments), each as its own set of cards.
  const market = group => {
    let head = 0;
    while (head < group.length && ["k", "h2", "h4", "note"].includes(group[head][1].t) && head < 2) head++;
    const top = group.slice(0, Math.max(head, 1)).map(([, block]) => block.x || "").join(" ");
    return (/class="real"|·\s*real\b/.test(top) || group.some(([, block]) => block.t === "table")) && !/quote|letter|overheard|lament/i.test(top);
  };
  let html = "", reading = "", stories = 0;
  for (let i = 0; i < groups.length;) {
    // The Back Pages (Grok's invented sundries) go just before the Colophon.
    if (backPages && colophon(groups[i][0][1])) { html += backPages; backPages = ""; }
    let j = i;
    while (j < groups.length && member(j)) j++;
    const cards = groups.slice(i, j).filter((_, k) => card(i + k)).length;
    if (cards >= 2) {
      const run = groups.slice(i, j).map((group, k) => [group, card(i + k)]);
      const figures = run.filter(([group]) => market(group)), others = run.filter(([group]) => !market(group));
      for (const [set, kind] of [[figures, "figures"], [others, "notes"]]) {
        // Full-width cards go after the small ones, so no row is left half empty before them.
        const ordered = [...set.filter(([, small]) => small), ...set.filter(([, small]) => !small)];
        if (set.length) html += `<div class="ck-briefs ck-briefs-${kind}">${ordered.map(([group, small]) => briefHTML(group, small, kind)).join("")}</div>`;
      }
      html += mail(groups.slice(i, j));
      i = j;
    } else if (readingList(groups[i])) {
      // The edition's reading list (the "Sources" section) folds away at the very back of the page.
      const group = groups[i];
      let end = 1;
      while (end < group.length && group[end][1].t === "li") end++;
      const [[h2Index, h2Block]] = group;
      const rest = { ...plates, [h2Index]: null };
      reading = `<details class="ck-reading"><summary>${blockRunHTML([[h2Index, h2Block]], rest)}<span class="ck-reading-count">${end - 1} sources · show the list</span></summary>${plates[h2Index] ? issuePlate(plates[h2Index]) : ""}${blockRunHTML(group.slice(1, end), plates)}</details>`;
      if (end < group.length) html += ckStoryHTML(group.slice(end), plates, stories++ === 0);
      i++;
    } else {
      // A section's opening banner (its name, a line under it and its picture) gets, on a desktop, the
      // section's contents and its key figures beside the picture, so it opens on useful facts.
      if (opener(groups[i], groups[i + 1], plates)) {
        html += openerHTML(groups[i], groups.slice(i + 1), plates, route, stories++ === 0);
        i++;
        continue;
      }
      // Short pieces and briefs (each with at most one small picture) are set two to a row on a desktop.
      let j = i;
      while (j < groups.length && pairable(groups[j], plates)) j++;
      if (j - i >= 2) {
        html += `<div class="ck-pair">${groups.slice(i, j).map(group => ckStoryHTML(group, plates, false)).join("")}</div>`;
        stories += j - i;
        html += mail(groups.slice(i, j));
        i = j;
        continue;
      }
      html += ckStoryHTML(groups[i], plates, stories++ === 0);
      html += mail([groups[i]]);
      i++;
    }
  }
  return html + backPages + reading;
}

// The section that lists the edition's sources: an h2 that starts "Sources", then one line per source.
const readingList = group => group[0][1].t === "h2" && /^\s*Sources\b/i.test(plainText(group[0][1].x)) && group.filter(([, block]) => block.t === "li").length >= 3;
const smallPlate = plate => plate && !plate.wide && !plate.preview && !plate.lead;
const pairable = (group, plates = {}) => group[0][1].t === "h4" && group.length <= 4 &&
  !group.some(([index, block]) => ["table", "dt", "li"].includes(block.t) || (block.t === "art" && !smallPlate(plates?.[index]))) &&
  group.filter(([index]) => plates?.[index]).length <= 1 && !group.some(([index, block]) => plates?.[index] && block.t !== "art");

// A section banner: an h2 with its own picture, a line or two under it (and any "Name · value" lines, its key
// figures), followed by the section's first kicker or headline.
const opener = (group, next, plates) => group[0][1].t === "h2" && smallPlate(plates?.[group[0][0]]) && ["k", "h3"].includes(next?.[0][1].t) &&
  group.slice(1).every(([, block]) => ["p", "li"].includes(block.t));
function openerHTML(group, after, plates, route, first) {
  const [[h2Index, h2Block]] = group;
  const intro = group.slice(1).filter(([, block]) => block.t === "p");
  const facts = group.slice(1).filter(([, block]) => block.t === "li").map(([, block]) => figureLine(block.x)).filter(Boolean);
  // The section's contents: every headline and brief up to the next section banner.
  const items = [];
  for (const g of after) {
    const [index, block] = g[0];
    if (block.t === "h2" && smallPlate(plates?.[index])) break;
    const head = g.find(([, b]) => ["h3", "h4"].includes(b.t));
    if (head && !(block.t === "h2" && /class="real"/.test(block.x || ""))) items.push(head);
  }
  const shown = items.slice(0, 10);
  const plain = x => plainText(cleanHead(x)).replace(/\s+·\s.*$/, "");
  const toc = shown.length ? `<nav class="ck-open-toc ck-d" aria-label="In this section"><p class="ck-open-label">In this section</p><ol>${shown.map(([index, block]) =>
    `<li${block.t === "h3" ? ' class="ck-open-lead"' : ""}><a href="${route ? `${route}/block-${index}` : `#block-${index}`}" data-jump="block-${index}">${esc(plain(block.x))}</a></li>`).join("")}</ol>${items.length > shown.length ? `<p class="ck-open-more">and ${items.length - shown.length} more below</p>` : ""}</nav>` : "";
  const glance = facts.length ? `<aside class="ck-open-glance ck-d" aria-label="At a glance"><p class="ck-open-label">At a glance</p><ul class="ck-figs">${facts.map(([name, value]) =>
    `<li><span class="ck-fig-name">${name}</span><span class="ck-fig-val">${value}</span></li>`).join("")}</ul></aside>` : "";
  const sub = intro.map(([, block]) => `<p class="ck-open-sub">${block.x}</p>`).join("");
  const plate = issuePlate(plates[h2Index]);
  const kind = [toc ? "has-toc" : "", glance ? "has-glance" : ""].filter(Boolean).join(" ");
  return `<section class="ck-story ck-opener ${kind}">${firstPlate(blockRunHTML([[h2Index, h2Block]], { ...plates, [h2Index]: null }) + plate, first)}${sub}${toc}${glance}</section>`;
}

// A story: its headline group (kicker, headline, deck, byline, title picture) and then its body. On a desktop
// (cedent-blocks.css, min-width 1024px) the headline runs the full width, the body is set in two columns with
// the title picture at the top of the first, and small pictures sit beside the text they belong to. On a phone
// the two parts are plain blocks, so the story reads exactly as before. Pictures that move on a desktop are
// written twice: .ck-m shows below 1024px, .ck-d from 1024px.
function ckStoryHTML(group, plates, first) {
  let head = 0;
  while (head < group.length && ["k", "h2", "h3", "h4", "deck", "by"].includes(group[head][1].t)) head++;
  const body = group.slice(head);
  if (!head || !body.length || (body.length === 1 && colophon(body[0][1]))) {
    return `<section class="ck-story">${firstPlate(blockRunHTML(group, plates), first)}</section>`;
  }
  const leadAt = group.slice(0, head).find(([index]) => plates[index]?.lead)?.[0];
  // A small picture on the headline moves to the top of the body on a desktop, floated right, so the text or
  // figures run beside it instead of under a gap.
  const spots = group.slice(0, head).filter(([index]) => plates[index] && !plates[index].lead && !plates[index].wide && !plates[index].preview).map(([index]) => index);
  const headPlates = { ...plates };
  if (leadAt !== undefined) headPlates[leadAt] = { ...plates[leadAt], only: "ck-m" };
  for (const index of spots) headPlates[index] = { ...plates[index], only: "ck-m" };
  const headHTML = blockRunHTML(group.slice(0, head), headPlates);
  const text = body.filter(([, block]) => ["p", "note", "li", "dd", "s", "q"].includes(block.t) && !sourcesNote(block.x)).map(([, block]) => plainText(block.x)).join(" ").length;
  const wide = body.some(([index]) => plates[index] && (plates[index].wide || plates[index].preview));
  const cols = !body.some(([, block]) => block.t === "table") && (text > 650 || ((wide || leadAt !== undefined) && text > 250));
  const bodyHTML = (leadAt === undefined ? "" : issuePlate({ ...plates[leadAt], only: "ck-d" })) + spots.map(index => issuePlate({ ...plates[index], only: "ck-d" })).join("") + blockRunHTML(body, plates, true);
  // A main story tagged with its Frameworks id ends with a link to the eight readings of it there.
  const fw = group.map(([, block]) => block.fw).find(Boolean);
  const fwHTML = fw ? `<p class="ck-fw"><a href="#news/frameworks/${encodeURIComponent(fw)}">How eight schools of thought read this story, in Frameworks <span aria-hidden="true">→</span></a></p>` : "";
  return `<section class="ck-story${leadAt === undefined ? "" : " ck-has-lead"}"><div class="ck-head">${firstPlate(headHTML, first)}</div><div class="ck-body${cols ? " ck-cols" : ""}">${leadAt === undefined && !/edition-plate[^"]*ck-first/.test(headHTML) ? firstPlate(bodyHTML, first) : bodyHTML}</div>${fwHTML}</section>`;
}
// The first picture a phone shows in a section's first story runs the full column width (cedent-blocks.css).
function firstPlate(html, first) {
  if (!first) return html;
  let done = false;
  return html.replace(/class="edition-plate ([^"]*)"/g, (match, rest) => {
    if (done || /\bck-d\b/.test(rest)) return match;
    done = true;
    return `class="edition-plate ${rest} ck-first"`;
  });
}

// Every story in a block edition, by section, as a drop-down that stays at the top of the screen
// under the news tabs. Stories on this page jump in place; the rest open their own page.
function storiesHTML(pages, section, id) {
  const plain = text => String(text).replace(/<[^>]+>/g, "").replace(/\s+·\s.*$/, "").replace(/\s*●\s*/g, " ").trim();
  const cut = text => text.length > 72 ? text.slice(0, 70).replace(/\s+\S*$/, "") + "…" : text;
  const href = (n, index) => `#news/cedent/${encodeURIComponent(id)}/${n}/block-${index}`;
  const tile = (pg, index, block) => block.t === "h2" && /class="real"/.test(block.x || "") && pg.blocks?.[index + 1]?.t === "s";
  const groups = pages.map(pg => {
    // List the stories in the order the page shows them (short cards are grouped, figures first).
    const shown = new Map();
    for (const match of String(pg.html || "").matchAll(/\bid="block-(\d+)"/g)) if (!shown.has(+match[1])) shown.set(+match[1], shown.size);
    const items = (pg.blocks || []).map((block, index) => [index, block]).filter(([, block]) => (block.t === "h2" || block.t === "h3" || block.t === "h4" || colophon(block)) && !insideToday(block))
      .map((item, at) => [shown.get(item[0]) ?? Infinity, at, item]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(entry => entry[2])
      // A run of market cards (a sourced figure heading over its price line) is one entry, not one per market.
      .filter(([index, block], at, list) => !(tile(pg, index, block) && at && tile(pg, ...list[at - 1])));
    if (!items.length) return "";
    const here = pg.n === section.n;
    return `<li${here ? ' class="here"' : ""}><a class="ck-stories-page" href="#news/cedent/${encodeURIComponent(id)}/${pg.n}"${here ? ' aria-current="page"' : ""}>${esc(pg.shortTitle || pg.title)}</a><ol>${items.map(([index, block]) =>
      `<li${block.t === "h4" ? ' class="ck-minor"' : ""}><a href="${href(pg.n, index)}"${here ? ` data-jump="block-${index}"` : ""}>${esc(colophon(block) ? "The Colophon" : tile(pg, index, block) ? "Markets overview" : cut(plain(block.x)))}</a></li>`).join("")}</ol></li>`;
  }).join("");
  return `<nav class="ck-stories" aria-label="Stories in this edition"><details><summary><span class="ck-stories-label">Stories</span><span class="ck-stories-now">${esc(section.shortTitle || section.title)}</span></summary><ol class="ck-stories-list">${groups}</ol></details><a class="ck-resume" hidden></a></nav>`;
}

// A section's front page: the lead story, the prices, the other stories in short, a Frameworks example, a
// quote and what else is in the section, each a tap away from the full story. An edition may write its own
// front (page.front: short headlines, teasers, the lens example, dates to watch); without one, the front is
// drawn from the section's own headlines, decks and pictures.
function frontHTML(section, route) {
  const blocks = section.blocks || [], plates = section.plates || {}, front = section.front || {};
  const at = i => blocks[i] || {};
  const plain = x => plainText(String(x || "").replace(/<span\b[^>]*class="real"[^>]*>●<\/span>/g, "").replace(/●/g, "")).replace(/&amp;/g, "&");
  const head = x => plain(cleanHead(x)).replace(/\s+·\s.*$/, "").trim();
  const firstSentence = x => (plain(x).match(/^.*?[.!?](?=\s|$)/) || [plain(x)])[0];
  const link = i => `${route}/block-${i}" data-jump="block-${i}`;
  const isHead = b => ["h2", "h3"].includes(b.t);
  // The story that a heading starts runs to the next h2 or h3.
  const span = i => { let j = i + 1; while (j < blocks.length && !isHead(blocks[j]) && blocks[j].t !== "k") j++; return [i, j]; };
  const kickerOf = i => at(i - 1).t === "k" ? head(at(i - 1).x) : "";
  const deckOf = i => { const [a, b] = span(i); for (let k = a + 1; k < b; k++) if (blocks[k].t === "deck") return blocks[k].x; return ""; };
  const plateOf = (i, wide = true) => {
    const [a, b] = span(i);
    for (let k = a; k < b; k++) if (plates[k] && (wide || !plates[k].wide)) return [k, plates[k]];
    for (let k = a; k < b; k++) if (plates[k]) return [k, plates[k]];
    return [-1, null];
  };
  const img = (plate, cls, eager = false) => plate ? `<img class="${cls}" src="${esc(plate.preview || plate.src)}" width="${esc(plate.width)}" height="${esc(plate.height)}" alt="${esc(plate.alt || "")}"${eager ? "" : ' loading="lazy"'} decoding="async">` : "";
  const used = new Set();
  const stories = blocks.map((b, i) => [i, b]).filter(([, b]) => b.t === "h3");
  const tiles = blocks.map((b, i) => [i, b]).filter(([i, b]) => b.t === "h2" && /class="real"/.test(b.x || "") && at(i + 1).t === "s");
  let html = "";

  // The lead.
  const leadAt = front.lead?.block ?? (stories.find(([, b]) => b.fw) || blocks.map((b, i) => [i, b]).find(([i, b]) => isHead(b) && !tiles.some(([t]) => t === i)) || [])[0];
  if (leadAt === undefined) return "";
  used.add(leadAt);
  const L = front.lead || {};
  const [plateAt, leadPlate] = plateOf(leadAt);
  const caption = L.caption ?? (at(plateAt).t === "art" ? plain(at(plateAt).x) : "");
  const fw = at(leadAt).fw;
  html += `<article class="ckf-lead"><div class="ckf-lead-copy"><p class="ckf-kicker">${esc(L.kicker || kickerOf(leadAt) || section.shortTitle || "")}</p><h2 class="ckf-lead-title">${esc(L.headline || head(at(leadAt).x))}</h2>${(L.deck || deckOf(leadAt)) ? `<p class="ckf-deck">${esc(L.deck || plain(deckOf(leadAt)))}</p>` : ""}<p class="ckf-actions"><a class="ckf-read" href="${link(leadAt)}">Read the story <span aria-hidden="true">→</span></a>${fw ? `<a class="ckf-fw" href="#news/frameworks/${encodeURIComponent(fw)}">Frameworks</a>` : ""}</p></div>${leadPlate ? `<figure class="ckf-lead-art">${img(leadPlate, "", true)}${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>` : ""}</article>`;

  // Four prices.
  const priceNames = front.prices || tiles.slice(0, 4).map(([, b]) => head(b.x));
  const prices = priceNames.map(name => tiles.find(([, b]) => head(b.x).toLowerCase() === String(name).toLowerCase())).filter(Boolean);
  if (prices.length) html += `<ul class="ckf-prices" aria-label="Prices at the close">${prices.map(([i, b]) => `<li><a href="${link(i)}"><span class="ckf-price-name">${esc(head(b.x))}</span> <span class="ckf-price">${String(at(i + 1).x || "").replace(/<(?!\/?span\b)[^>]+>/g, "")}</span></a></li>`).join("")}</ul>`;

  // Elsewhere: the other stories, each in a line or two.
  const elsewhere = front.elsewhere || stories.filter(([i, b]) => b.fw && i !== leadAt).slice(0, 4).map(([i]) => ({block: i}));
  if (elsewhere.length) {
    html += `<section class="ckf-elsewhere"><h2 class="ckf-rule">${esc(front.elsewhereTitle || (section.n === 1 ? "Elsewhere today" : "Also in the news"))}</h2><ol>${elsewhere.map(item => {
      used.add(item.block);
      const [, plate] = plateOf(item.block, false);
      return `<li><a href="${link(item.block)}">${img(plate, "ckf-thumb")}<span class="ckf-kicker">${esc(item.kicker || kickerOf(item.block).split("·").pop().trim())}</span><span class="ckf-title">${esc(item.headline || head(at(item.block).x))}</span><span class="ckf-teaser">${esc(item.teaser || firstSentence(deckOf(item.block)))}</span></a></li>`;
    }).join("")}</ol></section>`;
  }

  // A worked example, with its sums drawn as one bar.
  if (front.sum) {
    const S = front.sum, total = S.parts.reduce((sum, [, v]) => sum + Number(v), 0) || 1;
    used.add(S.block);
    const [, plate] = plateOf(S.block, false);
    html += `<section class="ckf-sum"><a class="ckf-sum-copy" href="${link(S.block)}">${img(plate, "ckf-thumb")}<span class="ckf-kicker">${esc(S.kicker || "Worked example · illustrative")}</span><span class="ckf-title">${esc(S.title || head(at(S.block).x))}</span><span class="ckf-teaser">${esc(S.text || "")}</span></a><figure class="ckf-bar"><figcaption>${esc(S.caption || "")}</figcaption><div class="ckf-bar-track" role="img" aria-label="${esc(S.parts.map(([label, v]) => `${label} ${v}${S.unit || ""}`).join(", "))}">${S.parts.map(([label, v], k) => `<span class="ckf-bar-part ckf-p${k}" style="flex:${Number(v)}"></span>`).join("")}</div><ul class="ckf-bar-key">${S.parts.map(([label, v], k) => `<li><span class="ckf-dot ckf-p${k}"></span>${esc(label)} ${esc(S.prefix || "")}${esc(String(v))}${esc(S.unit || "")}</li>`).join("")}</ul>${S.ratio ? `<p class="ckf-bar-note">${esc(S.ratio)}</p>` : ""}</figure></section>`;
  }

  // A run of briefs: one featured, two more, and a count.
  if (front.briefs) {
    const B = front.briefs, items = B.items || [];
    html += `<section class="ckf-briefs"><h2 class="ckf-rule">${esc(B.title || "Briefs")}${B.count ? `<a class="ckf-count" href="${link(B.block ?? items[0]?.block)}">${esc(String(B.count))} briefs</a>` : ""}</h2><ol>${items.map((item, k) => {
      used.add(item.block);
      const [, plate] = k === 0 ? plateOf(item.block, false) : [-1, null];
      return `<li${k === 0 ? ' class="ckf-featured"' : ""}><a href="${link(item.block)}">${img(plate, "ckf-thumb")}<span class="ckf-kicker">${esc(item.kicker || "")}</span><span class="ckf-title">${esc(item.headline || head(at(item.block).x))}</span><span class="ckf-teaser">${esc(item.teaser || firstSentence(at(item.block + 1).x))}</span></a></li>`;
    }).join("")}</ol></section>`;
  }

  // One Frameworks reading, set out as reading, evidence and test.
  const lens = front.lens;
  const quoteAt = front.quote?.block ?? blocks.findIndex((b, i) => b.t === "li" && /<q>/.test(b.x || "") && /overheard/i.test(blocks.slice(0, i).reverse().find(h => h.t === "h2")?.x || ""));
  const quoteHead = quoteAt >= 0 ? [...blocks.keys()].slice(0, quoteAt).reverse().find(k => blocks[k].t === "h2") : undefined;
  const quote = quoteAt >= 0 ? (() => {
    used.add(quoteHead);
    const q = String(at(quoteAt).x || "").match(/<q>([\s\S]*?)<\/q>/)?.[1] || at(quoteAt).x, who = String(at(quoteAt).x || "").match(/<span>([\s\S]*?)<\/span>/)?.[1] || "";
    return `<figure class="ckf-quote"><a href="${link(quoteHead)}">${img(plates[quoteHead], "ckf-thumb")}<span class="ckf-kicker">${esc(head(at(quoteHead).x))}</span><blockquote>${esc(plain(q))}</blockquote>${who ? `<figcaption>${esc(plain(who).replace(/\s*·\s*invented$/, ""))}</figcaption>` : ""}</a></figure>`;
  })() : "";
  const lensHTML = lens ? `<section class="ckf-lens"><p class="ckf-kicker">${esc(lens.label || "Frameworks")}</p><h2 class="ckf-title">${esc(lens.question)}</h2><ul>${[["Reading", lens.reading], ["Evidence", lens.evidence], ["Test", lens.test]].filter(([, v]) => v).map(([k, v]) => `<li><b>${k}.</b> ${esc(v)}</li>`).join("")}</ul><a class="ckf-more" href="#news/frameworks/${encodeURIComponent(lens.story)}/${encodeURIComponent(lens.lens)}">Compare all eight lenses <span aria-hidden="true">→</span></a></section>` : "";
  if (lensHTML || quote) html += `<div class="ckf-pair">${lensHTML}${quote}</div>`;

  // Dates to watch and the paper's own record.
  if (front.dates || front.record) {
    const R = front.record;
    if (R) used.add(R.block);
    html += `<div class="ckf-pair">${R ? `<section class="ckf-record"><a href="${link(R.block)}"><span class="ckf-kicker">${esc(R.kicker || "The Record")}</span><span class="ckf-title">${esc(R.headline || head(at(R.block).x))}</span><span class="ckf-teaser">${esc(R.teaser || "")}</span></a></section>` : ""}${front.dates ? `<section class="ckf-dates"><p class="ckf-kicker">Dates to watch</p><dl>${front.dates.map(([when, what]) => `<dt>${esc(when)}</dt><dd>${esc(what)}</dd>`).join("")}</dl></section>` : ""}</div>`;
  }

  // Everything else in the section, by name.
  const also = (front.also || blocks.map((b, i) => [i, b]).filter(([i, b]) => (b.t === "h2" || (b.t === "h3" && !b.fw)) && !used.has(i) && i !== leadAt && !tiles.some(([t]) => t === i) && !/^(sources|inside today)/i.test(head(b.x))).slice(0, 4).map(([i]) => i))
    .filter(i => !used.has(i) || (front.also || []).includes(i));
  if (tiles.length > 4 && !(front.also || []).length && !also.includes(tiles[0][0])) also.unshift(tiles[0][0]);
  if (also.length) html += `<nav class="ckf-also" aria-label="Also in this section"><p class="ckf-kicker">${esc(front.alsoTitle || "Also in this section")}</p><ul>${also.map(i => `<li><a href="${link(i)}">${esc(i === tiles[0]?.[0] && !(front.alsoNames || {})[i] ? "The market board" : (front.alsoNames || {})[i] || head(at(i).x))}</a></li>`).join("")}</ul></nav>`;
  return `<section class="ck-front" aria-label="${esc(section.title || "Section")} front page">${html}</section>`;
}

// House style (editorial/cedent-style.md): headings carry no "satire" or "voices invented" labels. The
// Colophon says once what is invented; each overheard speaker keeps their own "invented" tag.
function cleanHead(x) {
  const label = /\s*·\s*(?:satire\b[^·<]*|(?:the\s+)?voices\s+(?:are\s+)?invented[^·<]*|invented)\s*(?=·|<|$)/gi;
  return String(x)
    .replace(/<span class="sample">([^<]*)<\/span>/g, (match, inner) => {
      const kept = inner.replace(label, "").trim();
      return kept && kept !== "·" ? `<span class="sample">${kept}</span>` : "";
    })
    .replace(label, "")
    .trim();
}
// A section heading's second part ("The Closing Bell · every row real") becomes a subtitle line on a desktop;
// on a phone it reads on as before, after its " · ".
function subtitled(x) {
  const html = String(x);
  const span = html.match(/^(.*?\S)\s*<span class="sample">\s*·\s*([\s\S]+)<\/span>\s*$/);
  const [main, sub] = span ? [span[1], span[2]] : (() => {
    const at = html.indexOf(" · ");
    return at > 0 && !/<[^>]*$/.test(html.slice(0, at)) ? [html.slice(0, at), html.slice(at + 3)] : [html, ""];
  })();
  return sub ? `${main}<span class="ck-sub"><span class="ck-sep"> · </span>${sub}</span>` : html;
}

// A bold label that opens a paragraph ("Chaser", "Sources") gets a line of its own.
const labelled = text => String(text).replace(/^<b>([^<]{1,30})<\/b>\s*/, '<b class="ck-label">$1</b> ');

// A list whose every line reads "Name · value" (market figures, rates, dates) is set as a table of
// figures: the name on the left, the value on the right, each row on one line.
const plainText = html => String(html).replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, "x").trim();
function figureLine(x) {
  const at = String(x).indexOf(" · ");
  if (at < 0) return null;
  const name = x.slice(0, at), value = x.slice(at + 3);
  if (/<(q|a)\b|class="pg"/.test(name) || /<a\b/.test(value) || plainText(value).length > 22 || plainText(name).length > 34) return null;
  return [name, value];
}
function listHTML(items) {
  const figures = items.every(item => !item.plate) && items.map(item => figureLine(item.x));
  if (figures && figures.every(Boolean)) {
    return `<ul class="ck-figs">${figures.map(([name, value]) => `<li><span class="ck-fig-name">${name}</span><span class="ck-fig-val">${value}</span></li>`).join("")}</ul>`;
  }
  return `<ul>${items.map(item => `<li>${item.plate ? issuePlate(item.plate) : ""}${item.x}</li>`).join("")}</ul>`;
}

// A note that opens with "Sources" folds away behind a small toggle, so the links don't crowd the story.
// The colophon closes the edition: its own section, with its heading, glossary and sign-off.
const colophon = block => block.t === "colophon" || (block.t === "note" && /^\s*<h2>\s*The Colophon/i.test(block.x || ""));
const sourcesNote = x => /^<b>Sources?<\/b>/.test(String(x));

// Marks a squarer picture (portrait or square) that is followed by text. Pictures no longer float beside
// text anywhere (cedent-blocks.css sets them on their own line, framed), but the mark is kept for styling.
const wraps = (plate, next) => {
  const ratio = (Number(plate?.width) || 4) / (Number(plate?.height) || 3);
  return !plate.preview && ratio < 1.3 && ["p", "deck", "by", "q", "s"].includes(next?.t);
};
// The ● that opens a sentence explaining the mark stays visible on phones; the rest can be hidden there.
const keyMark = x => String(x).replace(/^(\s*<span\b[^>]*?class=")real"/, '$1real real-key"');
// A table cell that holds a figure ("4.00–4.25%", "2.50%") never breaks across lines.
const figureCell = cell => /^[\s\d.,%–\-−+$¢¥€£~()/bpnmk×]*$/i.test(plainText(String(cell).replace(/<span\b[^>]*class="real"[^>]*>●<\/span>/g, ""))) && /\d/.test(cell);
// A table of figures. A row with a single cell under a wider header ("US equities · close Fri…") is a group
// label across the whole table, so it no longer widens the first column. A price table (its header has Last
// and a change or % column) lets names wrap and, on a phone, hides the absolute change so it fits the screen.
function tableHTML(block) {
  const rows = block.rows || [], head = rows[0] || [], width = head.length;
  const label = cell => plainText(String(cell)).trim().toLowerCase();
  const prices = width >= 3 && head.some(cell => label(cell) === "last") && head.some(cell => /^(%|day|move|change|chg)$/.test(label(cell)));
  const dropAt = prices && width >= 4 ? head.findIndex(cell => /^(change|chg)$/.test(label(cell))) : -1;
  const col = k => [k === 0 ? "ck-name" : "", k === dropAt ? "ck-abs" : ""].filter(Boolean).join(" ");
  const cls = (k, extra = "") => { const c = [col(k), extra].filter(Boolean).join(" "); return c ? ` class="${c}"` : ""; };
  const body = rows.map((row, i) => {
    if (i === 0) return `<tr>${row.map((cell, k) => `<th scope="col"${cls(k)}>${cell}</th>`).join("")}</tr>`;
    if (row.length === 1 && width > 1) return `<tr class="ck-group"><th scope="rowgroup" colspan="${width}">${row[0]}</th></tr>`;
    return `<tr>${row.map((cell, k) => `<td${cls(k, figureCell(cell) ? "ck-num" : "")}>${cell}</td>`).join("")}</tr>`;
  }).join("");
  return `<div class="ck-table${prices ? " ck-prices" : ""}" tabindex="0" role="region" aria-label="${prices ? "Table of prices" : "Scrollable data table"}"><table>${body}</table></div>`;
}

// The Crown's mailbag: three letters a day from the pool of reader letters (each with the Crown's plain
// reply), chosen by the edition's date so an edition always shows the same three, and the rest folded away.
function mailbagHTML(pool, seed) {
  const letters = pool?.letters || [];
  if (!letters.length) return "";
  let hash = 0;
  for (const ch of String(seed)) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
  const today = [0, 1, 2].map(k => letters[(hash + k * 13) % letters.length]).filter((letter, k, all) => all.indexOf(letter) === k);
  const one = letter => `<article class="ck-letter"><h4>${esc(letter.title)}</h4><p>${esc(letter.letter)} <i>${esc(letter.mood)}, ${esc(letter.place)}.</i></p><p class="ck-note"><b>The Crown replies:</b> ${esc(letter.reply)}</p></article>`;
  const rest = letters.filter(letter => !today.includes(letter));
  return `<section class="ck-mailbag" aria-label="From the Crown’s mailbag"><h3 class="ck-mailbag-title">From the Crown’s mailbag</h3><p class="ck-note ck-mailbag-note">${esc(pool.note || "")}</p>${today.map(one).join("")}<details class="ck-mailbag-more"><summary>${rest.length} more letters</summary>${rest.map(one).join("")}</details></section>`;
}

// The Back Pages: Grok's invented sundries (data/cedent/extras.json, built by tools/cedent-extras.mjs), a few of
// each chosen by the edition's date so an edition always shows the same set, set just before the Colophon.
function backPagesHTML(pool, seed) {
  if (!pool?.ticker?.length) return "";
  let hash = 0;
  for (const ch of String(seed)) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
  const pick = (list = [], n, salt) => {
    const out = [];
    for (let k = 0; out.length < Math.min(n, list.length) && k < list.length * 2; k++) {
      const item = list[(hash + salt * 7 + k * 11) % list.length];
      if (!out.includes(item)) out.push(item);
    }
    return out;
  };
  // Mock prices and moves come from the same seed, so they stay put for an edition and are plainly made up.
  const mock = (company, k) => {
    let h = (hash ^ Math.imul(k + 1, 2654435761)) >>> 0;
    for (const ch of company.ticker) h = (Math.imul(h, 33) + ch.codePointAt(0)) >>> 0;
    const price = (0.4 + (h % 4800) / 100).toFixed(2), move = (((h >>> 13) % 199) - 99) / 10;
    return { price, move: `${move > 0 ? "+" : move < 0 ? "−" : ""}${Math.abs(move).toFixed(1)}%`, tone: move > 0 ? "up" : move < 0 ? "down" : "" };
  };
  const box = (cls, title, body) => `<section class="ck-back-box ck-back-${cls}"><h3>${esc(title)}</h3>${body}</section>`;
  const tape = `<ul class="ck-tape" aria-label="Ticker">${pick(pool.ticker, 4, 1).map(line => `<li>${esc(line)}</li>`).join("")}</ul>`;
  const board = box("board", "The Mock Board", `<table class="ck-board"><thead><tr><th>Company</th><th>Price</th><th>Move</th></tr></thead><tbody>${pick(pool.companies, 5, 2).map((c, k) => {
    const m = mock(c, k);
    return `<tr><td><b>${esc(c.name)}</b> <span class="ck-board-code">${esc(c.ticker)}</span><br><span class="ck-board-line">${esc(c.profile)}</span></td><td>$${m.price}</td><td class="ck-move ${m.tone}">${m.move}</td></tr>`;
  }).join("")}</tbody></table>`);
  const obits = box("obits", "Obituaries", pick(pool.obituaries, 1, 3).map(o => `<article><h4>${esc(o.name)} <span class="ck-back-years">${esc(o.years)}</span></h4><p>${esc(o.text)}</p></article>`).join(""));
  const sections = [...new Set((pool.classifieds || []).map(ad => ad.section))];
  const ads = sections.map((name, k) => pick(pool.classifieds.filter(ad => ad.section === name), 1, 4 + k)[0]).filter(Boolean);
  const classifieds = box("ads", "Classifieds", ads.map(ad => `<p><b>${esc(ad.section)}.</b> ${esc(ad.text)}</p>`).join(""));
  const letters = box("letters", "Letters to the Editor", pick(pool.letters, 2, 5).map(l => `<p>${esc(l.text)} <i>${esc(l.name)}, ${esc(l.place)}.</i></p>`).join(""));
  const horoscopes = pool.horoscopes || [], signs = pick(horoscopes, 3, 6);
  const sign = h => `<p><b>${esc(h.sign)}.</b> ${esc(h.text)}</p>`;
  const stars = box("stars", "Market Stars", `${signs.map(sign).join("")}<details class="ck-back-more"><summary>The other ${horoscopes.length - signs.length} signs</summary>${horoscopes.filter(h => !signs.includes(h)).map(sign).join("")}</details>`);
  // Notes to the Accounts: three footnotes from an imaginary annual report, the rest folded away.
  const notesPool = pool.footnotes || [], notes = pick(notesPool, 3, 9).sort((a, b) => a.n - b.n);
  const note = f => `<li><b>Note ${esc(f.n)}.</b> ${esc(f.text)}</li>`;
  const footnotes = notesPool.length ? box("accounts", "Notes to the Accounts", `<ol class="ck-back-notes">${notes.map(note).join("")}</ol><details class="ck-back-more"><summary>${notesPool.length - notes.length} more notes</summary><ol class="ck-back-notes">${notesPool.filter(f => !notes.includes(f)).map(note).join("")}</ol></details>`) : "";
  const glossaryPool = pool.glossary || [], terms = pick(glossaryPool, 3, 8);
  const term = g => `<dt>${esc(g.term)}</dt><dd>${esc(g.text)}</dd>`;
  const glossary = box("terms", "More Terms", `<dl>${terms.map(term).join("")}</dl><details class="ck-back-more"><summary>${glossaryPool.length - terms.length} more terms</summary><dl>${glossaryPool.filter(g => !terms.includes(g)).map(term).join("")}</dl></details>`);
  return `<section class="ck-back" id="back-pages" aria-label="The Back Pages"><h2 class="ck-back-title">The Back Pages</h2><p class="ck-note ck-back-note">${esc(pool.note || "")}</p>${tape}<div class="ck-back-grid">${board}${obits}${classifieds}${letters}${stars}${footnotes}${glossary}</div></section>`;
}

function blockRunHTML(entries, plates, inStory = false) {
  let html = "", list = null, dl = null;
  const hoisted = new Set();
  const close = () => {
    if (list) { html += listHTML(list); list = null; }
    if (dl) { html += `<dl>${dl}</dl>`; dl = null; }
  };
  for (const [at, [index, raw]] of entries.entries()) {
    const block = raw.x ? {...raw, x: keyMark(raw.x)} : raw;
    const plate = plates?.[index], next = entries[at + 1]?.[1];
    if (block.t === "li") {
      if (dl) close();
      (list ||= []).push({x: block.x, plate});
      continue;
    }
    if (block.t === "dt" || block.t === "dd") { if (list) close(); dl = (dl || "") + `<${block.t}>${block.x}</${block.t}>`; continue; }
    close();
    // In a story's body, a small picture is also written before its paragraph, so on a desktop it can sit
    // beside the text it belongs to (.ck-d); the phone keeps it on its own line after the text (.ck-m).
    const spot = inStory && plate && !plate.wide && !plate.preview && !plate.lead && !colophon(block) && ["p", "note", "s", "q", "deck"].includes(block.t);
    if (spot) html += issuePlate({ ...plate, only: "ck-d" });
    // A small engraving that follows a paragraph (a brief's picture) is also written before that paragraph, so
    // on a desktop it sits beside the text (.ck-d); the phone keeps it on its own line after the text (.ck-m).
    const nextIndex = entries[at + 1]?.[0], nextPlate = plates?.[nextIndex];
    const besideNext = inStory && !plate && ["p", "note"].includes(block.t) && !sourcesNote(block.x) && next?.t === "art" && smallPlate(nextPlate);
    if (besideNext) { html += issuePlate({ ...nextPlate, only: "ck-d" }, next.x); hoisted.add(nextIndex); }
    if (plate && block.t === "art") {
      html += issuePlate(hoisted.has(index) ? { ...plate, only: "ck-m" } : plate, block.x, wraps(plate, next));
      continue;
    }
    if (block.t === "h2") html += `<h2 ${plates ? `data-block="block-${index}"` : ""} class="ck-sec" id="block-${index}" tabindex="-1">${subtitled(cleanHead(block.x))}</h2>`;
    else if (block.t === "h3") html += `<h3 ${plates ? `data-block="block-${index}"` : ""} class="ck-title" id="block-${index}" tabindex="-1">${cleanHead(block.x)}</h3>`;
    else if (block.t === "h4" && plates) html += `<h4 data-block="block-${index}" id="block-${index}" tabindex="-1">${cleanHead(block.x)}</h4>`;
    else if (block.t === "h4" || block.t === "h5") html += `<h4>${cleanHead(block.x)}</h4>`;
    else if (block.t === "k") html += `<p class="ck-kicker">${cleanHead(block.x)}</p>`;
    else if (block.t === "deck") html += `<p class="ck-deck">${block.x}</p>`;
    else if (block.t === "by") html += `<p class="byline">${block.x}</p>`;
    else if (block.t === "q") html += `<blockquote>${block.x}</blockquote>`;
    else if (colophon(block)) {
      html += `<section class="ck-colophon" data-block="block-${index}" id="block-${index}" tabindex="-1">${plate ? issuePlate(plate) : ""}${block.x}</section>`;
      continue;
    }
    else if (block.t === "note" && sourcesNote(block.x)) html += `<details class="ck-sources"><summary>Sources</summary><p class="ck-note">${String(block.x).replace(/^<b>Sources?<\/b>\s*/, "")}</p></details>`;
    else if (block.t === "note") html += `<p class="ck-note">${labelled(block.x)}</p>`;
    else if (block.t === "s") html += `<p class="ck-s">${block.x}</p>`;
    else if (block.t === "art") html += `<figure class="ck-art"><div data-art-slot="${esc(block.id)}" data-art-size="${esc(block.size)}" data-art-brief="${esc(`${block.format || ""} ${block.scene || ""}`.trim())}" aria-hidden="true"></div>${block.x ? `<figcaption>${block.x}</figcaption>` : ""}</figure>`;
    else if (block.t === "table") html += tableHTML(block);
    else html += `<p>${labelled(block.x)}</p>`;
    if (plate) html += issuePlate(spot ? { ...plate, only: "ck-m" } : plate, "", wraps(plate, next));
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
    <header class="paper-masthead ced compact"><p class="stamp">${esc(edition.ribbon)}</p><h2><u>Cedent</u> · ${esc(edition.no)}</h2><p class="ced-tag">${esc(edition.tagline)}</p><p>${esc(edition.datebar)}</p><p class="ced-stand">${esc(edition.standfirst)}</p></header>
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
      const edition = await getJSON(`./data/cedent/${illustrated && metadata.layout !== "blocks" ? "press/" : ""}${encodeURIComponent(metadata.id)}.json`);
      if (!active()) return;
      if (metadata.layout === "blocks") {
        const [letters, extras] = await Promise.all([
          getJSON("./data/cedent/letters.json").catch(() => null),
          getJSON("./data/cedent/extras.json").catch(() => null),
        ]);
        if (!active()) return;
        const mailbag = mailbagHTML(letters, metadata.dateISO || metadata.id);
        // The Back Pages sit on the page that holds the Colophon, or at the end of the last page.
        const backPages = backPagesHTML(extras, metadata.dateISO || metadata.id);
        const backAt = Math.max(0, edition.pages.findIndex(pg => (pg.blocks || []).some(colophon)));
        const backPage = edition.pages.some(pg => (pg.blocks || []).some(colophon)) ? backAt : edition.pages.length - 1;
        // A section's heading already shows its desk picture (cedent-folio.js), so the same picture is not repeated below it.
        const unrepeated = section => section.n === 1 || !section.art?.desk ? section.plates
          : Object.fromEntries(Object.entries(section.plates || {}).filter(([, plate]) => plate?.src !== section.art.desk));
        for (const section of edition.pages) section.plates = unrepeated(section);
        for (const [at, section] of edition.pages.entries()) section.html = `<div class="block-edition">${frontHTML(section, `#news/cedent/${encodeURIComponent(metadata.id)}/${section.n}`)}${blocksHTML(section.blocks, section.plates, mailbag, at === backPage ? backPages : "", `#news/cedent/${encodeURIComponent(metadata.id)}/${section.n}`)}</div>`;
        for (const section of edition.pages) section.stories = storiesHTML(edition.pages, section, metadata.id);
      }
      if (illustrated) renderFolio(view, ced, {...edition, dateISO:metadata.dateISO}, page, anchor);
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
      // A link to an earlier edition's story opens that edition's archived desk.
      // data/news/desks/index.json (written by tools/cedent-daily.mjs) lists every edition with readings.
      let fw = desk;
      const shelf = await getJSON("./data/news/desks/index.json").then(d => (d.desks || []).filter(e => e.stories?.length)).catch(() => []);
      if (!active()) return;
      if (rest[1] && !(desk.stories || []).some(s => s.id === rest[1])) {
        const listed = shelf.find(e => e.edition !== desk.edition && e.stories.some(s => s.id === rest[1]));
        const order = [...new Set([listed?.edition, ...(desk.earlier || [])].filter(Boolean))];
        for (const id of order) {
          const old = await getJSON(`./data/news/desks/${encodeURIComponent(id)}.json`).catch(() => null);
          if (!active()) return;
          if ((old?.stories || []).some(s => s.id === rest[1])) { fw = old; break; }
        }
      }
      const edition = ced.editions.find(ed => ed.id === fw.edition);
      const [defs, concepts] = await Promise.all([
        getJSON("./data/news/frameworks.json").then(f => f.frameworks || []).catch(() => []),
        getJSON("./data/news/concepts.json").then(c => c.concepts || {}).catch(() => ({})),
      ]);
      if (!active()) return;
      showFrameworks(view, resolveStories(fw, edition), edition, defs, rest[1], rest[2], concepts, shelf, fw.edition);
      return;
    }
    const newest = [...ced.editions].sort((a, b) => archiveDate(b).localeCompare(archiveDate(a)))[0];
    const [news, satire, extra, issue] = await Promise.all([getJSON("./data/news.json"), getJSON("./data/news/satire-2026-12-09.json"), getJSON("./data/news/glossary.json").catch(() => null),
      newest?.layout === "blocks" ? getJSON(`./data/cedent/${encodeURIComponent(newest.id)}.json`).catch(() => null) : null]);
    if (active()) showDashboard(view, news, ced, satire, desk, extra, issue);
  } catch (error) {
    if (!active()) return;
    console.warn("The news desk could not load", error);
    view.innerHTML = '<div class="news-empty" role="alert"><h1>The news desk could not load.</h1><p>Check your connection and try again. Previously opened editions may be available offline.</p><button type="button" class="news-link" data-retry>Try again</button><a class="news-link" href="#news">News desk</a></div>';
    view.querySelector("[data-retry]").addEventListener("click", () => showNews(view, rest, {isCurrent}), {once: true});
  }
}
