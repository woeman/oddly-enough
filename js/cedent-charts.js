// Price charts for Cedent's market cards. The cards stay clean: a tap or click on one opens its chart
// (a week, a month, a year or five years, green when the price rose over that span and red when it
// fell), and on a desktop a moment's hover shows a small preview of the last month.
// The history comes from data/cedent/markets-history.json (tools/cedent-markets.mjs, refreshed every
// weekday by the "Market history" Action). An edition shows the history up to its own date.
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const RANGES = [["week", "Week", 8], ["month", "Month", 31], ["year", "Year", 366], ["5y", "5 years", 5 * 366]];
const shortDate = new Intl.DateTimeFormat("en-AU", {day: "numeric", month: "short", timeZone: "UTC"});
const longDate = new Intl.DateTimeFormat("en-AU", {day: "numeric", month: "short", year: "numeric", timeZone: "UTC"});
const asDate = iso => new Date(iso + "T00:00:00Z");
let history;
const load = () => history ||= fetch("./data/cedent/markets-history.json", {cache: "no-cache"}).then(r => r.ok ? r.json() : null).catch(() => null);

// A figure as the card writes it: index points with thousands commas, yields and cents with two decimals.
function figure(v, unit = "") {
  const digits = Math.abs(v) >= 1000 ? 0 : 2;
  const text = v.toLocaleString("en-AU", {minimumFractionDigits: digits, maximumFractionDigits: digits});
  return unit === "%" ? text + "%" : unit === "¢" ? text + "¢" : /^US\$/.test(unit) ? "US$" + text : text;
}

// The points for one span, ending on the edition's date (or the latest close before it).
function span(series, days, until) {
  const points = series.points.filter(([date]) => !until || date <= until);
  if (!points.length) return [];
  const end = asDate(points[points.length - 1][0]).getTime();
  const from = end - days * 864e5;
  let start = points.findIndex(([date]) => asDate(date).getTime() >= from);
  if (start > 0) start--; // keep the close before the span, so the change runs from there
  return points.slice(Math.max(start, 0));
}

function chartSVG(points, {width = 640, height = 300, pad = [44, 12, 26, 12], axes = true} = {}) {
  const [left, top, bottom, right] = axes ? pad : [2, 4, 4, 2];
  const values = points.map(([, v]) => v), lo = Math.min(...values), hi = Math.max(...values), room = (hi - lo) || Math.abs(hi) * .01 || 1;
  const t0 = asDate(points[0][0]).getTime(), t1 = asDate(points[points.length - 1][0]).getTime() || t0 + 1;
  const x = date => left + (asDate(date).getTime() - t0) / Math.max(t1 - t0, 1) * (width - left - right);
  const y = v => top + (hi + room * .06 - v) / (room * 1.12) * (height - top - bottom);
  const line = points.map(([date, v], i) => `${i ? "L" : "M"}${x(date).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const base = height - bottom;
  const ticks = axes ? [hi, (hi + lo) / 2, lo].map(v => `<line class="ck-chart-grid" x1="${left}" x2="${width - right}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="ck-chart-tick" x="${left - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${esc(figure(v).replace(/\.00$/, ""))}</text>`).join("") : "";
  const dates = axes ? `<text class="ck-chart-tick" x="${left}" y="${height - 6}">${esc(shortDate.format(asDate(points[0][0])))}</text><text class="ck-chart-tick" x="${width - right}" y="${height - 6}" text-anchor="end">${esc(shortDate.format(asDate(points[points.length - 1][0])))}</text>` : "";
  const [lastDate, lastValue] = points[points.length - 1];
  return {svg: `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${ticks}${dates}<path class="ck-chart-area" d="${line}L${x(lastDate).toFixed(1)} ${base}L${x(points[0][0]).toFixed(1)} ${base}Z"/><path class="ck-chart-line" d="${line}"/><circle class="ck-chart-dot" cx="${x(lastDate).toFixed(1)}" cy="${y(lastValue).toFixed(1)}" r="${axes ? 4 : 2.5}"/>${axes ? '<line class="ck-chart-cursor" y1="' + top + '" y2="' + base + '" hidden/>' : ""}</svg>`, x, y, left, right, width};
}

const change = points => {
  const first = points[0][1], last = points[points.length - 1][1];
  return {up: last >= first, pct: first ? (last - first) / Math.abs(first) * 100 : 0};
};
const changeText = (points, unit) => {
  const {up, pct} = change(points), diff = points[points.length - 1][1] - points[0][1];
  return unit === "%" ? `${up ? "▲" : "▼"} ${Math.abs(diff).toFixed(2)} pt` : `${up ? "▲" : "▼"} ${Math.abs(pct).toFixed(pct && Math.abs(pct) < 10 ? 2 : 1)}%`;
};

// The Royal Gazette of Rate Decisions: a row naming a central bank opens its policy rate's history.
const BANKS = [[/^Fed\b/i, "fed"], [/^RBA\b/i, "rba"]];

export function wireMarketCharts(root, issue) {
  const cards = [...root.querySelectorAll(".ck-brief[data-market]")];
  const until = issue.dateISO || "";
  const opener = () => Object.assign(document.createElement("button"), {type: "button", className: "ck-chart-open"});
  for (const card of cards) {
    const name = card.querySelector(".ck-brief-title h2")?.textContent.replace(/[●·].*$/, "").trim() || "this market";
    const open = opener();
    open.dataset.market = card.dataset.market; open.dataset.name = name;
    open.setAttribute("aria-label", `Price chart for ${name}`);
    open.setAttribute("aria-haspopup", "dialog");
    card.prepend(open);
  }
  for (const cell of root.querySelectorAll(".ck-table tr > :first-child")) {
    const name = cell.textContent.replace(/●/g, "").trim(), key = BANKS.find(([pattern]) => pattern.test(name))?.[1];
    if (!key) continue;
    const open = opener();
    open.dataset.market = key; open.dataset.name = name;
    open.className = "ck-chart-open ck-chart-row";
    open.textContent = "Chart";
    open.setAttribute("aria-label", `Rate history for the ${name}`);
    open.setAttribute("aria-haspopup", "dialog");
    cell.closest("tr").classList.add("ck-chart-tr");
    cell.append(open);
  }
  if (!root.querySelector(".ck-chart-open")) return;
  let dialog;
  async function show(key, label, range = "month") {
    const data = await load(), series = data?.series?.[key];
    dialog ||= Object.assign(document.createElement("dialog"), {className: "ck-chart"});
    if (!dialog.isConnected) {
      root.querySelector(".folio").append(dialog);
      dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
        const pick = event.target.closest("[data-range]");
        if (pick) draw(pick.dataset.range);
        if (event.target.closest(".ck-chart-close")) dialog.close();
      });
    }
    let current;
    const draw = which => {
      current = which;
      const days = RANGES.find(([key]) => key === which)[2];
      const points = series ? span(series, days, until) : [];
      if (points.length < 2) {
        dialog.innerHTML = `<div class="ck-chart-box"><button type="button" class="ck-chart-close" aria-label="Close">×</button><p class="ck-chart-name">${esc(label)}</p><p class="ck-chart-none">No history for this one yet.</p></div>`;
        return;
      }
      const {up} = change(points), unit = series.unit || "";
      const chart = chartSVG(points);
      const monthly = series.every === "month";
      dialog.innerHTML = `<div class="ck-chart-box ${up ? "is-up" : "is-down"}"><button type="button" class="ck-chart-close" aria-label="Close">×</button>
        <p class="ck-chart-name">${esc(series.name)}</p>
        <p class="ck-chart-now"><b>${esc(figure(points[points.length - 1][1], unit))}</b> <span class="ck-chart-change">${esc(changeText(points, unit))}</span> <span class="ck-chart-over">over the ${esc(RANGES.find(([key]) => key === which)[1].toLowerCase())}</span></p>
        <div class="ck-chart-plot" role="img" aria-label="${esc(`${series.name} from ${longDate.format(asDate(points[0][0]))} to ${longDate.format(asDate(points[points.length - 1][0]))}: ${up ? "up" : "down"}, ${changeText(points, unit)}`)}">${chart.svg}<p class="ck-chart-read" hidden></p></div>
        <div class="ck-chart-ranges" role="group" aria-label="Time span">${RANGES.map(([key, label, d]) => {
          const thin = monthly && d < 60;
          return `<button type="button" data-range="${key}" aria-pressed="${key === which}"${thin ? " disabled" : ""}>${label}</button>`;
        }).join("")}</div>
        <p class="ck-chart-source">${monthly ? "Monthly figures" : "Daily closes"} to ${esc(longDate.format(asDate(points[points.length - 1][0])))}, from ${esc(series.source)}.</p></div>`;
      // Run a finger or the pointer along the line to read any day's figure.
      const plot = dialog.querySelector(".ck-chart-plot"), svg = plot.querySelector("svg"), cursor = svg.querySelector(".ck-chart-cursor"), read = plot.querySelector(".ck-chart-read");
      const near = event => {
        const box = svg.getBoundingClientRect(), at = (event.clientX - box.left) / box.width * chart.width;
        let best = points[0];
        for (const p of points) if (Math.abs(chart.x(p[0]) - at) < Math.abs(chart.x(best[0]) - at)) best = p;
        cursor.setAttribute("x1", chart.x(best[0])); cursor.setAttribute("x2", chart.x(best[0])); cursor.hidden = false;
        read.textContent = `${longDate.format(asDate(best[0]))}: ${figure(best[1], unit)}`; read.hidden = false;
      };
      plot.addEventListener("pointermove", near);
      plot.addEventListener("pointerdown", near);
      plot.addEventListener("pointerleave", () => { cursor.hidden = true; read.hidden = true; });
    };
    if (series?.rate) range = "5y";
    else if (monthOnly(series) && (range === "week" || range === "month")) range = "year";
    draw(range);
    if (!dialog.open) dialog.showModal?.();
    dialog.querySelector(`[data-range="${current}"]`)?.focus({preventScroll: true});
  }
  const monthOnly = series => series?.every === "month";
  root.addEventListener("click", event => {
    const button = event.target.closest?.(".ck-chart-open");
    if (button) { hidePeek(); show(button.dataset.market, button.dataset.name); }
  });
  // On a desktop, resting the pointer on a card shows the last month in a small box over it.
  let peek, timer;
  const hidePeek = () => { clearTimeout(timer); if (peek) peek.hidden = true; };
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  for (const card of cards) {
    card.addEventListener("pointerenter", () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const series = (await load())?.series?.[card.dataset.market];
        const points = series ? span(series, monthOnly(series) ? 366 : 31, until) : [];
        if (points.length < 2 || !card.matches(":hover")) return;
        peek ||= Object.assign(document.createElement("div"), {className: "ck-chart-peek"});
        if (!peek.isConnected) root.querySelector(".folio").append(peek);
        const {up} = change(points);
        peek.className = `ck-chart-peek ${up ? "is-up" : "is-down"}`;
        peek.innerHTML = `<p><b>${esc(monthOnly(series) ? "Past year" : "Past month")}</b> <span class="ck-chart-change">${esc(changeText(points, series.unit))}</span></p>${chartSVG(points, {width: 220, height: 70, axes: false}).svg}<p class="ck-chart-hint">Click for the full chart</p>`;
        const box = card.getBoundingClientRect(), folio = root.querySelector(".folio").getBoundingClientRect();
        // Over the card's own picture, centred on the card, so it hides nothing but the card being pointed at.
        const left = Math.min(box.left - folio.left + (box.width - 240) / 2, folio.width - 248);
        peek.style.left = `${Math.max(left, 8)}px`;
        peek.style.top = `${box.top - folio.top + 6}px`;
        peek.hidden = false;
      }, 350);
    });
    card.addEventListener("pointerleave", hidePeek);
  }
}
