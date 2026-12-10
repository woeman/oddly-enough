#!/usr/bin/env node
// Opens every mode at phone and desktop sizes and fails on script errors or missing local files.
//   node tests/smoke.mjs        (needs Playwright: npm install --no-save playwright)
// Screenshots land in tests/screenshots/ (ignored by git) for a quick look.
import {createServer} from "node:http";
import {createRequire} from "node:module";
import {mkdirSync, readFileSync, existsSync, statSync} from "node:fs";
import {dirname, extname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const require = createRequire(import.meta.url);
const {chromium} = require("playwright");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SHOTS = join(ROOT, "tests/screenshots");
// These folders belong to sibling sites on the same GitHub Pages origin, so they 404 locally.
const ELSEWHERE = ["/intergram/", "/dismal-archive/"];
const ROUTES = ["", "#comics", "#prototypes", "#prototypes/doomer/en", "#news", "#news/frameworks", "#news/interim", "#uplink"];
const TYPES = {".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".txt": "text/plain", ".md": "text/plain"};

const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = join(ROOT, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!file.startsWith(ROOT) || !existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, {"Content-Type": TYPES[extname(file)] || "application/octet-stream"});
  res.end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

mkdirSync(SHOTS, {recursive: true});
const problems = [];
const browser = await chromium.launch();
for (const [size, viewport] of [["phone", {width: 390, height: 844}], ["desktop", {width: 1440, height: 900}]]) {
  const context = await browser.newContext({viewport, serviceWorkers: "block"});
  // Skip the once-per-visit AI disclaimer so every screenshot shows the page itself.
  await context.addInitScript(() => { try { sessionStorage.setItem("oddly-enough-disclaimer-seen", "1"); } catch {} });
  const page = await context.newPage();
  let route = "";
  page.on("pageerror", error => problems.push(`${size} ${route}: ${error.message}`));
  page.on("response", response => {
    const url = new URL(response.url());
    if (url.origin + "/" === base && response.status() >= 400 && !ELSEWHERE.some(p => url.pathname.startsWith(p)))
      problems.push(`${size} ${route}: ${response.status()} ${url.pathname}`);
  });
  for (route of ROUTES) {
    await page.goto(base + route);
    await page.waitForTimeout(1500);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 2) problems.push(`${size} ${route}: page is ${overflow}px wider than the screen`);
    await page.screenshot({path: join(SHOTS, `${size}-${route.replace(/\W+/g, "-").replace(/^-|-$/g, "")}.png`)});
  }
  await context.close();
}
await browser.close();
server.close();
if (problems.length) { console.error("Smoke test problems:\n  " + [...new Set(problems)].join("\n  ")); process.exit(1); }
console.log(`Smoke test passed: ${ROUTES.length} routes at 2 sizes.`);
