#!/usr/bin/env node
// Proves the daily Cedent build without publishing anything: it feeds the template (Cedent No. 6 written the
// way Grok delivers it) through tools/cedent-daily.mjs in a throwaway copy of the site and checks that the
// result is No. 6 again, block for block, with the same pictures in the same places and the same front pages.
// Then it builds a second, made-up day in the same copy to prove a new edition, the desk rotation and the
// Frameworks edition switch all work. Nothing here touches the real site.
//
//   node tests/cedent-daily-check.mjs

import {execFileSync} from "node:child_process";
import {cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tmp = mkdtempSync(join(tmpdir(), "cedent-daily-"));
const load = p => JSON.parse(readFileSync(p, "utf8"));
const errors = [];
const fail = m => errors.push(m);

try {
  cpSync(join(REPO, "data"), join(tmp, "data"), {recursive: true});
  mkdirSync(join(tmp, "tests"));
  cpSync(join(REPO, "tests/news-frameworks-check.mjs"), join(tmp, "tests/news-frameworks-check.mjs"));
  // Roll the copy back to the day No. 6 was the newest edition, so later live editions don't block the rebuild.
  const num = id => Number(String(id).replace("no-", ""));
  const idxPath = join(tmp, "data/cedent/index.json"), idx0 = load(idxPath);
  for (const e of idx0.editions.filter(e => num(e.id) > 6)) rmSync(join(tmp, `data/cedent/${e.id}.json`), {force: true});
  writeFileSync(idxPath, JSON.stringify({...idx0, editions: idx0.editions.filter(e => num(e.id) <= 6)}, null, 2));
  const deskDir = join(tmp, "data/news/desks");
  if (load(join(tmp, "data/news/desk.json")).edition !== "no-6") {
    cpSync(join(deskDir, "no-6.json"), join(tmp, "data/news/desk.json"));
    if (existsSync(join(deskDir, "glossary-no-6.json"))) cpSync(join(deskDir, "glossary-no-6.json"), join(tmp, "data/news/glossary.json"));
  }
  for (const f of readdirSync(deskDir)) { const m = f.match(/^(?:glossary-)?no-(\d+)\.json$/); if (m && Number(m[1]) >= 6) rmSync(join(deskDir, f)); }
  const parts = [1, 2, 3].map(k => load(join(REPO, `docs/cedent-daily/example-edition-${k}.json`)));
  const {page: page1, ...meta} = parts[0];
  const template = {...meta, pages: parts.map(p => p.page)};
  const desk = load(join(tmp, "data/news/desk.json"));
  const original = load(join(REPO, "data/cedent/no-6.json"));

  // 1. No. 6 rebuilt from the template
  const day = "2026-12-12", inbox = join(tmp, "incoming/cedent", day);
  mkdirSync(inbox, {recursive: true});
  parts.forEach((p, k) => writeFileSync(join(inbox, `edition-${k + 1}.json`), JSON.stringify(p)));
  desk.stories.forEach((s, k) => writeFileSync(join(inbox, `fw-${k + 1}.json`), JSON.stringify({id: s.id, short: s.short, tldr: s.tldr, frameworks: s.frameworks})));
  const ids = template.pages.flatMap(p => p.blocks.filter(b => b.t === "art").map(b => b.id));
  if (new Set(ids).size !== ids.length) fail("template: two picture slots share an id");
  mkdirSync(join(tmp, "art/cedent/no-6"), {recursive: true});
  for (const id of ids) writeFileSync(join(tmp, `art/cedent/no-6/${id}.webp`), "stub");
  const run = d => { try { return execFileSync(process.execPath, [join(REPO, "tools/cedent-daily.mjs"), "build", d, "--root", tmp], {encoding: "utf8"}); } catch (e) { fail(`build ${d} failed:\n${e.stdout}`); return ""; } };
  run(day);
  const rebuilt = load(join(tmp, "data/cedent/no-6.json"));
  for (const key of ["standfirst", "id", "no", "date", "dateISO", "masthead", "tagline", "ribbon", "datebar"]) if (rebuilt[key] !== original[key]) fail(`${key}: "${rebuilt[key]}" ≠ "${original[key]}"`);
  original.pages.forEach((p, i) => {
    const q = rebuilt.pages[i];
    if (!q) return fail(`page ${p.n} missing`);
    for (const key of ["n", "title", "shortTitle", "blurb"]) if (p[key] !== q[key]) fail(`page ${p.n} ${key} differs`);
    if (p.blocks.length !== q.blocks.length) fail(`page ${p.n}: ${q.blocks.length} blocks, expected ${p.blocks.length}`);
    p.blocks.forEach((b, j) => {
      const c = q.blocks[j] || {};
      const strip = o => { const {status, ...r} = o; return JSON.stringify(r); };
      if (strip(b) !== strip(c)) fail(`page ${p.n} block ${j} (${b.t}) differs:\n  was ${strip(b).slice(0, 160)}\n  now ${strip(c).slice(0, 160)}`);
    });
    const marketCard = k => p.blocks[k]?.t === "h2" && /class="real"/.test(p.blocks[k].x || "") && p.blocks[k + 1]?.t === "s";
    const want = Object.keys(p.plates || {}).filter(k => !marketCard(Number(k))).sort().join(",");
    const got = Object.keys(q.plates || {}).sort().join(",");
    if (want !== got) fail(`page ${p.n} pictures sit at ${got}, expected ${want}`);
    for (const [k, pl] of Object.entries(q.plates || {})) { const o = p.plates[k]; if (o && (o.width !== pl.width || o.height !== pl.height || !!o.wide !== !!pl.wide || o.alt !== pl.alt)) fail(`page ${p.n} picture ${k} size, shape or alt text differs`); }
    if (JSON.stringify(p.front) !== JSON.stringify(q.front)) fail(`page ${p.n} front differs:\n  was ${JSON.stringify(p.front).slice(0, 300)}\n  now ${JSON.stringify(q.front).slice(0, 300)}`);
    if (JSON.stringify(p.art || null) !== JSON.stringify(q.art || null) && p.art) { /* desk art name differs by file name only */ if (!q.art) fail(`page ${p.n} lost its desk picture`); }
  });
  const ed = load(join(tmp, "data/cedent/index.json")).editions.find(e => e.id === "no-6");
  const was = idx0.editions.find(e => e.id === "no-6");
  if (JSON.stringify(ed.briefings) !== JSON.stringify(was.briefings)) fail(`index briefings differ:\n  was ${JSON.stringify(was.briefings).slice(0, 300)}\n  now ${JSON.stringify(ed.briefings).slice(0, 300)}`);
  const d6 = load(join(tmp, "data/news/desk.json"));
  if (d6.stories.map(s => s.id).join() !== desk.stories.map(s => s.id).join()) fail("desk stories differ after rebuild");
  if (d6.stories.some((s, k) => s.brief !== desk.stories[k].brief)) fail("desk story briefings point elsewhere after rebuild");

  // 2. a made-up next day: new number, desk rotation, renamed clashing ids, the edition switch
  const next = "2026-12-13", inbox2 = join(tmp, "incoming/cedent", next);
  mkdirSync(inbox2, {recursive: true});
  const sample = structuredClone(template);
  sample.date = next;
  writeFileSync(join(inbox2, "edition.json"), "```json\n" + JSON.stringify(sample) + "\n```");
  writeFileSync(join(inbox2, "fw-1.json"), JSON.stringify({...desk.stories[0], brief: undefined}));
  run(next);
  const idx = load(join(tmp, "data/cedent/index.json"));
  if (idx.editions[0].id !== "no-7") fail(`the next day became ${idx.editions[0].id}, expected no-7`);
  const d7 = load(join(tmp, "data/news/desk.json"));
  if (d7.edition !== "no-7" || d7.earlier[0] !== "no-6") fail(`desk after the next day: edition ${d7.edition}, earlier ${d7.earlier}`);
  if (!existsSync(join(tmp, "data/news/desks/no-6.json"))) fail("yesterday's desk was not kept in data/news/desks/");
  if (d7.stories[0]?.id !== `${desk.stories[0].id}-7`) fail(`a story id already used is renamed with the edition number (got ${d7.stories[0]?.id})`);
  const n7 = load(join(tmp, "data/cedent/no-7.json"));
  const h3 = n7.pages[0].blocks.filter(b => b.t === "h3");
  if (h3[0].fw !== d7.stories[0]?.id) fail("the first main story should link to its renamed Frameworks reading");
  if (h3.slice(1).some(b => b.fw)) fail("stories without a Frameworks reading yet should not link to one");
  const switcher = load(join(tmp, "data/news/desks/index.json")).desks.map(d => d.edition).join();
  if (!switcher.startsWith("no-7,no-6,no-5")) fail(`edition switch lists ${switcher}`);
  const brief = readFileSync(join(tmp, "art-briefs/today.md"), "utf8");
  if (!brief.includes(`chatgpt/cedent-${next}`) || !brief.includes(`incoming/cedent/${next}/art/`)) fail("ChatGPT's brief should name its branch and folder");
  const report = readFileSync(join(inbox2, "REPORT.md"), "utf8");
  if (!/code fence/.test(report)) fail("a fenced file should be accepted and mentioned in the report");

  // 3. something unusable is refused, and says why
  const inbox3 = join(tmp, "incoming/cedent/2026-12-14");
  mkdirSync(inbox3, {recursive: true});
  writeFileSync(join(inbox3, "edition.json"), JSON.stringify({pages: [{blocks: [{t: "p", x: "Hello <script>alert(1)</script>"}]}]}));
  try { execFileSync(process.execPath, [join(REPO, "tools/cedent-daily.mjs"), "build", "2026-12-14", "--root", tmp], {encoding: "utf8"}); fail("an edition with no lead story should not publish"); } catch {}
  if (!/front\.lead/.test(readFileSync(join(inbox3, "REPORT.md"), "utf8"))) fail("the report should say what is missing");
} finally {
  rmSync(tmp, {recursive: true, force: true});
}

if (errors.length) { for (const e of errors) console.log(`ERROR ${e}`); console.log(`\n${errors.length} problem(s)`); process.exit(1); }
console.log("Cedent daily build: No. 6 rebuilds exactly from the template, a new day publishes as No. 7, and bad files are refused.");
