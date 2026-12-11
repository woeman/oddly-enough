// The visual object drawn for each framework on the FRAMEWORKS page.
// Every clickable part carries data-point="<position index>", so the page's own
// select handler drives the object, the buttons and the reading together.
// A part may also carry data-turn="<degrees>": selecting it turns the needle.
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));
const r1 = n => Math.round(n * 10) / 10;
const polar = (cx, cy, r, deg) => [r1(cx + r * Math.cos(deg * Math.PI / 180)), r1(cy - r * Math.sin(deg * Math.PI / 180))];

function spectrum(def) {
  const n = def.positions.length, cx = 200, cy = 196, r = 150;
  const angle = i => 180 - (i + .5) * 180 / n;
  const [ax, ay] = polar(cx, cy, r, 180), [bx, by] = polar(cx, cy, r, 0);
  const ticks = def.positions.map((p, i) => {
    const a = angle(i), [x1, y1] = polar(cx, cy, r - 24, a), [x2, y2] = polar(cx, cy, r + 24, a), [tx, ty] = polar(cx, cy, r, a);
    return `<g class="fo-part" data-point="${i}" data-turn="${r1(90 - a)}" role="presentation"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="fo-hit"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="fo-tick"/><circle cx="${tx}" cy="${ty}" r="6" class="fo-dot"/></g>`;
  }).join("");
  const minor = Array.from({length: 37}, (_, i) => {
    const a = i * 5, [x1, y1] = polar(cx, cy, r + 16, a), [x2, y2] = polar(cx, cy, r + (i % 3 ? 20 : 26), a);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join("");
  return `<svg class="fo-svg" viewBox="0 0 400 236" aria-hidden="true">
    <defs><linearGradient id="foSpectrum" x1="0" x2="1"><stop offset="0" stop-color="var(--chart-primary)"/><stop offset=".22" stop-color="${rayInk(1)}"/><stop offset=".5" stop-color="${rayInk(3)}"/><stop offset=".78" stop-color="${rayInk(5)}"/><stop offset="1" stop-color="var(--chart-secondary)"/></linearGradient>
    <radialGradient id="foHub"><stop offset="0" stop-color="#fff6e4"/><stop offset="1" stop-color="#c9a46e"/></radialGradient></defs>
    <g class="fo-minor">${minor}</g>
    <path d="M${ax} ${ay}A${r} ${r} 0 0 1 ${bx} ${by}" class="fo-arc-glow"/>
    <path d="M${ax} ${ay}A${r} ${r} 0 0 1 ${bx} ${by}" stroke="url(#foSpectrum)" class="fo-arc"/>
    ${ticks}
    <text x="34" y="226" class="fo-end">LEFT</text><text x="366" y="226" class="fo-end" text-anchor="end">RIGHT</text>
    <g class="fo-needle"><path d="M${cx - 5} ${cy}L${cx} ${cy - r + 20}L${cx + 5} ${cy}Z"/><circle cx="${cx}" cy="${cy}" r="13" fill="url(#foHub)"/></g>
  </svg><p class="fo-caption" data-readout></p>`;
}

export const rayInk = index => `color-mix(in srgb, var(--chart-primary) ${100 - (index % 7) * 100 / 6}%, var(--chart-secondary))`;
// Both the lens marker and the prism use the same two ink shapes, on a 24-unit grid.
export const flameMark = '<path class="flame-shell" d="M12 22C7 22 4 19 4 15C4 11 7 9 8 6C8 9 9 10 10 11C13 8 14 5 13 2C17 4 19 8 18 12C20 11 20 9 20 8C23 16 21 22 12 22Z"/><path class="flame-heart" d="M12 21C9 21 8 19 8 17C8 15 10 14 11 12C11 14 12 15 13 15C15 13 15 11 15 10C19 16 17 21 12 21Z"/>';
function prism(def, data) {
  const n = def.positions.length;
  const apex = [140, 40], base = [[80, 206], [200, 206]];
  const exit = [170, 124];
  // Phones push the colour screen and names out towards the right edge; desktop keeps 252.
  const sx = typeof matchMedia === "function" && matchMedia("(max-width:700px)").matches ? 308 : 252;
  const rays = def.positions.map((p, i) => {
    const y = 22 + i * (204 / (n - 1)), x = sx;
    const focus = data?.focus === p.key;
    const d = `M${exit[0]} ${exit[1]}L${x} ${y}`;
    return `<g class="fo-part${focus ? " is-focus" : ""}" data-point="${i}" role="presentation" style="--ray:${rayInk(i)};--i:${i}"><path d="${d}" class="fo-hit"/><path d="${d}" class="fo-ray" pathLength="100"/>${focus ? `<path d="${d}" class="fo-ray-flame" pathLength="100"/><path d="${d}" class="fo-ray-core" pathLength="100"/>` : ""}<circle cx="${x}" cy="${y}" r="4.5" class="fo-ray-end"/>
      <g transform="translate(${x + 9} ${y - 9}) scale(.75)" class="fo-emblem">${EMBLEMS[p.emblem] || ""}</g>
      <text x="${x + 30}" y="${y + 5}" class="fo-ray-label">${esc(p.key)}</text>${focus ? `<g class="fo-flame" transform="translate(${x + 34 + p.key.length * 8.4} ${y - 9}) scale(.6)">${flameMark}</g>` : ""}</g>`;
  }).join("");
  return `<svg class="fo-svg" viewBox="0 0 400 246" aria-hidden="true">
    <defs><linearGradient id="foGlass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--chart-paper)"/><stop offset=".45" stop-color="var(--glass-light)"/><stop offset="1" stop-color="var(--glass-shadow)"/>
    </linearGradient>
    <linearGradient id="foCrystal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".35" stop-color="#dcecf6" stop-opacity=".8"/><stop offset=".7" stop-color="#b9cde8" stop-opacity=".75"/><stop offset="1" stop-color="#d9c8ec" stop-opacity=".85"/></linearGradient>
    <linearGradient id="foFan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0473f"/><stop offset=".18" stop-color="#f08a2c"/><stop offset=".34" stop-color="#f3d23a"/><stop offset=".5" stop-color="#53b36a"/><stop offset=".66" stop-color="#3a9ad6"/><stop offset=".83" stop-color="#5a5fc8"/><stop offset="1" stop-color="#9a5ac0"/></linearGradient>
    <linearGradient id="foTailFade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="foTail" maskUnits="userSpaceOnUse" x="${sx}" y="0" width="${400 - sx}" height="246"><rect x="${sx}" y="0" width="${400 - sx}" height="246" fill="url(#foTailFade)"/></mask><linearGradient id="foCrystalSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fb6d4"/><stop offset="1" stop-color="#6f86a9"/></linearGradient></defs>
    <path d="M6 140L110 124" class="fo-beam" pathLength="100"/>
    <path d="M140 40l14 -9 60 166 -14 9Z" class="fo-glass-side"/>
    <path d="M${apex}L${base[1]}L${base[0]}Z" class="fo-glass" fill="url(#foGlass)"/>
    <path d="M138 61l-14 38m9-10-5 14M153 47l47 130" class="fo-glass-highlight"/>
    <path class="fo-fan" d="M170 124L${sx} 8V238Z" fill="url(#foFan)"/>
    <g class="fo-stars"><circle cx="24" cy="30" r=".9"/><circle cx="60" cy="12" r="1.2"/><circle cx="196" cy="34" r=".8"/><circle cx="12" cy="88" r="1"/><circle cx="44" cy="206" r=".8"/><circle cx="236" cy="238" r="1"/><circle cx="388" cy="14" r="1.1"/><circle cx="384" cy="120" r=".8"/><circle cx="392" cy="226" r="1"/><circle cx="214" cy="96" r=".7"/><circle cx="96" cy="236" r="1"/><circle cx="160" cy="8" r=".8"/></g>
    <path class="fo-fan-tail" d="M${sx} 8H400V238H${sx}Z" fill="url(#foFan)" mask="url(#foTail)"/>
    <path class="fo-fan-glow" d="M170 124L${sx + 10} 0V246Z" fill="url(#foFan)"/>
    <path d="M0 152L75 122" class="fo-beam-wide" pathLength="100"/>
    <g class="fo-crystal">
      <path d="M122 20L216 224L28 224Z" fill="url(#foCrystal)" class="fo-crystal-face"/>
      <path d="M75 122L170 124" class="fo-through-wide"/>
      <path d="M122 20L82 224M122 20L162 224M62 150L182 150M62 150L82 224M182 150L162 224M82 224L122 188L162 224M62 150L122 188L182 150M122 20L122 188" class="fo-facet"/>
      <path d="M170 124L216 224" class="fo-edge-tint"/>
      <path d="M122 20L28 224H216Z" class="fo-edge"/>
      <path d="M119 48L104 84" class="fo-glint"/>
      <path class="fo-sparkle" d="M123 9l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
    </g>
    <path d="M110 124L170 124" class="fo-through"/>
    ${rays}
  </svg>${data?.focus ? `<p class="fo-caption fo-sharpest">Sharpest on this story: <b>${esc(data.focus)}</b></p>` : ""}`;
}

// Emblems for the Prism thinkers, drawn on a 24-unit grid.
const EMBLEMS = {
  pin: '<path d="M5 19 16 8"/><circle cx="18" cy="6" r="2.6"/><path d="M4 20l1.2-1.2"/>',
  cog: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M6 18l2.1-2.1M15.9 8.1 18 6"/><circle cx="12" cy="12" r="6.2"/>',
  pump: '<path d="M8 21V9h6v12M6 21h10M14 12h3v3M11 9V5M6 5h9"/><path d="M18 17c0 1.4-.9 2-1.5 2s-1.5-.6-1.5-2c0-.9 1.5-2.8 1.5-2.8S18 16.1 18 17Z"/>',
  tag: '<path d="M3.5 12.5 12 4h8v8l-8.5 8.5z"/><circle cx="16" cy="8" r="1.5"/><path d="M8.5 13.5h5M9.5 16h3"/>',
  helicopter: '<path d="M4 6h16M12 6v3"/><path d="M6.5 14a5.5 4 0 0 1 11 0v1h-11z"/><path d="M17.5 13H22M8 18v2M16 18v2M6 20h12"/>',
  pawn: '<circle cx="12" cy="6.5" r="2.6"/><path d="M9.5 10.5h5L13.5 15h-3zM8 19c0-2 1.5-4 4-4s4 2 4 4zM6.5 21h11"/>',
  tablet: '<path d="M6 4h12v16H6z"/><path d="M6 4c0-1 .8-1.5 2-1.5h8c1.2 0 2 .5 2 1.5M9 8.5h6M9 11.5h6M9 14.5h4"/>',
  scales: '<path d="M12 3v17M7 20h10M5 6h14"/><path d="M5 6 2.5 12h5zM19 6l-2.5 6h5z"/><path d="M2.5 12a2.5 1.4 0 0 0 5 0M16.5 12a2.5 1.4 0 0 0 5 0"/>',
  laurel: '<path d="M12 21c-5-2-7.5-6.5-7-13M12 21c5-2 7.5-6.5 7-13"/><path d="M5.6 11.5c-1.6-.3-2.6-1.4-2.6-2.8 1.5 0 2.5.9 2.8 2.2M6.8 15c-1.6.1-2.8-.8-3.2-2.1 1.5-.3 2.7.4 3.3 1.6M18.4 11.5c1.6-.3 2.6-1.4 2.6-2.8-1.5 0-2.5.9-2.8 2.2M17.2 15c1.6.1 2.8-.8 3.2-2.1-1.5-.3-2.7.4-3.3 1.6M5 8c-.6-1.5-.1-3 1-3.8.6 1.4.3 2.8-.8 3.7M19 8c.6-1.5.1-3-1-3.8-.6 1.4-.3 2.8.8 3.7"/>',
  ballot: '<path d="M4 11h16v9H4zM9 14h6"/><path d="M8 11V4h8v7M10.5 7.5l1.2 1.2 2.3-2.4"/>',
};
export const emblem = key => EMBLEMS[key] ? `<svg class="thinker-emblem" viewBox="0 0 24 24" aria-hidden="true">${EMBLEMS[key]}</svg>` : "";

function ethos(def, data) {
  const v = [[200, 26], [52, 206], [348, 206]];
  const w = def.positions.map(p => Math.max(0, Number(data?.weights?.[p.key]) || 0));
  const total = w.reduce((a, b) => a + b, 0) || 1;
  const dot = [0, 1].map(k => r1(v.reduce((sum, pt, i) => sum + pt[k] * w[i] / total, 0)));
  const grid = [1, 2, 3].map(step => {
    const t = step / 4;
    const lerp = (a, b) => [r1(a[0] + (b[0] - a[0]) * t), r1(a[1] + (b[1] - a[1]) * t)];
    return `<path d="M${lerp(v[0], v[1])}L${lerp(v[0], v[2])}M${lerp(v[1], v[0])}L${lerp(v[1], v[2])}M${lerp(v[2], v[0])}L${lerp(v[2], v[1])}"/>`;
  }).join("");
  const anchors = [["middle", 0, -12], ["start", -42, 22], ["end", 42, 22]];
  const corners = def.positions.map((p, i) => `<g class="fo-part" data-point="${i}" role="presentation"><circle cx="${v[i][0]}" cy="${v[i][1]}" r="22" class="fo-hit"/><circle cx="${v[i][0]}" cy="${v[i][1]}" r="9" class="fo-dot"/><text x="${v[i][0] + anchors[i][1]}" y="${v[i][1] + anchors[i][2]}" text-anchor="${anchors[i][0]}" class="fo-corner">${esc(p.key)} · ${Math.round(w[i] / total * 100)}%</text>${p.full ? `<text x="${v[i][0] + anchors[i][1]}" y="${v[i][1] + anchors[i][2] + (i ? 14 : -14)}" text-anchor="${anchors[i][0]}" class="fo-corner-who">${esc(p.full)}</text>` : ""}</g>`).join("");
  return `<svg class="fo-svg" viewBox="0 -14 400 264" aria-hidden="true">
    <defs><radialGradient id="foWeight"><stop offset="0" stop-color="var(--news-amber)" stop-opacity=".55"/><stop offset="1" stop-color="var(--news-amber)" stop-opacity="0"/></radialGradient></defs>
    <path d="M${v[0]}L${v[1]}L${v[2]}Z" class="fo-tri"/>
    <g class="fo-grid">${grid}</g>
    ${def.positions.map((p, i) => `<line x1="${v[i][0]}" y1="${v[i][1]}" x2="${dot[0]}" y2="${dot[1]}" class="fo-spoke"/>`).join("")}
    ${corners}
    <circle cx="${dot[0]}" cy="${dot[1]}" r="34" fill="url(#foWeight)"/>
    <circle cx="${dot[0]}" cy="${dot[1]}" r="8" class="fo-weight"/>
  </svg><p class="fo-caption">The dot sits where the moral weight of this story falls.</p>`;
}

function signal(def, data) {
  return `<div class="fo-circuit">${def.positions.map((p, i) => `${i ? '<span class="fo-wire" aria-hidden="true"><i></i></span>' : ""}<button type="button" class="fo-part fo-node" data-point="${i}" tabindex="-1" aria-hidden="true"><span class="fo-node-lamp"></span><b>${esc(p.key)}</b><span>${esc(data?.nodes?.[p.key] || "")}</span></button>`).join("")}</div>`;
}

function macro(def, data) {
  const s = data?.shifts || {};
  const d = Math.max(-1, Math.min(1, Number(s.Demand) || 0)) * 46, sup = Math.max(-1, Math.min(1, Number(s.Supply) || 0)) * 46;
  const policy = Math.max(-1, Math.min(1, Number(s["Policy response"]) || 0));
  // Demand falls left to right, supply rises; shifting right moves along x.
  const curve = (x1, y1, x2, y2, dx) => `M${x1 + dx} ${y1}C${(x1 + x2) / 2 + dx} ${y1 + (y2 - y1) * .7} ${(x1 + x2) / 2 + dx} ${y2 - (y2 - y1) * .7} ${x2 + dx} ${y2}`;
  const AD = dx => curve(70, 40, 250, 196, dx), AS = dx => curve(70, 196, 250, 40, dx);
  // Equilibrium where the straight approximations cross: x = 160 + (dD + dS)/2, y = 118 + (dS - dD) * .43
  const eq = (dd, ds) => [r1(160 + (dd + ds) / 2), r1(118 + (ds - dd) * .43)];
  const [ex, ey] = eq(0, 0), [nx, ny] = eq(d, sup);
  const shifted = d || sup;
  const lever = 334, knob = r1(118 - policy * 62);
  return `<svg class="fo-svg" viewBox="0 0 400 236" aria-hidden="true">
    <defs><marker id="foArrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--news-amber)"/></marker></defs>
    <path d="M54 20V214H286" class="fo-axis"/>
    <text x="48" y="16" class="fo-axis-label">Prices</text><text x="286" y="230" text-anchor="end" class="fo-axis-label">Output</text>
    <g class="fo-part" data-point="0" role="presentation"><path d="${AD(0)}" class="fo-hit"/>${d ? `<path d="${AD(0)}" class="fo-ghost"/>` : ""}<path d="${AD(d)}" class="fo-curve fo-demand"/><text x="${254 + d}" y="204" class="fo-curve-label">AD${d ? "′" : ""}</text></g>
    <g class="fo-part" data-point="1" role="presentation"><path d="${AS(0)}" class="fo-hit"/>${sup ? `<path d="${AS(0)}" class="fo-ghost"/>` : ""}<path d="${AS(sup)}" class="fo-curve fo-supply"/><text x="${254 + sup}" y="38" class="fo-curve-label">AS${sup ? "′" : ""}</text></g>
    ${shifted ? `<circle cx="${ex}" cy="${ey}" r="5" class="fo-eq-old"/><path d="M${ex} ${ey}L${r1(ex + (nx - ex) * .8)} ${r1(ey + (ny - ey) * .8)}" class="fo-shift" marker-end="url(#foArrow)"/>` : ""}
    <circle cx="${nx}" cy="${ny}" r="7" class="fo-eq"/>
    <g class="fo-part" data-point="2" role="presentation"><rect x="${lever - 26}" y="40" width="52" height="156" rx="26" class="fo-hit"/><rect x="${lever - 5}" y="52" width="10" height="132" rx="5" class="fo-slot"/>
      <text x="${lever}" y="34" text-anchor="middle" class="fo-axis-label">Tighten</text><text x="${lever}" y="212" text-anchor="middle" class="fo-axis-label">Ease</text>
      <line x1="${lever - 14}" y1="118" x2="${lever + 14}" y2="118" class="fo-axis"/>
      <circle cx="${lever}" cy="${knob}" r="12" class="fo-knob"/></g>
  </svg><p class="fo-caption">${shifted ? "Faded curves show where things stood; the arrow shows where this story pushes the economy." : "This story barely moves the curves."} The lever shows the policy stance.</p>`;
}

function geopol(def, data) {
  const bearings = [330, 90, 210];
  const cx = 130, cy = 118;
  const rose = [0, 45, 90, 135, 180, 225, 270, 315].map(a => {
    const long = a % 90 === 0, [x, y] = polar(cx, cy, long ? 92 : 58, 90 - a), [lx, ly] = polar(cx, cy, 11, 90 - a + 90), [rx, ry] = polar(cx, cy, 11, 90 - a - 90);
    return `<path d="M${lx} ${ly}L${x} ${y}L${rx} ${ry}Z" class="${long ? "fo-rose-long" : "fo-rose-short"}"/>`;
  }).join("");
  const marks = def.positions.map((p, i) => {
    const [x, y] = polar(cx, cy, 104, 90 - bearings[i]);
    return `<g class="fo-part" data-point="${i}" data-turn="${bearings[i]}" role="presentation"><circle cx="${x}" cy="${y}" r="16" class="fo-hit"/><circle cx="${x}" cy="${y}" r="7" class="fo-dot"/></g>`;
  }).join("");
  const legend = def.positions.map((p, i) => `<li class="fo-part" data-point="${i}"><b>${esc(p.key)}</b> <span>${esc(data?.bearings?.[p.key] || "")}</span></li>`).join("");
  return `<div class="fo-split"><svg class="fo-svg fo-compass" viewBox="0 0 260 236" aria-hidden="true">
    <circle cx="${cx}" cy="${cy}" r="104" class="fo-ring"/><circle cx="${cx}" cy="${cy}" r="96" class="fo-ring fo-ring-thin"/>
    ${Array.from({length: 72}, (_, i) => { const [x1, y1] = polar(cx, cy, 96, i * 5), [x2, y2] = polar(cx, cy, i % 6 ? 92 : 88, i * 5); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="fo-graticule"/>`; }).join("")}
    ${rose}
    <text x="${cx}" y="${cy - 110}" text-anchor="middle" class="fo-axis-label">N</text>
    ${marks}
    <g class="fo-needle fo-needle-compass"><path d="M${cx - 6} ${cy}L${cx} ${cy - 80}L${cx + 6} ${cy}Z"/><circle cx="${cx}" cy="${cy}" r="6"/></g>
  </svg><ol class="fo-bearings">${legend}</ol></div>`;
}

export function nash(payoffs) {
  // Cells: [A move][B move], 0 = cooperate, 1 = defect.
  const cell = (a, b) => payoffs[[["Both cooperate", "B acts alone"], ["A acts alone", "Both defect"]][a][b]] || [0, 0];
  const out = [];
  for (const a of [0, 1]) for (const b of [0, 1]) {
    if (cell(a, b)[0] >= cell(1 - a, b)[0] && cell(a, b)[1] >= cell(a, 1 - b)[1]) out.push(`${a}${b}`);
  }
  return out;
}
function game(def, data) {
  const [A, B] = data?.players || [{name: "A", cooperate: "Cooperate", defect: "Act alone"}, {name: "B", cooperate: "Cooperate", defect: "Act alone"}];
  const payoffs = data?.payoffs || {};
  const eq = nash(payoffs);
  const keys = [["Both cooperate", "B acts alone"], ["A acts alone", "Both defect"]];
  const index = key => def.positions.findIndex(p => p.key === key);
  const cell = (a, b) => {
    const key = keys[a][b], [pa, pb] = payoffs[key] || ["?", "?"];
    return `<button type="button" class="fo-part fo-cell${eq.includes(`${a}${b}`) ? " fo-nash" : ""}" data-point="${index(key)}" tabindex="-1" aria-hidden="true"><span class="fo-pay"><b class="fo-pa">${esc(pa)}</b><b class="fo-pb">${esc(pb)}</b></span><small>${esc(key)}</small>${eq.includes(`${a}${b}`) ? '<em>Equilibrium</em>' : ""}</button>`;
  };
  return `<div class="fo-matrix" style="--pa:var(--chart-primary);--pb:var(--chart-secondary)">
    <span></span><span class="fo-col"><b class="fo-pb-name">${esc(B.name)}</b> ${esc(B.cooperate)}</span><span class="fo-col"><b class="fo-pb-name">${esc(B.name)}</b> ${esc(B.defect)}</span>
    <span class="fo-row"><b class="fo-pa-name">${esc(A.name)}</b> ${esc(A.cooperate)}</span>${cell(0, 0)}${cell(0, 1)}
    <span class="fo-row"><b class="fo-pa-name">${esc(A.name)}</b> ${esc(A.defect)}</span>${cell(1, 0)}${cell(1, 1)}
  </div><p class="fo-caption">Payoffs are ranked 4 (best) to 1 (worst): <b class="fo-pa">${esc(A.name)}</b> first, <b class="fo-pb">${esc(B.name)}</b> second. A ringed cell is an equilibrium, where neither side gains by switching alone.</p>`;
}

function behav(def, data) {
  return `<div class="fo-meters">${def.positions.map((p, i) => {
    const value = Math.max(0, Math.min(1, Number(data?.strength?.[p.key]) || 0)), lit = Math.round(value * 10);
    return `<button type="button" class="fo-part fo-meter" data-point="${i}" tabindex="-1" aria-hidden="true"><span class="fo-vu">${Array.from({length: 10}, (_, k) => `<i class="${k < lit ? "lit" : ""}" style="--k:${k}"></i>`).join("")}</span><b>${esc(p.key)}</b><small>${Math.round(value * 100)}%</small></button>`;
  }).join("")}</div><p class="fo-caption">How strongly each bias pulls on readers of this story.</p>`;
}

const drawers = {spectrum, prism, ethos, signal, macro, geopol, game, behav};

export function objectHTML(def, data) {
  const draw = drawers[def.id];
  return draw ? `<div class="fo fo-${def.id}">${draw(def, data)}</div>` : "";
}

// Small glyphs for the framework tabs.
export const glyphs = {
  spectrum: '<path d="M3 17a9 9 0 0 1 18 0"/><path d="M12 17l4-6"/>',
  prism: '<path d="M12 4l7 14H5z"/><path d="M2 12h6m8-1l6-3m-6 4l6 0m-6 1l6 3"/>',
  ethos: '<path d="M12 4l8 15H4z"/><circle cx="11" cy="13" r="1.6"/>',
  signal: '<circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="12" r="2"/><path d="M6 12h4m4 0h4"/>',
  macro: '<path d="M4 4v16h16"/><path d="M6 7c4 6 8 9 12 10M6 17c4-1 8-4 12-10"/>',
  geopol: '<circle cx="12" cy="12" r="8"/><path d="M12 5l2 7-2 7-2-7z"/>',
  game: '<rect x="4" y="4" width="16" height="16"/><path d="M12 4v16M4 12h16"/>',
  behav: '<path d="M5 20V12m5 8V6m5 14v-9m5 9V9"/>',
};
