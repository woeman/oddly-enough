#!/usr/bin/env node
// Checks that every story on the news desk has a complete reading for every framework.
//   node tests/news-frameworks-check.mjs               checks data/news/desk.json
//   node tests/news-frameworks-check.mjs path/to.json   checks a draft (a whole desk file, or one story object)
// The rules are in editorial/frameworks.md. Errors mean the FRAMEWORKS page will show gaps.
import {readFileSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [], warnings = [];
const load = path => JSON.parse(readFileSync(path, "utf8"));
const defs = load(join(ROOT, "data/news/frameworks.json")).frameworks;
const concepts = load(join(ROOT, "data/news/concepts.json")).concepts;
for (const [id, c] of Object.entries(concepts)) for (const k of ["name", "gist", "who", "work", "year"]) if (!c[k]) errors.push(`concept ${id}: missing "${k}"`);
const conceptRefs = (text, where) => { for (const [, id] of String(text).matchAll(/\{\{([a-z0-9-]+)(?:\|[^}]+)?\}\}/g)) if (!concepts[id]) errors.push(`${where}: unknown concept "${id}" (add it to data/news/concepts.json)`); };
const file = process.argv[2] ? resolve(process.argv[2]) : join(ROOT, "data/news/desk.json");
const input = load(file);
const stories = Array.isArray(input.stories) ? input.stories : [input];
const unit = v => typeof v === "number" && v >= 0 && v <= 1;
const words = paras => paras.join(" ").split(/\s+/).filter(Boolean).length;

function checkObject(id, entry, where, def) {
  const keys = def.positions.map(p => p.key);
  if (id === "prism" && !keys.includes(entry.focus)) errors.push(`${where}: "focus" must name one of ${keys.join(", ")}`);
  if (id === "ethos") {
    const w = keys.map(k => entry.weights?.[k]);
    if (!w.every(unit)) errors.push(`${where}: "weights" needs a 0–1 number for each of ${keys.join(", ")}`);
    else if (Math.abs(w.reduce((a, b) => a + b, 0) - 1) > .02) warnings.push(`${where}: weights add to ${w.reduce((a, b) => a + b, 0).toFixed(2)}, not 1`);
  }
  if (id === "signal" || id === "geopol") {
    const field = id === "signal" ? "nodes" : "bearings";
    for (const k of keys) if (typeof entry[field]?.[k] !== "string" || !entry[field][k].trim()) errors.push(`${where}: "${field}.${k}" needs a short label`);
      else if (entry[field][k].length > 70) warnings.push(`${where}: "${field}.${k}" is long for the diagram (${entry[field][k].length} characters; aim for under 60)`);
  }
  if (id === "macro") for (const k of keys) {
    const v = entry.shifts?.[k];
    if (typeof v !== "number" || v < -1 || v > 1) errors.push(`${where}: "shifts.${k}" needs a number from -1 to 1`);
  }
  if (id === "game") {
    if (!Array.isArray(entry.players) || entry.players.length !== 2 || !entry.players.every(p => p?.name && p.cooperate && p.defect))
      errors.push(`${where}: "players" needs two entries, each with name, cooperate and defect`);
    for (const k of keys) {
      const pay = entry.payoffs?.[k];
      if (!Array.isArray(pay) || pay.length !== 2 || !pay.every(n => Number.isInteger(n) && n >= 1 && n <= 4)) errors.push(`${where}: "payoffs.${k}" needs two whole numbers from 1 to 4`);
    }
  }
  if (id === "behav") for (const k of keys) if (!unit(entry.strength?.[k])) errors.push(`${where}: "strength.${k}" needs a number from 0 to 1`);
}

for (const story of stories) {
  const sid = story.id || "(story without id)";
  if (story.readings && Object.keys(story.readings).length) warnings.push(`${sid}: "readings" is the old format; move it under "frameworks"`);
  if (!story.tldr?.line) warnings.push(`${sid}: no "tldr" yet`);
  else {
    if (!story.tldr.verdict) warnings.push(`${sid} › tldr: no "verdict" naming the lenses that matter and the ones that don't`);
    if (story.tldr.line.length > 140) warnings.push(`${sid} › tldr: the line runs to ${story.tldr.line.length} characters; aim for under 140`);
    for (const [lens, text] of Object.entries(story.tldr.lenses || {})) {
      if (!defs.some(d => d.id === lens)) errors.push(`${sid} › tldr: "${lens}" is not a framework`);
      else if (typeof text !== "string" || !text.trim()) errors.push(`${sid} › tldr › ${lens}: empty`);
      else if (text.length > 90) warnings.push(`${sid} › tldr › ${lens}: ${text.length} characters; keep it under 90`);
    }
    for (const d of defs) if (!story.tldr.lenses?.[d.id]) warnings.push(`${sid} › tldr: no line for ${d.id}`);
  }
  const prismDef = defs.find(d => d.id === "prism"), cards = story.frameworks?.prism?.cards;
  if (prismDef && cards) for (const [key, card] of Object.entries(cards)) {
    if (!prismDef.positions.some(p => p.key === key)) errors.push(`${sid} › prism › cards: "${key}" is not a Prism thinker`);
    if (!card.verdict || !card.watch) errors.push(`${sid} › prism › cards › ${key}: needs "verdict" and "watch"`);
    if (card.spar && !prismDef.positions.some(p => p.key === card.spar)) errors.push(`${sid} › prism › cards › ${key}: sparring partner "${card.spar}" is not a Prism thinker`);
  }
  for (const def of defs) {
    const where = `${sid} › ${def.id}`;
    const entry = story.frameworks?.[def.id];
    if (!entry) { errors.push(`${where}: missing`); continue; }
    if (typeof entry.summary !== "string" || !entry.summary.trim()) errors.push(`${where}: "summary" is missing`);
    else if (entry.summary.length > 220) warnings.push(`${where}: summary runs to ${entry.summary.length} characters; aim for one sentence`);
    for (const {key} of def.positions) {
      const paras = entry.positions?.[key];
      if (!Array.isArray(paras) || !paras.length || !paras.every(p => typeof p === "string" && p.trim())) errors.push(`${where} › ${key}: no reading`);
      else if (words(paras) > 140) warnings.push(`${where} › ${key}: ${words(paras)} words; aim for 30–100`);
      else if (words(paras) < 30) warnings.push(`${where} › ${key}: ${words(paras)} words; aim for 30–100`);
    }
    for (const key of Object.keys(entry.positions || {})) if (!def.positions.some(p => p.key === key)) errors.push(`${where}: unknown position "${key}" (check spelling against data/news/frameworks.json)`);
    if (!["blazing", "smouldering", "frosted"].includes(entry.fit?.level) || !entry.fit?.reason) errors.push(`${where}: "fit" needs a level (blazing, smouldering or frosted) and a reason`);
    if (!entry.takeaway) warnings.push(`${where}: no "takeaway" yet`);
    for (const {key} of def.positions) if (!entry.deep?.[key]?.length) warnings.push(`${where} › ${key}: no deep read yet`);
    for (const k of Object.keys(entry.deep || {})) if (!def.positions.some(p => p.key === k)) errors.push(`${where}: deep read for unknown position "${k}"`);
    for (const text of [entry.summary, entry.takeaway, ...Object.values(entry.positions || {}).flat(), ...Object.values(entry.deep || {}).flat()]) if (text) conceptRefs(text, where);
    // The short format (three visible points and three Deep Read points per position). Optional for older
    // stories, but once a lens has it, every position must have all six, each one short sentence.
    if (entry.rows) {
      if (!Array.isArray(def.rows) || def.rows.length !== 6) errors.push(`${def.id}: frameworks.json needs six "rows" labels`);
      for (const {key} of def.positions) {
        const r = entry.rows[key];
        if (!r) { errors.push(`${where} › ${key}: no short points (rows) while other positions have them`); continue; }
        for (const part of ["read", "deep"]) {
          if (!Array.isArray(r[part]) || r[part].length !== 3 || !r[part].every(t => typeof t === "string" && t.trim())) { errors.push(`${where} › ${key}: rows.${part} needs three sentences`); continue; }
          r[part].forEach((t, i) => {
            const n = t.split(/\s+/).filter(Boolean).length;
            if (n > 24) errors.push(`${where} › ${key} › ${def.rows?.[part === "read" ? i : i + 3] || part}: ${n} words; keep each point to one short sentence (at most 20)`);
            else if (n > 20) warnings.push(`${where} › ${key} › ${def.rows?.[part === "read" ? i : i + 3] || part}: ${n} words; aim for 20 or fewer`);
            if (/\{\{|<[a-z]/i.test(t)) errors.push(`${where} › ${key}: rows hold plain sentences, no concept markers or HTML`);
          });
        }
        if (r.concept != null && !concepts[r.concept]) errors.push(`${where} › ${key}: rows.concept "${r.concept}" is not in data/news/concepts.json`);
      }
      for (const k of Object.keys(entry.rows)) if (!def.positions.some(p => p.key === k)) errors.push(`${where}: rows for unknown position "${k}"`);
    }
    checkObject(def.id, entry, where, def);
  }
}

if (input.metrics) for (const m of input.metrics) {
  if (m.series) {
    const dates = m.series.points?.map(p => p[0]) || [];
    if (dates.some((d, i) => !/^\d{4}-\d{2}-\d{2}$/.test(d) || (i && d <= dates[i - 1]))) errors.push(`metric ${m.id}: series dates must be YYYY-MM-DD and ascending`);
  }
  if (!/^https?:\/\//.test(m.url || "")) errors.push(`metric ${m.id || m.label}: needs a source URL`);
}

for (const w of warnings) console.log("warning  " + w);
for (const e of errors) console.log("ERROR    " + e);
console.log(errors.length ? `\n${errors.length} error(s) in ${file}` : `OK: ${stories.length} stories × ${defs.length} frameworks complete (${warnings.length} warnings)`);
process.exit(errors.length ? 1 : 0);
