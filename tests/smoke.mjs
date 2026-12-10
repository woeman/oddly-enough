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
  // A retired scene still has a selectable jacket. Settings must survive a reload at both sizes.
  route = "#today";
  await page.goto(base + route);
  const prefKey = "oddly-enough-background-v1";
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({theme:"swirl", linked:true})), prefKey);
  await page.reload();
  const root = page.locator("html");
  if (await root.getAttribute("data-theme") !== "slate" || await root.getAttribute("data-cover") !== "swirl")
    problems.push(size + ": retired backdrop lost its jacket");
  const toggle = page.locator(".mast-toggle");
  const mast = page.locator("#mast-plate");
  const compactHeight = (await mast.boundingBox()).height;
  await toggle.click();
  if ((await mast.boundingBox()).height <= compactHeight) problems.push(size + ": masthead did not expand");
  await page.locator("[data-open-themes]").click();
  const picker = page.locator("#theme-picker");
  await picker.getByText("Backdrop", {exact:true}).click();
  await picker.locator('input[name="backdrop"][value="olive"]').check();
  await picker.getByText("Masthead", {exact:true}).click();
  await picker.locator('[name="mastLight"]').fill("70");
  await picker.locator('[name="fade"]').fill("35");
  await picker.getByText("Text colours", {exact:true}).click();
  await picker.locator('[name="scope"]').selectOption("today");
  await picker.locator('[name="role"]').selectOption("heading");
  await picker.locator('[name="ink"]').fill("#eabfa7");
  await page.reload();
  const ink = await page.locator(".today-head h1").evaluate(el => getComputedStyle(el).color);
  if (ink !== "rgb(234, 191, 167)" || await toggle.getAttribute("aria-expanded") !== "true")
    problems.push(size + ": reader preferences failed to restore");
  const plate = await mast.evaluate(el => {
    const art = getComputedStyle(el.parentElement, "::before");
    return [art.filter, art.opacity];
  });
  if (plate[0] !== "brightness(0.7)" || plate[1] !== "0.65") problems.push(size + ": masthead light or fade lost");
  await page.evaluate(key => localStorage.removeItem(key), prefKey);
  await page.reload();
  // The chart, legend and edition plots use the same live preferences on both screen sizes.
  await page.goto(base + "?theme=matchbox#news");
  const line = page.locator(".fig-line").first();
  await line.waitFor();
  if (await root.getAttribute("data-cover") !== "fire") problems.push(size + ": Matchbox jacket mismatch");
  await page.getByRole("button", {name:"Chart colours", exact:true}).click();
  await picker.locator('[data-chart="primary"]').fill("#a7c6ce");
  await picker.getByRole("button", {name:"Done"}).click();
  await page.reload(); await line.waitFor();
  if (await line.evaluate(el => getComputedStyle(el).stroke) !== "rgb(167, 198, 206)")
    problems.push(size + ": chart ink failed to restore");
  await page.locator("[data-open-themes]").click();
  await picker.locator('[data-preset="magma"]').click();
  if (await root.getAttribute("data-theme") !== "magma" || await root.getAttribute("data-cover") !== "magma")
    problems.push(size + ": Magma backdrop and jacket mismatch");
  await picker.locator('[data-preset="cedent-inverse"]').click();
  await picker.getByRole("button", {name:"Done"}).click();
  if (await line.evaluate(el => getComputedStyle(el).stroke) === "rgb(167, 198, 206)")
    problems.push(size + ": chart override leaked into another theme");
  await page.evaluate(key => localStorage.removeItem(key), prefKey);
  await page.reload();
  if (await root.getAttribute("data-theme") !== "cedent") problems.push(size + ": fresh visitor default should be Cedent");
  // Both glossaries should look like the same edition, including when a preset changes in place.
  for (const [route, boxSelector, titleSelector] of [
    ["#news", ".news-glossary", ".desk-dateline h1"],
    ["#news/cedent/no-4/6", "cedent-folio .glossary", "cedent-folio .desk-heading h1"]
  ]) {
    await page.goto(base + route);
    const box = page.locator(boxSelector);
    await box.waitFor({state:"visible"});
    const titleColours = new Set();
    for (const [id, background] of [
      ["cedent","rgb(23, 38, 64)"], ["cedent-inverse","rgb(247, 240, 223)"],
      ["matchbox","rgb(231, 211, 175)"], ["olive","rgb(66, 68, 63)"]
    ]) {
      await page.locator("[data-open-themes]").click();
      await picker.locator('[data-preset="' + id + '"]').click();
      await picker.getByRole("button", {name:"Done"}).click();
      if (await box.evaluate(el => getComputedStyle(el).backgroundColor) !== background)
        problems.push(size + " " + route + ": wrong glossary paper in " + id);
      titleColours.add(await page.locator(titleSelector).evaluate(el => getComputedStyle(el).color));
    }
    if (titleColours.size !== 4) problems.push(size + " " + route + ": title colours did not follow the editions");
    await page.reload();
    await box.waitFor({state:"visible"});
    if (await box.evaluate(el => getComputedStyle(el).backgroundColor) !== "rgb(66, 68, 63)")
      problems.push(size + " " + route + ": faded olive glossary failed to restore");
  }
  // Folio filters also resolve inside the shadow root. Compare the rendered drawing to its original.
  await page.goto(base + "?theme=cedent-inverse#news/cedent/no-4/1");
  const edition = page.locator("cedent-folio");
  const engraving = edition.locator(".archive-frieze .art-c img");
  await engraving.scrollIntoViewIfNeeded();
  await engraving.evaluate(image => image.decode());
  await page.waitForFunction(() => [...document.querySelector("cedent-folio").shadowRoot.querySelectorAll("link")].every(link => link.sheet));
  const themedPlate = await engraving.screenshot();
  if (await edition.locator(".titlelock a").evaluate(el => getComputedStyle(el).color) !== "rgb(196, 209, 223)")
    problems.push(size + ": Cedent title lost its inverse ink");
  await page.locator("[data-open-themes]").click();
  await picker.locator(".edition-art-settings summary").click();
  await picker.getByLabel("Match artwork to theme").uncheck();
  await picker.getByRole("button", {name:"Done"}).click();
  if (themedPlate.equals(await engraving.screenshot())) problems.push(size + ": folio engraving did not change on screen");
  await page.reload();
  await engraving.waitFor({state:"attached"});
  if (await root.getAttribute("data-artwork") !== "original") problems.push(size + ": original art preference lost on reload");
  await page.goto(base + "#today");
  const comic = page.locator(".today-comic-art img");
  await comic.waitFor();
  if (await comic.evaluate(el => getComputedStyle(el).filter) !== "none") problems.push(size + ": full-colour comic lost original");
  await page.locator("[data-open-themes]").click();
  await picker.locator(".edition-art-settings summary").click();
  await picker.getByLabel("Match artwork to theme").check();
  await picker.getByLabel("Include full-colour comics").check();
  await picker.getByRole("button", {name:"Done"}).click();
  if (!await comic.evaluate(el => getComputedStyle(el).filter.includes("edition-duotone"))) problems.push(size + ": comic ink option failed");
  await page.evaluate(key => localStorage.removeItem(key), prefKey);
  await page.reload();
  // CSS sprite URLs resolve relative to the consuming stylesheet, including in the folio shadow root.
  for (let n = 1; n <= 6; n++) {
    route = `#news/cedent/no-4/${n}`;
    await page.goto(base + route);
    const folio = page.locator("cedent-folio");
    await folio.locator("#p" + n).waitFor({state: "attached"});
    await page.waitForFunction(() => [...document.querySelector("cedent-folio").shadowRoot.querySelectorAll("link")].every(link => link.sheet));
    const art = await folio.evaluate(async (host, pageNumber) => {
      const root = host.shadowRoot;
      const backgrounds = [...root.querySelectorAll(".wing-art, .strip-band .strip span")];
      const urls = [...root.querySelectorAll("img")].map(img => img.src);
      for (const element of backgrounds) {
        const value = getComputedStyle(element).backgroundImage;
        const url = /^url\(["']?(.*?)["']?\)$/.exec(value)?.[1];
        if (!url) throw new Error("Missing Cedent background on page " + pageNumber);
        urls.push(url);
      }
      await Promise.all([...new Set(urls)].map(async src => {
        const image = new Image();
        image.src = src;
        await image.decode();
      }));
      return {panels: root.querySelectorAll(".strip-band .strip span").length};
    }, n);
    if (n === 6 && art.panels !== 3) problems.push(`${size} Cedent: expected three colophon panels`);
  }
  const facingColours = [];
  // Each illustrated sketch is reachable through the same route readers use.
  for (const chapter of ["median-query", "new-teammates", "two-more-rises", "direct-line"]) {
    const lang = size === "phone" ? "en" : "ru";
    route = `#prototypes/doomer/${lang}/2026-12-11-friday/${chapter}`;
    await page.goto(base + route);
    const plates = page.locator(".dm-illustrated-beat .dm-zoom");
    await plates.first().waitFor();
    const opening = page.locator(".dm-facing .dm-illustrated-beat").first();
    const surface = await opening.evaluate(beat => {
      const article = beat.closest("article"), title = beat.querySelector("h1");
      const image = beat.querySelector("figure").getBoundingClientRect();
      const prose = beat.querySelector(".dm-prose").getBoundingClientRect();
      return {
        paper: getComputedStyle(article).backgroundColor,
        ink: getComputedStyle(beat.querySelector(".dm-prose")).color,
        composed: innerWidth >= 1100
          ? image.right <= title.getBoundingClientRect().left && image.right <= prose.left
          : title.getBoundingClientRect().bottom <= image.top && image.bottom <= prose.top
      };
    });
    facingColours.push(surface);
    if (!surface.composed) problems.push(`${size} ${chapter}: opening spread overlaps`);
    if (chapter === "median-query") {
      await opening.scrollIntoViewIfNeeded();
      await page.screenshot({path: join(SHOTS, `${size}-doomer-friday.png`)});
    }
    if (await plates.count() !== 4) problems.push(`${size} ${chapter}: expected four illustrations`);
    for (const image of await plates.locator("img").all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(img => img.decode());
    }
    await plates.first().click();
    await page.locator(".dm-viewer[open] img").evaluate(img => img.decode());
    await page.keyboard.press("Escape");
    await page.locator(".dm-viewer").waitFor({state: "hidden"});
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
      problems.push(`${size} ${chapter}: horizontal overflow`);
  }
  // Keep passage art aligned when the reader changes language or viewport.
  for (const [edition, chapter] of [
    ["2026-12-12-vera", "the-arrival-of-a-widow"],
    ["2026-12-13-kostya", "the-intake"],
    ["2026-12-14-dmitri", "the-tin"],
    ["2026-12-15-agafya", "the-unlimited-joy-pass"]
  ]) {
    const lang = size === "phone" ? "ru" : "en";
    route = `#prototypes/doomer/${lang}/${edition}/${chapter}`;
    await page.goto(base + route);
    const beats = page.locator(".dm-margin-beat");
    await beats.first().waitFor();
    if (await beats.count() < 2) problems.push(size + " " + edition + ": missing margin sketches");
    for (const beat of await beats.all()) {
      await beat.scrollIntoViewIfNeeded();
      const fits = await beat.evaluate(async el => {
        const img = el.querySelector("img");
        await img.decode();
        const art = img.getBoundingClientRect(), copy = el.querySelector(".dm-prose").getBoundingClientRect();
        if (!img.alt || art.width < 60 || art.left < 0 || art.right > innerWidth) return false;
        if (innerWidth < 1000) return art.bottom <= copy.top + 1 && copy.width >= el.clientWidth - 1;
        return el.classList.contains("dm-margin-left") ? art.right <= copy.left : art.left >= copy.right;
      });
      if (!fits) problems.push(size + " " + edition + ": sketch or copy extends beyond its column");
    }
    if (edition.endsWith("vera")) {
      const zoom = beats.first().locator("button");
      await zoom.scrollIntoViewIfNeeded();
      await page.screenshot({path: join(SHOTS, size + "-doomer-margins.png")});
      await zoom.click();
      await page.locator(".dm-viewer[open] img").evaluate(img => img.decode());
      await page.keyboard.press("Escape");
    }
  }
  route = "#prototypes/doomer/en/2026-12-11-friday/facts";
  await page.goto(base + route);
  const facts = page.locator(".dm-facing-facts");
  await facts.waitFor();
  facingColours.push(await facts.evaluate(el => ({paper: getComputedStyle(el).backgroundColor})));
  route = "editions/doomer/2026-12-10/index.html";
  await page.goto(base + route);
  const thursday = await page.locator(".strip-app").evaluate(book => ({
    paper: getComputedStyle(book).backgroundColor,
    ink: getComputedStyle(book.querySelector(".story-copy")).color
  }));
  if (facingColours.some(c => c.paper !== thursday.paper || (c.ink && c.ink !== thursday.ink)))
    problems.push(`${size}: Friday paper or body ink differs from the Thursday edition`);
  for (const width of size === "phone" ? [320, 390] : [966, 1100, 1440]) {
    await page.setViewportSize({width, height: viewport.height});
    const fits = await page.locator(".cover h1").evaluate(title => {
      const text = document.createRange();
      text.selectNodeContents(title);
      const box = text.getBoundingClientRect();
      const column = title.getBoundingClientRect();
      return text.getClientRects().length === 1 && box.width > 0 &&
        box.left >= column.left - 1 && box.right <= column.right + 1;
    });
    if (!fits) problems.push(`DOOMER masthead wraps or overflows at ${width}px`);
  }
  await page.screenshot({path: join(SHOTS, `${size}-doomer-cover.png`)});
  await context.close();
}
await browser.close();
server.close();
if (problems.length) { console.error("Smoke test problems:\n  " + [...new Set(problems)].join("\n  ")); process.exit(1); }
console.log(`Smoke test passed: ${ROUTES.length} routes at 2 sizes.`);
