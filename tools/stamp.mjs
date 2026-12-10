#!/usr/bin/env node
// Cache stamps for Oddly Enough.
//
// Every "?v=…" on a local file is written by this script from the file's contents, never by hand.
// A GitHub Action runs it after each merge to main, so pull requests never touch stamps and can no
// longer conflict over them.
//
//   node tools/stamp.mjs           rewrite every stamp (and the service-worker cache name)
//   node tools/stamp.mjs --check   exit 1 if a referenced file is missing or a stamp is stale
//   node tools/stamp.mjs --refs    exit 1 only if a referenced file is missing (used on pull requests)
//
// How a stamp is chosen
// - "./path/file.ext?v=…" where the path is a real file: a hash of that file, plus the stamps of the
//   files it references in turn (so a changed module re-stamps every module that imports it).
// - A file inside a GROUP folder below gets the group's hash, because the app builds those paths at
//   run time (for example fetch(`${path}?v=…`)). Lines that build such paths carry a marker comment
//   "stamp:<group>"; every unresolved "?v=…" on that line gets the group hash.
// - The service worker's CACHE_NAME line carries "stamp:cache" and gets a hash of everything it caches.
import {createHash} from "node:crypto";
import {existsSync, readFileSync, readdirSync, statSync, writeFileSync} from "node:fs";
import {dirname, join, relative, resolve, posix} from "node:path";
import {fileURLToPath} from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mode = process.argv.includes("--check") ? "check" : process.argv.includes("--refs") ? "refs" : "write";

// Files that may contain stamps. Big standalone pages (backdrop-gallery.html) are left alone.
const SOURCES = ["index.html", "proprietors-note.html", "sw.js", "app.js", "modes.js",
  ...walk("editions/doomer").filter(f => f.endsWith("/index.html")),
  ...walk("js").filter(f => f.endsWith(".js")), ...walk("uplink").filter(f => f.endsWith(".js")),
  ...walk("yohaku").filter(f => f.endsWith(".js"))];

// Folders whose files are fetched by paths built at run time. One hash per group.
const GROUPS = {
  "news-data": ["data/news.json", "data/news/", "data/cedent/"],
  "doomer-data": ["data/doomer/"],
  "uplink-data": ["data/uplink/"],
  "art-slots": ["art/slots/"],
};

// The art-slot manifest lists the pictures in art/slots/, so the page asks only for files that exist.
{
  const dir = join(ROOT, "art/slots");
  if (existsSync(dir)) {
    const ids = readdirSync(dir).filter(f => /^[a-z0-9-]+\.webp$/.test(f)).map(f => f.slice(0, -5)).sort();
    const manifest = JSON.stringify({slots: ids}, null, 1) + "\n";
    const path = join(dir, "index.json");
    const current = existsSync(path) ? readFileSync(path, "utf8") : "";
    if (current !== manifest) {
      if (mode === "write") writeFileSync(path, manifest);
      else if (mode === "check") { console.error("art/slots/index.json is out of date. Run: node tools/stamp.mjs"); process.exit(1); }
    }
  }
}

const STATIC = /(["'`(])(\.\/|\.\.\/)?([A-Za-z0-9_./-]+?\.(?:js|mjs|css|json|webmanifest|txt|md|html))\?v=([A-Za-z0-9._-]*)/g;
const ANY = /\?v=([A-Za-z0-9._-]*)/g;

function walk(dir) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return [];
  return readdirSync(abs).flatMap(name => {
    const rel = posix.join(dir, name);
    return statSync(join(ROOT, rel)).isDirectory() ? walk(rel) : [rel];
  });
}
const hash = parts => createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 10);
const read = rel => readFileSync(join(ROOT, rel), "utf8");
const normalise = text => text.replace(ANY, "?v=").replace(/(CACHE_NAME = `\$\{CACHE_PREFIX\})[^`]*`/, "$1`");

// A reference inside a module resolves against the module; fetch() and HTML paths against the root.
function resolveRef(fromFile, prefix, path) {
  const candidates = [posix.normalize(posix.join(posix.dirname(fromFile), (prefix || "") + path)), posix.normalize(path)];
  return candidates.find(c => !c.startsWith("..") && existsSync(join(ROOT, c)) && statSync(join(ROOT, c)).isFile()) || null;
}
const groupOf = rel => Object.entries(GROUPS).find(([, members]) => members.some(m => m.endsWith("/") ? rel.startsWith(m) : rel === m))?.[0];

const groupHash = Object.fromEntries(Object.entries(GROUPS).map(([name, members]) => {
  const files = members.flatMap(m => m.endsWith("/") ? walk(m.slice(0, -1)) : [m]).filter(f => existsSync(join(ROOT, f))).sort();
  return [name, hash(files.flatMap(f => [f, readFileSync(join(ROOT, f)).toString("base64")]))];
}));

const missing = [];
function refsOf(file) {
  if (!existsSync(join(ROOT, file)) || !/\.(js|mjs|html|css)$/.test(file)) return [];
  const out = [];
  for (const m of read(file).matchAll(STATIC)) {
    const target = resolveRef(file, m[2], m[3]);
    if (target) out.push(target);
  }
  return out;
}

const memo = new Map();
function stampOf(file, stack = new Set()) {
  const group = groupOf(file);
  if (group) return groupHash[group];
  if (memo.has(file)) return memo.get(file);
  stack.add(file);
  // Edges into sw.js are skipped: the worker lists every file, so following them would loop.
  const deps = refsOf(file).filter(dep => dep !== "sw.js" && !stack.has(dep));
  const body = readFileSync(join(ROOT, file));
  const text = /\.(js|mjs|html|css|json|webmanifest)$/.test(file) ? normalise(body.toString("utf8")) : body.toString("base64");
  const value = hash([text, ...deps.map(dep => dep + "=" + stampOf(dep, stack))]);
  stack.delete(file);
  memo.set(file, value);
  return value;
}

const changed = [];
for (const file of SOURCES) {
  if (!existsSync(join(ROOT, file))) continue;
  const before = read(file);
  const after = before.split("\n").map((line, i) => {
    const marker = line.match(/stamp:([a-z-]+)/)?.[1];
    if (marker === "cache") {
      const shell = [...new Set([...before.matchAll(STATIC)].map(m => resolveRef(file, m[2], m[3])).filter(Boolean))].sort();
      // Unstamped shell pages (index.html and the like) and the worker's own code count too.
      const pages = [...before.matchAll(/"\.\/([A-Za-z0-9_./-]+\.html)"/g)].map(m => m[1]).filter(f => existsSync(join(ROOT, f)));
      const parts = [normalise(before), ...shell.map(f => f + "=" + stampOf(f)), ...pages.map(f => f + "=" + hash([normalise(read(f))]))];
      return line.replace(/(`\$\{CACHE_PREFIX\})[^`]*`/, `$1${hash(parts)}\``);
    }
    // Real files first, parked behind placeholders so a group marker cannot overwrite them.
    const kept = [];
    let next = line.replace(STATIC, (all, quote, prefix, path) => {
      const target = resolveRef(file, prefix, path);
      if (!target) {
        if (!marker) missing.push(`${file}:${i + 1}: ${prefix || ""}${path} does not exist`);
        return all;
      }
      kept.push(`${quote}${prefix || ""}${path}?v=${stampOf(target)}`);
      return `\u0000${kept.length - 1}\u0000`;
    });
    if (marker && !groupHash[marker]) missing.push(`${file}:${i + 1}: unknown stamp group "${marker}"`);
    else if (marker) next = next.replace(ANY, `?v=${groupHash[marker]}`);
    next = next.replace(/\u0000(\d+)\u0000/g, (_, n) => kept[n]);
    return next;
  }).join("\n");
  if (after !== before) {
    changed.push(file);
    if (mode === "write") writeFileSync(join(ROOT, file), after);
  }
}

if (missing.length) {
  console.error("Missing files referenced with ?v= stamps:\n  " + missing.join("\n  "));
  process.exit(1);
}
if (mode === "check" && changed.length) {
  console.error("Stale stamps in: " + changed.join(", ") + "\nRun: node tools/stamp.mjs");
  process.exit(1);
}
console.log(mode === "write" ? (changed.length ? "Stamped " + changed.join(", ") : "Stamps already current") : "Stamps OK");
