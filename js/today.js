// TODAY: the front door. One card each for the comic of the day, the newest DOOMER strip,
// the Cedent headline, the FRAMEWORKS verdict and a key figure, each linking into its section.
// Every card has an art slot (data-art-slot) that stays quiet until a picture is supplied;
// see editorial/art-slots.md.
import {artReelHTML, setupArtReel} from "./art-reel.js?v=347e78d41d";
import {resolveStories} from "./news-instruments.js?v=164e9f84cc";

const esc = s => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const getJSON = async path => {
  const response = await fetch(path + "?v=47add30aea", {cache: "no-cache"}); // stamp:news-data
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
};
const getDoomer = async path => {
  const response = await fetch(path + "?v=365e868866", {cache: "no-cache"}); // stamp:doomer-data
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
};
const longDate = new Intl.DateTimeFormat("en-AU", {weekday: "long", day: "numeric", month: "long", year: "numeric"});

// The same comic all day for everyone, changing at local midnight.
function comicOfTheDay(sketches, now = new Date()) {
  const pool = sketches.filter(s => s.format !== "sketch" && String(s.art || "").startsWith("./assets/comics/"));
  if (!pool.length) return null;
  const day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  return pool[day % pool.length];
}

const slot = (id, size, brief) => `<div class="today-art" data-art-slot="${id}" data-art-size="${size}" data-art-brief="${esc(brief)}" aria-hidden="true"></div>`;

export async function showToday(view, {sketches = [], openComic} = {}) {
  document.title = "Today · Oddly Enough";
  const [cedent, desk, anthology] = await Promise.all([
    getJSON("./data/cedent/index.json").catch(() => null),
    getJSON("./data/news/desk.json").catch(() => null),
    getDoomer("./data/doomer/anthology.json").catch(() => null),
  ]);
  const latestStripId = anthology?.strips?.at(-1);
  const strip = latestStripId ? await getDoomer(`./data/doomer/strips/${latestStripId}.json`).catch(() => null) : null;
  const edition = cedent?.editions && [...cedent.editions].sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)))[0];
  const stories = desk && edition ? resolveStories(desk, edition) : [];
  const lead = stories.find(s => s.tldr) || null;
  const figure = desk?.metrics?.[0];
  const comic = comicOfTheDay(sketches);
  // The Cedent card's picture: the desk's lead art for this issue, or else the issue's first front-page plate,
  // so every new edition has a picture here with nothing set by hand.
  let leadArt = desk?.leadArt && edition && desk.edition === edition.id ? {src: desk.leadArt, width: 1250, height: 833} : null;
  if (!leadArt && edition?.layout === "blocks") {
    const issue = await getJSON(`./data/cedent/${encodeURIComponent(edition.id)}.json`).catch(() => null);
    const plates = issue?.pages?.[0]?.plates || {};
    const first = Object.keys(plates).map(Number).filter(Number.isFinite).sort((a, b) => a - b).map(n => plates[n]).find(p => p?.src);
    if (first) leadArt = first;
  }

  const cards = [];
  if (comic) cards.push(`<article class="today-card today-comic">
      <p class="today-kicker">Comic of the day</p>
      <button type="button" class="today-comic-art" data-open-comic="${esc(comic.id)}" aria-label="Open ${esc(comic.title)}">
        <img src="${esc(comic.art)}" alt="${esc(comic.description || comic.title)}" width="${comic.width || 1536}" height="${comic.height || 1024}" loading="eager"></button>
      <h2>${esc(comic.title)}</h2>
      <p class="today-links"><button type="button" class="today-link" data-open-comic="${esc(comic.id)}">Read it</button> <a class="today-link" href="#comics">The whole feed →</a></p>
    </article>`);
  if (edition) cards.push(`<article class="today-card today-cedent">
      ${leadArt ? `<a class="today-plate" href="#news/cedent/${esc(edition.id)}" tabindex="-1" aria-hidden="true"><img src="${esc(leadArt.src)}" alt="" width="${esc(leadArt.width || 1250)}" height="${esc(leadArt.height || 833)}" loading="lazy"></a>` : slot("today-cedent", "1250x833", "Cedent front-page engraving for the newest issue")}
      <p class="today-kicker">Cedent ${esc(edition.no)} · ${esc(edition.date)}</p>
      <h2><a href="#news/cedent/${esc(edition.id)}">${esc(edition.lead)}</a></h2>
      <p class="today-links"><a class="today-link" href="#news">Dashboard →</a></p>
    </article>`);
  if (lead) cards.push(`<article class="today-card today-verdict">
      ${slot(`today-verdict-${lead.id}`, "800x450", `Engraved vignette for "${lead.title}" in the Cedent etching style`)}
      <p class="today-kicker">The short version · ${esc(lead.title)}</p>
      <p class="today-line">${esc(lead.tldr.line)}</p>
      ${lead.tldr.verdict ? `<p class="today-call">${esc(lead.tldr.verdict)}</p>` : ""}
      <p class="today-links"><a class="today-link" href="#news/frameworks/${esc(lead.id)}">Open it in FRAMEWORKS →</a></p>
    </article>`);
  if (strip) {
    const first = strip.sections?.[0]?.id;
    const plate = strip.edition?.plate;
    cards.push(`<article class="today-card today-doomer">
      ${plate ? `<a class="today-plate" href="#prototypes/doomer/en/${esc(strip.id)}${first ? "/" + esc(first) : ""}" tabindex="-1" aria-hidden="true"><img src="./${esc(plate)}" alt="" loading="lazy"></a>` : slot("today-doomer", "800x450", "Lev in Wollongong, rain-grey palette")}
      <p class="today-kicker">D O O M E R · ${esc(strip.date)}</p>
      <h2><a href="#prototypes/doomer/en/${esc(strip.id)}${first ? "/" + esc(first) : ""}">${esc(strip.title?.en)}</a></h2>
      <p>${esc(strip.dek?.en)}</p>
    </article>`);
  }
  if (figure) cards.push(`<article class="today-card today-figure">
      <p class="today-kicker">Key figure · ${esc(figure.asOf)}</p>
      <p class="today-value">${esc(figure.value)}</p>
      <p>${esc(figure.label)}. ${esc(figure.change)}.</p>
      <p class="today-links">${figure.story && figure.lens ? `<a class="today-link" href="#news/frameworks/${esc(figure.story)}/${esc(figure.lens)}">Why it moved →</a>` : `<a class="today-link" href="#news">All figures →</a>`}</p>
    </article>`);

  view.innerHTML = `<div class="today">
    <header class="today-head">
      ${slot("today-masthead", "1600x400", "Wide engraved banner: the Oddly Enough press at dawn, papers coming off the rollers")}
      <p class="today-kicker">Today</p>
      <h1>${esc(longDate.format(new Date()))}</h1>
      <p class="today-dek">What’s new across the funny pages, the paper and the shelf.</p>
    </header>
    ${artReelHTML({cedentHref: edition ? `#news/cedent/${encodeURIComponent(edition.id)}` : "#news"})}
    <div class="today-grid">${cards.join("")}</div>
    <nav class="today-more" aria-label="Sections">
      <a href="#comics">Comics</a><a href="#prototypes">Prototypes</a><a href="#news">News</a><a href="#uplink">Uplink</a>
    </nav>
  </div>`;
  setupArtReel(view);
  view.onclick = event => {
    const opener = event.target.closest("[data-open-comic]");
    if (opener && typeof openComic === "function") openComic(opener.dataset.openComic, opener);
  };
}
