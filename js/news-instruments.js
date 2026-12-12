// Dated desk figures, the news tabs and the FRAMEWORKS page.
// Framework definitions live in data/news/frameworks.json; each story's readings live in
// data/news/desk.json under stories[].frameworks. The spec is editorial/frameworks.md.
import {objectHTML, glyphs, emblem, rayInk, flameMark} from "./framework-objects.js?v=250f546ecd";
import {phoneHead, phoneTitle, phoneObject, phoneReading, phoneHeading, phoneSync, fitMark, editionMenu} from "./phone-frameworks.js?v=456003d70c";

// The stylesheet travels with this script, so a cached index.html can never pair
// new markup with an old news.css. Bump NEWS_CSS with every news.css change.
const NEWS_CSS = "./news.css?v=f3068c6e3f";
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
// Interim updates show on the dashboard ("Since the paper"); #news/interim still opens the full feed.
const TABS = [
  ["dashboard", "#news", "Dashboard", "Headlines & key figures"],
  ["frameworks", "#news/frameworks", "Frameworks", "Eight lenses on a story"],
];
// The Cedent belongs under Dashboard. If you were reading it before opening Frameworks, the Dashboard
// tab takes you back to the story and line you had reached (the Cedent page keeps that place up to date).
export function newsTabs(current) {
  let back = "";
  try { back = current === "frameworks" && sessionStorage.getItem("news-last") === "cedent" ? sessionStorage.getItem("news-cedent-href") || "" : ""; } catch {}
  if (!/^#news\/cedent\/[\w-]+(\/\d+(\/block-\d+)?)?$/.test(back)) back = "";
  return `<nav class="news-tabs" aria-label="News sections"><div class="news-tabs-track">${TABS.map(([id, href, name, sub]) => {
    const here = id === current || (id === "dashboard" && current === "cedent");
    const link = id === "dashboard" && back ? back : href;
    const note = id === "dashboard" && back ? "Back to your place in Cedent" : sub;
    return `<a href="${link}"${here ? ' aria-current="page"' : ""}><strong>${name}</strong><span>${note}</span></a>`;
  }).join("")}</div></nav>`;
}
export function addTabs(view, current) {
  try { if (current === "dashboard" || current === "cedent") sessionStorage.setItem("news-last", current); } catch {}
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
const SERIES_COLOURS = ["var(--chart-primary)", "var(--chart-secondary)"];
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
  return `<svg class="fig-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${colour}" stop-opacity=".17"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></linearGradient></defs>
    <path d="${line}V${H}H${x(t0).toFixed(1)}Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${colour}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    <circle cx="${x(t1).toFixed(1)}" cy="${y(last).toFixed(1)}" r="3.5" fill="${colour}" stroke="var(--chart-paper)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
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
    const colourOf = id => SERIES_COLOURS[chart?.series.indexOf(id)] || "var(--chart-primary)";
    const storyLink = id => { const story = stories.find(s => s.id === id); return story ? `<a class="fig-story" href="${story.href}">Read the story ↗</a>` : ""; };
    // A figure can name the lens that explains it, e.g. oil prices through Signal, rates through Macro.
    const LENS_NAMES = {spectrum: "Spectrum", prism: "Prism", ethos: "Ethos", signal: "Signal", macro: "Macro", geopol: "Geopol", game: "Game", behav: "Behav"};
    const lensLink = item => item?.story && LENS_NAMES[item.lens] && stories.some(s => s.id === item.story) ? `<a class="fig-lens" href="${route(item.story)}/${item.lens}">See it through ${LENS_NAMES[item.lens]} →</a>` : "";
    this.innerHTML = `<section class="figure-board" aria-labelledby="figTitle">
      <div class="figure-heading"><h2 id="figTitle">Key figures</h2><span>${escape(metrics[0].asOf.split("·")[0])}</span></div>
      ${chart ? `<figure class="fig-chart">
        <figcaption><span class="fig-chart-title">${escape(chart.title)}</span>
        <span class="fig-legend">${chart.series.map(id => `<span><i style="background:${colourOf(id)}"></i>${escape(byId[id].short || byId[id].label)}</span>`).join("")}</span></figcaption>
        <div class="fig-plot" tabindex="0" role="img" aria-label="${escape(chart.title)}. ${escape(chart.caption || "")}"><div class="fig-tip" hidden></div></div>
        <p class="fig-chart-caption">${escape(chart.caption || "")} ${storyLink(chart.story)} ${lensLink(chart)}</p>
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
        <p class="fig-links">${storyLink(m.story)} ${lensLink(m)}</p>
      </article>`).join("")}</div>
      <button type="button" class="fig-settings" data-open-chart-settings>Chart colours</button>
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
          gap += `<rect x="${x(edges[i]).toFixed(1)}" width="${(x(edges[i + 1]) - x(edges[i])).toFixed(1)}" y="${y(Math.max(a, b)).toFixed(1)}" height="${(y(Math.min(a, b)) - y(Math.max(a, b))).toFixed(1)}" fill="${a > b ? series[0].colour : series[1].colour}" opacity=".075"/>`;
        }
      }
      // End labels, nudged apart so they never collide.
      const ends = series.map(s => ({s, v: valueAt(s.points, t1), yy: y(valueAt(s.points, t1))})).sort((a, b) => a.yy - b.yy);
      for (let i = 1; i < ends.length; i++) if (ends[i].yy - ends[i - 1].yy < 30) ends[i].yy = ends[i - 1].yy + 30;
      plot.querySelector("svg")?.remove();
      plot.insertAdjacentHTML("afterbegin", `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <g class="fig-grid">${grid.join("")}</g><g class="fig-ticks">${ticks.join("")}</g>${gap}
        ${series.map(s => `<path d="${stepPath(s.points, s.until, x, y)}" class="fig-line" stroke-dasharray="${s === series[1] ? '6 3' : 'none'}" fill="none" stroke="${s.colour}" stroke-width="2.4"/>`).join("")}
        ${ends.map(e => `<circle cx="${x(t1).toFixed(1)}" cy="${y(e.v).toFixed(1)}" r="5" fill="${e.s.colour}" stroke="var(--chart-paper)" stroke-width="2"/><text class="fig-end" x="${(x(t1) + 10).toFixed(1)}" y="${(e.yy - 3).toFixed(1)}">${pct(e.v)}</text><text class="fig-end-name" x="${(x(t1) + 10).toFixed(1)}" y="${(e.yy + 11).toFixed(1)}">${escape(narrow ? e.s.tag || e.s.name : e.s.name)}</text>`).join("")}
        <g class="fig-cross" visibility="hidden"><line y1="${m.t}" y2="${H - m.b}"/>${series.map(s => `<circle r="5" fill="${s.colour}" stroke="var(--chart-paper)" stroke-width="2"/>`).join("")}</g>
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
// Lens and story changes re-render in place (no hash navigation), so the reader
// keeps their place on the page. The address is kept current with replaceState.
const lensState = {position: {}};
const FIT = {
  blazing: ["Blazing", "Goes straight to the heart of this story"],
  smouldering: ["Smouldering", "Useful, but secondary here"],
  frosted: ["Frosted", "A stretch for this story"],
};
const fitIcon = level => ({
  blazing: `<svg class="fit-icon fit-blazing" viewBox="0 0 24 24" aria-hidden="true">${flameMark}</svg>`,
  smouldering: '<svg class="fit-icon fit-smouldering" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 18.5c1.3-3.6 4.2-5.6 7.5-5.6s6.2 2 7.5 5.6Z"/><path class="fit-core" d="M9.4 15.9c.9-.9 1.7-1.3 2.6-1.3s1.7.4 2.6 1.3"/><path class="fit-wisp" d="M10.5 11c-1.4-1.5.6-2.6-.4-4.4M14 10.6c-1-1.3.7-2.3-.1-3.8"/><path d="M3 20.5h18"/></svg>',
  frosted: '<svg class="fit-icon fit-frosted" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/><path d="M9.6 3.9 12 6.2l2.4-2.3M9.6 20.1l2.4-2.3 2.4 2.3M3.6 10.5l3.2-.9-.8-3.2M20.4 13.5l-3.2.9.8 3.2M6 17.6l.8-3.2-3.2-.9M18 6.4l-.8 3.2 3.2.9"/></svg>',
}[level] || "");
const fitRank = {blazing: 0, smouldering: 1, frosted: 2};
// One word for a story pill on phones: desk.json stories[].short, else the title's first word.
const shortName = s => s.short || String(s.title || s.id).replace(/^(The|A|An)\s+/i, "").split(/[\s,:’']+/)[0];

// Turns {{concept-id|shown text}} or {{concept-id}} into a marked, tappable concept.
function withConcepts(text, concepts, used) {
  return escape(text).replace(/\{\{([a-z0-9-]+)(?:\|([^}]+))?\}\}/g, (match, id, shown) => {
    const c = concepts[id];
    if (!c) return shown || id;
    used.add(id);
    return `<span role="button" tabindex="0" class="concept" data-concept="${id}" aria-expanded="false">${shown || escape(c.name)}<sup aria-hidden="true">◆</sup></span>`;
  });
}
const conceptOrigin = c => [c.who, c.work ? `<i>${escape(c.work)}</i>` : "", c.year].filter(Boolean).map(v => typeof v === "string" && v.startsWith("<i>") ? v : escape(v)).join(", ");

// The position that matters most on this story: Prism's focus, the heaviest
// Ethos corner, or the strongest bias. Its pill gets a live flame.
function sharpestKey(def, entry) {
  if (!entry) return null;
  if (entry.focus) return entry.focus;
  const scores = entry.weights || entry.strength;
  if (!scores) return null;
  const [key] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0] || [];
  return key ?? null;
}

// Decorative weather for the illustration panel, keyed to the lens's fit.
function weather(level) {
  if (level === "frosted") return `<div class="wx" aria-hidden="true"><span class="wx-icicles"></span>${Array.from({length: 14}, (_, i) => `<i class="flake" style="--x:${(i * 37) % 100}%;--d:${6 + (i * 7) % 6}s;--delay:-${(i * 13) % 9}s;--s:${.6 + (i % 4) * .2}"></i>`).join("")}</div>`;
  if (level === "blazing") return `<div class="wx" aria-hidden="true">${Array.from({length: 9}, (_, i) => `<i class="ember" style="--x:${8 + (i * 29) % 86}%;--d:${3.2 + (i * 5) % 4 * .6}s;--delay:-${(i * 7) % 5}s"></i>`).join("")}</div>`;
  if (level === "smouldering") return `<div class="wx" aria-hidden="true"><svg class="smoke" viewBox="0 0 60 120"><path d="M30 118c-10-14 10-22 0-38s10-24 0-40-6-22 2-36"/></svg><svg class="smoke smoke-2" viewBox="0 0 60 120"><path d="M30 118c-10-14 10-22 0-38s10-24 0-40-6-22 2-36"/></svg></div>`;
  return "";
}

export function showFrameworks(view, stories, edition, defs, storyId, lensId, concepts = {}, editionList = [], current = edition?.id) {
  view.dataset.newsView = "frameworks";
  const editions = editionMenu(editionList, current);
  if (!stories.length || !defs.length) {
    view.innerHTML = `<section class="desk-work frameworks-page"><div class="pf-head">${editions}</div><p class="news-eyebrow">Frameworks</p><h1>Explore a story</h1><p>Framework readings will appear here when stories are selected for the desk.</p></section>`;
    addTabs(view, "frameworks");
    return;
  }
  const bestLens = story => [...defs].sort((a, b) =>
    (fitRank[readingFor(story, a.id)?.fit?.level] ?? 1) - (fitRank[readingFor(story, b.id)?.fit?.level] ?? 1))[0];
  let story = stories.find(s => s.id === storyId) || stories[0];
  let def = defs.find(d => d.id === lensId) || bestLens(story);

  // The short version first: the story in a line, the verdict, and the lenses worth opening.
  const verdictStrip = (s, here) => {
    const tl = s.tldr, fitOf = id => readingFor(s, id)?.fit?.level;
    const hot = defs.filter(d => fitOf(d.id) === "blazing");
    return `<section class="fw-verdict" aria-label="The short version">
      <div class="fw-verdict-art" data-art-slot="fw-verdict-${escape(s.id)}" data-art-size="480x320" data-art-brief="Small engraved vignette for this story, in the Cedent etching style; see editorial/art-slots.md" aria-hidden="true"></div>
      <div class="fw-verdict-text"><p class="news-eyebrow">The short version</p>
      <p class="fw-verdict-line">${escape(tl.line)}</p>
      ${tl.verdict ? `<p class="fw-verdict-call">${escape(tl.verdict)}</p>` : ""}
      ${hot.length ? `<p class="fw-verdict-start"><span>Start with</span> ${hot.map(d => `<a href="${route(s.id)}/${d.id}" data-lens="${d.id}"${d.id === here.id ? ' aria-current="true"' : ""}>${fitIcon("blazing")}${escape(d.name)}</a>`).join("")}<button type="button" class="tldr-bolt" data-tldr="${escape(s.id)}">⚡ Every lens in brief</button></p>` : ""}</div>
    </section>`;
  };

  const draw = () => {
    const entry = readingFor(story, def.id);
    document.title = def.name + " · " + story.title + " · Oddly Enough";
    history.replaceState(history.state, "", route(story.id) + "/" + def.id);
    const missing = defs.filter(d => coverage(story, d).written < d.positions.length);
    if (missing.length) console.warn(`[frameworks] "${story.id}" is missing readings for: ${missing.map(d => d.id).join(", ")}. See editorial/frameworks.md.`);
    const memoryKey = story.id + "/" + def.id;
    const focusIndex = def.positions.findIndex(p => p.key === entry?.focus);
    const start = lensState.position[memoryKey] ?? Math.max(0, focusIndex);
    const fit = entry?.fit;
    const sharp = sharpestKey(def, entry);
    // Phones flame every thinker the takeaway names, and cross swords where two of them are sparring partners.
    const hot = new Set(def.id === "prism" ? def.positions.map(p => p.key).filter(k => k === sharp || new RegExp(`\\b${k}\\b`).test(entry?.takeaway || "")) : []);
    const clash = new Set([...hot].filter(k => hot.has(entry?.cards?.[k]?.spar)));
    const marks = key => (hot.has(key) && key !== sharp && !clash.has(key) ? `<span class="pill-hot">${fitIcon("blazing")}</span>` : "") + (clash.has(key) ? '<span class="pill-clash" title="Competing views" aria-label="competing views">⚔️</span>' : "");
    const info = def.how ? `<details class="fw-info"><summary aria-label="How the ${escape(def.name)} lens works"><span aria-hidden="true">i</span></summary><div><p class="fw-info-steps-title"><b>Using Frameworks</b></p><ol class="fw-info-steps"><li><b>Pick a story</b> from Story ▾. Brief gives every lens in short.</li><li><b>Pick a lens.</b> The best fits come first; All lenses ▾ lists all eight.</li><li><b>Tap a thinker or position</b> on the picture to read their take. Read the deep read opens the full version.</li></ol><p><b>How it works.</b> ${escape(def.how)}</p><p><b>What it’s for.</b> ${escape(def.use)}</p><p class="fw-info-fit">${fitIcon("blazing")} Blazing, ${fitIcon("smouldering")} smouldering and ${fitIcon("frosted")} frosted mark how well each lens fits this story. ◆ marks a concept: tap it for where the idea comes from.</p></div></details>` : "";
    const lensLevel = id => readingFor(story, id)?.fit?.level;
    const ordered = [...defs].sort((a, b) => (fitRank[lensLevel(a.id)] ?? 1) - (fitRank[lensLevel(b.id)] ?? 1));
    const phoneInstrument = phoneObject(def, entry);
    view.innerHTML = `<section class="desk-work frameworks-page">
      ${phoneHead({story, stories, def, ordered, level: lensLevel, short: shortName, route, editions})}
      <div class="fw-bar">
        <nav class="fw-stories" aria-label="Stories">${stories.map(s => `<span class="fw-story-chip${s.id === story.id ? " is-current" : ""}"><a href="${route(s.id)}/${def.id}" data-story="${escape(s.id)}" title="${escape(s.title)}"${s.id === story.id ? ' aria-current="page"' : ""}><span class="fw-story-full">${escape(s.title)}</span><span class="fw-story-short" aria-hidden="true">${escape(shortName(s))}</span></a>${s.tldr ? `<button type="button" class="tldr-bolt" data-tldr="${escape(s.id)}" aria-label="TL;DR: ${escape(s.title)}" title="TL;DR">⚡</button>` : ""}</span>`).join("")}</nav>
        <details class="fw-story-more"><summary aria-label="All stories"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></summary><div>${stories.map(s => `<a href="${route(s.id)}/${def.id}" data-story="${escape(s.id)}"${s.id === story.id ? ' aria-current="page"' : ""}><b>${escape(shortName(s))}</b> ${escape(s.title)}</a>`).join("")}</div></details>
        <div class="fw-lens-row"><nav class="fw-lenses" aria-label="Frameworks">${defs.map(d => {
          const e = readingFor(story, d.id), c = coverage(story, d), level = e?.fit?.level;
          return `<a href="${route(story.id)}/${d.id}" data-lens="${d.id}"${d.id === def.id ? ' aria-current="page"' : ""}${level ? ` class="lens-${level}" title="${escape(FIT[level]?.[0] || "")}: ${escape(e.fit.reason || "")}"` : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${glyphs[d.id] || ""}</svg><strong>${escape(d.name)}</strong>${level ? fitIcon(level) : ""}${level === "frosted" ? '<span class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>' : ""}${c.written < c.total ? `<em class="fw-gap" title="${c.total - c.written} readings not written">${c.written}/${c.total}</em>` : ""}</a>`;
        }).join("")}</nav>${story.tldr ? `<button type="button" class="tldr-bolt fw-lens-more" data-tldr="${escape(story.id)}" aria-label="Every lens in brief"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button>` : ""}</div>
        <p class="fw-legend"><span>${fitIcon("blazing")}<b>Blazing</b> goes to the heart of the story</span> <span>${fitIcon("smouldering")}<b>Smouldering</b> useful but secondary</span> <span>${fitIcon("frosted")}<b>Frosted</b> a stretch</span></p>
      </div>
      ${story.tldr ? verdictStrip(story, def) : ""}
      <section class="lens-stage${phoneInstrument ? " has-pi" : ""}" data-shape="${def.id}" aria-labelledby="lensTitle">
        ${phoneTitle(def, info.replace('class="fw-info"', 'class="fw-info pf-info"').replace(/<p class="fw-info-fit">[\s\S]*?<\/p>/, `<p class="fw-info-fit">${fitMark("blazing")} Blazing, ${fitMark("smouldering")} smouldering and ${fitMark("frosted")} frosted mark how well each lens fits this story. ◆ after a word marks a concept: tap it for where the idea comes from.</p>`))}
        ${phoneInstrument ? `<div class="pi-wrap">${phoneInstrument}</div>` : ""}
        <div class="pf-reading" aria-live="polite"></div>
        <div class="lens-left">
          <div class="lens-object${fit ? ` wx-${escape(fit.level)}` : ""}">${weather(fit?.level)}${objectHTML(def, entry)}</div>
          ${["ethos", "macro", "game", "behav", "geopol", "signal"].includes(def.id) ? '<p class="fw-calibration">Diagram values are the desk’s editorial judgement, not measurements.</p>' : ""}
          <p class="lens-summary">${escape(entry?.summary || def.blurb)}</p>
          ${fit ? `<p class="lens-fit fit-${escape(fit.level)}">${fitIcon(fit.level)}<span><b>${escape(FIT[fit.level]?.[0] || fit.level)}</b> · ${escape(fit.reason)}</span></p>` : ""}
        </div>
        <div class="lens-copy">
          <div class="fw-eyebrow-row"><p class="news-eyebrow">${escape(def.name)} · ${escape(def.subtitle)}</p>${info}</div>
          <h2 id="lensTitle" class="fw-story-title">${escape(story.title)}${story.tldr ? ` <button type="button" class="tldr-bolt tldr-bolt-title" data-tldr="${escape(story.id)}" aria-label="TL;DR: ${escape(story.title)}" title="TL;DR">⚡<span>TL;DR</span></button>` : ""}</h2>
          ${entry ? "" : `<p class="fw-missing" role="note">The ${escape(def.name)} reading for this story hasn’t been written yet, so you’re seeing the guiding questions.</p>`}
          <div class="lens-points" role="group" aria-label="${escape(def.subtitle)}">${def.positions.map((p, i) => `<button type="button" data-point="${i}" aria-pressed="${i === start}"${p.key === sharp ? ` class="is-sharp" title="Sharpest on this story"` : ""}>${p.key === sharp ? fitIcon("blazing") : ""}<span>${escape(p.key)}</span>${marks(p.key)}</button>`).join("")}${def.id === "prism" && entry?.takeaway ? '<button type="button" data-point="fusion" class="fw-fusion" aria-pressed="false" title="All seven thinkers at once"><span>Fusion</span></button>' : ""}</div>
          <div class="lens-reading" aria-live="polite"></div>
        </div>
      </section>
      <section class="fw-deep" aria-label="Deep read"></section>
    </section>`;
    addTabs(view, "frameworks");
    view.toggleAttribute("data-pf-deep", Boolean(lensState.pfDeep));
    const stage = view.querySelector(".lens-stage"), deep = view.querySelector(".fw-deep");
    stage.querySelectorAll(".fo-prism .fo-part, .fo-svg .fo-part").forEach(part => {
      const key = def.positions[Number(part.dataset.point)]?.key, label = part.querySelector(".fo-ray-label");
      if (label && (hot.has(key) || clash.has(key))) label.insertAdjacentHTML("beforeend", `<tspan class="fo-hot-mark"> ${clash.has(key) ? "⚔️" : "🔥"}</tspan>`);
    });
    stage.querySelectorAll(".pi-thinkers button[data-point]").forEach(button => {
      const key = def.positions[Number(button.dataset.point)]?.key;
      if (key && (hot.has(key) || clash.has(key))) button.insertAdjacentHTML("beforeend", clash.has(key) ? '<span class="pi-mark" title="Competing views" aria-label="competing views">⚔️</span>' : '<span class="pi-mark" aria-hidden="true">🔥</span>');
    });
    // Editions with short points (entry.rows): three numbered points, the concept they use,
    // a Deep Read of three more, then compare, meet, sources and the full paragraphs a tap away.
    const shortDate = edition?.dateISO ? new Date(edition.dateISO + "T12:00:00").toLocaleDateString("en-AU", {day: "numeric", month: "short", year: "numeric"}) : "";
    const chev = '<svg class="pf-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>';
    const rowsReading = (index, position, pr, facts) => {
      const h = phoneHeading(def, position, entry);
      const parody = def.id === "spectrum" && /^Far /.test(position.key);
      const c = pr.concept ? concepts[pr.concept] : null;
      const sparIndex = facts ? def.positions.findIndex(p => p.key === facts.spar) : -1;
      const other = sparIndex >= 0 ? sparIndex : (index + 1) % def.positions.length;
      const primer = position.primer;
      const sources = entry?.sources || [];
      const hasLong = Boolean(entry?.deep?.[position.key]?.length);
      return `<div class="fr">
        <header class="fr-head">${h.portrait ? `<img class="pf-portrait" src="${escape(h.portrait)}" alt="" width="104" height="104" loading="lazy">` : ""}<p class="pf-cat">${escape(h.cat)}</p><h3 class="pf-h">${escape(h.title)}${h.life ? ` <span>${escape(h.life)}</span>` : ""}</h3>${parody ? '<p class="fr-satire"><b>Invented satire</b> A made-up voice that shows how this end of the dial sneers. Not a real quote and not reporting.</p>' : ""}</header>
        <div class="fr-main">
          <ol class="fr-rows">${pr.read.map((text, i) => `<li><span class="fr-n" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><span class="fr-l">${escape(def.rows[i])}</span><p>${escape(text)}</p></li>`).join("")}</ol>
          ${c ? `<aside class="fr-concept" aria-label="Concept in this reading"><p class="fr-k">Concept in this reading</p><h4>${escape(c.name)}</h4><p>${escape(c.gist)}</p><p class="fr-origin">${conceptOrigin(c)}${safeSource(c.url) ? ` · <a href="${safeSource(c.url)}" target="_blank" rel="noopener noreferrer">Read ↗</a>` : ""}</p></aside>` : ""}
        </div>
        <div class="fr-side">
          <details class="fr-deep"${lensState.frDeep ? " open" : ""}><summary><span>Deep Read</span><span class="fr-count">${pr.deep.length} points</span>${chev}</summary><ol>${pr.deep.map((text, i) => `<li><span class="fr-l">${escape(def.rows[i + 3])}</span><p>${escape(text)}</p></li>`).join("")}</ol></details>
          <ul class="fr-links">
            <li><button type="button" class="fr-compare" data-point="${other}">Compare with ${escape(def.positions[other].key)} <span aria-hidden="true">→</span></button></li>
            ${primer?.read?.length ? `<li><details class="fr-more"><summary>Meet ${escape(position.full || position.key)}${chev}</summary><div>${primer.takeaway ? `<p class="fr-take">${escape(primer.takeaway)}</p>` : ""}<p>${escape(primer.read[0])}</p></div></details></li>` : ""}
            <li><details class="fr-more"><summary>Sources &amp; further reading${chev}</summary><ul><li><a href="${story.href}">Cedent ${escape(edition.no)}: ${escape(story.title)}</a></li>${sources.map(s => `<li>${safeSource(s.url) ? `<a href="${safeSource(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.label)}</a>` : escape(s.label)}${s.note ? ` <span>· ${escape(s.note)}</span>` : ""}</li>`).join("")}</ul></details></li>
            ${hasLong ? `<li><button type="button" class="pf-deep-link" data-label="the full reading" aria-expanded="${Boolean(lensState.pfDeep)}">${lensState.pfDeep ? "Hide" : "Read"} the full reading <span aria-hidden="true">→</span></button></li>` : ""}
          </ul>
        </div>
        <footer class="fr-foot"><span>Cedent · ${escape(edition.no)}${shortDate ? ` / ${escape(shortDate)}` : ""}</span><a href="${story.href}">Open story ↗</a></footer>
      </div>`;
    };
    const select = index => {
      const position = def.positions[index];
      lensState.position[memoryKey] = index;
      stage.querySelectorAll(".lens-points [data-point]").forEach(el => el.setAttribute("aria-pressed", String(Number(el.dataset.point) === index)));
      const row = stage.querySelector(".lens-points"), pill = row.querySelector(`[data-point="${index}"]`);
      if (pill && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, pill.offsetLeft - row.offsetLeft - (row.clientWidth - pill.offsetWidth) / 2);
      stage.querySelectorAll(".fo-part").forEach(el => el.classList.toggle("is-on", Number(el.dataset.point) === index));
      const turn = stage.querySelector(`.fo-part[data-point="${index}"][data-turn]`);
      if (turn) stage.style.setProperty("--turn", turn.dataset.turn + "deg");
      const readout = stage.querySelector("[data-readout]");
      if (readout) readout.textContent = position.key;
      const used = new Set();
      const take = entry?.positions?.[position.key];
      const card = position.school ? `<div class="thinker-card" style="--ray:${rayInk(index)}">${emblem(position.emblem)}<div><b>${escape(position.full || position.key)}</b> <span class="thinker-life">${escape(position.life || "")}</span><span class="thinker-school">${escape(position.school)}</span><span class="thinker-idea">${escape(position.idea)}</span>${position.quote ? `<blockquote class="thinker-quote">“${escape(position.quote)}”<cite>${escape(position.quoteSource || "")}</cite></blockquote>` : ""}</div></div>` : "";
      const facts = entry?.cards?.[position.key];
      const sparIndex = facts ? def.positions.findIndex(p => p.key === facts.spar) : -1;
      const factsHTML = facts ? `<dl class="thinker-facts">
        <div><dt>Verdict</dt><dd class="verdict-stamp">${escape(facts.verdict)}</dd></div>
        <div><dt>Watching next</dt><dd>${escape(facts.watch)}</dd></div>
        ${sparIndex >= 0 ? `<div><dt>Sparring partner</dt><dd><button type="button" class="spar-link" data-point="${sparIndex}" style="--ray:${rayInk(sparIndex)}">${escape(facts.spar)} →</button></dd></div>` : ""}
      </dl>` : "";
      const parody = def.id === "spectrum" && /^Far /.test(position.key);
      const parodyNote = parody ? `<p class="fw-parody"><b>Parody voice.</b> A derisive composite written to show how this end of the dial sneers. It is not a real quote and not reporting.</p>` : "";
      const paras = take?.length ? take.map(p => `<p>${withConcepts(p, concepts, used)}</p>`).join("") :
        `<p class="fw-question">${escape(position.question)}</p><p class="fw-missing">No reading written for this position yet.</p>`;
      stage.querySelector(".lens-reading").innerHTML = card + factsHTML + parodyNote + `<h3>${escape(position.key)}</h3>${paras}`;
      // Phones: category, title, the reading, then the deep read on request.
      const pr = def.rows?.length === 6 ? entry?.rows?.[position.key] : null;
      stage.querySelector(".pf-reading").innerHTML = pr?.read?.length ? rowsReading(index, position, pr, facts) :
        phoneReading({def, position, data: entry, body: paras, deepOpen: Boolean(lensState.pfDeep), deepLabel: entry?.deep?.[position.key]?.length ? "the deep read" : "the takeaway and sources"});
      phoneSync(stage, index, position.key);
      const long = entry?.deep?.[position.key];
      const sources = entry?.sources || [];
      deep.innerHTML = long?.length ? `<header><p class="news-eyebrow">Deep read · ${escape(def.name)}</p><h2>${escape(position.key)}</h2><p class="fw-deep-q">${escape(position.question)}</p></header>
        <details class="fw-deep-more"${lensState.deepOpen ? " open" : ""}><summary>Read the deep read <span>${long.length} paragraphs · about ${Math.max(1, Math.round(long.join(" ").split(/\s+/).length / 220))} min</span></summary>
        <div class="fw-deep-body">${long.map((p, i) => parody && i === long.length - 1 ? `<div class="fw-tell"><p class="news-eyebrow">The tell</p><p>${withConcepts(p, concepts, used)}</p></div>` : `<p>${withConcepts(p, concepts, used)}</p>`).join("")}</div></details>` :
        `<header><p class="news-eyebrow">Deep read · ${escape(def.name)}</p><h2>${escape(position.key)}</h2><p class="fw-deep-q">${escape(position.question)}</p></header><p class="fw-deep-soon">The long read for this position is still being written.</p>`;
      if (entry?.takeaway) deep.querySelector("header").insertAdjacentHTML("afterend", `<div class="fw-takeaway"><p class="news-eyebrow">The takeaway · ${escape(def.name)}</p><p>${withConcepts(entry.takeaway, concepts, used)}</p></div>`);
      if (used.size) deep.insertAdjacentHTML("beforeend", `<aside class="fw-concepts" aria-label="Concepts in this reading"><h3>Concepts in this reading</h3><dl>${[...used].map(id => {
        const c = concepts[id];
        return `<div id="concept-${id}"><dt>${escape(c.name)}</dt><dd>${escape(c.gist)}<span class="fw-origin">From ${conceptOrigin(c)}${safeSource(c.url) ? ` · <a href="${safeSource(c.url)}" target="_blank" rel="noopener noreferrer">Read ↗</a>` : ""}</span></dd></div>`;
      }).join("")}</dl></aside>`);
      deep.insertAdjacentHTML("beforeend", `<aside class="fw-sources"><h3>Sources &amp; further reading</h3><ul><li><a href="${story.href}">Cedent ${escape(edition.no)}: ${escape(story.title)}</a> <span>· the story as published</span></li>${sources.map(s => `<li>${safeSource(s.url) ? `<a href="${safeSource(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.label)}</a>` : escape(s.label)}${s.note ? ` <span>· ${escape(s.note)}</span>` : ""}</li>`).join("")}</ul></aside>`);
      const primer = position.primer;
      if (primer?.read?.length) deep.insertAdjacentHTML("beforeend", `<details class="fw-primer"><summary><span class="news-eyebrow">Meet the thinker</span> <b>${escape(position.full || position.key)}</b> <span>${escape(position.life || "")} · about ${Math.max(1, Math.round(primer.read.join(" ").split(/\s+/).length / 220))} min</span></summary>
        <div class="fw-primer-body">${position.portrait ? `<img class="fw-primer-portrait" src="${escape(position.portrait)}" alt="Portrait of ${escape(position.full || position.key)}" width="160" height="160" loading="lazy">` : ""}${primer.takeaway ? `<p class="fw-primer-take">${escape(primer.takeaway)}</p>` : ""}${primer.read.map(p => `<p>${escape(p)}</p>`).join("")}
        ${primer.markets ? `<h3>How ${escape(position.key)} would read a week of markets</h3><p>${escape(primer.markets)}</p>` : ""}
        ${primer.concepts?.length ? `<h3>${primer.concepts.length} ideas to know</h3><dl>${primer.concepts.map(c => `<div><dt>${escape(c.name)}</dt><dd>${escape(c.gist)} <span class="fw-origin">${escape(c.work)}, ${escape(c.year)}</span></dd></div>`).join("")}</dl>` : ""}
        ${primer.reading?.length ? `<h3>Read next</h3><ul>${primer.reading.map(r => `<li><i>${escape(r.title)}</i> (${escape(r.year)})</li>`).join("")}</ul>` : ""}
        ${primer.by ? `<p class="fw-primer-by">${escape(primer.by)}</p>` : ""}</div></details>`);
    };
    // Fusion: every Prism thinker at once, built from the takeaway and each reading's first sentence.
    const plain = text => String(text || "").replace(/\{\{([a-z0-9-]+)(?:\|([^}]+))?\}\}/g, (m, id, shown) => shown || concepts[id]?.name || id);
    const fuse = () => {
      stage.querySelectorAll(".lens-points [data-point]").forEach(el => el.setAttribute("aria-pressed", String(el.dataset.point === "fusion")));
      stage.querySelectorAll(".fo-part").forEach(el => el.classList.add("is-on"));
      const readout = stage.querySelector("[data-readout]");
      if (readout) readout.textContent = "Fusion";
      const used = new Set();
      const rows = def.positions.map((p, i) => {
        const first = plain(entry?.positions?.[p.key]?.[0]).match(/^.+?[.!?](?=\s|$)/)?.[0] || "";
        if (!first) return "";
        const named = first.startsWith(p.key);
        return `<li style="--ray:${rayInk(i)}"><button type="button" data-point="${i}">${escape(p.key)}</button>${named ? "" : " "}${escape(named ? first.slice(p.key.length) : first)}</li>`;
      }).join("");
      stage.querySelector(".lens-reading").innerHTML = `<div class="fw-fusion-read"><p class="news-eyebrow">Fusion · all seven at once</p><p class="fw-fusion-take">${withConcepts(entry.takeaway, concepts, used)}</p><ul>${rows}</ul></div>`;
      // With short points, Fusion asks one question of each thinker: their test, a tap from their reading.
      const tests = def.rows?.length === 6 && entry?.rows ? def.positions.map((p, i) => {
        const q = entry.rows[p.key]?.deep?.[2];
        return q ? `<li style="--ray:${rayInk(i)}"><button type="button" data-point="${i}">${escape(p.key)}</button> ${escape(q)}</li>` : "";
      }).join("") : "";
      stage.querySelector(".pf-reading").innerHTML = `<p class="pf-cat">Fusion</p><h3 class="pf-h">All seven at once</h3><div class="fw-fusion-read"><p class="fw-fusion-take">${withConcepts(entry.takeaway, concepts, used)}</p>${tests ? `<p class="fr-k">The ${escape(def.rows[5].toLowerCase())} each would set</p><ul class="fr-tests">${tests}</ul>` : `<ul>${rows}</ul>`}</div>`;
      phoneSync(stage, -1, "Fusion");
      deep.innerHTML = "";
    };
    deep.addEventListener("toggle", event => { if (event.target.matches(".fw-deep-more")) lensState.deepOpen = event.target.open; }, true);
    stage.addEventListener("toggle", event => { if (event.target.matches(".fr-deep")) lensState.frDeep = event.target.open; }, true);
    stage.querySelector(".lens-points").addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      const buttons = [...stage.querySelectorAll(".lens-points button")];
      const i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      const next = (i + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next].focus();
      buttons[next].dataset.point === "fusion" ? fuse() : select(Number(buttons[next].dataset.point));
    });
    currentSelect = select;
    currentFuse = fuse;
    select(start);
  };

  const level = (s, id) => readingFor(s, id)?.fit?.level;
  const openTldr = (s, opener) => {
    const tl = s?.tldr;
    if (!tl) return;
    const items = defs.filter(d => tl.lenses?.[d.id]).sort((a, b) => (fitRank[level(s, a.id)] ?? 1) - (fitRank[level(s, b.id)] ?? 1));
    const awake = items.filter(d => level(s, d.id) !== "frosted"), asleep = items.filter(d => level(s, d.id) === "frosted");
    const link = d => `href="${route(s.id)}/${d.id}" data-lens="${d.id}" data-story="${escape(s.id)}"`;
    view.querySelector(".tldr-dialog")?.remove();
    const dlg = document.createElement("dialog");
    dlg.className = "tldr-dialog";
    dlg.setAttribute("aria-labelledby", "tldrTitle");
    dlg.innerHTML = `<div class="tldr-card">
      <header><span class="tldr-badge" aria-hidden="true">⚡</span><div><p class="news-eyebrow">TL;DR</p><h2 id="tldrTitle">${escape(s.title)}</h2></div><button type="button" class="tldr-close" aria-label="Close">×</button></header>
      <p class="tldr-line">${escape(tl.line)}</p>
      ${tl.verdict ? `<p class="tldr-verdict">${defs.reduce((html, d) => html.replace(new RegExp(`\\b${d.name}\\b`, "gi"), m => `<b class="v-${level(s, d.id) || "none"}">${m}</b>`), escape(tl.verdict))}</p>` : ""}
      <ol>${awake.map(d => `<li class="tldr-${level(s, d.id)}${s.id === story.id && d.id === def.id ? " is-here" : ""}"><a ${link(d)}>${fitIcon(level(s, d.id))}<b>${escape(d.name)}</b></a><span>${escape(tl.lenses[d.id])}</span></li>`).join("")}</ol>
      ${asleep.length ? `<p class="tldr-asleep">${fitIcon("frosted")}<span>Asleep: ${asleep.map(d => `<a ${link(d)}>${escape(d.name)}</a> <i>${escape(tl.lenses[d.id])}</i>`).join(" · ")}</span><span class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span></p>` : ""}
      <p class="tldr-foot">Tap a lens to read it in full.</p>
    </div>`;
    view.append(dlg);
    dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".tldr-close")) dlg.close(); });
    dlg.addEventListener("close", () => { dlg.remove(); opener?.isConnected && opener.focus({preventScroll: true}); });
    dlg.showModal();
  };

  let popover, currentSelect, currentFuse;
  const closePopover = () => { popover?.remove(); popover = null; view.querySelectorAll(".concept[aria-expanded=true]").forEach(b => b.setAttribute("aria-expanded", "false")); };
  view.onclick = event => {
    const lensLink = event.target.closest("[data-lens]"), storyLink = event.target.closest("[data-story]");
    if (lensLink || storyLink) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
      event.preventDefault();
      const y = scrollY;
      if (lensLink) def = defs.find(d => d.id === lensLink.dataset.lens) || def;
      if (storyLink) { story = stories.find(s => s.id === storyLink.dataset.story) || story; }
      closePopover(); view.querySelector(".tldr-dialog")?.close(); draw();
      scrollTo({top: y, behavior: "auto"});
      view.querySelector(lensLink ? `[data-lens="${def.id}"]` : `[data-story="${story.id}"]`)?.focus({preventScroll: true});
      return;
    }
    const bolt = event.target.closest("[data-tldr]");
    if (bolt) { openTldr(stories.find(x => x.id === bolt.dataset.tldr), bolt); return; }
    const concept = event.target.closest(".concept");
    if (concept) {
      const open = concept.getAttribute("aria-expanded") === "true";
      closePopover();
      if (open) return;
      const c = concepts[concept.dataset.concept];
      concept.setAttribute("aria-expanded", "true");
      popover = document.createElement("div");
      popover.className = "concept-card"; popover.setAttribute("role", "note");
      popover.innerHTML = `<b>${escape(c.name)}</b><p>${escape(c.gist)}</p><span class="fw-origin">From ${conceptOrigin(c)}</span>`;
      const host = view.querySelector(".frameworks-page"), hr = host.getBoundingClientRect(), br = concept.getBoundingClientRect();
      host.append(popover);
      const width = Math.min(340, hr.width - 24);
      popover.style.width = width + "px";
      popover.style.left = Math.max(12, Math.min(br.left - hr.left, hr.width - width - 12)) + "px";
      popover.style.top = (br.bottom - hr.top + 8) + "px";
      return;
    }
    const deepLink = event.target.closest(".pf-deep-link");
    if (deepLink) {
      lensState.pfDeep = !lensState.pfDeep;
      view.toggleAttribute("data-pf-deep", lensState.pfDeep);
      deepLink.setAttribute("aria-expanded", String(lensState.pfDeep));
      deepLink.firstChild.textContent = (lensState.pfDeep ? "Hide " : "Read ") + deepLink.dataset.label + " ";
      const deepSection = view.querySelector(".fw-deep");
      if (lensState.pfDeep && deepSection) {
        const more = deepSection.querySelector(".fw-deep-more");
        if (more) more.open = true;
        scrollTo({top: deepSection.getBoundingClientRect().top + scrollY - 12, behavior: reduceMotion() ? "auto" : "smooth"});
      }
      return;
    }
    const part = event.target.closest(".lens-stage [data-point]");
    if (part) { part.dataset.point === "fusion" ? currentFuse?.() : currentSelect?.(Number(part.dataset.point)); return; }
    if (!event.target.closest(".concept-card")) closePopover();
  };
  view.onkeydown = event => {
    if (event.key === "Escape") closePopover();
    else if ((event.key === "Enter" || event.key === " ") && event.target.matches?.(".concept")) { event.preventDefault(); event.target.click(); }
  };
  draw();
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
