#!/usr/bin/env node
// The daily Cedent: turns what Grok and ChatGPT deliver into a published edition, with no hand work.
//
//   node tools/cedent-daily.mjs collect                 copy today's deliveries from every cedent branch into incoming/
//   node tools/cedent-daily.mjs build 2026-12-13        build that day's edition from incoming/cedent/2026-12-13/
//   node tools/cedent-daily.mjs build 2026-12-13 --root /tmp/site   the same, into a copy of the site (dry run)
//   node tools/cedent-daily.mjs dates                   the dates in incoming/ that are new enough to build
//   node tools/cedent-daily.mjs template                rewrite the examples in docs/cedent-daily/ from No. 6
//
// What arrives (all in incoming/cedent/<date>/, see docs/cedent-daily/README.md):
//   edition-1.json, edition-2.json, edition-3.json   Grok: the paper, one page each, in the block format of
//                       data/cedent/no-6.json with "ref" labels (docs/cedent-daily/example-edition-*.json)
//   fw-1.json … fw-5.json  Grok: one Frameworks story each, in the format of data/news/desk.json stories
//   art/<slot id>.png   ChatGPT: one picture per slot listed in art-briefs/today.md (png, jpg or webp; a zip also works)
//
// What it writes: data/cedent/no-N.json and its entry in data/cedent/index.json, art/cedent/no-N/<slot id>.webp,
// data/news/desk.json (yesterday's desk moves to data/news/desks/), data/news/glossary.json,
// data/news/desks/index.json (the Frameworks edition switch), art-briefs/<date>.md and art-briefs/today.md
// (ChatGPT's brief), and incoming/cedent/<date>/REPORT.md. It exits 1 only when nothing can be published.

import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {basename, dirname, extname, join, relative, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const ROOT = resolve(opt("--root") || REPO);
const at = (...p) => join(ROOT, ...p);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------------------------------------------------------------- small helpers
const readJSON = path => JSON.parse(readFileSync(path, "utf8"));
const writeJSON = (path, data, indent = 1) => { mkdirSync(dirname(path), {recursive: true}); writeFileSync(path, JSON.stringify(data, null, indent) + "\n"); };
const plain = s => String(s ?? "").replace(/<\/?[a-zA-Z][^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const words = s => plain(s).split(/\s+/).filter(Boolean).length;
const slug = s => plain(s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
const sydneyToday = () => new Intl.DateTimeFormat("en-CA", {timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit"}).format(new Date());
const longDate = iso => new Date(iso + "T12:00:00Z").toLocaleDateString("en-AU", {weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC"}).replace(/,/g, "");

// Grok sometimes wraps a file in a code fence or leaves a trailing comma; both are forgiven, and reported.
function lenientJSON(path, notes) {
  let text = readFileSync(path, "utf8").replace(/^﻿/, "").trim();
  const fenced = text.match(/^```[a-z]*\s*\n([\s\S]*?)\n```\s*$/i);
  if (fenced) { text = fenced[1]; notes.push(`${basename(path)} was wrapped in a code fence; the fence was removed.`); }
  try { return JSON.parse(text); } catch (first) {
    const fixed = text.replace(/,(\s*[}\]])/g, "$1").replace(/[“”]/g, m => m); // trailing commas only
    try { const data = JSON.parse(fixed); notes.push(`${basename(path)} had trailing commas; they were removed.`); return data; }
    catch { throw new Error(`${basename(path)} is not valid JSON: ${first.message}`); }
  }
}

// ---------------------------------------------------------------- HTML allow-list
// Grok's text is published as HTML, so only plain inline formatting and safe links survive.
const INLINE = new Set(["b", "strong", "i", "em", "a", "span", "br", "sup", "sub", "small", "abbr", "q", "cite", "u", "s", "mark", "code"]);
const COLOPHON = new Set([...INLINE, "h2", "p", "dl", "div", "dt", "dd", "ul", "ol", "li"]);
const SPAN_CLASSES = new Set(["real", "sample", "up", "down", "flat", "aside", "note", "pg", "colophon"]);
function sanitize(html, allowed = INLINE, problems = null) {
  let out = String(html ?? "");
  out = out.replace(/<(script|style|iframe|object|embed|svg|math|template)\b[\s\S]*?<\/\1\s*>/gi, () => { problems?.push("removed a script, style or embedded object"); return ""; });
  out = out.replace(/<!--[\s\S]*?-->/g, "");
  out = out.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (tag, name, attrs) => {
    name = name.toLowerCase();
    if (!allowed.has(name)) return "";
    if (tag.startsWith("</")) return `</${name}>`;
    const keep = [];
    for (const [, key, , v1, v2] of attrs.matchAll(/([a-zA-Z-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
      const k = key.toLowerCase(), v = (v1 ?? v2 ?? "").replace(/"/g, "&quot;");
      if (k === "href" && name === "a") { if (/^https?:\/\//i.test(v.trim()) || /^#[\w/-]*$/.test(v.trim())) keep.push(`href="${v.trim()}"`); }
      else if (k === "title") keep.push(`title="${v}"`);
      else if (k === "class") { const cls = v.split(/\s+/).filter(c => SPAN_CLASSES.has(c)); if (cls.length) keep.push(`class="${cls.join(" ")}"`); }
      else if (k === "rel" && name === "a") keep.push('rel="noopener noreferrer"');
      else if (k === "target" && name === "a") keep.push('target="_blank"');
    }
    if (name === "a" && keep.some(a => a.startsWith('href="http'))) {
      if (!keep.some(a => a.startsWith("rel="))) keep.push('rel="noopener noreferrer"');
      if (!keep.some(a => a.startsWith("target="))) keep.push('target="_blank"');
    }
    return `<${name}${keep.length ? " " + keep.join(" ") : ""}>`;
  });
  out = out.replace(/\s+on[a-z]+\s*=/gi, " ");
  // A bare ● before a figure is Grok's shorthand for the house real-figure mark (the Colophon only talks about it).
  if (allowed === COLOPHON) return out;
  const kept = [];
  out = out.replace(/<span[^>]*class="[^"]*\breal\b[^"]*"[^>]*>●<\/span>/g, m => `\u0000${kept.push(m) - 1}\u0000`);
  out = out.replace(/●/g, REAL);
  return out.replace(/\u0000(\d+)\u0000/g, (m, i) => kept[i]);
}

// ---------------------------------------------------------------- the edition
const TYPES = new Set(["k", "h2", "h3", "h4", "h5", "deck", "by", "p", "note", "li", "dt", "dd", "s", "q", "table", "art", "colophon"]);
const REAL = '<span title="Real figure, sourced" class="real">●</span>';
const isColophon = b => b.t === "colophon" || (b.t === "note" && /^\s*<h2>\s*The Colophon/i.test(b.x || ""));
const square = size => { const [w, h] = String(size || "").split(/x/i).map(Number); return !(w && h) || Math.abs(w - h) < 50; };
const normSize = size => { const [w, h] = String(size || "").split(/x/i).map(Number); return w && h ? (Math.abs(w - h) < 50 ? "800x800" : w > h ? "1500x1000" : "800x1000") : "800x800"; };

// Grok's page -> the page the site renders: refs become block numbers, square pictures under a heading
// become that heading's picture, and every picture slot is listed for ChatGPT.
function buildPage(src, n, ctx) {
  const {errors, warnings, slots, renames, N} = ctx;
  const where = `page ${n}`;
  const raw = Array.isArray(src.blocks) ? src.blocks : [];
  if (!raw.length) errors.push(`${where} has no blocks.`);
  const blocks = [], refs = {}, pics = new Map(); // pics: output index -> slot
  for (const [i, b0] of raw.entries()) {
    if (!b0 || typeof b0 !== "object") { warnings.push(`${where}, block ${i + 1}: not an object, left out.`); continue; }
    let t = String(b0.t || "").trim();
    if (t === "h3" && b0.cross) t = "h5";
    if (!TYPES.has(t)) { warnings.push(`${where}, block ${i + 1}: unknown type "${t}", set as a paragraph.`); t = "p"; }
    const b = {t};
    if (t === "table") {
      const rows = Array.isArray(b0.rows) ? b0.rows.filter(Array.isArray).map(r => r.map(c => sanitize(c))) : [];
      if (!rows.length) { warnings.push(`${where}, block ${i + 1}: table without rows, left out.`); continue; }
      if (b0.x) b.x = sanitize(b0.x); b.rows = rows;
    } else if (t === "art") {
      const id = slug(b0.id || "").replace(/^-+/, "") || `cedent-${String(N).padStart(2, "0")}-p${n}-${i}`;
      b.x = sanitize(b0.x || b0.caption || "");
      b.id = id; b.size = normSize(b0.size); b.format = plain(b0.format || "Engraved cartoon, navy and rust on cream paper. Do not depict any real person’s likeness.");
      b.scene = plain(b0.scene || b0.x || "");
      if (!b.scene) warnings.push(`${where}: picture ${id} has no scene for ChatGPT.`);
      b._alt = plain(b0.alt || "") || b.scene;
    } else if (t === "colophon") {
      let x = sanitize(b0.x || "", COLOPHON);
      if (!/^\s*<h2>/i.test(x)) x = `<h2>The Colophon <span>how this edition was made, and a glossary of every term in it</span></h2>\n` + x;
      b.t = "note"; b.x = x;
    } else {
      b.x = sanitize(b0.x ?? "");
      if (!plain(b.x) && t !== "s") { warnings.push(`${where}, block ${i + 1} (${t}): empty, left out.`); continue; }
    }
    if (t === "h3" && b0.fw) b.fw = String(b0.fw);
    if (b0.ref) { const r = String(b0.ref); if (refs[r] !== undefined) warnings.push(`${where}: ref "${r}" is used twice; the first one counts.`); else refs[r] = blocks.length; }
    blocks.push(b);
  }
  // Square pictures directly under a section or card heading (or just before the Colophon) sit on that heading.
  // Links inside the paper point at today's edition, whatever number Grok guessed.
  for (const b of blocks) if (typeof b.x === "string") b.x = b.x.replace(/#news\/cedent\/no-\d+\//g, `#news/cedent/no-${N}/`);
  const out = [], map = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i], prev = out[out.length - 1], next = blocks[i + 1];
    if (b.t === "art" && square(b.size) && prev && prev.t === "h2" && !pics.has(out.length - 1)) {
      pics.set(out.length - 1, b); map[i] = out.length - 1; continue;
    }
    if (b.t === "art" && square(b.size) && next && isColophon(next)) { pics.set(`next:${out.length}`, b); map[i] = out.length; continue; }
    map[i] = out.length;
    if (b.t === "art") pics.set(out.length, b);
    if (pics.has(`next:${out.length}`)) { pics.set(out.length, pics.get(`next:${out.length}`)); pics.delete(`next:${out.length}`); }
    out.push(b);
  }
  const index = {};
  for (const [r, i] of Object.entries(refs)) index[r] = map[i];
  const resolveRef = (r, what) => {
    if (typeof r === "number") return r;
    if (index[r] === undefined) { errors.push(`${where}: ${what} points at ref "${r}", which no block has.`); return null; }
    return index[r];
  };
  // front: every "ref" becomes "block", "also" lists and "alsoNames" keys become block numbers
  const front = src.front && typeof src.front === "object" ? structuredClone(src.front) : null;
  const walk = (o, path) => {
    if (Array.isArray(o)) return o.map((v, k) => walk(v, `${path}[${k}]`));
    if (!o || typeof o !== "object") return o;
    const r = {};
    for (const [k, v] of Object.entries(o)) {
      if (k === "ref") { const i = resolveRef(v, `front ${path}`); if (i !== null) r.block = i; }
      else if (k === "also" && Array.isArray(v)) r.also = v.map(x => resolveRef(x, `front ${path}.also`)).filter(x => x !== null);
      else if (k === "alsoNames" && v && typeof v === "object") r.alsoNames = Object.fromEntries(Object.entries(v).map(([x, name]) => [resolveRef(x, `front ${path}.alsoNames`), plain(name)]).filter(([x]) => x !== null));
      else if (k === "story" && typeof v === "string") r.story = renames[v] || v;
      else if (typeof v === "string") r[k] = plain(v);
      else r[k] = walk(v, `${path}.${k}`);
    }
    return r;
  };
  const builtFront = front ? walk(front, "") : null;
  if (!builtFront?.lead || builtFront.lead.block === undefined) errors.push(`${where}: front.lead needs a ref to the story that leads the page.`);
  // pictures: plates from ChatGPT's files, slots for the brief
  const plates = {};
  for (const [i, art] of pics) {
    const slot = {id: art.id, size: art.size, scene: art.scene, caption: plain(art.x), alt: art._alt, page: n,
      for: plain(out[i]?.t === "art" ? (out.slice(0, i).reverse().find(x => ["h2", "h3", "h4"].includes(x.t))?.x || "") : out[i]?.x).replace(/●/g, "").trim()};
    slots.push(slot);
    const file = `art/cedent/no-${N}/${art.id}.webp`;
    if (existsSync(at(file))) {
      const [w, h] = art.size.split("x").map(Number);
      plates[i] = {src: file, width: w, height: h, alt: art._alt};
      if (!square(art.size)) plates[i].wide = true;
      slot.done = true;
    }
  }
  for (const b of out) delete b._alt;
  const page = {n, title: plain(src.title) || ["Front page", "The Penthouse & The Shop Floor", "Markets & The Record"][n - 1] || `Page ${n}`};
  page.shortTitle = plain(src.shortTitle) || page.title;
  page.blurb = plain(src.blurb) || page.title;
  page.blocks = out; page.plates = plates;
  if (n > 1 && plates[0] && !plates[0].wide) page.art = {desk: plates[0].src};
  if (builtFront) page.front = builtFront;
  return {page, index};
}

// The house minimums from editorial/cedent-style.md, as warnings: a thin edition still publishes.
function fullness(pages, warnings) {
  const all = pages.flatMap(p => p.blocks);
  const mains = pages[0]?.blocks.filter(b => b.t === "h3") || [];
  if (mains.length < 5) warnings.push(`Only ${mains.length} main stories on the front page; the house minimum is five.`);
  pages[0]?.blocks.forEach((b, i, bl) => {
    if (b.t !== "h3") return;
    let end = bl.findIndex((x, j) => j > i && (x.t === "h3" || x.t === "h2")); if (end < 0) end = bl.length;
    const n = bl.slice(i, end).filter(x => x.t === "p").reduce((s, x) => s + words(x.x), 0);
    if (n < 400) warnings.push(`"${plain(b.x).slice(0, 60)}" runs to ${n} words; main stories aim for 450 to 800.`);
  });
  const cards = all.filter((b, i, a) => b.t === "h2" && /class="real"/.test(b.x) && a[i + 1]?.t === "s").length;
  if (cards < 12) warnings.push(`${cards} market cards; the house minimum is 12.`);
  const briefs = (pages[1]?.blocks || []).filter(b => b.t === "h4").length;
  if (briefs < 8) warnings.push(`${briefs} Shop Floor briefs; the house minimum is eight.`);
  if (!all.some(isColophon)) warnings.push("No Colophon at the end of page 3.");
}

// ---------------------------------------------------------------- Frameworks stories
function checkStory(file, story, notes) {
  const concepts = readJSON(at("data/news/concepts.json")).concepts;
  // New concepts Grok defines in full are added; unknown markers become plain words rather than failing the story.
  if (story.concepts && typeof story.concepts === "object") {
    for (const [id, c] of Object.entries(story.concepts)) if (/^[a-z0-9-]+$/.test(id) && !concepts[id] && ["name", "gist", "who", "work", "year"].every(k => c?.[k])) {
      concepts[id] = Object.fromEntries(["name", "gist", "who", "work", "year"].map(k => [k, plain(c[k])])); notes.push(`added the concept "${id}"`);
      writeJSON(at("data/news/concepts.json"), {...readJSON(at("data/news/concepts.json")), concepts});
    }
    delete story.concepts;
  }
  const fix = s => typeof s !== "string" ? s : plain(s.replace(/\{\{([a-z0-9-]+)(\|[^}]+)?\}\}/g, (m, id, label) => concepts[id] ? m : (notes.push(`unknown concept "${id}" shown as plain words`), (label || "|" + id.replace(/-/g, " ")).slice(1)))).replace(/\{\{/g, "{{");
  const deep = o => Array.isArray(o) ? o.map(deep) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v)])) : fix(o);
  const cleaned = deep(story);
  // keep concept markers (plain() would strip nothing in them, they are not HTML)
  const tmp = mkdtempSync(join(tmpdir(), "fw-"));
  const path = join(tmp, "story.json");
  writeFileSync(path, JSON.stringify(cleaned));
  let ok = true, out = "";
  const checker = existsSync(at("tests/news-frameworks-check.mjs")) ? at("tests/news-frameworks-check.mjs") : join(REPO, "tests/news-frameworks-check.mjs");
  try { out = execFileSync(process.execPath, [checker, path], {encoding: "utf8", cwd: ROOT}); }
  catch (e) { ok = false; out = String(e.stdout || e.message); }
  rmSync(tmp, {recursive: true, force: true});
  const errs = out.split("\n").filter(l => l.startsWith("ERROR")).map(l => l.replace(/^ERROR\s+/, ""));
  const warns = out.split("\n").filter(l => l.startsWith("warning")).length;
  return {ok, story: cleaned, errs, warns, file};
}

// ---------------------------------------------------------------- pictures
async function takePictures(date, N, slots, report) {
  const dir = at("incoming/cedent", date, "art");
  const zips = [], files = [];
  const scan = d => { if (!existsSync(d)) return; for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) scan(p); else if (/\.zip$/i.test(f)) zips.push(p); else if (/\.(png|jpe?g|webp)$/i.test(f)) files.push(p); } };
  scan(dir);
  for (const z of readdirSync(at("incoming/cedent", date)).filter(f => /\.zip$/i.test(f))) zips.push(at("incoming/cedent", date, z));
  const unz = zips.length ? mkdtempSync(join(tmpdir(), "art-")) : null;
  for (const z of zips) { try { execFileSync("unzip", ["-o", "-j", "-q", z, "-d", unz]); } catch { report.warnings.push(`Could not open ${basename(z)}.`); } }
  if (unz) for (const f of readdirSync(unz)) if (/\.(png|jpe?g|webp)$/i.test(f)) files.push(join(unz, f));
  if (!files.length) return 0;
  let sharp = null;
  try { sharp = (await import("sharp")).default; } catch { try { sharp = (await import(join(REPO, "node_modules/sharp/lib/index.js"))).default; } catch {} }
  const key = f => basename(f).replace(/\.[^.]+$/, "").toLowerCase().replace(/^\d+[-_. ]+/, "").replace(/[^a-z0-9-]+/g, "-");
  let added = 0;
  for (const slot of slots) {
    const file = files.find(f => key(f) === slot.id) || files.find(f => key(f).endsWith(slot.id) || slot.id.endsWith(key(f)) && key(f).length > 6);
    if (!file) continue;
    const dest = at(`art/cedent/no-${N}/${slot.id}.webp`);
    mkdirSync(dirname(dest), {recursive: true});
    const [w, h] = slot.size.split("x").map(Number);
    if (sharp) {
      let q = 80, buf;
      do { buf = await sharp(file).rotate().resize(w, h, {fit: "cover", position: "attention"}).webp({quality: q}).toBuffer(); q -= 10; } while (buf.length > 400 * 1024 && q >= 50);
      if (!existsSync(dest) || !readFileSync(dest).equals(buf)) { writeFileSync(dest, buf); added++; }
    } else if (/\.webp$/i.test(file)) { copyFileSync(file, dest); added++; }
    else { report.warnings.push(`${basename(file)} needs converting to WebP, and no image tool is installed here.`); continue; }
  }
  const used = new Set(slots.map(s => s.id));
  for (const f of files) if (!used.has(key(f)) && !slots.some(s => key(f).endsWith(s.id) || s.id.endsWith(key(f)))) report.warnings.push(`Picture ${basename(f)} matches no slot in the brief; it was left out.`);
  if (unz) rmSync(unz, {recursive: true, force: true});
  return added;
}

// ---------------------------------------------------------------- the ChatGPT brief
function artBrief(date, N, slots) {
  const todo = slots.filter(s => !s.done);
  const branch = `chatgpt/cedent-${date}`, folder = `incoming/cedent/${date}/art/`;
  const L = [];
  L.push(`# Cedent No. ${N} · pictures for ${longDate(date)}`, "");
  L.push(`${slots.length} picture slots, ${todo.length} still to draw. Written by the daily Cedent build; it updates itself as pictures land.`, "");
  L.push("## Instructions for ChatGPT", "");
  L.push("You are drawing the pictures for today's Cedent, a satirical Australian finance newspaper in the Oddly Enough site (GitHub repo woeman/oddly-enough).", "");
  L.push("House style for every picture: an antique newspaper engraving on cream paper, navy ink line with fine cross-hatching, one restrained rust accent at most, Victorian financial-press caricature. Wry, never cruel. No words or letters unless the scene quotes one. No real person's likeness: invented figures only. Keep the subject clear of the outer 6% of the frame. Plain cream background to the edges, no border.", "");
  L.push("Shapes: 1500x1000 is 3:2 landscape and runs full width above a story. 800x800 is a square seen first as a small thumbnail, so give it one clear subject, centred, with a strong silhouette.", "");
  L.push("Make each one a visual joke about the story, not a literal picture of the headline. Never reuse a picture from an earlier edition.", "");
  L.push("Where to save, exactly:");
  L.push(`- Repository woeman/oddly-enough, branch \`${branch}\` (make it from main if it doesn't exist; reuse it if it does).`);
  L.push(`- Folder \`${folder}\`, one file per picture, named exactly \`<slot id>.png\` (for example \`${todo[0]?.id || "cedent-07-oil"}.png\`). PNG, JPG or WebP are all fine; the site converts and resizes them.`);
  L.push("- Change no other file. Don't open a pull request; saving the files is enough, the site publishes them within a few minutes.");
  L.push(`- If you can't save to GitHub: put the pictures in one zip named \`cedent-${date}-art.zip\` (file names as above) and give me the download link.`);
  L.push("- Work through the list in order, in batches of up to eight. Save each batch before starting the next. If one can't be made, skip it and list it at the end.", "");
  L.push(`## Still to draw (${todo.length})`, "");
  todo.forEach((s, i) => {
    L.push(`${i + 1}. **${s.id}** · ${s.size} · page ${s.page}${s.for ? ` · for “${s.for.slice(0, 110)}”` : ""}`);
    L.push(`   Scene: ${s.scene}`);
    if (s.caption) L.push(`   Caption it must match: ${s.caption}`);
  });
  if (!todo.length) L.push("Nothing: every slot has its picture.");
  const done = slots.filter(s => s.done);
  if (done.length) { L.push("", `## Already drawn (${done.length})`, ""); for (const s of done) L.push(`- ${s.id}`); }
  return L.join("\n") + "\n";
}

// What a day's build is made from: the files Grok and ChatGPT delivered, by name and content.
function inputsHash(inbox) {
  const hash = createHash("sha256");
  const walk = d => { if (!existsSync(d)) return; for (const f of readdirSync(d).sort()) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(json|png|jpe?g|webp|zip)$/i.test(f)) { hash.update(relative(inbox, p)); hash.update(readFileSync(p)); } } };
  walk(inbox);
  return hash.digest("hex").slice(0, 16);
}

// ---------------------------------------------------------------- build one date
async function build(date) {
  if (!DATE_RE.test(date)) throw new Error("usage: build YYYY-MM-DD");
  const inbox = at("incoming/cedent", date);
  const report = {errors: [], warnings: [], notes: []};
  const done = () => {
    const lines = [`# Cedent · ${longDate(date)} · build report`, ""];
    if (report.errors.length) lines.push("## Not published: fix these first", "", ...report.errors.map(e => `- ${e}`), "");
    if (report.warnings.length) lines.push("## Published, worth a look", "", ...report.warnings.map(e => `- ${e}`), "");
    if (report.notes.length) lines.push("## Done", "", ...report.notes.map(e => `- ${e}`), "");
    if (report.errors.length) lines.push("## Message for Grok", "", "```text", `The Cedent build for ${date} could not use your file. Fix exactly these and save the corrected file to the same place, keeping everything else:`, ...report.errors.map(e => `- ${e}`), "```", "");
    mkdirSync(inbox, {recursive: true});
    writeFileSync(join(inbox, "REPORT.md"), lines.join("\n"));
    console.log(lines.join("\n"));
    return report;
  };
  const editionFile = join(inbox, "edition.json");
  const stampFile = join(inbox, ".built");
  const fingerprint = inputsHash(inbox);
  if (!args.includes("--force") && existsSync(stampFile) && readFileSync(stampFile, "utf8").trim() === fingerprint) {
    console.log(`${date}: nothing new since the last build.`);
    return {errors: [], warnings: [], notes: [], skipped: true};
  }
  // Grok delivers the paper in three parts (edition-1.json: the day's details and page 1; edition-2.json:
  // page 2; edition-3.json: page 3). One whole edition.json is also accepted.
  let src;
  try {
    if (existsSync(editionFile)) src = lenientJSON(editionFile, report.notes);
    else {
      const part = k => existsSync(join(inbox, `edition-${k}.json`)) ? lenientJSON(join(inbox, `edition-${k}.json`), report.notes) : null;
      const parts = [part(1), part(2), part(3)];
      const missing = [1, 2, 3].filter(k => !parts[k - 1]);
      if (missing.length) { report.errors.push(`Waiting for ${missing.map(k => `edition-${k}.json (Grok prompt ${k})`).join(" and ")} in incoming/cedent/${date}/.`); return done(); }
      src = {};
      parts.forEach((p0, k) => {
        const page = p0.page || (Array.isArray(p0.pages) ? p0.pages[0] : null);
        if (!page) report.errors.push(`edition-${k + 1}.json has no "page".`);
        for (const [key, v] of Object.entries(p0)) if (key !== "page" && key !== "pages" && src[key] === undefined) src[key] = v;
        (src.pages ||= [])[k] = page || {blocks: []};
      });
      if (report.errors.length) return done();
    }
  } catch (e) { report.errors.push(e.message); return done(); }
  if (src.date && src.date !== date) report.warnings.push(`edition.json says ${src.date}; the folder says ${date}. The folder's date was used.`);

  // the edition number: the same one when a day is rebuilt, otherwise the next
  const idx = readJSON(at("data/cedent/index.json"));
  const same = idx.editions.find(e => e.dateISO === date);
  const N = same ? Number(same.id.replace(/^no-/, "")) : Math.max(0, ...idx.editions.map(e => Number(String(e.id).replace(/^no-/, "")) || 0)) + 1;
  const id = `no-${N}`;
  const newest = [...idx.editions].sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)))[0];
  if (newest && newest.dateISO > date) { report.errors.push(`A newer edition (${newest.id}, ${newest.dateISO}) is already out; older days are not rebuilt.`); return done(); }

  // Frameworks stories: one per fw-K.json, ids made unique across editions
  const desk = existsSync(at("data/news/desk.json")) ? readJSON(at("data/news/desk.json")) : {};
  const taken = new Set();
  const deskDir = at("data/news/desks");
  if (existsSync(deskDir)) for (const f of readdirSync(deskDir)) if (/^no-\d+\.json$/.test(f) && f !== `${id}.json`) for (const s of readJSON(join(deskDir, f)).stories || []) taken.add(s.id);
  if (desk.edition && desk.edition !== id) for (const s of desk.stories || []) taken.add(s.id);
  const renames = {};
  const fwIds = [];
  for (const p of src.pages || []) for (const b of p.blocks || []) if (b?.t === "h3" && b.fw) fwIds.push(String(b.fw));
  for (const s of fwIds) renames[s] = taken.has(s) ? `${s}-${N}` : s;
  const stories = [];
  for (const f of existsSync(inbox) ? readdirSync(inbox).filter(f => /^fw-\d+\.json$/.test(f)).sort() : []) {
    let st;
    try { st = lenientJSON(join(inbox, f), report.notes); } catch (e) { report.errors.push(`${e.message} (Frameworks left out for this story)`); continue; }
    if (Array.isArray(st.stories)) st = st.stories[0];
    if (!st?.id) { report.warnings.push(`${f} has no story id; left out.`); continue; }
    const orig = String(st.id);
    if (!fwIds.includes(orig)) { report.warnings.push(`${f}: story "${orig}" matches no main story's fw id (${fwIds.join(", ") || "none"}); left out.`); continue; }
    st.id = renames[orig];
    const notes = [];
    const res = checkStory(f, st, notes);
    if (notes.length) report.notes.push(`${f}: ${[...new Set(notes)].join("; ")}.`);
    if (!res.ok) { report.warnings.push(`${f} (${orig}) failed the Frameworks check and is not shown yet: ${res.errs.slice(0, 6).join(" · ")}${res.errs.length > 6 ? ` · and ${res.errs.length - 6} more` : ""}`); continue; }
    stories.push({orig, story: res.story});
    report.notes.push(`${f}: Frameworks for "${orig}" ready${res.warns ? ` (${res.warns} small warnings)` : ""}.`);
  }
  const live = new Set(stories.map(s => s.orig));

  // pages
  const slots = [];
  const ctx = {errors: report.errors, warnings: report.warnings, slots, renames, N};
  if (!Array.isArray(src.pages) || !src.pages.length) { report.errors.push("edition.json has no pages."); return done(); }
  if (src.pages.length !== 3) report.warnings.push(`${src.pages.length} pages; Cedent has three.`);
  // only link a main story to Frameworks once its reading is in
  for (const p of src.pages) for (const b of p.blocks || []) if (b?.t === "h3" && b.fw && !live.has(String(b.fw))) b._fwWait = true;
  let built = src.pages.map((p, i) => buildPage(p, i + 1, ctx));
  for (const {page} of built) for (const b of page.blocks) if (b.fw) b.fw = renames[b.fw] || b.fw;
  src.pages.forEach((p, pi) => (p.blocks || []).forEach(b => { if (b?._fwWait) { const out = built[pi].page.blocks.find(x => x.t === "h3" && x.fw === (renames[b.fw] || b.fw)); if (out) delete out.fw; } }));
  if (report.errors.length) return done();

  // pictures from ChatGPT, then the pages again so the plates are on them
  const added = await takePictures(date, N, slots, report);
  if (added) { report.notes.push(`${added} new picture${added === 1 ? "" : "s"} converted into art/cedent/${id}/.`); slots.length = 0; built = src.pages.map((p, i) => buildPage(p, i + 1, {...ctx, errors: [], warnings: []})); for (const {page} of built) for (const b of page.blocks) if (b.fw) b.fw = renames[b.fw] || b.fw; src.pages.forEach((p, pi) => (p.blocks || []).forEach(b => { if (b?._fwWait) { const out = built[pi].page.blocks.find(x => x.t === "h3" && x.fw === (renames[b.fw] || b.fw)); if (out) delete out.fw; } })); }
  const pages = built.map(b => b.page);
  fullness(pages, report.warnings);

  // the edition file
  const priorEd = same && existsSync(at(`data/cedent/${id}.json`)) ? readJSON(at(`data/cedent/${id}.json`)) : null;
  const lastEd = newest && existsSync(at(`data/cedent/${newest.id}.json`)) ? readJSON(at(`data/cedent/${newest.id}.json`)) : {};
  const edition = {
    standfirst: plain(src.standfirst) || lastEd.standfirst || "Money, risk & the people who pass it on. By royal command.",
    id, no: `No. ${N}`, date: longDate(date), dateISO: date, masthead: "Cedent",
    tagline: plain(src.tagline) || lastEd.tagline || "Risk, handed on daily",
    ribbon: plain(src.ribbon) || lastEd.ribbon || "Periculum Aliis Tradimus We hand the risk to others",
    datebar: `Vol. CXII · No. ${N} · ${longDate(date)} · ${plain(src.price) || "Price: whatever the market will bear"}`,
    pages,
  };
  writeJSON(at(`data/cedent/${id}.json`), edition);

  // the index entry
  const blockOf = sid => { for (const p of pages) { const i = p.blocks.findIndex(b => b.t === "h3" && (b.fw === (renames[sid] || sid) || b._orig === sid)); if (i >= 0) return [p.n, i]; } return null; };
  const h3pos = {};
  for (const p of src.pages) (p.blocks || []).forEach(b => { if (b?.t === "h3" && b.fw) h3pos[String(b.fw)] = null; });
  // find each main story's h3 in the built pages by its headline (fw may be withheld until Frameworks land)
  const builtH3 = pages.flatMap(p => p.blocks.map((b, i) => [p.n, i, b]).filter(([, , b]) => b.t === "h3"));
  const srcH3 = src.pages.flatMap(p => (p.blocks || []).filter(b => b?.t === "h3"));
  srcH3.forEach((b, k) => { if (b.fw && builtH3[k]) h3pos[String(b.fw)] = [builtH3[k][0], builtH3[k][1]]; });
  const briefings = [];
  for (const br of Array.isArray(src.briefings) ? src.briefings : []) {
    const pos = br.story ? h3pos[br.story] : null;
    const ref = br.ref ? built.map(b => b.index).findIndex(ix => ix[br.ref] !== undefined) : -1;
    const pageN = pos ? pos[0] : ref >= 0 ? ref + 1 : 1, block = pos ? pos[1] : ref >= 0 ? built[ref].index[br.ref] : null;
    briefings.push({title: plain(br.title), summary: plain(br.summary), reason: plain(br.reason), page: pageN, ...(block !== null ? {anchor: `block-${block}`} : {}), _story: br.story});
  }
  if (briefings.length < 3) report.warnings.push(`${briefings.length} briefings for the dashboard; aim for five, one per main story.`);
  const leadBlock = pages[0].front?.lead?.block;
  const entry = {
    id, format: "illustrated", layout: "blocks", no: `No. ${N}`, date: longDate(date), dateISO: date,
    pages: pages.map(p => p.title), words: pages.reduce((s, p) => s + p.blocks.reduce((t, b) => t + words(b.x || "") + (b.rows ? words(b.rows.flat().join(" ")) : 0), 0), 0),
    lead: plain(pages[0].blocks[leadBlock]?.x || builtH3[0]?.[2]?.x || ""),
    topics: Array.isArray(src.topics) && src.topics.length ? src.topics.map(plain).slice(0, 6) : ["economy", "world", "insurance"],
    briefings: briefings.map(({_story, ...b}) => b),
  };
  idx.editions = [entry, ...idx.editions.filter(e => e.id !== id)].sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)));
  writeJSON(at("data/cedent/index.json"), idx);
  report.notes.push(`Edition ${id} written: ${pages.map(p => `${p.blocks.length} blocks`).join(", ")}; ${entry.words.toLocaleString("en-AU")} words.`);

  // the Frameworks desk: yesterday's moves to data/news/desks/, today's takes its place
  if (desk.edition && desk.edition !== id) {
    const old = at(`data/news/desks/${desk.edition}.json`);
    if (!existsSync(old)) writeJSON(old, desk);
    const g = at("data/news/glossary.json");
    if (existsSync(g)) { const gl = readJSON(g); if (gl.edition && gl.edition !== id && !existsSync(at(`data/news/desks/glossary-${gl.edition}.json`))) writeJSON(at(`data/news/desks/glossary-${gl.edition}.json`), gl, 2); }
  }
  const briefIndex = sid => briefings.findIndex(b => b._story === sid);
  const leadArts = [];
  for (const p of pages) for (const [i, pl] of Object.entries(p.plates)) if (pl.wide && leadArts.length < 6) {
    const head = p.blocks.slice(0, Number(i)).reverse().find(b => b.t === "h3");
    leadArts.push({src: pl.src, alt: pl.alt, title: plain(head?.x || p.title), page: p.n});
  }
  const firstArt = pages[0].blocks.find(b => b.t === "art");
  const sameDesk = desk.edition === id;
  const newDesk = {
    edition: id,
    earlier: sameDesk ? desk.earlier || [] : [...new Set([desk.edition, ...(desk.earlier || [])].filter(Boolean))],
    leadSlot: firstArt ? {id: firstArt.id, size: firstArt.size, brief: firstArt.scene} : null,
    leadArts,
    metrics: (Array.isArray(src.metrics) ? src.metrics : []).filter(m => m && /^https?:\/\//.test(m.url || "")).map(m => ({...Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === "string" ? plain(v) : v])), story: renames[m.story] || m.story})).filter(m => !m.story || live.has(Object.keys(renames).find(k => renames[k] === m.story) || m.story)),
    charts: desk.charts || [],
    stories: fwIds.filter(s => live.has(s)).map(s => { const st = stories.find(x => x.orig === s).story; return {id: st.id, short: plain(st.short) || plain(st.id), brief: briefIndex(s) >= 0 ? briefIndex(s) : 0, tldr: st.tldr, frameworks: st.frameworks}; }),
    peevedEditions: desk.peevedEditions || [],
  };
  for (const ch of newDesk.charts) if (ch.story && !newDesk.stories.some(s => s.id === ch.story)) { delete ch.story; delete ch.lens; }
  if (!newDesk.stories.length) report.warnings.push("No Frameworks readings yet: the Frameworks page shows yesterday's until fw-1.json to fw-5.json arrive.");
  writeJSON(at("data/news/desk.json"), newDesk);
  if (newDesk.stories.length) report.notes.push(`Frameworks desk: ${newDesk.stories.length} of ${fwIds.length} stories.`);

  // the glossary and quote of the day
  if (Array.isArray(src.glossary) && src.glossary.length) {
    const g = existsSync(at("data/news/glossary.json")) ? readJSON(at("data/news/glossary.json")) : {};
    writeJSON(at("data/news/glossary.json"), {
      about: g.about || "The day's glossary and quote for the NEWS dashboard.", edition: id,
      glossary: src.glossary.filter(e => e?.term && e?.define).map(e => ({term: plain(e.term), story: renames[e.story] || e.story, define: plain(e.define)})),
      ...(src.quote?.text ? {quote: {text: plain(src.quote.text), story: renames[src.quote.story] || src.quote.story, note: plain(src.quote.note || `Cedent No. ${N} · The Crown`)}} : {}),
    }, 2);
  }

  // the Frameworks edition switch
  writeDeskIndex();

  // ChatGPT's brief
  const brief = artBrief(date, N, slots);
  mkdirSync(at("art-briefs"), {recursive: true});
  writeFileSync(at(`art-briefs/${date}.md`), brief);
  writeFileSync(at("art-briefs/today.md"), brief);
  writeFileSync(stampFile, fingerprint + "\n");
  const drawn = slots.filter(s => s.done).length;
  report.notes.push(`Pictures: ${drawn} of ${slots.length} slots drawn; the rest are listed in art-briefs/today.md.`);
  return done();
}

// Every edition with a Frameworks desk, newest first, for the switch on the Frameworks page.
function writeDeskIndex() {
  const idx = readJSON(at("data/cedent/index.json"));
  const desks = [];
  const add = (d, file) => {
    if (!d?.edition || !(d.stories || []).length) return;
    const ed = idx.editions.find(e => e.id === d.edition);
    desks.push({edition: d.edition, no: ed?.no || d.edition, date: ed?.date || "", dateISO: ed?.dateISO || "", file,
      stories: d.stories.map(s => ({id: s.id, title: plain(ed?.briefings?.[s.brief]?.title || s.short || s.id)}))});
  };
  if (existsSync(at("data/news/desk.json"))) add(readJSON(at("data/news/desk.json")), "data/news/desk.json");
  const dir = at("data/news/desks");
  if (existsSync(dir)) for (const f of readdirSync(dir).filter(f => /^no-\d+\.json$/.test(f))) if (!desks.some(d => `${d.edition}.json` === f)) add(readJSON(join(dir, f)), `data/news/desks/${f}`);
  desks.sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)));
  writeJSON(at("data/news/desks/index.json"), {about: "Every edition with Frameworks readings, newest first. Written by tools/cedent-daily.mjs.", desks});
}

// ---------------------------------------------------------------- collect deliveries from branches
// Any branch whose name contains "cedent" and a date: its new files that look like deliveries are copied into
// incoming/cedent/<date>/ (edition.json, fw-K.json, pictures, zips), wherever in the branch they were saved.
function collect() {
  const git = (...a) => execFileSync("git", a, {cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28});
  const heads = git("ls-remote", "--heads", "origin").split("\n").map(l => l.split("refs/heads/")[1]).filter(Boolean);
  const today = sydneyToday();
  const recent = d => d >= new Date(Date.parse(today) - 3 * 864e5).toISOString().slice(0, 10) && d <= new Date(Date.parse(today) + 864e5).toISOString().slice(0, 10);
  const found = new Set();
  for (const head of heads) {
    const date = head.match(/(\d{4}-\d{2}-\d{2})/)?.[1];
    if (!/cedent/i.test(head) || !date || !recent(date)) continue;
    try { git("fetch", "--depth=1", "origin", `refs/heads/${head}:refs/remotes/origin/${head}`); } catch { console.log(`could not fetch ${head}`); continue; }
    const changed = git("diff", "--name-only", "--diff-filter=AM", "HEAD", `origin/${head}`).split("\n").filter(Boolean);
    let n = 0;
    for (const path of changed) {
      const name = basename(path);
      const picture = /\.(png|jpe?g|webp)$/i.test(name) && (path.includes(date) || /^incoming\//.test(path));
      const text = /^(edition(-\d)?|fw-\d+)\.json$/i.test(name) && (path.includes(date) || /^incoming\//.test(path));
      const zip = /\.zip$/i.test(name);
      if (!picture && !text && !zip) continue;
      const dest = at("incoming/cedent", date, picture ? "art" : "", name.toLowerCase());
      mkdirSync(dirname(dest), {recursive: true});
      writeFileSync(dest, execFileSync("git", ["show", `origin/${head}:${path}`], {cwd: ROOT, maxBuffer: 1 << 28}));
      n++;
    }
    if (n) { found.add(date); console.log(`${head}: ${n} file(s) into incoming/cedent/${date}/`); }
  }
  return [...found];
}

function dates() {
  const dir = at("incoming/cedent");
  if (!existsSync(dir)) return [];
  const idx = readJSON(at("data/cedent/index.json"));
  const newest = idx.editions.map(e => e.dateISO).filter(Boolean).sort().pop() || "0000";
  return readdirSync(dir).filter(d => DATE_RE.test(d) && d >= newest && (existsSync(join(dir, d, "edition.json")) || existsSync(join(dir, d, "edition-1.json")))).sort();
}

// ---------------------------------------------------------------- the template Grok copies
// No. 6 turned back into what Grok writes: block numbers become ref labels, plates become picture blocks with alt text.
function template() {
  const ed = readJSON(at("data/cedent/no-6.json"));
  const idx = readJSON(at("data/cedent/index.json")).editions.find(e => e.id === "no-6");
  const desk = readJSON(at("data/news/desk.json"));
  const gl = readJSON(at("data/news/glossary.json"));
  const pages = ed.pages.map(p => {
    const labels = {};
    const label = i => { if (labels[i]) return labels[i]; let l = `p${p.n}-` + (slug(p.blocks[i]?.x || "") || `b${i}`).split("-").slice(0, 5).join("-"); while (Object.values(labels).includes(l)) l += "-2"; return (labels[i] = l); };
    const walk = o => Array.isArray(o) ? o.map(walk) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) =>
      k === "block" ? ["ref", label(v)] : k === "also" ? ["also", v.map(label)] : k === "alsoNames" ? ["alsoNames", Object.fromEntries(Object.entries(v).map(([i, n]) => [label(Number(i)), n]))] : [k, walk(v)])) : o;
    const front = walk(p.front || {});
    const blocks = [];
    p.blocks.forEach((b, i) => {
      const plate = p.plates?.[i];
      const isMarket = b.t === "h2" && /class="real"/.test(b.x || "") && p.blocks[i + 1]?.t === "s";
      const out = {...b};
      if (labels[i]) out.ref = labels[i];
      if (b.t === "art") { delete out.status; if (plate) out.alt = plate.alt; }
      if (isColophon(b) && plate) blocks.push({t: "art", x: "", id: `cedent-06-colophon`, size: "800x800", scene: plate.alt, alt: plate.alt});
      if (isColophon(b)) { out.t = "colophon"; }
      blocks.push(out);
      if (plate && b.t === "h2" && !isMarket) blocks.push({t: "art", x: "", id: `cedent-06-${slug(b.x).split("-").slice(0, 4).join("-")}`, size: "800x800", scene: plate.alt, alt: plate.alt});
    });
    return {title: p.title, shortTitle: p.shortTitle, blurb: p.blurb, front, blocks};
  });
  // refs are assigned while walking front, so walk first, then label the blocks
  const out = {
    "//": "Cedent No. 6 as Grok would deliver it: the shape to copy every day. Write today's news, never these words.",
    date: ed.dateISO, price: ed.datebar.split(" · ").slice(3).join(" · "), standfirst: ed.standfirst, tagline: ed.tagline, ribbon: ed.ribbon,
    topics: idx.topics,
    briefings: idx.briefings.map((b, k) => ({story: desk.stories.find(s => s.brief === k)?.id, title: b.title, summary: b.summary, reason: b.reason})),
    metrics: desk.metrics, glossary: gl.glossary, quote: gl.quote,
    pages,
  };
  // Grok's three parts, as files it can open and copy the shape of
  const {pages: all, ...meta} = out;
  all.forEach((page, k) => {
    const part = k === 0 ? {...meta, page} : {"//": `Part ${k + 1} of Cedent No. 6 as Grok would deliver it: page ${k + 1}. Write today's news, never these words.`, date: ed.dateISO, page};
    writeJSON(at(`docs/cedent-daily/example-edition-${k + 1}.json`), part, 1);
  });
  // one Frameworks story, without the optional long readings
  const story = structuredClone(desk.stories[0]);
  delete story.brief;
  for (const f of Object.values(story.frameworks)) delete f.deep;
  writeJSON(at("docs/cedent-daily/example-fw.json"), {"//": "One Frameworks story from Cedent No. 6 (wall-street), as Grok delivers it in fw-1.json. Copy the shape, never the words.", ...story}, 1);
  console.log("wrote docs/cedent-daily/example-edition-1.json, -2, -3 and example-fw.json");
}

// ---------------------------------------------------------------- main
const cmd = args[0];
if (cmd === "build") { const r = await build(args[1] || sydneyToday()); process.exit(r.errors.length ? 1 : 0); }
else if (cmd === "collect") console.log(JSON.stringify(collect()));
else if (cmd === "dates") console.log(dates().join("\n"));
else if (cmd === "template") template();
else if (cmd === "desk-index") writeDeskIndex();
else { console.error("usage: node tools/cedent-daily.mjs collect | dates | build YYYY-MM-DD [--root DIR] | template | desk-index"); process.exit(2); }
