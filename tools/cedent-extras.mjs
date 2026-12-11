#!/usr/bin/env node
// Builds data/cedent/extras.json, the pool of Grok's invented back-page sundries for Cedent, from the
// cleaned markdown in text/grok-bank/ (ticker, horoscopes, classifieds, obituaries, mock companies,
// letters to the editor, glossary, annual-report footnotes). The reader (js/news.js, backPagesHTML) picks a few of each by the
// edition's date, so every edition shows a different, stable set before the Colophon.
//
// Usage: node tools/cedent-extras.mjs
// Before adding new Grok text, check it names no real company, person or brand (see editorial/cedent-style.md).
import { readFileSync, writeFileSync } from "node:fs";

const read = name => readFileSync(new URL(`../text/grok-bank/cedent-${name}.md`, import.meta.url), "utf8").replace(/\r/g, "");
const clean = s => s.replace(/\s+/g, " ").trim();
const paragraphs = text => text.split(/\n\s*\n/).map(clean).filter(Boolean);

const ticker = paragraphs(read("ticker")).filter(p => p.startsWith("- ")).map(p => p.slice(2));

const horoscopes = paragraphs(read("horoscopes")).map(p => p.match(/^\*\*(.+?):\*\*\s*(.+)$/)).filter(Boolean)
  .map(([, sign, text]) => ({ sign, text }));

const classifieds = [];
let section = "";
for (const p of paragraphs(read("classifieds"))) {
  const head = p.match(/^##\s+(?:More\s+)?(.+)$/);
  if (head) { section = head[1]; continue; }
  if (p.startsWith("#")) continue;
  classifieds.push({ section, text: p });
}

const obituaries = paragraphs(read("obituaries")).map(p => p.match(/^\*\*(.+?)\s*\((\d{4})–(\d{4})\)\*\*\s*(.+)$/)).filter(Boolean)
  .map(([, name, born, died, text]) => ({ name, years: `${born}–${died}`, text }));

const companies = read("companies").split("\n").map(line => line.split("|").map(clean)).filter(cells => cells.length === 6 && cells[2] && !/^-+$/.test(cells[2]) && cells[1] !== "Company")
  .map(([, name, ticker, industry, profile]) => ({ name, ticker, industry, profile }));

// Each letter is a "**From:** Name, Place" line, then the letter on the lines below it.
const letters = read("letters-to-the-editor").split(/\n\s*\n/).map(p => p.trim().match(/^\*\*From:\*\*\s*(.+),\s*([^,\n]+?)\s*\n([\s\S]+)$/)).filter(Boolean)
  .map(([, name, place, text]) => ({ name: clean(name), place: clean(place), text: clean(text) }));

const glossary = paragraphs(read("glossary")).map(p => p.match(/^- \*\*(.+?)\*\*\s*(.+)$/)).filter(Boolean)
  .map(([, term, text]) => ({ term, text }));

// Each footnote is a "Note N: text" paragraph, from an imaginary annual report.
const footnotes = paragraphs(read("footnotes")).map(p => p.match(/^Note\s+(\d+):\s*(.+)$/)).filter(Boolean)
  .map(([, n, text]) => ({ n, text }));

const pool = {
  note: "Everything on the back pages is invented satire: the companies, prices, people and letters are made up, and none of it is financial advice.",
  source: "text/grok-bank/cedent-*.md (written by Grok, checked for real names), built by tools/cedent-extras.mjs",
  ticker, horoscopes, classifieds, obituaries, companies, letters, glossary, footnotes,
};
const counts = Object.fromEntries(Object.entries(pool).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.length]));
for (const [k, n] of Object.entries(counts)) if (!n) throw new Error(`No ${k} parsed: check text/grok-bank/cedent-${k}.md`);
writeFileSync(new URL("../data/cedent/extras.json", import.meta.url), JSON.stringify(pool, null, 1) + "\n");
console.log("Wrote data/cedent/extras.json", counts);
