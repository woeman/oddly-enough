#!/usr/bin/env node
// Checks the DOOMER anthology data before you commit a new strip.
//   node tests/doomer-check.mjs                 checks data/doomer/anthology.json and every strip it lists
//   node tests/doomer-check.mjs path/to/x.json  checks one strip file (for example, fresh Grok output)
// Errors stop the page from working. Warnings are style notes you may ignore.
import {readFileSync, existsSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const LANGS = ["en", "ru"];
const errors = [], warnings = [];
const words = list => list.join(" ").split(/\s+/).filter(Boolean).length;

function load(path) {
  try { return JSON.parse(readFileSync(path, "utf8")); }
  catch (error) { errors.push(`${path}: not valid JSON (${error.message})`); return null; }
}
function bilingual(value, where) {
  for (const lang of LANGS) if (typeof value?.[lang] !== "string" || !value[lang].trim()) errors.push(`${where}: missing "${lang}" text`);
  if (value?.ru && !/[а-яё]/i.test(value.ru)) errors.push(`${where}: the "ru" text has no Cyrillic`);
}
function russianStyle(paragraphs, where) {
  for (const p of paragraphs) {
    if (/"/.test(p)) warnings.push(`${where}: Russian uses straight quotes; prefer «ёлочки»`);
    if (/^[“"]/.test(p)) warnings.push(`${where}: Russian dialogue should open with an em dash (— ), not a quotation mark`);
  }
}

function checkStrip(strip, file) {
  if (!strip) return;
  const where = file.replace(ROOT + "/", "");
  if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(strip.id || "")) errors.push(`${where}: id must look like 2026-12-10-thursday`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(strip.date || "")) errors.push(`${where}: date must be YYYY-MM-DD`);
  bilingual(strip.title, `${where} title`);
  if (strip.dek) bilingual(strip.dek, `${where} dek`);
  if (!Array.isArray(strip.sections) || !strip.sections.length) { errors.push(`${where}: needs at least one section`); return; }
  const ids = new Set();
  for (const section of strip.sections) {
    const at = `${where} › ${section.id || "(section without id)"}`;
    if (!/^[a-z0-9-]+$/.test(section.id || "")) errors.push(`${at}: section id must be lowercase-with-dashes`);
    if (section.id === "facts") errors.push(`${at}: "facts" is reserved for the facts page`);
    if (ids.has(section.id)) errors.push(`${at}: duplicate section id`);
    ids.add(section.id);
    if (!Number.isInteger(section.number)) errors.push(`${at}: number must be a whole number (0 for an opening aside)`);
    bilingual(section.title, `${at} title`);
    if (section.setting) bilingual(section.setting, `${at} setting`);
    if (!Array.isArray(section.cards) || !section.cards.length) { errors.push(`${at}: needs at least one card`); continue; }
    section.cards.forEach((card, i) => {
      const c = `${at} card ${i + 1}`;
      if (!["panel", "aside"].includes(card.kind)) errors.push(`${c}: kind must be "panel" or "aside"`);
      for (const lang of LANGS) {
        if (!Array.isArray(card[lang]) || !card[lang].length || card[lang].some(p => typeof p !== "string" || !p.trim())) errors.push(`${c}: "${lang}" must be a list of paragraphs`);
      }
      if (!Array.isArray(card.en) || !Array.isArray(card.ru)) return;
      const n = words(card.en);
      if (n > 110) warnings.push(`${c}: ${n} English words; cards read best at 40 to 95`);
      russianStyle(card.ru, `${c} ru`);
      if (card.marginArt) {
        const art = card.marginArt;
        if (!art.picture || !existsSync(join(ROOT, art.picture))) errors.push(`${c}: margin sketch file is missing`);
        bilingual(art.alt, `${c} margin sketch alt`);
      }
      if (card.picture) {
        if (!existsSync(join(ROOT, card.picture))) errors.push(`${c}: picture ${card.picture} does not exist`);
        bilingual(card.alt, `${c} alt`);
      } else if (card.kind === "panel" && !card.scene) {
        warnings.push(`${c}: a panel with no picture should have a "scene" brief for the illustrator`);
      }
    });
  }
  if (strip.facts) {
    bilingual(strip.facts.intro, `${where} facts intro`);
    for (const item of strip.facts.items || []) {
      if (!ids.has(item.section)) errors.push(`${where} facts: section "${item.section}" does not exist`);
      for (const lang of LANGS) if (typeof item[lang] !== "string" || !item[lang].trim()) errors.push(`${where} facts › ${item.section}: missing "${lang}"`);
      if (!/^https:\/\//.test(item.source || "")) errors.push(`${where} facts › ${item.section}: source must be an https link`);
    }
  } else warnings.push(`${where}: no facts page; every strip should show the real news it satirises`);
  for (const source of strip.sources || []) if (!/^https:\/\//.test(source.url || "")) errors.push(`${where} sources: "${source.title}" needs an https url`);
}

const target = process.argv[2];
if (target) checkStrip(load(resolve(target)), resolve(target));
else {
  const bookPath = join(ROOT, "data/doomer/anthology.json");
  const book = load(bookPath);
  if (book) {
    bilingual(book.title, "anthology title");
    bilingual(book.subtitle, "anthology subtitle");
    if (!existsSync(join(ROOT, book.cover?.picture || "-"))) errors.push("anthology: cover picture is missing");
    for (const lang of LANGS) if (!book.overview?.[lang]?.length) errors.push(`anthology: overview needs "${lang}" paragraphs`);
    const seen = new Set();
    for (const id of book.strips || []) {
      if (seen.has(id)) errors.push(`anthology: strip ${id} is listed twice`);
      seen.add(id);
      const file = join(ROOT, "data/doomer/strips", id + ".json");
      if (!existsSync(file)) { errors.push(`anthology: strips/${id}.json does not exist`); continue; }
      const strip = load(file);
      if (strip && strip.id !== id) errors.push(`strips/${id}.json: its id is "${strip.id}"; it must match the file name`);
      checkStrip(strip, file);
    }
  }
}

for (const w of warnings) console.log("warning  " + w);
for (const e of errors) console.log("ERROR    " + e);
console.log(errors.length ? `\n${errors.length} error(s). Fix these before committing.` : `\nDOOMER data OK${warnings.length ? ` (${warnings.length} warning(s))` : ""}.`);
process.exit(errors.length ? 1 : 0);
