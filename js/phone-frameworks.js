// The FRAMEWORKS page layout, built for phones (frameworks-phone.css shows it at every width;
// desktops get the same layout in a centred column).
// Every lens gets a phone instrument here; Prism's is the crystal picture with its seven rays.
// Each selectable part carries class "fo-part" and data-point="<position index>", so the
// page's own select handler drives it exactly like the desktop drawings.
import {nash} from "./framework-objects.js?v=250f546ecd";

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));
const r1 = n => Math.round(n * 10) / 10;
const polar = (cx, cy, r, deg) => [r1(cx + r * Math.cos(deg * Math.PI / 180)), r1(cy - r * Math.sin(deg * Math.PI / 180))];
// Long single words (Availability) may break with a hyphen in narrow meter columns.
const softHyphen = text => esc(text).replace(/[A-Za-z]{11,}/g, w => w.slice(0, 5) + "&shy;" + w.slice(5));
const chevron = '<svg class="pf-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>';
const FIT_WORD = {blazing: "Blazing", smouldering: "Smouldering", frosted: "Frosted"};

// Relevance: a small brass diamond. Filled = blazing, half = smouldering, hollow = frosted.
export const fitMark = level => level ? `<svg class="pf-fit pf-fit-${level}" viewBox="0 0 10 10" role="img" aria-label="${FIT_WORD[level] || level}"><path d="M5 .9 9.1 5 5 9.1.9 5Z"/>${level === "smouldering" ? '<path class="pf-fit-half" d="M5 .9 9.1 5 5 9.1Z"/>' : ""}</svg>` : "";

// Story · name ▾, Brief, the short version, then one lens strip with All lenses ▾.
// Edition · No. 7 · 13 Dec ▾: every Cedent edition with Frameworks readings, newest first.
// Plain links, so choosing one loads that edition's desk through the normal route.
export function editionMenu(editions, current) {
  if (!Array.isArray(editions) || editions.length < 2) return "";
  const label = e => `${e.no || e.edition}${e.date ? ` · ${e.date.replace(/^\w+ /, "").replace(/ \d{4}$/, "")}` : ""}`;
  const here = editions.find(e => e.edition === current) || editions[0];
  return `<details class="pf-edition"><summary aria-label="Edition: ${esc(label(here))}. Choose an earlier edition"><span class="pf-k">Edition</span><b>${esc(label(here))}</b>${editions[0].edition === here.edition ? '<i>latest</i>' : ""}${chevron}</summary>
    <div class="pf-menu pf-menu-editions">${editions.map((e, i) => `<a href="#news/frameworks/${encodeURIComponent(e.stories[0].id)}"${e.edition === here.edition ? ' aria-current="page"' : ""}><b>${esc(label(e))}</b><span>${i === 0 ? "Latest · " : ""}${esc(e.stories.map(s => s.title).slice(0, 3).join(" · "))}</span></a>`).join("")}</div></details>`;
}

export function phoneHead({story, stories, def, ordered, level, short, route, editions = ""}) {
  const at = Math.max(0, ordered.findIndex(d => d.id === def.id));
  const from = Math.max(0, Math.min(at - 1, ordered.length - 3));
  const shown = ordered.slice(from, from + 3);
  const lensLink = d => `href="${route(story.id)}/${d.id}" data-lens="${d.id}"${d.id === def.id ? ' aria-current="page"' : ""}`;
  return `<div class="pf-head">
    ${editions}
    <div class="pf-storyrow">
      <details class="pf-story"><summary aria-label="Story: ${esc(story.title)}. Choose another story"><span class="pf-k">Story</span><b>${esc(short(story))}</b>${chevron}</summary>
        <div class="pf-menu">${stories.map(s => `<a href="${route(s.id)}/${def.id}" data-story="${esc(s.id)}"${s.id === story.id ? ' aria-current="page"' : ""}><b>${esc(short(s))}</b><span>${esc(s.title)}</span></a>`).join("")}</div></details>
      ${story.tldr ? `<button type="button" class="pf-brief" data-tldr="${esc(story.id)}" aria-label="Brief: every lens on this story"><svg viewBox="0 0 12 16" aria-hidden="true"><path d="M7.5 0 1 9h4l-1.5 7L11 6.5H6.6Z"/></svg>Brief</button>` : ""}
    </div>
    ${story.tldr?.line ? `<p class="pf-line">${esc(story.tldr.line)}</p>` : ""}
    <div class="pf-lenses">
      <nav class="pf-strip" aria-label="Lenses on view">${shown.map(d => `<a ${lensLink(d)}><span>${esc(d.name)}</span>${fitMark(level(d.id))}</a>`).join("")}</nav>
      <details class="pf-all"><summary>All lenses${chevron}</summary>
        <div class="pf-menu pf-menu-lenses">${ordered.map(d => `<a ${lensLink(d)}><b>${esc(d.name)}</b><i>${esc(d.subtitle)}</i>${fitMark(level(d.id))}</a>`).join("")}
          <p class="pf-legend"><span>${fitMark("blazing")} Blazing: the heart of the story</span><span>${fitMark("smouldering")} Smouldering: useful, but secondary</span><span>${fitMark("frosted")} Frosted: a stretch</span></p></div></details>
    </div>
  </div>`;
}

export const phoneTitle = (def, info) => `<div class="pf-title"><h2>${esc(def.name)}</h2><i>${esc(def.subtitle)}</i>${info}</div>`;

// Category label and title for the reading under the instrument.
export function phoneHeading(def, position, data) {
  if (position.school) return {cat: position.school, title: position.full || position.key, life: position.life, portrait: position.portrait};
  if (def.id === "game") return {cat: "Selected outcome", title: outcomeName(position.key, data)};
  if (def.id === "spectrum") return {cat: "Political position", title: position.key};
  if (def.id === "macro") return {cat: position.key + " · Illustrative scenario", title: position.question};
  return {cat: position.key, title: position.question};
}

export function phoneReading({def, position, data, body, deepOpen, deepLabel}) {
  const h = phoneHeading(def, position, data);
  return `${h.portrait ? `<img class="pf-portrait" src="${esc(h.portrait)}" alt="" width="104" height="104" loading="lazy">` : ""}<p class="pf-cat">${esc(h.cat)}</p><h3 class="pf-h">${esc(h.title)}${h.life ? ` <span>${esc(h.life)}</span>` : ""}</h3>${body}<button type="button" class="pf-deep-link" data-label="${esc(deepLabel)}" aria-expanded="${deepOpen}">${deepOpen ? "Hide" : "Read"} ${esc(deepLabel)} <span aria-hidden="true">→</span></button>`;
}

const players = data => data?.players || [{name: "A", cooperate: "Cooperate", defect: "Act alone"}, {name: "B", cooperate: "Cooperate", defect: "Act alone"}];
function outcomeName(key, data) {
  const [A, B] = players(data);
  return key === "A acts alone" ? `${A.name} acts alone` : key === "B acts alone" ? `${B.name} acts alone` : key;
}

// ---------- The instruments ----------

function ethos(def, data) {
  const v = [[170, 72], [52, 196], [288, 196]];
  const w = def.positions.map(p => Math.max(0, Number(data?.weights?.[p.key]) || 0));
  const total = w.reduce((a, b) => a + b, 0) || 1;
  const pct = w.map(x => Math.round(x / total * 100));
  const dot = [0, 1].map(k => r1(v.reduce((sum, pt, i) => sum + pt[k] * w[i] / total, 0)));
  const label = [["middle", 170, 26, 44], ["start", 8, 224, 240], ["end", 332, 224, 240]];
  const corners = def.positions.map((p, i) => {
    const [anchor, x, y1, y2] = label[i];
    const hx = anchor === "middle" ? x - 80 : anchor === "start" ? x - 6 : x - 154;
    return `<g class="fo-part pi-corner" data-point="${i}" data-a="${i}">
      <rect x="${hx}" y="${y1 - 20}" width="160" height="44" class="pi-hit"/>
      <rect x="${v[i][0] - 22}" y="${v[i][1] - 22}" width="44" height="44" class="pi-hit"/>
      <line x1="${dot[0]}" y1="${dot[1]}" x2="${v[i][0]}" y2="${v[i][1]}" class="pi-spoke"/>
      <circle cx="${v[i][0]}" cy="${v[i][1]}" r="5.5" class="pi-vertex"/>
      <text x="${x}" y="${y1}" text-anchor="${anchor}" class="pi-corner-name">${esc(p.key)} · ${pct[i]}%</text>
      ${p.full ? `<text x="${x}" y="${y2}" text-anchor="${anchor}" class="pi-corner-who">${esc(p.full)}</text>` : ""}
    </g>`;
  }).join("");
  return `<div class="pi-plate">
    <svg class="pi-svg" viewBox="0 0 340 250" role="img" aria-label="Moral weight: ${def.positions.map((p, i) => `${esc(p.key)} ${pct[i]}%`).join(", ")}">
      <defs><pattern id="piHatch" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45 170 150)"><path d="M0 0H13M0 0V13" class="pi-hatch"/></pattern>
        <clipPath id="piTri"><path d="M${v[0]}L${v[1]}L${v[2]}Z"/></clipPath></defs>
      <path d="M${v[0]}L${v[1]}L${v[2]}Z" class="pi-tri"/>
      <rect x="40" y="60" width="260" height="140" fill="url(#piHatch)" clip-path="url(#piTri)"/>
      <path d="M${v[0]}L${v[1]}L${v[2]}Z" class="pi-tri-edge"/>
      ${corners}
      <circle cx="${dot[0]}" cy="${dot[1]}" r="11" class="pi-weight-ring"/>
      <circle cx="${dot[0]}" cy="${dot[1]}" r="5" class="pi-weight"/>
    </svg>
    ${segments(def)}
  </div>`;
}

const segments = def => `<div class="pi-seg" role="group" aria-label="${esc(def.subtitle)}">${def.positions.map((p, i) => `<button type="button" class="fo-part" data-point="${i}" aria-pressed="false">${esc(p.key)}</button>`).join("")}</div>`;

function signal(def, data) {
  return `<div class="pi-enamel"><ol class="pi-wire">${def.positions.map((p, i) => `<li><button type="button" class="fo-part pi-contact-row" data-point="${i}" aria-pressed="false">
    <span class="pi-contact" aria-hidden="true"></span><span class="pi-sig"><small>${esc(p.key)}</small><span>${esc(data?.nodes?.[p.key] || p.question)}</span></span></button></li>`).join("")}</ol></div>`;
}

function spectrum(def) {
  const n = def.positions.length, cx = 160, cy = 158, r = 112;
  const angle = i => 180 - (i + .5) * 180 / n;
  const minor = Array.from({length: 37}, (_, i) => {
    const a = i * 5, [x1, y1] = polar(cx, cy, r + 9, a), [x2, y2] = polar(cx, cy, r + (i % 3 ? 14 : 19), a);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join("");
  const marks = def.positions.map((p, i) => {
    const [x, y] = polar(cx, cy, r, angle(i));
    return `<g class="fo-part pi-mark" data-point="${i}" data-a="${r1(90 - angle(i))}" role="button" tabindex="-1" aria-label="${esc(p.key)}"><circle cx="${x}" cy="${y}" r="24" class="pi-hit"/><circle cx="${x}" cy="${y}" r="6" class="pi-mark-dot"/></g>`;
  }).join("");
  const [ax, ay] = polar(cx, cy, r, 180), [bx, by] = polar(cx, cy, r, 0);
  return `<div class="pi-wood"><div class="pi-face">
    <svg class="pi-svg" viewBox="0 0 320 196" role="img" aria-label="Political dial">
      <defs><linearGradient id="piArc" x1="0" x2="1"><stop offset="0" stop-color="#2f5d55"/><stop offset=".5" stop-color="#a89a7c"/><stop offset="1" stop-color="#8a3a35"/></linearGradient>
        <radialGradient id="piHub" cx=".35" cy=".35"><stop offset="0" stop-color="#fff3d2"/><stop offset=".55" stop-color="#c9a24f"/><stop offset="1" stop-color="#7c5d24"/></radialGradient></defs>
      <g class="pi-minor">${minor}</g>
      <path d="M${ax} ${ay}A${r} ${r} 0 0 1 ${bx} ${by}" class="pi-arc" stroke="url(#piArc)"/>
      <path d="M${r1(ax + 10)} ${ay}A${r - 10} ${r - 10} 0 0 1 ${r1(bx - 10)} ${by}" class="pi-arc-inner"/>
      ${marks}
      <text x="40" y="186" class="pi-end">LEFT</text><text x="280" y="186" text-anchor="end" class="pi-end">RIGHT</text>
      <g class="pi-needle" data-pi-needle="${cx}px ${cy}px"><path d="M${cx - 4} ${cy}L${cx} ${cy - r + 14}L${cx + 4} ${cy}Z"/></g>
      <circle cx="${cx}" cy="${cy}" r="9" fill="url(#piHub)" class="pi-hub"/>
      <text x="${cx}" y="188" text-anchor="middle" class="pi-dial-label" data-pi-label></text>
    </svg></div></div>`;
}

function geopol(def, data) {
  const cx = 150, cy = 126, R = 80, bearings = [330, 90, 210];
  const rose = [0, 45, 90, 135, 180, 225, 270, 315].map(a => {
    const long = a % 90 === 0, [x, y] = polar(cx, cy, long ? 70 : 44, 90 - a), [lx, ly] = polar(cx, cy, 10, 90 - a + 90), [rx, ry] = polar(cx, cy, 10, 90 - a - 90);
    return `<path d="M${cx} ${cy}L${lx} ${ly}L${x} ${y}Z" class="pi-rose-a${long ? "" : " pi-rose-short"}"/><path d="M${cx} ${cy}L${rx} ${ry}L${x} ${y}Z" class="pi-rose-b${long ? "" : " pi-rose-short"}"/>`;
  }).join("");
  const ticks = Array.from({length: 72}, (_, i) => {
    const [x1, y1] = polar(cx, cy, R - 6, i * 5), [x2, y2] = polar(cx, cy, R - (i % 6 ? 10 : 14), i * 5);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join("");
  // Label boxes: Actors top left, Interests right, Constraints bottom left, each with a leader to its bearing.
  const boxes = [[12, 22], [242, 112], [8, 216]];
  const marks = def.positions.map((p, i) => {
    const [px, py] = polar(cx, cy, R, 90 - bearings[i]);
    const wdt = Math.round(p.key.length * 8.6 + 20), [bx, by] = boxes[i % 3];
    const x0 = Math.max(2, Math.min(bx, 338 - wdt));
    const ex = px < x0 ? x0 : px > x0 + wdt ? x0 + wdt : px, ey = py < by ? by : py > by + 28 ? by + 28 : py;
    const lead = `M${px} ${py}L${r1(ex)} ${r1(ey)}`;
    return `<g class="fo-part pi-bearing" data-point="${i}" data-a="${bearings[i]}" role="button" tabindex="-1" aria-label="${esc(p.key)}">
      <rect x="${x0 - 4}" y="${by - 6}" width="${wdt + 8}" height="40" class="pi-hit"/>
      <circle cx="${px}" cy="${py}" r="20" class="pi-hit"/>
      <path d="${lead}" class="pi-leader"/>
      <circle cx="${px}" cy="${py}" r="4.5" class="pi-pin"/>
      <rect x="${x0}" y="${by}" width="${wdt}" height="28" rx="2" class="pi-tag"/>
      <text x="${x0 + wdt / 2}" y="${by + 19}" text-anchor="middle" class="pi-tag-text">${esc(p.key)}</text>
    </g>`;
  }).join("");
  const contours = [0, 1, 2, 3, 4].map(k => `<path d="M${30 + k * 7} 0C${70 + k * 6} 60 ${10 + k * 8} 120 ${50 + k * 7} 170S${40 + k * 6} 240 ${70 + k * 6} 260" class="pi-contour"/>`).join("");
  return `<div class="pi-map">
    <svg class="pi-svg" viewBox="0 0 340 256" role="img" aria-label="Compass: ${def.positions.map(p => esc(p.key) + ", " + esc(data?.bearings?.[p.key] || "")).join("; ")}">
      <defs><radialGradient id="piCompass" cx=".4" cy=".35"><stop offset="0" stop-color="#fbf8ee"/><stop offset="1" stop-color="#e6e1cc"/></radialGradient>
        <radialGradient id="piBrass" cx=".35" cy=".35"><stop offset="0" stop-color="#fff0c8"/><stop offset=".6" stop-color="#c49a4c"/><stop offset="1" stop-color="#7a5a22"/></radialGradient></defs>
      ${contours}
      <circle cx="${cx}" cy="${cy}" r="${R + 8}" class="pi-bezel"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" class="pi-dial" fill="url(#piCompass)"/>
      <circle cx="${cx}" cy="${cy}" r="${R - 18}" class="pi-ring-thin"/>
      <g class="pi-ticks">${ticks}</g>
      <text x="${cx}" y="${cy - R + 30}" text-anchor="middle" class="pi-nesw">N</text><text x="${cx}" y="${cy + R - 22}" text-anchor="middle" class="pi-nesw">S</text>
      ${rose}
      ${marks}
      <g class="pi-needle pi-needle-compass" data-pi-needle="${cx}px ${cy}px"><path d="M${cx} ${cy - 74}L${cx + 7} ${cy}L${cx} ${cy + 30}L${cx - 7} ${cy}Z"/><path d="M${cx} ${cy - 74}L${cx + 7} ${cy}H${cx - 7}Z" class="pi-needle-tip"/></g>
      <circle cx="${cx}" cy="${cy}" r="6" fill="url(#piBrass)" class="pi-hub"/>
    </svg>
  </div>`;
}

function macro(def, data) {
  const s = data?.shifts || {};
  const clamp = v => Math.max(-1, Math.min(1, Number(v) || 0));
  const dd = clamp(s.Demand) * 70, ds = clamp(s.Supply) * 70, policy = clamp(s["Policy response"]);
  const AD = [[66, 52], [222, 182]], AS = [[60, 182], [232, 58]];
  const shift = (line, dx) => line.map(([x, y]) => [x + dx, y]);
  const cross = (a, b) => {
    const [[x1, y1], [x2, y2]] = a, [[x3, y3], [x4, y4]] = b;
    const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d;
    return [r1(x1 + t * (x2 - x1)), r1(y1 + t * (y2 - y1))];
  };
  const ad = shift(AD, dd), as = shift(AS, ds);
  const [ox, oy] = cross(AD, AS), [nx, ny] = cross(ad, as);
  const line = l => `M${l[0][0]} ${l[0][1]}L${l[1][0]} ${l[1][1]}`;
  const which = dd ? "demand" : ds ? "supply" : "";
  // Arrow from the previous curve to the new one, low on the shifted curve.
  const along = (l, t) => [r1(l[0][0] + (l[1][0] - l[0][0]) * t), r1(l[0][1] + (l[1][1] - l[0][1]) * t)];
  const [fx, fy] = dd ? along(AD, .78) : along(AS, .3), [tx] = dd ? along(ad, .78) : along(as, .3);
  const arrow = which ? `<path d="M${fx} ${fy}H${r1(tx + (tx < fx ? 6 : -6))}" class="pi-shift" marker-end="url(#piArrow)"/>` : "";
  const knob = r1(118 - policy * 52);
  const prime = v => v ? "′" : "";
  return `<div class="pi-draft">
    <svg class="pi-svg" viewBox="0 0 340 226" role="img" aria-label="Demand and supply: ${which ? (which === "demand" ? "demand" : "supply") + " shifts " + ((dd || ds) < 0 ? "left" : "right") : "no shift"}; policy ${policy > 0 ? "tightens" : policy < 0 ? "eases" : "holds"}">
      <defs><marker id="piArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 1 8 5 0 9" class="pi-arrowhead"/></marker></defs>
      <path d="M40 18V196H262" class="pi-axis" marker-end="url(#piArrow)"/>
      <path d="M40 196V14" class="pi-axis" marker-end="url(#piArrow)"/>
      <text x="48" y="22" class="pi-axis-label">Price level</text><text x="254" y="214" text-anchor="end" class="pi-axis-label">Real output</text>
      <path d="M40 ${ny}H${nx}V196" class="pi-guide"/>
      <g class="fo-part pi-curve pi-ad" data-point="0">${dd ? `<path d="${line(AD)}" class="pi-prev"/><text x="${AD[1][0] + 4}" y="${AD[1][1] + 2}" class="pi-curve-label pi-faint">AD</text>` : ""}<path d="${line(ad)}" class="pi-hitline"/><path d="${line(ad)}" class="pi-line"/><text x="${ad[1][0] - 2}" y="${ad[1][1] + 14}" text-anchor="middle" class="pi-curve-label">AD${prime(dd)}</text></g>
      <g class="fo-part pi-curve pi-as" data-point="1">${ds ? `<path d="${line(AS)}" class="pi-prev"/><text x="${AS[1][0] + 4}" y="${AS[1][1] - 4}" class="pi-curve-label pi-faint">AS</text>` : ""}<path d="${line(as)}" class="pi-hitline"/><path d="${line(as)}" class="pi-line"/><text x="${as[1][0] + 6}" y="${as[1][1] + 4}" class="pi-curve-label">AS${prime(ds)}</text></g>
      ${arrow}
      ${which ? `<circle cx="${ox}" cy="${oy}" r="3.5" class="pi-eq-old"/>` : ""}
      <circle cx="${nx}" cy="${ny}" r="5" class="pi-eq"/>
      <line x1="282" y1="8" x2="282" y2="200" class="pi-divider"/>
      <g class="fo-part pi-lever" data-point="2">
        <rect x="286" y="10" width="54" height="200" class="pi-hit"/>
        <text x="313" y="22" text-anchor="middle" class="pi-lever-cap">POLICY</text>
        <text x="313" y="44" text-anchor="middle" class="pi-lever-label">Tighten</text>
        <rect x="309" y="56" width="8" height="124" rx="4" class="pi-slot"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(k => `<line x1="321" y1="${62 + k * 18.7}" x2="${k % 3 ? 325 : 328}" y2="${62 + k * 18.7}" class="pi-tick"/>`).join("")}
        <rect x="300" y="${knob - 8}" width="26" height="16" rx="3" class="pi-knob"/>
        <line x1="303" y1="${knob}" x2="323" y2="${knob}" class="pi-knob-line"/>
        <text x="313" y="198" text-anchor="middle" class="pi-lever-label">Ease</text>
      </g>
    </svg>
    <p class="pi-note">${which ? `Dashed curve = previous ${which}` : "Curves unchanged by this story"}</p>
    ${segments(def)}
  </div>`;
}

function behav(def, data) {
  const SEG = 14;
  return `<div class="pi-panel"><p class="pi-panel-head"><span>Bias strength</span><span>0–100%</span></p>
    <div class="pi-meters">${def.positions.map((p, i) => {
      const value = Math.max(0, Math.min(1, Number(data?.strength?.[p.key]) || 0)), lit = Math.round(value * SEG);
      return `<button type="button" class="fo-part pi-meter" data-point="${i}" aria-pressed="false" aria-label="${esc(p.key)}, ${Math.round(value * 100)}%">
        <span class="pi-vu" aria-hidden="true">${Array.from({length: SEG}, (_, k) => `<i class="${k < lit ? (k === lit - 1 ? "lit top" : "lit") : ""}"></i>`).reverse().join("")}</span>
        <b>${softHyphen(p.key)}</b><small>${Math.round(value * 100)}%</small></button>`;
    }).join("")}</div></div>`;
}

function game(def, data) {
  const [A, B] = players(data);
  const payoffs = data?.payoffs || {};
  const eq = nash(payoffs);
  const keys = [["Both cooperate", "B acts alone"], ["A acts alone", "Both defect"]];
  const index = key => def.positions.findIndex(p => p.key === key);
  const cell = (a, b) => {
    const key = keys[a][b], [pa, pb] = payoffs[key] || ["?", "?"], isEq = eq.includes(`${a}${b}`);
    return `<button type="button" class="fo-part pi-cell${isEq ? " pi-eq-cell" : ""}" data-point="${index(key)}" aria-pressed="false" aria-label="${esc(outcomeName(key, data))}: ${esc(A.name)} ${esc(pa)}, ${esc(B.name)} ${esc(pb)}${isEq ? ", equilibrium" : ""}">
      <span class="pi-pay" aria-hidden="true"><b class="pi-pa">${esc(pa)}</b><b class="pi-pb">${esc(pb)}</b></span><small aria-hidden="true">${esc(outcomeName(key, data))}</small></button>`;
  };
  return `<div class="pi-print">
    <div class="pi-table">
      <span class="pi-corner-blank"></span><span class="pi-bname">${esc(B.name)}</span>
      <span class="pi-corner-blank"></span><span class="pi-col">${esc(B.cooperate)}</span><span class="pi-col">${esc(B.defect)}</span>
      <span class="pi-row"><b class="pi-aname">${esc(A.name)}</b>${esc(A.cooperate)}</span>${cell(0, 0)}${cell(0, 1)}
      <span class="pi-row">${esc(A.defect)}</span>${cell(1, 0)}${cell(1, 1)}
    </div>
    <p class="pi-order">Payoff order <b class="pi-pa">${esc(A.name)}</b> then <b class="pi-pb">${esc(B.name)}</b>. Ranked from 4 (best) to 1 (worst).</p>
    <p class="pi-key"><span><i class="pi-key-sel"></i>Selected</span><span><i class="pi-key-eq"></i>Equilibrium</span></p>
  </div>`;
}

// Prism: the crystal picture, its seven rays named where they end, and a button for each thinker.
// Ray colours and the height where each ray leaves the picture (per cent of its height).
const RAYS = ["#ff5b4f", "#ffa043", "#ffd84a", "#4fd07a", "#4fd5f0", "#6f8cff", "#c780ff"];
const RAY_Y = [9.9, 23.5, 34.7, 45.9, 56.8, 68.3, 81.2];
function prism(def, data) {
  const ps = def.positions;
  return `<div class="pi-crystal"><img src="art/frameworks/prism-crystal.webp" alt="A crystal prism splits a beam of light into seven coloured rays, one for each school of thought" width="1200" height="829" decoding="async">
    <ol class="pi-rays" aria-hidden="true">${ps.map((p, i) => `<li class="fo-part" data-point="${i}" style="--ray:${RAYS[i % RAYS.length]};top:${RAY_Y[i] ?? 50}%"><i></i><span>${esc(p.key)}</span></li>`).join("")}</ol></div>
    <div class="pi-seg pi-thinkers" role="group" aria-label="Thinkers">${ps.map((p, i) => `<button type="button" data-point="${i}" aria-pressed="false" style="--ray:${RAYS[i % RAYS.length]}"><i aria-hidden="true"></i>${esc(p.key)}</button>`).join("")}${data?.takeaway ? '<button type="button" data-point="fusion" aria-pressed="false" class="pi-fusion" title="All seven thinkers at once"><i aria-hidden="true"></i>Fusion</button>' : ""}</div>`;
}

const drawers = {ethos, signal, spectrum, geopol, macro, behav, game, prism};
export const phoneObject = (def, data) => drawers[def.id] ? `<div class="pi pi-${def.id}">${drawers[def.id](def, data)}</div>` : "";

// After a selection: turn needles to the selected part, name it on the dial, press its buttons.
export function phoneSync(stage, index, label) {
  const pi = stage.querySelector(".pi");
  if (!pi) return;
  const part = pi.querySelector(`[data-point="${index}"][data-a]`);
  pi.querySelectorAll("[data-pi-needle]").forEach(n => {
    n.style.transformOrigin = n.dataset.piNeedle;
    n.style.transform = `rotate(${part ? part.dataset.a : 0}deg)`;
  });
  pi.querySelectorAll("[data-pi-label]").forEach(t => { t.textContent = label || ""; });
  pi.querySelectorAll("button[data-point]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.point === "fusion" ? index < 0 && label === "Fusion" : Number(b.dataset.point) === index)));
}
