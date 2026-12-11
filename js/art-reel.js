// ART REEL: a slim strip of pictures that drifts slowly across the news dashboard and the Today page.
// It mixes Cedent etchings with Far Shore pictures from Uplink; each picture opens its section.
// Swipe it by hand at any time. It stops while touched, hovered or focused, when off screen or the
// tab is hidden, and never moves for people who ask for reduced motion. Pictures are small copies in
// art/reel/ (300 px tall) and load lazily.

// [section, file in art/reel/, width, height, title, alt]
const ITEMS = [
  ["cedent", "markets-01-storm-floor.webp", 533, 300, "A trading floor in a storm", "Engraved ink illustration: a trading floor in a storm."],
  ["far:signal", "laundry-eclipse-1.webp", 240, 300, "The yellow pillowcase", "Blue glazed rooftops tumble toward a violet sea beneath two overlapping suns. A marigold-yellow pillowcase hangs on an ordinary clothesline in the near foreground."],
  ["cedent", "markets-02-bull-bear-armwrestle.webp", 533, 300, "A bull and bear arm-wrestling", "Engraved ink illustration: a bull and bear arm-wrestling."],
  ["far:signal", "salt-pitch-1.webp", 240, 300, "Training on the flats", "Low red light falls across a makeshift salt-flat pitch and two driftwood goals."],
  ["cedent", "markets-05-chart-lighthouse.webp", 533, 300, "A lighthouse over a sea of charts", "Engraved ink illustration: a lighthouse over a sea of charts."],
  ["far:signal", "night-ovens-1.webp", 240, 300, "The ferry buns", "An indigo baker works dough beside a hot oven while the harbour outside is still blue."],
  ["cedent", "markets-06-tightrope-walker.webp", 533, 300, "A tightrope walker", "Engraved ink illustration: a tightrope walker."],
  ["far:signal", "twelve-metres-1.webp", 240, 300, "Twelve metres of hem", "A lavender leaf insect stands high on limestone steps, silver-pink fabric tumbling down the stair."],
  ["cedent", "cb-02-giant-thermostat.webp", 533, 300, "A giant thermostat", "Engraved ink illustration: a giant thermostat."],
  ["far:signal", "first-bell-1.webp", 240, 300, "Soundcheck at North Intake", "Rows of enormous copper ducts loom over one salamander at a tiny console."],
  ["cedent", "cb-04-captain-wheel.webp", 533, 300, "A ship's captain at a wheel", "Engraved ink illustration: a ship's captain at a wheel."],
  ["far:signal", "three-kinds-of-blue-1.webp", 240, 300, "Three kinds of blue", "Cobalt salt terraces appear through raindrops on a tram window."],
  ["cedent", "tech-01-server-cathedral.webp", 533, 300, "A server hall like a cathedral", "Engraved ink illustration: a server hall like a cathedral."],
  ["far:signal", "lost-thread-1.webp", 240, 300, "A repair at Sedge Reach", "A frayed turquoise reed cradle waits on the ferry steps beside a spool of orange fibre."],
  ["cedent", "tech-03-robot-ledger.webp", 533, 300, "A robot at a ledger", "Engraved ink illustration: a robot at a ledger."],
  ["far:signal", "old-mill-1.webp", 240, 300, "Last flour through the mill", "A half-timbered tidal mill stands over a rust-red estuary at high water."],
  ["cedent", "au-04-koala-newspaper.webp", 533, 300, "A koala reading a newspaper", "Engraved ink illustration: a koala reading a newspaper."],
  ["far:signal", "borrowed-weather-1.webp", 240, 300, "Borrowed weather", "A single salmon cloud hangs over one house among bone-white desert domes."],
  ["cedent", "au-05-harbour-dawn.webp", 533, 300, "The harbour at dawn", "Engraved ink illustration: the harbour at dawn."],
  ["far:signal", "moth-late-1.webp", 240, 300, "Last swimmer", "Rose-veined stone arches reflect in empty jade swimming baths."],
  ["cedent", "au-08-sheep-station.webp", 533, 300, "A sheep station", "Engraved ink illustration: a sheep station."],
  ["far:swap", "tideglass.webp", 300, 300, "Tideglass with brass feet", "A brass-footed glass tide gauge catches peach window light on a chipped blue sill."],
  ["cedent", "satire-02-crystal-ball.webp", 533, 300, "A crystal ball", "Engraved ink illustration: a crystal ball."],
  ["far:swap", "kite-reel.webp", 300, 300, "Cloud kite and reel", "A folded saffron kite and large wooden reel lie on sun-warmed bridge planks."],
  ["cedent", "satire-04-red-tape-maze.webp", 533, 300, "A red tape maze", "Engraved ink illustration: a red tape maze."],
  ["far:swap", "fog-teapot.webp", 300, 300, "Low-fog teapot", "A squat lilac teapot steams beside three unmatched cups on a kitchen step."],
  ["cedent", "satire-06-pigeon-stock-board.webp", 533, 300, "A pigeon on a stock board", "Engraved ink illustration: a pigeon on a stock board."],
  ["far:swap", "salt-mirror.webp", 300, 300, "Barber’s salt mirror", "A scalloped barber’s mirror reflects a lavender harbour through a dark shop doorway."],
  ["cedent", "au-03-house-seesaw.webp", 533, 300, "A suburban house on a seesaw", "Engraved ink illustration: a suburban house on a seesaw."],
  ["far:swap", "moonfold-stool.webp", 300, 300, "Folding moonwatch stool", "A striped, six-legged pet naps on a folding canvas stool in the shade."],
  ["cedent", "cb-06-printing-press.webp", 533, 300, "A printing press", "Engraved ink illustration: a printing press."],
  ["far:swap", "rain-keys.webp", 300, 300, "Rain piano, seven keys", "Seven opal glass chutes hang above the wooden keys of a small rain instrument."],
];

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const SPEED = 26; // pixels a second
const RESUME_AFTER = 2500; // ms after the last touch

const CSS = `
.art-reel { position: relative; margin: 0 0 14px; }
.art-reel-track { display: flex; gap: 8px; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; -webkit-overflow-scrolling: touch;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent); mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent); }
.art-reel-track::-webkit-scrollbar { display: none; }
.art-reel-item { position: relative; flex: 0 0 auto; display: block; height: 116px; margin: 0; border: 1px solid var(--ui-line, #8b927c); overflow: hidden; color: #fff; text-decoration: none; background: var(--ui-raised, #17343e); }
.art-reel-item img { display: block; height: 100%; width: auto; max-width: none; }
.art-reel-item span { position: absolute; color: #fff; inset: auto 0 0; padding: 14px 8px 5px; font: 700 10px/1.25 ui-monospace, "Courier New", monospace; letter-spacing: .06em;
  background: linear-gradient(transparent, rgba(0, 0, 0, .62)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.art-reel-item:focus-visible { outline: 2px solid var(--ui-accent, #c46a3f); outline-offset: -2px; }
.art-reel-toggle { position: absolute; top: 6px; right: 6px; z-index: 1; display: grid; place-items: center; width: 32px; height: 32px; padding: 0;
  border: 1px solid rgba(255, 255, 255, .5); border-radius: 50%; color: #fff; background: rgba(0, 0, 0, .45); cursor: pointer; }
.art-reel-toggle svg { width: 12px; height: 12px; fill: currentColor; }
.art-reel[data-reduced] .art-reel-toggle { display: none; }
@media (min-width: 900px) { .art-reel-item { height: 168px; } }
`;

function ensureCSS() {
  if (document.getElementById("art-reel-css")) return;
  const style = document.createElement("style");
  style.id = "art-reel-css";
  style.textContent = CSS;
  document.head.append(style);
}

const hrefFor = (section, cedentHref) => section === "cedent" ? cedentHref : `#uplink/far-shore/${section.slice(4)}`;
const labelFor = section => section === "cedent" ? "Cedent" : "Far Shore";

function itemHTML([section, file, width, height, title, alt], cedentHref, copy) {
  return `<a class="art-reel-item" href="${esc(hrefFor(section, cedentHref))}"${copy ? ' tabindex="-1" aria-hidden="true"' : ""}${copy ? "" : ` aria-label="${esc(labelFor(section))}: ${esc(title)}"`}>
    <img src="./art/reel/${esc(file)}" alt="${copy ? "" : esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async" draggable="false"><span aria-hidden="true">${esc(labelFor(section))} · ${esc(title)}</span></a>`;
}

const PAUSE_ICON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg>';

// The strip's markup. A second copy of the pictures follows the first, hidden from screen readers,
// so the drift can loop without a jump.
export function artReelHTML({cedentHref = "#news"} = {}) {
  return `<section class="art-reel" aria-label="Artwork from Cedent and Far Shore">
    <button type="button" class="art-reel-toggle" aria-pressed="false" aria-label="Pause the artwork">${PAUSE_ICON}</button>
    <div class="art-reel-track">${ITEMS.map(item => itemHTML(item, cedentHref, false)).join("")}${ITEMS.map(item => itemHTML(item, cedentHref, true)).join("")}</div>
  </section>`;
}

export function setupArtReel(root) {
  ensureCSS();
  const reel = root.querySelector(".art-reel");
  if (!reel) return;
  const track = reel.querySelector(".art-reel-track"), toggle = reel.querySelector(".art-reel-toggle");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) { reel.dataset.reduced = ""; return; }
  let stopped = false, held = false, visible = true, last = 0, resumeTimer = 0, position = 0, frame = 0;
  const loopWidth = () => track.scrollWidth / 2;
  const hold = () => { held = true; clearTimeout(resumeTimer); };
  const release = (delay = RESUME_AFTER) => {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { held = false; position = track.scrollLeft; }, delay);
  };
  const step = now => {
    if (!reel.isConnected) return;
    frame = requestAnimationFrame(step);
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    if (stopped || held || !visible || document.hidden) return;
    const half = loopWidth();
    if (!half) return;
    position += SPEED * dt / 1000;
    if (position >= half) position -= half;
    track.scrollLeft = position;
  };
  // When someone swipes past either end, quietly move them to the same picture in the other copy.
  track.addEventListener("scroll", () => {
    if (!held) return;
    const half = loopWidth();
    if (track.scrollLeft >= half) track.scrollLeft -= half;
    else if (track.scrollLeft <= 0 && half) track.scrollLeft += half;
  }, {passive: true});
  track.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") hold(); });
  track.addEventListener("pointerleave", event => { if (event.pointerType === "mouse") release(300); });
  track.addEventListener("touchstart", hold, {passive: true});
  track.addEventListener("touchend", () => release(), {passive: true});
  track.addEventListener("wheel", () => { hold(); release(); }, {passive: true});
  reel.addEventListener("focusin", hold);
  reel.addEventListener("focusout", () => release(300));
  toggle.addEventListener("click", () => {
    stopped = !stopped;
    position = track.scrollLeft;
    toggle.setAttribute("aria-pressed", String(stopped));
    toggle.setAttribute("aria-label", stopped ? "Play the artwork" : "Pause the artwork");
    toggle.innerHTML = stopped ? PLAY_ICON : PAUSE_ICON;
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(reel);
  }
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(step);
}
