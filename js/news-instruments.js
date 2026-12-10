// Dated desk figures, the news tabs and the FRAMEWORKS page.
// Framework definitions live in data/news/frameworks.json; each story's readings live in
// data/news/desk.json under stories[].frameworks. The spec is editorial/frameworks.md.
import {objectHTML, glyphs} from "./framework-objects.js?v=fw2";

// The stylesheet travels with this script, so a cached index.html can never pair
// new markup with an old news.css. Bump NEWS_CSS with every news.css change.
const NEWS_CSS = "./news.css?v=fw2";
export function ensureNewsCSS() {
  const links = [...document.querySelectorAll('link[rel="stylesheet"][href*="news.css"]')];
  if (links.some(link => link.getAttribute("href") === NEWS_CSS)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet"; link.href = NEWS_CSS;
  link.addEventListener("load", () => links.forEach(old => old.remove()), {once: true});
  document.head.append(link);
}

const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));
const safeSource = url => /^https?:\/\//.test(url || "") ? escape(url) : "";
const route = id => "#news/frameworks/" + encodeURIComponent(id);
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Tabs shared by every news page ----------
const TABS = [
  ["dashboard", "#news", "Dashboard", "Headlines & key figures"],
  ["cedent", "#news/cedent", "Cedent", "Today’s satirical paper"],
  ["interim", "#news/interim", "Interim", "Intraday updates"],
  ["frameworks", "#news/frameworks", "Frameworks", "Eight lenses on a story"],
];
export function newsTabs(current) {
  return `<nav class="news-tabs" aria-label="News sections"><div class="news-tabs-track">${TABS.map(([id, href, name, sub]) =>
    `<a href="${href}"${id === current ? ' aria-current="page"' : ""}><strong>${name}</strong><span>${sub}</span></a>`).join("")}</div></nav>`;
}
export function addTabs(view, current) {
  view.querySelector(":scope > .news-tabs")?.remove();
  view.insertAdjacentHTML("afterbegin", newsTabs(current));
  view.querySelector(".news-tabs [aria-current]")?.scrollIntoView({block: "nearest", inline: "center"});
}

export function resolveStories(desk, edition) {
  if (!edition || desk.edition !== edition.id) return [];
  return (desk.stories || []).flatMap(story => {
    const brief = edition.briefings?.[story.brief];
    if (!brief) return [];
    return [{...brief, ...story, href: "#news/cedent/" + encodeURIComponent(edition.id) + "/" + brief.page +
      (/^block-\d+$/.test(brief.anchor || "") ? "/" + brief.anchor : "")}];
  });
}

// Returns {summary, positions:{key:[paragraphs]}, ...object data} or null.
// Older desk files used readings[lens][position]; those still load.
export function readingFor(story, lens) {
  const entry = story.frameworks?.[lens];
  if (entry && typeof entry === "object") return entry;
  const legacy = story.readings?.[lens];
  return legacy && Object.keys(legacy).length ? {positions: legacy} : null;
}
export function coverage(story, def) {
  const entry = readingFor(story, def.id);
  const written = def.positions.filter(p => entry?.positions?.[p.key]?.length).length;
  return {written, total: def.positions.length, summary: Boolean(entry?.summary)};
}

// ---------- Key figures ----------
const SERIES_COLOURS = ["#d0832c", "#3a9fd0"]; // validated for the board's #0f262b surface
const monthFmt = new Intl.DateTimeFormat("en-AU", {month: "short", year: "numeric", timeZone: "UTC"});
const dayFmt = new Intl.DateTimeFormat("en-AU", {day: "numeric", month: "short", year: "numeric", timeZone: "UTC"});
const toTime = iso => Date.parse(iso + "T00:00:00Z");
const valueAt = (points, t) => { let v = null; for (const [d, y] of points) if (toTime(d) <= t) v = y; return v; };
const pct = v => v == null ? "–" : v.toFixed(2) + "%";

function stepPath(points, until, x, y) {
  let d = "";
  points.forEach(([date, value], i) => {
    d += i ? `H${x(toTime(date)).toFixed(1)}V${y(value).toFixed(1)}` : `M${x(toTime(date)).toFixed(1)} ${y(value).toFixed(1)}`;
  });
  return d + `H${x(toTime(until)).toFixed(1)}`;
}

function sparkline(series, colour) {
  const W = 220, H = 54, pts = series.points, t0 = toTime(pts[0][0]), t1 = toTime(series.until || pts.at(-1)[0]);
  const vals = pts.map(p => p[1]), lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) * .18 || .25;
  const x = t => 3 + (t - t0) / (t1 - t0 || 1) * (W - 12), y = v => 6 + (hi + pad - v) / (hi - lo + 2 * pad) * (H - 12);
  const line = stepPath(pts, series.until || pts.at(-1)[0], x, y);
  const last = pts.at(-1)[1];
  const id = "sg" + Math.random().toString(36).slice(2, 8);
  return `<svg class="fig-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${colour}" stop-opacity=".38"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></linearGradient></defs>
    <path d="${line}V${H}H${x(t0).toFixed(1)}Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${colour}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    <circle cx="${x(t1).toFixed(1)}" cy="${y(last).toFixed(1)}" r="3.5" fill="${colour}" stroke="#0f262b" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}

function gauge(g) {
  const span = g.max - g.min, at = v => Math.max(0, Math.min(100, (v - g.min) / span * 100));
  const peak = g.marks?.[0];
  const off = peak ? Math.round((1 - g.value / peak.value) * 100) : null;
  return `<div class="fig-gauge" aria-hidden="true">
    <div class="fig-gauge-track"><span class="fig-gauge-fill" style="width:${at(g.value)}%"></span>
      ${g.previous != null ? `<span class="fig-gauge-prev" style="left:${at(g.previous)}%" title="Previous settle"></span>` : ""}
      ${(g.marks || []).map(m => `<span class="fig-gauge-mark" style="left:${at(m.value)}%"><i>${escape(m.label)}</i></span>`).join("")}
    </div>
    <div class="fig-gauge-scale"><span>${escape(g.unit)}${g.min}</span><span>${escape(g.unit)}${g.max}</span></div>
  </div>${off != null ? `<p class="fig-gauge-note"><b>${off}%</b> below the wartime peak</p>` : ""}`;
}

class EditionFigures extends HTMLElement {
  disconnectedCallback() { this.observer?.disconnect(); }
  setup(metrics, charts = [], stories = []) {
    if (!metrics.length) { this.hidden = true; return; }
    const byId = Object.fromEntries(metrics.map(m => [m.id, m]));
    const chart = charts.find(c => c.series?.every(id => byId[id]?.series?.points?.length));
    const colourOf = id => SERIES_COLOURS[chart?.series.indexOf(id)] || "#e9dcc0";
    const storyLink = id => { const story = stories.find(s => s.id === id); return story ? `<a class="fig-story" href="${story.href}">Read the story ↗</a>` : ""; };
    this.innerHTML = `<section class="figure-board" aria-labelledby="figTitle">
      <div class="figure-heading"><h2 id="figTitle">Key figures</h2><span>${escape(metrics[0].asOf.split("·")[0])}</span></div>
      ${chart ? `<figure class="fig-chart">
        <figcaption><span class="fig-chart-title">${escape(chart.title)}</span>
        <span class="fig-legend">${chart.series.map(id => `<span><i style="background:${colourOf(id)}"></i>${escape(byId[id].short || byId[id].label)}</span>`).join("")}</span></figcaption>
        <div class="fig-plot" tabindex="0" role="img" aria-label="${escape(chart.title)}. ${escape(chart.caption || "")}"><div class="fig-tip" hidden></div></div>
        <p class="fig-chart-caption">${escape(chart.caption || "")} ${storyLink(chart.story)}</p>
        <details class="fig-table"><summary>Show the data</summary><table><thead><tr><th scope="col">Took effect</th>${chart.series.map(id => `<th scope="col">${escape(byId[id].short)}</th>`).join("")}</tr></thead><tbody>${
          [...new Set(chart.series.flatMap(id => byId[id].series.points.map(p => p[0])))].sort().map(d => `<tr><td>${dayFmt.format(new Date(toTime(d)))}</td>${chart.series.map(id => `<td>${pct(valueAt(byId[id].series.points, toTime(d)))}</td>`).join("")}</tr>`).join("")
        }</tbody></table><p>${chart.series.map(id => `${escape(byId[id].short)}: ${escape(byId[id].series.note)}`).join(". ")}.</p></details>
      </figure>` : ""}
      <div class="fig-tiles">${metrics.map(m => `<article class="fig-tile">
        <p class="figure-label">${escape(m.label)}</p>
        <strong class="figure-value">${escape(m.value)}</strong>
        <p class="figure-change">${escape(m.change)}</p>
        ${m.series?.points?.length ? sparkline(m.series, colourOf(m.id)) : m.gauge ? gauge(m.gauge) : ""}
        <p class="figure-source">${escape(m.asOf)} · <a href="${safeSource(m.url)}" target="_blank" rel="noopener noreferrer">${escape(m.source)}</a></p>
        ${storyLink(m.story)}
      </article>`).join("")}</div>
    </section>`;
    if (chart) this.drawChart(chart.series.map(id => ({id, name: byId[id].short || byId[id].label, tag: byId[id].tag, colour: colourOf(id), ...byId[id].series})));
  }

  drawChart(series) {
    const plot = this.querySelector(".fig-plot"), tip = plot.querySelector(".fig-tip");
    const t0 = Math.min(...series.map(s => toTime(s.points[0][0]))), t1 = Math.max(...series.map(s => toTime(s.until || s.points.at(-1)[0])));
    const all = series.flatMap(s => s.points.map(p => p[1]));
    const lo = Math.floor(Math.min(...all) * 2) / 2 - .25, hi = Math.ceil(Math.max(...all) * 2) / 2 + .25;
    const changes = [...new Set(series.flatMap(s => s.points.map(p => toTime(p[0]))))].sort((a, b) => a - b);
    let geometry, animated = false;
    const render = () => {
      const W = Math.max(280, plot.clientWidth), narrow = W < 520, H = narrow ? 220 : 270;
      const m = {l: 34, r: narrow ? 64 : 96, t: 14, b: 26};
      const x = t => m.l + (t - t0) / (t1 - t0) * (W - m.l - m.r), y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
      geometry = {x, y, W, H, m};
      const grid = [];
      for (let v = Math.ceil(lo * 2) / 2; v <= hi; v += .5) grid.push(`<line x1="${m.l}" x2="${W - m.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="${m.l - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v.toFixed(1)}</text>`);
      const ticks = [];
      for (let d = new Date(t0); d.getTime() <= t1; d.setUTCMonth(d.getUTCMonth() + (narrow ? 6 : 3))) {
        const label = d.getUTCMonth() === 0 ? String(d.getUTCFullYear()) : monthFmt.format(d).split(" ")[0];
        ticks.push(`<text x="${x(d.getTime()).toFixed(1)}" y="${H - 6}" text-anchor="middle">${label}</text>`);
      }
      // The gap between the two series, shaded by whichever is higher.
      let gap = "";
      if (series.length === 2) {
        const edges = [...changes, t1];
        for (let i = 0; i < edges.length - 1; i++) {
          const a = valueAt(series[0].points, edges[i]), b = valueAt(series[1].points, edges[i]);
          if (a == null || b == null || a === b) continue;
          gap += `<rect x="${x(edges[i]).toFixed(1)}" width="${(x(edges[i + 1]) - x(edges[i])).toFixed(1)}" y="${y(Math.max(a, b)).toFixed(1)}" height="${(y(Math.min(a, b)) - y(Math.max(a, b))).toFixed(1)}" fill="${a > b ? series[0].colour : series[1].colour}" opacity=".13"/>`;
        }
      }
      // End labels, nudged apart so they never collide.
      const ends = series.map(s => ({s, v: valueAt(s.points, t1), yy: y(valueAt(s.points, t1))})).sort((a, b) => a.yy - b.yy);
      for (let i = 1; i < ends.length; i++) if (ends[i].yy - ends[i - 1].yy < 30) ends[i].yy = ends[i - 1].yy + 30;
      plot.querySelector("svg")?.remove();
      plot.insertAdjacentHTML("afterbegin", `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <g class="fig-grid">${grid.join("")}</g><g class="fig-ticks">${ticks.join("")}</g>${gap}
        ${series.map(s => `<path d="${stepPath(s.points, s.until, x, y)}" class="fig-glow" fill="none" stroke="${s.colour}" stroke-width="9" stroke-opacity=".16"/><path d="${stepPath(s.points, s.until, x, y)}" class="fig-line" fill="none" stroke="${s.colour}" stroke-width="2.4"/>`).join("")}
        ${ends.map(e => `<circle cx="${x(t1).toFixed(1)}" cy="${y(e.v).toFixed(1)}" r="5" fill="${e.s.colour}" stroke="#0f262b" stroke-width="2"/><text class="fig-end" x="${(x(t1) + 10).toFixed(1)}" y="${(e.yy - 3).toFixed(1)}">${pct(e.v)}</text><text class="fig-end-name" x="${(x(t1) + 10).toFixed(1)}" y="${(e.yy + 11).toFixed(1)}">${escape(narrow ? e.s.tag || e.s.name : e.s.name)}</text>`).join("")}
        <g class="fig-cross" visibility="hidden"><line y1="${m.t}" y2="${H - m.b}"/>${series.map(s => `<circle r="5" fill="${s.colour}" stroke="#0f262b" stroke-width="2"/>`).join("")}</g>
      </svg>`);
      if (!reduceMotion() && !animated) plot.querySelectorAll(".fig-line").forEach(path => {
        const len = path.getTotalLength();
        animated = true;
        path.animate([{strokeDasharray: `${len}`, strokeDashoffset: `${len}`}, {strokeDasharray: `${len}`, strokeDashoffset: "0"}], {duration: 1400, easing: "cubic-bezier(.3,.7,.2,1)"});
      });
    };
    const show = t => {
      const {x, y, W, m} = geometry, cross = plot.querySelector(".fig-cross");
      t = Math.max(t0, Math.min(t1, t));
      const xx = x(t);
      cross.setAttribute("visibility", "visible");
      cross.querySelector("line").setAttribute("x1", xx); cross.querySelector("line").setAttribute("x2", xx);
      const vals = series.map(s => valueAt(s.points, t));
      [...cross.querySelectorAll("circle")].forEach((c, i) => { c.setAttribute("cx", xx); c.setAttribute("cy", y(vals[i] ?? lo)); });
      tip.hidden = false;
      tip.innerHTML = `<b>${dayFmt.format(new Date(t))}</b>${series.map((s, i) => `<span><i style="background:${s.colour}"></i>${escape(s.name)} <b>${pct(vals[i])}</b></span>`).join("")}${vals.length === 2 && vals.every(v => v != null) ? `<span class="fig-tip-gap">Gap ${Math.abs(vals[0] - vals[1]).toFixed(2)} pts</span>` : ""}`;
      const left = Math.min(Math.max(xx + 14, m.l), W - m.r - tip.offsetWidth + 60);
      tip.style.left = (xx > W * .55 ? xx - tip.offsetWidth - 14 : left) + "px";
    };
    const hide = () => { tip.hidden = true; plot.querySelector(".fig-cross")?.setAttribute("visibility", "hidden"); };
    plot.addEventListener("pointermove", e => {
      const {m, W} = geometry, rect = plot.getBoundingClientRect(), px = e.clientX - rect.left;
      show(t0 + (px - m.l) / (W - m.l - m.r) * (t1 - t0));
    });
    plot.addEventListener("pointerleave", hide);
    let key = changes.length - 1;
    plot.addEventListener("keydown", e => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      key = e.key === "Home" ? 0 : e.key === "End" ? changes.length - 1 : Math.max(0, Math.min(changes.length - 1, key + (e.key === "ArrowRight" ? 1 : -1)));
      show(changes[key] + 86400000);
    });
    plot.addEventListener("blur", hide);
    render();
    let width = plot.clientWidth;
    this.observer = new ResizeObserver(() => { if (Math.abs(plot.clientWidth - width) > 4) { width = plot.clientWidth; render(); } });
    this.observer.observe(plot);
  }
}
if (!customElements.get("edition-figures")) customElements.define("edition-figures", EditionFigures);

// ---------- FRAMEWORKS ----------
const lensState = {position: {}};
export function showFrameworks(view, stories, edition, defs, storyId, lensId) {
  view.dataset.newsView = "frameworks";
  if (!stories.length || !defs.length) {
    view.innerHTML = '<section class="desk-work"><p class="news-eyebrow">Frameworks</p><h1>Explore a story</h1><p>Framework readings will appear here when stories are selected for the desk.</p></section>';
    addTabs(view, "frameworks");
    return;
  }
  const story = stories.find(s => s.id === storyId) || stories[0];
  const def = defs.find(d => d.id === lensId) || defs[0];
  const entry = readingFor(story, def.id);
  const base = route(story.id);
  document.title = def.name + " · " + story.title + " · Oddly Enough";
  const missing = defs.filter(d => coverage(story, d).written < d.positions.length);
  if (missing.length) console.warn(`[frameworks] "${story.id}" is missing readings for: ${missing.map(d => d.id).join(", ")}. See editorial/frameworks.md.`);
  const memoryKey = story.id + "/" + def.id;
  const focusIndex = def.positions.findIndex(p => p.key === entry?.focus);
  const start = lensState.position[memoryKey] ?? Math.max(0, focusIndex);
  view.innerHTML = `<section class="desk-work frameworks-page">
    <header class="fw-head"><p class="news-eyebrow">Frameworks · Cedent ${escape(edition.no)} · ${escape(edition.date)}</p><h1>Read one story through eight lenses</h1></header>
    <nav class="fw-stories" aria-label="Stories">${stories.map((s, i) => `<a href="${route(s.id)}/${def.id}"${s.id === story.id ? ' aria-current="page"' : ""}><span class="fw-story-no">${String(i + 1).padStart(2, "0")}</span><strong>${escape(s.title)}</strong><span>${escape(s.summary)}</span></a>`).join("")}</nav>
    <nav class="fw-lenses" aria-label="Frameworks">${defs.map(d => {
      const c = coverage(story, d);
      return `<a href="${base}/${d.id}"${d.id === def.id ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${glyphs[d.id] || ""}</svg><strong>${escape(d.name)}</strong><span>${escape(d.subtitle)}</span>${c.written < c.total ? `<em class="fw-gap" title="${c.total - c.written} readings not written">${c.written}/${c.total}</em>` : ""}</a>`;
    }).join("")}</nav>
    <section class="lens-stage" data-shape="${def.id}" aria-labelledby="lensTitle">
      <div class="lens-object">${objectHTML(def, entry)}</div>
      <div class="lens-copy">
        <p class="news-eyebrow">${escape(def.name)} · ${escape(def.subtitle)}</p>
        <h2 id="lensTitle">${escape(entry?.summary || def.blurb)}</h2>
        ${entry ? "" : `<p class="fw-missing" role="note">The ${escape(def.name)} reading for this story hasn’t been written yet, so you’re seeing the guiding questions.</p>`}
        <div class="lens-points" role="group" aria-label="${escape(def.subtitle)}">${def.positions.map((p, i) => `<button type="button" data-point="${i}" aria-pressed="${i === start}">${escape(p.key)}</button>`).join("")}</div>
        <div class="lens-reading" aria-live="polite"></div>
        <p class="fw-source"><a href="${story.href}">Read the source story in Cedent ↗</a></p>
      </div>
    </section></section>`;
  addTabs(view, "frameworks");
  const stage = view.querySelector(".lens-stage");
  const select = index => {
    const position = def.positions[index];
    lensState.position[memoryKey] = index;
    stage.querySelectorAll(".lens-points [data-point]").forEach(el => el.setAttribute("aria-pressed", String(Number(el.dataset.point) === index)));
    stage.querySelectorAll(".fo-part").forEach(el => el.classList.toggle("is-on", Number(el.dataset.point) === index));
    const turn = stage.querySelector(`.fo-part[data-point="${index}"][data-turn]`);
    if (turn) stage.style.setProperty("--turn", turn.dataset.turn + "deg");
    const readout = stage.querySelector("[data-readout]");
    if (readout) readout.textContent = position.key;
    const copy = entry?.positions?.[position.key];
    stage.querySelector(".lens-reading").innerHTML = copy?.length ?
      `<h3>${escape(position.key)}</h3>${copy.map(p => `<p>${escape(p)}</p>`).join("")}` :
      `<h3>${escape(position.key)}</h3><p class="fw-question">${escape(position.question)}</p><p class="fw-missing">No reading written for this position yet.</p>`;
  };
  stage.addEventListener("click", event => {
    const part = event.target.closest("[data-point]");
    if (part && stage.contains(part)) select(Number(part.dataset.point));
  });
  stage.querySelector(".lens-points").addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const buttons = [...stage.querySelectorAll(".lens-points button")];
    const i = buttons.indexOf(document.activeElement);
    if (i < 0) return;
    const next = (i + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next].focus(); select(next);
  });
  select(start);
}

export function showPeeved(view, issues, id) {
  view.dataset.newsView = "peeved";
  document.title = "PEEVED · Oddly Enough";
  const issue = issues.find(i => i.id === id) || issues[0];
  view.innerHTML = `<section class="desk-work peeved-shelf"><header><p class="news-eyebrow">Football &amp; punditry</p><h1>PEEVED</h1></header>${issue ? `<nav class="lens-selector" aria-label="PEEVED issues">${issues.map(i => `<a href="#news/peeved/${encodeURIComponent(i.id)}"${i.id===issue.id?' aria-current="page"':''}>${escape(i.title)}</a>`).join("")}</nav><h2>${escape(issue.title)}</h2><p>${escape(issue.date)}</p>${(issue.columns||[]).map(c => `<article><h3>${escape(c.title)}</h3>${(c.paragraphs||[]).map(p => `<p>${escape(p)}</p>`).join("")}${c.replay ? `<details><summary>Show the replay</summary><p>${escape(c.replay)}</p>${safeSource(c.url) ? `<a href="${safeSource(c.url)}" rel="noopener noreferrer" target="_blank">Match report ↗</a>` : ""}</details>` : ""}</article>`).join("")}` : "<p>The first public edition is in preparation.</p>"} </section>`;
  addTabs(view, "peeved");
}

const sydneyTime = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney", dateStyle: "medium", timeStyle: "short",
});
export function showInterim(view, feed, selected, currentEdition) {
  const updates = [...(feed.updates || [])]
    .filter(item => item.id && item.headline && Number.isFinite(Date.parse(item.publishedAt)))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  const entry = updates.find(item => item.id === selected);
  const visible = entry ? [entry] : updates;
  view.dataset.newsView = "interim";
  document.title = (entry ? entry.headline + " · " : "") + "Interim · Oddly Enough";
  const external = s => safeSource(s.url) ? `<a href="${safeSource(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.label || s.source)}</a>` : "";
  view.innerHTML = `<section class="desk-work interim-page">
    <header><p class="news-eyebrow">Intraday updates · Sydney time</p><h1>Interim</h1></header>
    ${selected ? '<a href="#news/interim">All updates</a>' : ""}
    ${selected && !entry ? "<p>This update is unavailable.</p>" : ""}
    ${visible.length ? visible.map(u => `<article class="wire-item"><time datetime="${escape(u.publishedAt)}">${escape(sydneyTime.format(new Date(u.publishedAt)))} · Sydney</time>
      <h2><a href="#news/interim/${encodeURIComponent(u.id)}">${escape(u.headline)}</a></h2><p>${escape(u.change)}</p>
      ${u.metrics?.length ? `<dl class="wire-figures">${u.metrics.map(m => `<div><dt>${escape(m.label)}</dt><dd><strong>${escape(m.value)}</strong><small>${escape(m.context)} · ${external(m)}</small></dd></div>`).join("")}</dl>` : ""}
      ${(u.frameworks || []).map(f => `<details><summary>${escape(f.name)}</summary><p>${escape(f.reading)}</p></details>`).join("")}
      ${u.sources?.length ? `<p class="wire-sources">Sources · ${u.sources.map(external).join(" · ")}</p>` : ""}
      ${/^#news\/cedent\/[\w-]+(?:\/\d+(?:\/block-\d+)?)?$/.test(u.related?.href || "") ? `<a href="${escape(u.related.href)}">From Cedent · ${escape(u.related.title)} ↗</a>` : ""}
    </article>`).join("") : `<p>No intraday updates have been published yet.</p>${currentEdition ? `<a href="#news/cedent/${encodeURIComponent(currentEdition.id)}">Read the morning edition ↗</a>` : ""}`}
  </section>`;
  addTabs(view, "interim");
}
