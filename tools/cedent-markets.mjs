#!/usr/bin/env node
// Price history for Cedent's market cards: five years of closes for each market, kept in
// data/cedent/markets-history.json and drawn as charts when a reader taps a card.
//
//   node tools/cedent-markets.mjs
//
// The "Market history" Action runs this every weekday after the US close and commits the file, so
// the charts follow the markets with no hand work. Each market is tried at Yahoo Finance's chart
// service first, then at the St. Louis Fed's FRED. A market that no source answers keeps the
// history it already had, and the run reports it.
//
// To keep the file small, the last 400 days keep every close and older years keep one close a week.
import {existsSync, readFileSync, writeFileSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "data/cedent/markets-history.json");

// key: the card it belongs to (see MARKET_KEYS in js/news.js). scale turns the source's figure into
// the card's own unit (the Aussie dollar is quoted in US cents on the card).
export const MARKETS = [
  {key: "sp500", name: "S&P 500", yahoo: "^GSPC", fred: "SP500"},
  {key: "nasdaq", name: "Nasdaq", yahoo: "^IXIC", fred: "NASDAQCOM"},
  {key: "dow", name: "Dow", yahoo: "^DJI", fred: "DJIA"},
  {key: "asx200", name: "ASX 200", yahoo: "^AXJO"},
  {key: "nikkei", name: "Nikkei 225", yahoo: "^N225", fred: "NIKKEI225"},
  {key: "hang-seng", name: "Hang Seng", yahoo: "^HSI"},
  {key: "ftse", name: "FTSE 100", yahoo: "^FTSE"},
  {key: "audusd", name: "AUD / USD", unit: "¢", yahoo: "AUDUSD=X", fred: "DEXUSAL", scale: 100},
  {key: "gold", name: "Gold", unit: "US$ an ounce", yahoo: "GC=F"},
  {key: "brent", name: "Brent crude", unit: "US$ a barrel", yahoo: "BZ=F", fred: "DCOILBRENTEU"},
  {key: "iron-ore", name: "Iron ore", unit: "US$ a tonne", yahoo: "TIO=F", fred: "PIORECRUSDM"},
  {key: "vix", name: "VIX", yahoo: "^VIX", fred: "VIXCLS"},
  {key: "au-10-year", name: "Australia 10-year", unit: "%", fred: "IRLTLT01AUM156N"},
  {key: "us-10-year", name: "US 10-year", unit: "%", yahoo: "^TNX", fred: "DGS10"},
  {key: "bitcoin", name: "Bitcoin", unit: "US$", yahoo: "BTC-USD", fred: "CBBTCUSD"},
  // The Royal Gazette of Rate Decisions: each central bank's policy rate.
  {key: "fed", name: "Fed funds target (upper end)", unit: "%", rate: true, fred: "DFEDTARU"},
  {key: "rba", name: "RBA cash rate target", unit: "%", rate: true, rba: true, fred: "IRSTCI01AUM156N"},
];

const AGENT = {"User-Agent": "Mozilla/5.0 (compatible; OddlyEnoughCharts/1.0)"};
const day = ms => new Date(ms).toISOString().slice(0, 10);
const since = day(Date.now() - 5.2 * 365.25 * 864e5);

async function yahoo(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=5y&interval=1d`;
  const response = await fetch(url, {headers: AGENT});
  if (!response.ok) throw new Error(`Yahoo ${response.status}`);
  const result = (await response.json())?.chart?.result?.[0];
  const times = result?.timestamp || [], closes = result?.indicators?.quote?.[0]?.close || [];
  const offset = (result?.meta?.gmtoffset || 0) * 1000;
  return times.map((t, i) => [day(t * 1000 + offset), closes[i]]).filter(([, v]) => Number.isFinite(v));
}

// The RBA's own daily table F1 (money market rates): the cash rate target is the column of that name.
async function rba() {
  const response = await fetch("https://www.rba.gov.au/statistics/tables/csv/f1-data.csv", {headers: AGENT});
  if (!response.ok) throw new Error(`RBA ${response.status}`);
  const rows = (await response.text()).replace(/^\uFEFF/, "").split(/\r?\n/).map(line => line.split(",").map(cell => cell.replace(/^"|"$/g, "").trim()));
  const title = rows.find(row => /^title$/i.test(row[0])) || [];
  const column = title.findIndex(cell => /cash rate target/i.test(cell));
  if (column < 1) throw new Error(`no cash rate target column (${rows.slice(0, 3).map(r => r.slice(0, 3).join("|")).join(" / ")})`);
  const months = {jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12"};
  const iso = text => {
    let m = /^(\d{1,2})[-\s/]([A-Za-z]{3})[-\s/](\d{2,4})$/.exec(text);
    if (m && months[m[2].toLowerCase()]) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${months[m[2].toLowerCase()]}-${m[1].padStart(2, "0")}`;
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
    if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    return /^\d{4}-\d\d-\d\d$/.test(text) ? text : "";
  };
  const points = rows.filter(row => (row[column] ?? "") !== "").map(row => [iso(row[0] || ""), Number(row[column])]).filter(([date, v]) => date && Number.isFinite(v) && date >= since);
  if (!points.length) throw new Error(`no dated rows (sample: ${rows.slice(11, 13).map(r => r.slice(0, column + 1).join("|")).join(" / ")})`);
  return points;
}

async function fred(id) {
  const response = await fetch(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${encodeURIComponent(id)}&cosd=${since}`, {headers: AGENT});
  if (!response.ok) throw new Error(`FRED ${response.status}`);
  return (await response.text()).trim().split("\n").slice(1).map(line => line.split(","))
    .map(([date, value]) => [date, Number(value)]).filter(([date, v]) => /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(v));
}

// Every close in the last 400 days; before that, the last close of each week (or each month's figure).
function thin(points) {
  const recent = day(Date.now() - 400 * 864e5);
  const out = [];
  for (const point of points) {
    if (point[0] < since) continue;
    const last = out[out.length - 1];
    const week = date => { const d = new Date(date + "T00:00:00Z"); return Math.floor((d.getTime() / 864e5 + 3) / 7); };
    if (last && point[0] < recent && week(point[0]) === week(last[0])) out[out.length - 1] = point;
    else out.push(point);
  }
  return out;
}
const round = v => Number(v.toPrecision(v >= 1000 ? 7 : 5));

const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {series: {}};
const series = {}, report = [];
for (const market of MARKETS) {
  let points = [], source = "";
  for (const [name, get, id] of [["Yahoo Finance", yahoo, market.yahoo], ["the Reserve Bank of Australia", rba, market.rba], ["FRED, Federal Reserve Bank of St. Louis", fred, market.fred]]) {
    if (!id) continue;
    try {
      points = (await get(id)).sort((a, b) => a[0] < b[0] ? -1 : 1);
      if (points.length >= 24) { source = name; break; }
      report.push(`${market.key}: ${name} sent only ${points.length} points`);
    } catch (error) { report.push(`${market.key}: ${name} failed (${error.message})`); }
    points = [];
  }
  if (!points.length) {
    if (old.series?.[market.key]) { series[market.key] = old.series[market.key]; report.push(`${market.key}: kept the earlier history`); }
    else report.push(`${market.key}: no history`);
    continue;
  }
  const gaps = points.slice(1).map((p, i) => (new Date(p[0]) - new Date(points[i][0])) / 864e5).sort((a, b) => a - b);
  const every = gaps[Math.floor(gaps.length / 2)] > 20 ? "month" : "day";
  series[market.key] = {name: market.name, ...(market.unit ? {unit: market.unit} : {}), ...(market.rate ? {rate: true} : {}), source, every,
    points: thin(points).map(([date, v]) => [date, round(v * (market.scale || 1))])};
}
writeFileSync(OUT, JSON.stringify({updated: new Date().toISOString(), series}) + "\n");
console.log(`Wrote ${Object.keys(series).length} of ${MARKETS.length} markets to data/cedent/markets-history.json`);
for (const line of report) console.log("  " + line);
