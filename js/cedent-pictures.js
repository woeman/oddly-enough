// CEDENT PICTURES: the dashboard's lead picture card. It shows the newest issue's illustrations one at a
// time: tap the picture (or the arrows, a swipe, or the arrow keys) for the next one. The caption links to
// the place in the paper the picture comes from. It never moves by itself.

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

// Every illustration in the issue, in reading order, each linked to the nearest heading above it
// (the reader can only jump to headings).
export function issuePictures(issue, editionId) {
  const pictures = [];
  for (const page of issue?.pages || []) {
    const blocks = page.blocks || [];
    const plates = page.plates || {};
    for (const key of Object.keys(plates).map(Number).filter(Number.isFinite).sort((a, b) => a - b)) {
      const plate = plates[key];
      if (!plate?.src) continue;
      let heading = -1;
      for (let i = Math.min(key, blocks.length - 1); i >= 0; i--) if (["h2", "h3"].includes(blocks[i]?.t)) { heading = i; break; }
      pictures.push({
        src: plate.preview || plate.src, alt: plate.alt || "",
        href: `#news/cedent/${encodeURIComponent(editionId)}/${encodeURIComponent(page.n)}${heading >= 0 ? `/block-${heading}` : ""}`,
      });
    }
  }
  return pictures;
}

const PREV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>';
const NEXT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';
const src = path => (/^(\.\/|https?:)/.test(path) ? path : "./" + path);

export function pictureCardHTML(pictures, edition, start = 0) {
  const p = pictures[start];
  return `<figure class="cedent-pictures" data-index="${start}" aria-roledescription="carousel" aria-label="Pictures from Cedent ${esc(edition.no)}">
    <div class="cp-stage">
      <div class="cp-frame"><img src="${esc(src(p.src))}" alt="${esc(p.alt)}" decoding="async"></div>
      <button type="button" class="cp-arrow cp-prev" aria-label="Previous picture">${PREV}</button>
      <button type="button" class="cp-arrow cp-next" aria-label="Next picture">${NEXT}</button>
    </div>
    <figcaption><span class="cp-count" aria-live="polite">Picture ${start + 1} of ${pictures.length} · tap for the next</span><a class="cp-link" href="${esc(p.href)}">See it in the paper →</a></figcaption>
  </figure>`;
}

const CSS = `
#newsView .cedent-pictures { margin: 0 0 .75rem; }
#newsView .cp-stage { position: relative; border: 1px solid var(--news-line, #537178); background: var(--news-sedent-paper, #f7f0df); }
#newsView .cp-frame { display: block; width: 100%; cursor: pointer; aspect-ratio: 3 / 2; -webkit-user-select: none; user-select: none; }
#newsView .cp-frame img { display: block; width: 100%; height: 100%; object-fit: contain; transition: opacity .25s ease; }
#newsView .cp-frame img.is-fading { opacity: 0; }
#newsView .cp-arrow { position: absolute; top: 50%; display: grid; place-items: center; width: 40px; height: 40px; margin-top: -20px; padding: 0;
  border: 1px solid rgba(255, 255, 255, .55); border-radius: 50%; color: #fff; background: rgba(20, 16, 10, .5); cursor: pointer; }
#newsView .cp-arrow svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
#newsView .cp-prev { left: 8px; }
#newsView .cp-next { right: 8px; }
#newsView .cedent-pictures figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 12px; padding: .4rem 0 0;
  color: var(--news-muted, #c0d1ca); font: 600 .72rem/1.4 ui-monospace, monospace; letter-spacing: .03em; }
#newsView .cedent-pictures .cp-link { color: var(--news-amber, #efc18f); }
@media (min-width: 1100px) { #newsView .cp-frame { aspect-ratio: 1.6; } }
@media (prefers-reduced-motion: reduce) { #newsView .cp-frame img { transition: none; } }
`;

export function setupPictureCard(root, pictures) {
  const card = root.querySelector(".cedent-pictures");
  if (!card || pictures.length < 2) return;
  if (!document.getElementById("cedent-pictures-css")) {
    const style = document.createElement("style");
    style.id = "cedent-pictures-css";
    style.textContent = CSS;
    document.head.append(style);
  }
  const img = card.querySelector(".cp-frame img"), count = card.querySelector(".cp-count"), link = card.querySelector(".cp-link");
  let index = Number(card.dataset.index) || 0, token = 0, told = false;
  const preload = i => { const pic = new Image(); pic.src = src(pictures[i].src); return pic; };
  const show = async i => {
    index = (i + pictures.length) % pictures.length;
    const p = pictures[index], mine = ++token, pic = preload(index);
    count.textContent = `Picture ${index + 1} of ${pictures.length}${told ? "" : " · tap for the next"}`;
    link.href = p.href;
    img.classList.add("is-fading");
    try { await pic.decode(); } catch { /* show it anyway */ }
    if (mine !== token || !img.isConnected) return;
    img.src = src(p.src); img.alt = p.alt;
    img.classList.remove("is-fading");
    preload((index + 1) % pictures.length);
  };
  const go = step => { told = true; show(index + step); };
  card.querySelector(".cp-frame").addEventListener("click", () => go(1));
  card.querySelector(".cp-next").addEventListener("click", () => go(1));
  card.querySelector(".cp-prev").addEventListener("click", () => go(-1));
  card.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
  });
  let startX = null, startY = 0;
  const stage = card.querySelector(".cp-stage");
  stage.addEventListener("touchstart", event => { startX = event.touches[0].clientX; startY = event.touches[0].clientY; }, {passive: true});
  stage.addEventListener("touchend", event => {
    if (startX === null) return;
    const dx = event.changedTouches[0].clientX - startX, dy = event.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { event.preventDefault(); go(dx < 0 ? 1 : -1); }
  });
  preload((index + 1) % pictures.length);
}
