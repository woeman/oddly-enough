#!/usr/bin/env node
// Cedent art brief: lists every picture slot in an edition and writes a ready-to-paste ChatGPT prompt.
//
//   node tools/cedent-art-brief.mjs 6          -> reads data/cedent/no-6.json, writes art-briefs/no-6.md
//   node tools/cedent-art-brief.mjs 6 --stdout -> prints it instead
//
// A slot is any story headline (h3: 3:2 landscape, 1500x1000), any short item or section head (h2, h4 with a
// picture, and the Colophon: 800x800 square), and any ART note Grok left in the text (its own size and scene).
// Each slot gets a fixed file name, art/cedent/no-N/p{page}-b{block}.webp, so the picture drops straight into
// the edition's plates without renaming. Slots that already have a picture are listed as done.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const n = String(process.argv[2] || "").replace(/^no-/, "");
if (!/^\d+$/.test(n)) { console.error("usage: node tools/cedent-art-brief.mjs <edition number> [--stdout]"); process.exit(1); }
const file = join(root, "data/cedent", `no-${n}.json`);
if (!existsSync(file)) { console.error(`no edition at ${file}`); process.exit(1); }
const ed = JSON.parse(readFileSync(file, "utf8"));

const plain = s => String(s || "").replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const clip = (s, max) => (s.length <= max ? s : s.slice(0, max).replace(/\s+\S*$/, "") + "…");

const STYLE = "Cedent etching: an antique newspaper engraving on cream paper, navy ink line with fine cross-hatching, "
  + "one restrained rust accent at most, Victorian financial-press caricature. Wry and satirical, never cruel. "
  + "No lettering unless the brief quotes a word to show. No real person's likeness: invented figures only. "
  + "Keep the subject clear of the outer 6% of the frame.";

const slots = [];
ed.pages.forEach((page, pi) => {
  const blocks = page.blocks || [];
  const plates = page.plates || {};
  blocks.forEach((b, bi) => {
    const kind = b.t;
    let shape = null;
    if (kind === "art") shape = b.size || "1500x1000";
    else if (kind === "h3") shape = "1500x1000";
    else if (kind === "h2" || (kind === "h4" && plates[bi])) shape = "800x800";
    else if (kind === "colophon" || (kind === "note" && /<h2>The Colophon/.test(b.x || ""))) shape = "800x800";
    if (!shape || (kind === "h2" && /^Inside Today/i.test(plain(b.x)))) return;
    // a story's range runs to the next heading; an ART note inside it is the story's picture brief
    let end = blocks.findIndex((x, j) => j > bi && (["h2", "h3", "colophon"].includes(x.t) || /<h2>The Colophon/.test(x.x || "")));
    if (end < 0) end = blocks.length;
    if (kind !== "art" && blocks.slice(bi + 1, end).some(x => x.t === "art")) return;
    const has = j => plates[j] && existsSync(join(root, plates[j].src || "-"));
    const near4 = kind === "art" ? [bi] : [...Array.from({ length: Math.min(end, bi + 4) - bi }, (_, k) => bi + k), bi - 1];
    const hit = near4.find(has);
    const done = hit !== undefined;
    // A drawn slot keeps the file it already has (block numbers move when text is added); a new slot never
    // takes the name of a file that exists for another picture.
    let file = `art/cedent/no-${n}/p${pi + 1}-b${bi}.webp`;
    if (done) file = plates[hit].src;
    else for (let k = 2; existsSync(join(root, file)); k++) file = `art/cedent/no-${n}/p${pi + 1}-b${bi}-${k}.webp`;
    // what the picture is about: the ART note's scene, or the kicker, headline, deck and first paragraph
    const near = blocks.slice(Math.max(0, bi - 1), bi + 6);
    const kicker = plain(blocks[bi - 1]?.t === "k" ? blocks[bi - 1].x : "");
    const head = plain(kind === "art" ? "" : b.x);
    const deck = plain(near.find(x => x.t === "deck")?.x);
    const para = plain(near.find(x => x.t === "p" || x.t === "li")?.x);
    const subject = kind === "art"
      ? plain(b.scene || b.x)
      : clip([kicker, head, deck, para].filter(Boolean).join(" · "), 420);
    const [w, h] = shape.split("x").map(Number);
    slots.push({
      page: pi + 1, block: bi, shape, w, h,
      title: kind === "art" ? plain(b.id) : kind === "note" ? "The Colophon" : head || "The Colophon",
      subject,
      caption: kind === "art" ? plain(b.x) : "",
      file,
      done,
    });
  });
});

const todo = slots.filter(s => !s.done);
const lines = [];
lines.push(`# Cedent No. ${n} art brief`, "");
lines.push(`${ed.date || ""} · ${slots.length} picture slots, ${todo.length} still to draw.`, "");
lines.push("Made by `node tools/cedent-art-brief.mjs " + n + "` from `data/cedent/no-" + n + ".json`. Run it again after the text changes.", "");
lines.push("## Slots", "", "| # | Page | File | Size | For |", "| --- | --- | --- | --- | --- |");
slots.forEach((s, i) => lines.push(`| ${i + 1} | ${s.page} | \`${s.file}\` | ${s.shape} | ${s.done ? "done · " : ""}${s.title.replace(/\|/g, "/")} |`));
lines.push("", "## ChatGPT prompt (paste as is)", "", "```text");
lines.push(`You are drawing the pictures for Cedent No. ${n}, a satirical Australian finance newspaper published in the Oddly Enough site (GitHub repo woeman/oddly-enough).`);
lines.push("", `House style for every picture: ${STYLE}`, "");
lines.push("Shapes: 1500x1000 pictures are 3:2 landscape and run full width above a story; 800x800 squares are seen first as a small thumbnail, so give them one clear subject, centred, with a strong silhouette.", "");
lines.push(`Draw these ${todo.length} pictures, one per item, in this order:`, "");
todo.forEach((s, i) => {
  lines.push(`${i + 1}. File ${s.file} · ${s.shape} · for "${clip(s.title, 120)}"`);
  lines.push(`   Subject: ${s.subject}`);
  if (s.caption) lines.push(`   Caption it must match: ${s.caption}`);
  lines.push("   Make it a visual joke about the story, not a literal illustration of the headline.");
});
lines.push("", "Delivery, exactly:");
lines.push(`- Save each picture as WebP, quality about 80, at most 400 KB, under the exact file name given above, in the repo woeman/oddly-enough on a new branch named cedent-no-${n}-art, then open a pull request to main titled "Cedent No. ${n} pictures". Do not change any other file.`);
lines.push(`- If you cannot write to GitHub, put all the pictures in one zip named cedent-no-${n}-art.zip, with the file names above (without the art/cedent/no-${n}/ folders is fine), and give me the download link.`);
lines.push("- If a picture cannot be made, skip it and list it at the end. Never reuse a picture from an earlier edition.");
lines.push("```", "");
const out = lines.join("\n");

if (process.argv.includes("--stdout")) process.stdout.write(out);
else {
  const dest = join(root, "art-briefs", `no-${n}.md`);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, out);
  console.log(`${dest}: ${slots.length} slots, ${todo.length} to draw`);
}
