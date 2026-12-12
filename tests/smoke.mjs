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
  // Frameworks: the phone layout at every width (story row, lens strip, titled picture, reading),
  // in one centred column no wider than about 800px on a desktop.
  route = "#news/frameworks/margin-call/prism";
  await page.goto(base + route);
  await page.locator("#newsView .pf-head").waitFor();
  const fw = await page.evaluate(() => {
    const parts = [".pf-head", ".pf-title", ".pi-wrap", ".pf-reading"];
    const shown = sel => { const el = document.querySelector("#newsView " + sel); return Boolean(el && el.getClientRects().length && getComputedStyle(el).visibility !== "hidden"); };
    const box = document.querySelector("#newsView .frameworks-page").getBoundingClientRect();
    return {phone: parts.every(shown), old: [".fw-bar", ".fw-verdict", ".fw-eyebrow-row", ".lens-reading"].filter(shown),
      tops: parts.map(sel => Math.round(document.querySelector("#newsView " + sel)?.getBoundingClientRect().top ?? NaN)),
      width: Math.round(box.width), centre: Math.round(box.left + box.width / 2 - document.documentElement.clientWidth / 2)};
  });
  if (!fw.phone || fw.old.length) problems.push(`${size} ${route}: not the phone layout (phone parts shown: ${fw.phone}; old parts shown: ${fw.old.join(", ") || "none"})`);
  if (fw.tops.some((top, i) => !(top >= (i ? fw.tops[i - 1] : -Infinity)))) problems.push(`${size} ${route}: story row, lens title, picture and reading are not stacked in order (${fw.tops.join(", ")})`);
  if (size === "desktop" && (fw.width > 800 || Math.abs(fw.centre) > 4)) problems.push(`${size} ${route}: the Frameworks column is ${fw.width}px wide and ${fw.centre}px off centre (want at most 800px, centred)`);
  await page.screenshot({path: join(SHOTS, `${size}-frameworks-prism.png`)});
  // Short-point readings (No. 6 onwards): three numbered points, a concept, a closed Deep Read
  // of three more, the crystal's thinker buttons, Fusion's seven tests and the satire label.
  route = "#news/frameworks/wall-street/prism";
  await page.goto(base + route);
  await page.locator("#newsView .fr-rows").waitFor();
  const rowsSeen = async () => page.evaluate(() => {
    const q = sel => document.querySelector("#newsView .pf-reading " + sel);
    return {rows: document.querySelectorAll("#newsView .pf-reading .fr-rows li").length, concept: Boolean(q(".fr-concept")),
      deepOpen: Boolean(q(".fr-deep")?.open), title: q(".pf-h")?.textContent || "", tests: document.querySelectorAll("#newsView .pf-reading .fr-tests li").length,
      satire: Boolean(q(".fr-satire")), rays: document.querySelectorAll("#newsView .pi-rays li").length,
      overflow: document.documentElement.scrollWidth - innerWidth};
  });
  let fr = await rowsSeen();
  const squashed = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll("#newsView .pi-thinkers button")].map(b => b.getBoundingClientRect());
    return boxes.some((a, i) => boxes.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)) || boxes.some(b => b.width < 60);
  });
  if (squashed) problems.push(`${size} ${route}: the Prism thinker buttons overlap or are too narrow`);
  if (fr.rows !== 3 || !fr.concept || fr.deepOpen || fr.rays !== 7) problems.push(`${size} ${route}: short-point reading wrong (points ${fr.rows}, concept ${fr.concept}, Deep Read open ${fr.deepOpen}, rays ${fr.rays})`);
  await page.locator("#newsView .fr-deep summary").click();
  const deepPoints = await page.locator("#newsView .fr-deep li").evaluateAll(els => els.filter(el => el.getClientRects().length).length);
  if (deepPoints !== 3) problems.push(`${size} ${route}: Deep Read opened to ${deepPoints} points, want 3`);
  await page.locator('#newsView .pi-thinkers button[data-point="1"]').click();
  fr = await rowsSeen();
  if (!/Marx/.test(fr.title) || fr.rows !== 3) problems.push(`${size} ${route}: the Marx button opened "${fr.title}" with ${fr.rows} points`);
  if (await page.locator('#newsView .pi-rays li[data-point="1"].is-on').count() !== 1) problems.push(`${size} ${route}: the Marx ray is not lit`);
  await page.locator('#newsView .pi-thinkers button[data-point="fusion"]').click();
  fr = await rowsSeen();
  if (fr.tests !== 7) problems.push(`${size} ${route}: Fusion shows ${fr.tests} tests, want 7`);
  if (fr.overflow > 2) problems.push(`${size} ${route}: page is ${fr.overflow}px wider than the screen`);
  await page.screenshot({path: join(SHOTS, `${size}-frameworks-rows.png`)});
  route = "#news/frameworks/wall-street/spectrum";
  await page.goto(base + route);
  await page.locator("#newsView .pf-reading").waitFor();
  await page.locator('#newsView .pi [data-point="0"]').first().click();
  fr = await rowsSeen();
  if (!fr.satire || fr.rows !== 3) problems.push(`${size} ${route}: Far left lacks the satire label or its three points`);
  // Every Appearance palette, light and dark: the reading's points, concept and the thinker buttons stay readable.
  route = "#news/frameworks/wall-street/prism";
  await page.goto(base + route);
  await page.locator("#newsView .fr-rows").waitFor();
  for (const palette of ["teal", "cedent", "sepia", "dusk", "sage", "lamplight", "plum", "charcoal", "signal", "navy", "midnight", "slate"]) {
    const low = await page.evaluate(palette => {
      document.documentElement.dataset.theme = palette;
      const ctx = document.createElement("canvas").getContext("2d", {willReadFrequently: true});
      const rgba = colour => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "#000"; ctx.fillStyle = colour; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
      const paint = colour => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = colour; ctx.fillRect(0, 0, 1, 1); return ctx.getImageData(0, 0, 1, 1).data[3]; };
      const ground = el => {
        for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (paint(c) > 128) return rgba(c); }
        return rgba(getComputedStyle(document.documentElement).getPropertyValue("--ground").trim() || "#fff");
      };
      const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
      const ratio = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
      const parts = {"a point": [".pf-reading .fr-rows p", 4.5], "the concept": [".pf-reading .fr-concept p:not(.fr-k)", 4.5], "the heading": [".pf-reading .pf-h", 4.5],
        "a thinker button": ['.pi-thinkers button[aria-pressed="false"]', 4.5], "the pressed thinker": ['.pi-thinkers button[aria-pressed="true"]', 4.5], "a point label": [".pf-reading .fr-l", 3]};
      return Object.entries(parts).flatMap(([name, [sel, want]]) => {
        const el = document.querySelector("#newsView " + sel);
        if (!el) return [];
        const got = ratio(rgba(getComputedStyle(el).color), ground(el));
        return got < want ? [`${name} ${got.toFixed(1)}:1`] : [];
      });
    }, palette);
    if (low.length) problems.push(`${size} ${route} in ${palette}: too faint to read: ${low.join(", ")}`);
  }
  // Comics: #comics opens on the All chip, and both All and Comics carry every poster among the strips.
  route = "#comics";
  await page.goto(base + route);
  await page.locator("#feed .post").first().waitFor();
  const pressed = await page.locator('#categories [aria-pressed="true"]').first().getAttribute("data-filter");
  if (pressed !== "All") problems.push(`${size} ${route}: feed should open on All, opened on ${pressed}`);
  const allPosters = await page.evaluate(() => [window.ODDLY_POSTERS, window.ODDLY_POSTERS_TOMORROW].reduce((n, d) => n + (d?.volumes || []).reduce((m, v) => m + v.posters.length, 0), 0));
  for (const chip of ["All", "Comics"]) {
    if (chip !== "All") await page.locator(`#categories [data-filter="${chip}"]`).click();
    const stamps = await page.locator("#feed > .post .stamp").allTextContents();
    const posterCount = stamps.filter(t => t.startsWith("Poster No.")).length;
    if (posterCount !== allPosters || posterCount === stamps.length || !stamps.slice(0, 4).some(t => t.startsWith("Poster No.")) || stamps[0].startsWith("Poster No."))
      problems.push(`${size} ${route} ${chip}: feed should open on a strip and show all ${allPosters} posters among the strips (${posterCount} of ${stamps.length})`);
  }
  // Home: the Cedent label runs across the card, uncut, above the headline.
  route = "#today";
  await page.goto(base + route);
  const kicker = page.locator(".today-cedent .today-kicker");
  await kicker.waitFor();
  const [cutBy, share] = await kicker.evaluate(el => [el.scrollWidth - el.clientWidth, el.getBoundingClientRect().width / el.closest(".today-card").getBoundingClientRect().width]);
  if (cutBy > 1 || share < .8) problems.push(`${size} ${route}: Cedent label is cut off or squeezed (${cutBy}px hidden, ${Math.round(share * 100)}% of the card)`);
  // These checks look at a whole section at once, so they read in the scrolling mode; page-by-page
  // reading (the default) is checked after them.
  await page.evaluate(() => localStorage.setItem("cedent-read-mode", "scroll"));
  for (const [pageNo, expected] of [[1, 2], [2, 1], [3, 1]]) {
    route = "#news/cedent/no-5/" + pageNo;
    await page.goto(base + route);
    const folio = page.locator("cedent-folio");
    await folio.locator(".folio-pager span").filter({hasText: pageNo + " / 3"}).waitFor();
    const plates = folio.locator(".edition-plate.wide a img[srcset]");
    if (await plates.count() !== expected) throw Error(size + " " + route + ": missing new plate");
    for (const img of await plates.all()) {
      await img.scrollIntoViewIfNeeded();
      const fits = await img.evaluate(async el => {
        await el.decode();
        const rect = el.getBoundingClientRect();
        return el.alt && el.naturalWidth > 0 && el.currentSrc.includes('/art/cedent/no-5/') && rect.left >= 0 && rect.right <= innerWidth + 1;
      });
      if (!fits) problems.push(size + " " + route + ": plate does not fit or has no description");
    }
    // Short illustrated items sit side by side as cards on desktop, one under another on a phone.
    if (pageNo === 1) {
      const tops = await folio.locator(".ck-briefs").first().locator(".ck-brief").evaluateAll(cards => cards.slice(0, 2).map(card => Math.round(card.getBoundingClientRect().top)));
      if (tops.length < 2 || (size === "desktop") !== (tops[0] === tops[1])) problems.push(size + " " + route + ": brief cards are not laid out for this screen");
    }
    if (pageNo === 1) {
      // The motto and its translation are two lines; labels sit on their own line; table names never break.
      if (await folio.locator(".edition-intro .motto span").count() !== 2) problems.push(size + " " + route + ": motto is not split from its translation");
      const labels = await folio.locator(".ck-label").evaluateAll(els => els.length && els.every(el => getComputedStyle(el).display === "block"));
      if (!labels) problems.push(size + " " + route + ": Chaser and Sources labels run into their text");
      // A name on one line is no taller than one line of its row's other cells would allow.
      const broken = await folio.locator(".ck-table:not(.ck-prices) tr:not(.ck-group) > :first-child").evaluateAll(cells => cells.filter(cell => {
        const range = document.createRange(); range.selectNodeContents(cell);
        const rects = [...range.getClientRects()].filter(r => r.width > 1);
        // A second line starts below the bottom of the first; the raised ● sits within the first.
        return Math.max(...rects.map(r => r.top)) >= Math.min(...rects.map(r => r.bottom)) - 1;
      }).map(cell => cell.textContent.trim()));
      if (broken.length) problems.push(`${size} ${route}: table name(s) break across lines: ${broken.join(", ")}`);
      // Figures: name left, value right. A long name may wrap, but nothing is cut off, the value stays on
      // one line, and nothing is pushed past the edge.
      const oneLine = el => {
        const range = document.createRange(); range.selectNodeContents(el);
        const rects = [...range.getClientRects()].filter(r => r.width > 1);
        return Math.max(...rects.map(r => r.top)) < Math.min(...rects.map(r => r.bottom)) - 1;
      };
      const figs = await folio.locator(".ck-figs li").evaluateAll((rows, src) => { const oneLine = eval(src); return rows.filter(row => {
        const [name, value] = row.children;
        return !oneLine(value) || row.scrollWidth > row.clientWidth + 1 || name.scrollWidth > name.clientWidth + 1 || getComputedStyle(name).textOverflow === "ellipsis" || value.getBoundingClientRect().right > row.getBoundingClientRect().right + 1;
      }).map(row => row.textContent.trim()); }, oneLine.toString());
      // Figures in a table (the rates) stay on one line.
      const rates = await folio.locator(".ck-table td.ck-num").evaluateAll((cells, src) => { const oneLine = eval(src); return cells.filter(cell => !oneLine(cell)).map(cell => cell.textContent.trim()); }, oneLine.toString());
      if (rates.length) problems.push(`${size} ${route}: table figure(s) break across lines: ${rates.join(", ")}`);
      // On a phone, a market card's heading and figure sit to the right of its picture, not under it.
      if (size === "phone") {
        const under = await folio.locator(".ck-briefs-figures .ck-brief:not(.ck-wide)").evaluateAll(cards => cards.filter(card => {
          const pic = card.querySelector(".ck-brief-head .edition-plate").getBoundingClientRect();
          return [...card.querySelectorAll(".ck-brief-title, .ck-brief-rest")].some(part => part.getBoundingClientRect().left < pic.right);
        }).map(card => card.textContent.trim().slice(0, 30)));
        if (under.length) problems.push(`${size} ${route}: card text sits under its picture: ${under.join(" | ")}`);
        // A words card (letters, quotes, laments) puts its picture above as a banner, and its words run the full
        // width of the card below it, not in a narrow column beside a thumbnail.
        const squeezed = await folio.locator(".ck-briefs-notes .ck-brief").evaluateAll(cards => cards.filter(card => {
          const pic = card.querySelector(".ck-brief-head .edition-plate img").getBoundingClientRect(), width = card.getBoundingClientRect().width;
          const rest = card.querySelector(".ck-brief-rest")?.getBoundingClientRect();
          return pic.width < width * .9 || (rest && (rest.top < pic.bottom - 1 || rest.width < width * .9));
        }).map(card => card.textContent.trim().slice(0, 30)));
        if (squeezed.length) problems.push(`${size} ${route}: words card is squeezed beside its picture: ${squeezed.join(" | ")}`);
      }
      if (!(await folio.locator(".ck-figs li").count())) problems.push(`${size} ${route}: market figures are not set as a figures list`);
      if (figs.length) problems.push(`${size} ${route}: figure row(s) wrap or are cut off: ${figs.join(" | ")}`);
      // Sources fold away, closed.
      const sources = await folio.locator(".ck-sources").evaluateAll(els => [els.length, els.filter(el => el.open).length]);
      if (!sources[0] || sources[1]) problems.push(`${size} ${route}: sources are not folded into a closed toggle`);
      // Cards show a small picture beside the heading, so several fit on a screen.
      const thumbs = await folio.locator(size === "phone" ? ".ck-briefs-figures .ck-brief-head img" : ".ck-brief-head img").evaluateAll(imgs => imgs.filter(img => img.getBoundingClientRect().width > 130).length);
      if (thumbs) problems.push(`${size} ${route}: ${thumbs} card picture(s) are not small thumbnails`);
      // The Stories strip jumps straight to a story further down, and stays under the news tabs.
      await folio.locator(".ck-stories summary").click();
      await folio.locator(".ck-stories-list a", {hasText: "Battler"}).click();
      // Wait for the scroll to settle: a long smooth scroll can outlast a fixed pause.
      const settle = async () => { for (let last = -1, i = 0; i < 20; i++) { await page.waitForTimeout(300); const y = await page.evaluate(() => scrollY); if (y === last) break; last = y; } };
      await settle();
      const battler = () => folio.locator("h2", {hasText: "Battler"}).evaluate(el => (el.closest(".ck-brief") || el).getBoundingClientRect().top);
      let top = await battler();
      if (!(top > -5 && top < 260)) problems.push(`${size} ${route}: Stories link did not reach the story (top ${Math.round(top)}, hash ${await page.evaluate(() => location.hash)}, scrollY ${await page.evaluate(() => Math.round(scrollY))})`);
      const stuck = await page.evaluate(() => {
        const tabs = document.querySelector("#newsView > .news-tabs").getBoundingClientRect();
        const strip = document.querySelector("cedent-folio").shadowRoot.querySelector(".ck-stories").getBoundingClientRect();
        return [Math.round(tabs.bottom), Math.round(strip.top), document.querySelector("cedent-folio").shadowRoot.querySelector(".ck-stories-now").textContent];
      });
      if (Math.abs(stuck[0] - stuck[1]) > 2) problems.push(`${size} ${route}: Stories strip is not held under the news tabs (tabs end ${stuck[0]}, strip starts ${stuck[1]})`);
      if (!/Battler/.test(stuck[2])) problems.push(`${size} ${route}: Stories strip does not name the story on screen (${stuck[2]})`);
      // Frameworks and back: the Dashboard tab returns to the same story.
      await page.waitForTimeout(700);
      await page.goto(base + "#news/frameworks");
      const back = page.locator("#newsView > .news-tabs a", {hasText: "Dashboard"});
      await back.waitFor();
      if (!/\/block-\d+$/.test(await back.getAttribute("href") || "")) problems.push(`${size}: Dashboard tab does not lead back to the Cedent story (${await back.getAttribute("href")})`);
      await back.click();
      await folio.locator(".folio-pager span").filter({hasText: "1 / 3"}).waitFor();
      await settle();
      top = await battler();
      if (!(top > -80 && top < 260)) problems.push(`${size}: Dashboard tab did not return to the story being read (top ${Math.round(top)})`);
    }
    if (pageNo === 1) {
      // The Crown's mailbag follows the edition's own letters: three letters, the rest folded, with the not-advice note.
      const bag = await folio.locator(".ck-mailbag").evaluateAll(bags => bags.map(bag => [bag.querySelectorAll(":scope > .ck-letter").length,
        bag.querySelectorAll(".ck-mailbag-more .ck-letter").length, /not financial advice/.test(bag.textContent)]));
      if (bag.length !== 1 || bag[0][0] !== 3 || bag[0][1] !== 37 || !bag[0][2]) problems.push(`${size} ${route}: the Crown's mailbag is missing or incomplete (${JSON.stringify(bag)})`);
    }
    if (pageNo === 3) {
      const colophon = await folio.locator(".ck-colophon h2").count();
      const listed = await folio.locator(".ck-stories-list a", {hasText: "The Colophon"}).count();
      if (!colophon || !listed) problems.push(`${size} ${route}: the colophon is missing or not in the Stories list`);
      // The reading list is the last thing in the edition, folded and closed.
      const reading = await folio.locator(".block-edition").evaluate(edition => {
        const list = edition.querySelector(".ck-reading");
        return list ? [list === edition.lastElementChild, list.open, list.querySelectorAll("li").length] : null;
      });
      if (!reading || !reading[0] || reading[1] || reading[2] < 20) problems.push(`${size} ${route}: the Sources list is not folded at the back of the edition (${JSON.stringify(reading)})`);
    }
    if (pageNo === 1) {
      // Each main story ends with a link to its eight readings in Frameworks (the Four Benches page is gone).
      const fw = await folio.locator(".ck-fw a").evaluateAll(links => links.map(a => a.getAttribute("href")));
      if (fw.join() !== ["margin-call", "myefo", "renewals", "cyber"].map(id => "#news/frameworks/" + id).join()) problems.push(`${size} ${route}: Frameworks links on the main stories are wrong: ${JSON.stringify(fw)}`);
      // House style: no "satire" or "voices invented" labels in headings.
      const labelled = await folio.locator("h2, h3, h4, .ck-kicker").evaluateAll(heads => heads.filter(head => /satire|voices (are )?invented|·\s*invented/i.test(head.textContent)).map(head => head.textContent.trim()));
      if (labelled.length) problems.push(`${size} ${route}: headings still carry satire labels: ${labelled.join(" | ")}`);
    }
    // On a phone no picture floats beside text, so every line of a story ends at the same margin. On a desktop
    // small pictures sit beside their paragraph with the text wrapped round them, but never past the page's edge.
    const floated = await folio.locator(".edition-plate").evaluateAll(figs => figs.filter(fig => fig.getClientRects().length && getComputedStyle(fig).float !== "none").length);
    if (size === "phone" && floated) problems.push(`${size} ${route}: ${floated} picture(s) float beside the text`);
    const outside = await folio.locator(".block-edition").evaluate(edition => {
      const box = edition.getBoundingClientRect();
      return [...edition.querySelectorAll("p, figure, table, h2, h3, ul")].filter(el => el.getClientRects().length && !el.closest(".ck-table")).filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.width && (rect.right > box.right + 2 || rect.left < box.left - 2);
      }).map(el => el.tagName + ":" + el.textContent.trim().slice(0, 30));
    });
    if (outside.length) problems.push(`${size} ${route}: ${outside.length} block(s) run past the edge of the page: ${outside.slice(0, 4).join(" | ")}`);
    // On a phone the lead story's picture runs the width of the column, in its frame.
    if (size === "phone") {
      const lead = await folio.locator(".block-edition > :is(.ck-story:first-child, .ck-front + .ck-story)").first().evaluate(story => {
        const img = story.querySelector(".edition-plate img");
        // A wide plate (a comic strip, a chart) keeps its own border; other pictures get the engraved frame.
        const framed = img && (img.closest(".edition-plate.wide") || getComputedStyle(img).outlineStyle === "solid");
        return img ? [img.getBoundingClientRect().width, story.getBoundingClientRect().width, framed ? "solid" : "none"] : null;
      }).catch(() => null);
      if (lead && (lead[0] < lead[1] * .9 || lead[2] !== "solid")) problems.push(`${size} ${route}: the lead picture is not a full-width framed plate (${Math.round(lead[0])} of ${Math.round(lead[1])}px, outline ${lead[2]})`);
    }
    // Each story's lead (title) picture runs the width of its story, framed, on a desktop and a phone.
    // On a desktop the title picture heads the first of the story's two columns.
    const leads = await folio.locator(".edition-plate.lead").evaluateAll(figs => figs.filter(fig => fig.getClientRects().length).map(fig => {
      const img = fig.querySelector("img"), story = fig.closest(".ck-story") || fig.parentElement;
      const body = fig.closest(".ck-cols"), gap = body ? parseFloat(getComputedStyle(body).columnGap) || 0 : 0;
      const room = body ? (body.getBoundingClientRect().width - gap) / 2 : story.getBoundingClientRect().width;
      return [img.getBoundingClientRect().width, room, getComputedStyle(img).outlineStyle, img.getAttribute("src")];
    }));
    for (const [w, of, outline, src] of leads)
      if (w < of * .9 || outline !== "solid") problems.push(`${size} ${route}: lead picture ${src} is not full width in its frame (${Math.round(w)} of ${Math.round(of)}px, outline ${outline})`);
    if (pageNo === 1 && leads.length !== 6) problems.push(`${size} ${route}: expected 6 lead pictures on the front page, found ${leads.length}`);
    const cardArt = await folio.locator(".ck-brief").evaluateAll(cards => cards.filter(card => !card.querySelector(":scope > .ck-brief-head > .edition-plate")).length);
    if (cardArt) problems.push(`${size} ${route}: ${cardArt} card(s) do not open with their picture`);
    // The Back Pages (Grok's invented sundries) sit on page 3, just before the Colophon, and nowhere else.
    const back = await folio.locator(".ck-back").evaluateAll(els => els.map(el => {
      const colophon = el.getRootNode().querySelector(".ck-colophon");
      return [el.querySelectorAll(".ck-back-box").length, !!colophon && !!(el.compareDocumentPosition(colophon) & Node.DOCUMENT_POSITION_FOLLOWING)];
    }));
    if (pageNo === 3 && (back.length !== 1 || back[0][0] !== 7 || !back[0][1])) problems.push(`${size} ${route}: expected the Back Pages (7 boxes) before the Colophon, found ${JSON.stringify(back)}`);
    if (pageNo !== 3 && back.length) problems.push(`${size} ${route}: the Back Pages appear on page ${pageNo}`);
    await folio.locator("img").evaluateAll(async images => {
      for (const image of images) image.loading = "eager";
      await Promise.all(images.map(image => image.decode().catch(() => {})));
    });
    await folio.screenshot({path: join(SHOTS, size + "-cedent-no-5-" + pageNo + ".png")});
  }
  // Page-by-page reading, the default: one story on screen, Next and the arrow key turn it, the hash follows,
  // the end of a section turns to the next one, and the switch shows the whole section again.
  await page.evaluate(() => { localStorage.removeItem("cedent-read-mode"); localStorage.removeItem("cedent-text-size"); });
  // Markets & The Record holds the market board: every card and the Fed and RBA rate rows open price charts,
  // the cards share one Stories entry, and the rate table covers the other central banks too.
  route = "#news/cedent/no-6/3";
  await page.goto(base + route);
  {
    const folio = page.locator("cedent-folio");
    await folio.locator(".folio-pager span").filter({hasText: "3 / 3"}).waitFor();
    const board = await folio.evaluate(async el => {
      const root = el.shadowRoot;
      for (let i = 0; i < 40 && !root.querySelector(".ck-brief[data-market] > .ck-chart-open"); i++) await new Promise(r => setTimeout(r, 100));
      const cards = root.querySelectorAll(".ck-brief[data-market] > .ck-chart-open").length;
      const rows = root.querySelectorAll(".ck-table .ck-chart-row").length;
      const banks = [...root.querySelectorAll(".ck-table tr")].filter(tr => /^(ECB|BoE|BoJ|BoC|RBNZ)\b/.test(tr.textContent.trim())).length;
      root.querySelector('[data-market="sp500"] > .ck-chart-open')?.click();
      for (let i = 0; i < 40 && !root.querySelector("dialog.ck-chart[open]"); i++) await new Promise(r => setTimeout(r, 100));
      const box = root.querySelector("dialog.ck-chart[open]");
      const result = {cards, rows, banks, open: Boolean(box), drawn: Boolean(box?.querySelector(".ck-chart-line")), none: Boolean(box?.querySelector(".ck-chart-none")),
        ranges: box?.querySelectorAll(".ck-chart-ranges button").length || 0};
      box?.close();
      return result;
    });
    if (board.cards < 11 || board.rows !== 2) problems.push(`${size} ${route}: expected chart buttons on every market card and both rate rows (cards ${board.cards}, rows ${board.rows})`);
    if (board.banks < 5) problems.push(`${size} ${route}: the rate table should list the other central banks (${board.banks})`);
    if (!board.open || !(board.drawn ? board.ranges === 4 : board.none)) problems.push(`${size} ${route}: the S&P 500 chart did not open with its line and four spans (${JSON.stringify(board)})`);
    const markets = await folio.locator(".ck-stories-list > li.here a").evaluateAll(links => links.map(a => a.textContent.trim()));
    if (markets.filter(name => name === "Markets overview").length !== 1 || markets.some(name => /^(S&P 500|Nasdaq|Gold|Bitcoin)\b/.test(name)))
      problems.push(`${size} ${route}: the Stories list should hold one Markets overview entry, not one per market (${markets.length} entries)`);
  }
  route = "#news/cedent/no-6/1";
  await page.goto(base + route);
  {
    const folio = page.locator("cedent-folio");
    await folio.locator(".folio-pager span").filter({hasText: "1 / 3"}).waitFor();
    // The market board has moved to page 3; Inside Today is gone; quotes have rules between them.
    const charts = await folio.evaluate(async el => {
      const root = el.shadowRoot, cards = root.querySelectorAll(".ck-brief[data-market] > .ck-chart-open").length;
      const rows = root.querySelectorAll(".ck-table .ck-chart-row").length;
      root.querySelector('[data-market="sp500"] > .ck-chart-open')?.click();
      for (let i = 0; i < 40 && !root.querySelector("dialog.ck-chart[open]"); i++) await new Promise(r => setTimeout(r, 100));
      const box = root.querySelector("dialog.ck-chart[open]");
      const result = {cards, rows, open: Boolean(box), drawn: Boolean(box?.querySelector(".ck-chart-line")), none: Boolean(box?.querySelector(".ck-chart-none")),
        ranges: box?.querySelectorAll(".ck-chart-ranges button").length || 0, inside: [...root.querySelectorAll("h2")].some(h => /Inside Today/.test(h.textContent)),
        ruled: [...root.querySelectorAll(".block-edition li")].filter(li => li.querySelector(":scope > q") && getComputedStyle(li).borderTopStyle === "solid").length};
      box?.close();
      return result;
    });
    if (charts.cards || charts.rows) problems.push(`${size} ${route}: the market board should now be on Markets & The Record, not the front page (cards ${charts.cards}, rows ${charts.rows})`);
    if (charts.inside) problems.push(`${size} ${route}: Inside Today is still on the page`);
    if (charts.ruled < 8) problems.push(`${size} ${route}: the bond desk and lament quotes lack their dividing rules (${charts.ruled})`);
    const shown = () => folio.locator(".block-edition").evaluate(edition => [...edition.children].filter(el => !el.classList.contains("ck-off")).map(el => (el.classList.contains("ck-front") ? "FRONT " : "") + el.textContent.replace(/\s+/g, " ").trim().slice(0, 80)));
    const first = await shown();
    if (first.length !== 1 || !/^FRONT /.test(first[0])) problems.push(`${size} ${route}: page-by-page reading does not open on the section's front page alone (${JSON.stringify(first)})`);
    // The front page: a lead with its picture (the prices now open Markets & The Record), and Read the story opens the lead story.
    const front = await folio.locator(".ck-front").evaluate(el => {
      const edge = el.closest(".block-edition").getBoundingClientRect();
      const wide = [...el.querySelectorAll("*")].filter(x => x.getClientRects().length && x.getBoundingClientRect().right > edge.right + 1).map(x => x.className || x.tagName);
      return [!!el.querySelector(".ckf-lead-art img"), el.querySelectorAll(".ckf-prices li").length, el.querySelectorAll(".ckf-elsewhere li").length, wide.slice(0, 4)];
    });
    if (!front[0] || front[1] !== 0 || front[2] !== 4 || front[3].length) problems.push(`${size} ${route}: the front page is incomplete or runs past the page (${JSON.stringify(front)})`);
    await folio.locator(".ckf-read").click();
    const lead = await shown();
    if (lead.length !== 1 || /^FRONT /.test(lead[0]) || !/\/block-6$/.test(await page.evaluate(() => location.hash))) problems.push(`${size} ${route}: Read the story did not open the lead story (${JSON.stringify(lead)})`);
    await page.goto(base + route);
    await folio.locator(".folio-pager span").filter({hasText: "1 / 3"}).waitFor();
    await folio.locator(".ck-turn-next").click();
    const second = await shown();
    if (second.length !== 1 || !/Proclamation/.test(second[0])) problems.push(`${size} ${route}: Next did not turn from the front page to the first story (${JSON.stringify(second)})`);
    if (!/\/block-\d+$/.test(await page.evaluate(() => location.hash))) problems.push(`${size} ${route}: the address does not follow the story on screen`);
    await page.keyboard.press("ArrowRight");
    const third = await shown();
    if (third[0] === second[0]) problems.push(`${size} ${route}: the right arrow key did not turn the story`);
    if (!(await folio.locator(".ck-strip-turn button").first().isVisible())) problems.push(`${size} ${route}: the Stories strip has no Previous and Next arrows`);
    const count = await folio.locator(".ck-turn-count").textContent();
    if (!/^3 of \d+/.test(count)) problems.push(`${size} ${route}: the page turner does not count the stories (${count})`);
    // Aa holds the reading settings: a story at a time or the whole section, and the text size.
    await folio.locator(".bar-aa").click();
    if (!(await folio.locator(".aa-panel .ck-mode").isVisible())) problems.push(`${size} ${route}: Aa does not show the reading settings`);
    const sizeBefore = await folio.locator(".block-edition").evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    await folio.locator(".aa-size button[data-size='1']").click();
    const sizeAfter = await folio.locator(".block-edition").evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    if (!(sizeAfter > sizeBefore)) problems.push(`${size} ${route}: A+ did not make the text larger (${sizeBefore} to ${sizeAfter})`);
    await folio.locator(".aa-size button[data-size='0']").click();
    await folio.locator(".ck-mode button[data-mode=scroll]").click();
    const all = await folio.locator(".block-edition > .ck-off").count();
    if (all || await page.evaluate(() => localStorage.getItem("cedent-read-mode")) !== "scroll") problems.push(`${size} ${route}: the switch to the whole section did not show every story or was not kept`);
    await folio.locator(".ck-mode button[data-mode=pages]").click();
    if (await page.evaluate(() => localStorage.getItem("cedent-read-mode")) !== "pages") problems.push(`${size} ${route}: the switch back to a story at a time was not kept`);
    // A picture of each page of the front page, for a look at the layout.
    route = "#news/cedent/no-6/1";
    await page.goto(base + route);
    await folio.locator(".folio-pager span").filter({hasText: "1 / 3"}).waitFor();
    const pages = Number((await folio.locator(".ck-turn-count").textContent()).match(/of (\d+)/)[1]);
    for (let i = 0; i < pages; i++) {
      await folio.locator(".newsprint img").evaluateAll(async images => { for (const image of images) image.loading = "eager"; await Promise.all(images.filter(image => image.getClientRects().length).map(image => image.decode().catch(() => {}))); });
      await folio.locator(".newsprint").screenshot({path: join(SHOTS, `${size}-paged-no-6-1-${i + 1}.png`)});
      if (i < pages - 1) await folio.locator(".ck-turn-next").click();
    }
    // From a section's last story, Next opens the next section.
    route = "#news/cedent/no-6/2";
    await page.goto(base + route);
    await folio.locator(".folio-pager span").filter({hasText: "2 / 3"}).waitFor();
    // The section heading's picture is not shown a second time in the section.
    const repeats = await folio.evaluate(el => [...el.shadowRoot.querySelectorAll(".newsprint img")].filter(img => /p2-b0\.webp/.test(img.getAttribute("src") || "")).length);
    if (repeats !== 1) problems.push(`${size} ${route}: the Penthouse heading picture shows ${repeats} times, want once`);
    const total = Number((await folio.locator(".ck-turn-count").textContent()).match(/of (\d+)/)[1]);
    for (let i = 1; i < total; i++) await folio.locator(".ck-turn-next").click();
    await folio.locator(".ck-turn-next").click();
    await folio.locator(".folio-pager span").filter({hasText: "3 / 3"}).waitFor({timeout: 5000}).catch(() => problems.push(`${size} ${route}: Next on the last story did not open the next section`));
    // And Previous from a section's first story opens the last story of the one before.
    await folio.locator(".ck-turn-prev").click();
    await folio.locator(".folio-pager span").filter({hasText: "2 / 3"}).waitFor({timeout: 5000}).catch(() => problems.push(`${size} ${route}: Previous on the first story did not go back a section`));
    const back = await folio.locator(".ck-turn-count").textContent().catch(() => "");
    if (!new RegExp("^" + total + " of " + total).test(back)) problems.push(`${size} ${route}: Previous from the next section did not open this section's last story (${back})`);
    await folio.screenshot({path: join(SHOTS, size + "-cedent-paged.png")});
    // The Closing Bell's price table fits the screen without scrolling sideways, and its group labels run across it.
    await page.evaluate(() => localStorage.setItem("cedent-read-mode", "scroll"));
    route = "#news/cedent/no-6/3";
    await page.goto(base + route);
    await folio.locator(".folio-pager span").filter({hasText: "3 / 3"}).waitFor();
    const fit = await folio.locator(".ck-prices").evaluateAll(tables => tables.map(t => [t.scrollWidth, t.clientWidth, t.querySelectorAll("tr.ck-group").length]));
    if (!fit.length || fit.some(([wide, room]) => wide > room + 1) || !fit[0][2]) problems.push(`${size} ${route}: the price table does not fit the screen or lost its group labels (${JSON.stringify(fit)})`);
    // Every market card on Markets & The Record has a picture: no empty frames.
    const bare = await folio.locator(".ck-briefs-figures .ck-brief.ck-noart").evaluateAll(cards => cards.map(card => card.textContent.trim().slice(0, 20)));
    if (bare.length) problems.push(`${size} ${route}: market card(s) without a picture: ${bare.join(" | ")}`);
    if (!(await folio.locator(".ck-briefs-figures .ck-brief").count())) problems.push(`${size} ${route}: the market cards are missing from Markets & The Record`);
    await page.evaluate(() => localStorage.removeItem("cedent-read-mode"));
  }
  route = "#uplink";
  await page.goto(base + route);

  route = "#today";
  await page.goto(base + route);
  const prefKey = "oddly-enough-background-v1";
  const root = page.locator("html");
  const picker = page.locator("#theme-picker");
  const toggle = page.locator(".mast-toggle");
  const mast = page.locator("#mast-plate");
  // Phones reach the theme picker through the More sheet; desktop has a Theme tab.
  async function openThemes() {
    if (await page.locator(".dock-more").isVisible()) await page.locator(".dock-more").click();
    await page.locator("[data-open-themes]:visible").first().click();
  }
  async function expectAppearance(cover, backdrop, palette = "brass") {
    const state = await root.evaluate(el => [el.dataset.theme, el.dataset.cover, el.dataset.backdrop]);
    if (state.join("/") !== [palette,cover,backdrop].join("/")) problems.push(size + ": unexpected appearance " + state);
  }
  await expectAppearance("marquee","paper");
  await page.goto(base + "#prototypes/yohaku/ja/1");
  await page.locator(".yh-story").waitFor();
  await expectAppearance("marquee","paper","teal");
  await openThemes();
  await picker.locator('[name="palette"]').selectOption("plum");
  await picker.getByRole("button", {name:"Done"}).click();
  await page.locator('.dock a[data-mode="comics"]').click();
  await page.reload();
  await expectAppearance("marquee","paper","plum");
  await openThemes();
  await picker.locator('[name="palette"]').selectOption("auto");
  await picker.getByRole("button", {name:"Done"}).click();
  await expectAppearance("marquee","paper","terracotta");
  await page.goto(base + "#today");
  for (const [old,cover,backdrop] of [
    [{theme:"cedent-inverse",colourComics:true}, "marquee","paper"],
    [{cover:"cedent",backdrop:"paper"}, "marquee","paper"],
    [{mastChoice:2,cover:"cedent",backdrop:"paper"}, "cedent","paper"],
    [{theme:"matchbox",linked:true}, "fire","paper"],
    [{theme:"magma",cover:"fire",linked:false}, "fire","magma"]
  ]) {
    await page.evaluate(([key,value]) => localStorage.setItem(key,JSON.stringify(value)), [prefKey,old]);
    await page.reload();
    await expectAppearance(cover,backdrop);
  }
  // Phones keep a fixed logo strip; the enlarge toggle is a desktop feature.
  if (size === "desktop") {
    const compactHeight = (await mast.boundingBox()).height;
    await toggle.click();
    if ((await mast.boundingBox()).height <= compactHeight) problems.push(size + ": masthead did not expand");
  } else await toggle.evaluate(el => el.click());
  await openThemes();
  // Backdrop starts folded away; the reading palettes include a charcoal dark mode.
  if (await picker.locator("details.appearance-group").first().evaluate(el => el.open)) problems.push(size + ": Backdrop should start closed");
  if (!(await picker.locator('[name="palette"] option').allTextContents()).includes("Charcoal (dark mode)")) problems.push(size + ": no charcoal palette");
  for (const label of ["Sepia & parchment", "Dusk blue-grey", "Soft sage", "Lamplight (soft dark)"])
    if (!(await picker.locator('[name="palette"] option').allTextContents()).includes(label)) problems.push(size + ": no " + label + " palette");
  await picker.getByText("Backdrop", {exact:true}).click();
  await picker.getByText("Masthead", {exact:true}).click();
  const backdropSelect = picker.locator('[name="backdrop"]');
  const coverSelect = picker.locator('[name="cover"]');
  if ((await coverSelect.locator("option").allTextContents()).join("/") !== "Cedent Blue/Matchbox/Broadsheet/Atelier/Marquee/Bureau" ||
      (await backdropSelect.locator("option").allTextContents()).join("/") !== "Soft paper/Rolling Magma")
    problems.push(size + ": wrong masthead or backdrop choices");
  await coverSelect.selectOption("cedent");
  await expectAppearance("cedent","magma");
  await backdropSelect.selectOption("paper");
  await expectAppearance("cedent","paper");
  await coverSelect.selectOption("fire");
  await expectAppearance("fire","paper");
  // Type-set mastheads swap the painted plate for lettering.
  await coverSelect.selectOption("marquee");
  await expectAppearance("marquee","paper");
  const typeMast = await page.evaluate(() => [document.documentElement.dataset.mastKind,
    getComputedStyle(document.querySelector(".observatory-mast .type-mark")).display,
    getComputedStyle(document.querySelector(".observatory-mast .cedent-wordmark")).display]);
  if (typeMast[0] !== "type" || typeMast[1] === "none" || typeMast[2] !== "none")
    problems.push(size + ": type masthead not shown " + typeMast);
  await coverSelect.selectOption("fire");
  await expectAppearance("fire","paper");
  await backdropSelect.selectOption("magma");
  await picker.locator('[name="mastLight"]').fill("70");
  await picker.locator('[name="fade"]').fill("35");
  await picker.getByText("Text colours", {exact:true}).click();
  await picker.locator('[name="scope"]').selectOption("today");
  await picker.locator('[name="role"]').selectOption("heading");
  await picker.locator('[name="ink"]').fill("#58352a");
  await page.reload();
  await expectAppearance("fire","magma");
  const plate = await mast.evaluate(el => {
    const art = getComputedStyle(el.parentElement,"::before");
    return [art.filter, art.opacity];
  });
  if (plate[0] !== "brightness(0.7)" || plate[1] !== "0.65" || await toggle.getAttribute("aria-expanded") !== "true")
    problems.push(size + ": masthead controls lost on reload");
  if (await page.locator(".today-head h1").evaluate(el => getComputedStyle(el).color) !== "rgb(88, 53, 42)")
    problems.push(size + ": custom heading ink lost");
  if (await page.locator(".today-comic-art img").evaluate(el => getComputedStyle(el).filter) !== "none")
    problems.push(size + ": full-colour comic filtered");
  await page.goto(base + "?theme=cedent-inverse#news");
  await expectAppearance("marquee","paper","cedent");
  const line = page.locator(".fig-line").first();
  // Phones keep the charts behind the "Charts, glossary and the archive" button.
  await page.waitForFunction(() => document.querySelector(".fig-line"));
  if (await page.locator(".phone-more").isVisible()) await page.locator(".phone-more").click();
  await line.waitFor();
  await page.getByRole("button", {name:"Chart colours", exact:true}).click();
  await picker.locator('[data-chart="primary"]').fill("#4e5b6a");
  await picker.getByRole("button", {name:"Done"}).click();
  await page.reload();
  if (await line.evaluate(el => getComputedStyle(el).stroke) !== "rgb(78, 91, 106)") problems.push(size + ": chart override lost");
  if (await page.locator(".news-glossary").evaluate(el => getComputedStyle(el).backgroundColor) !== "rgb(48, 73, 101)")
    problems.push(size + ": incorrect glossary ink on News");
  await page.goto(base + "#news/cedent/no-4/1");
  const edition = page.locator("cedent-folio");
  await edition.locator(".titlelock a").waitFor();
  await page.waitForFunction(() => [...document.querySelector("cedent-folio").shadowRoot.querySelectorAll("link")].every(link => link.sheet));
  const mastErrors = await edition.evaluate(host => {
    const root = host.shadowRoot;
    const title = root.querySelector(".titlelock a"), date = root.querySelector(".dateline time");
    const centre = el => { const r = el.getBoundingClientRect(); return r.left + r.width/2; };
    const errors = [];
    if (Math.abs(centre(title) - centre(date)) > 2) errors.push("date off centre");
    if (date.dateTime !== "2026-12-10" || !date.textContent.includes("Thursday")) errors.push("wrong issue date");
    if (!getComputedStyle(title).textDecorationLine.includes("underline")) errors.push("missing title underline");
    if (root.querySelector(".dateline").textContent.toLowerCase().includes("satirical")) errors.push("old strapline");
    if (getComputedStyle(root.querySelector(".folio")).backgroundColor !== "rgb(227, 217, 199)") errors.push("wrong paper");
    if (getComputedStyle(root.querySelector(".utility")).backgroundColor !== "rgb(48, 73, 101)") errors.push("wrong edition bar");
    const plate = root.querySelector(".archive-frieze .art-c img");
    if (getComputedStyle(plate).filter !== "none") errors.push("engraving filtered");
    return errors;
  });
  problems.push(...mastErrors.map(error => size + ": " + error));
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
  // The soft reading palettes: each one applies and keeps body text readable; phone screenshots for a look.
  for (const palette of ["sepia", "dusk", "sage", "lamplight", "charcoal", "navy", "midnight", "slate"]) {
    if (size !== "phone") break;
    await page.setViewportSize(viewport);
    for (const view of ["#news", "#comics"]) {
      route = `?palette=${palette}${view}`;
      await page.goto(base + route);
      await page.waitForTimeout(1200);
      if (await page.evaluate(() => document.documentElement.dataset.theme) !== palette) problems.push(`${size}: ${palette} palette did not apply`);
      await page.screenshot({path: join(SHOTS, `${size}-palette-${palette}-${view.slice(1)}.png`)});
    }
  }
  await page.evaluate(key => localStorage.removeItem(key), prefKey);
  await context.close();
}
await browser.close();
server.close();
if (problems.length) { console.error("Smoke test problems:\n  " + [...new Set(problems)].join("\n  ")); process.exit(1); }
console.log(`Smoke test passed: ${ROUTES.length} routes at 2 sizes.`);
