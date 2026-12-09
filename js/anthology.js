// Yohaku (余白): the bilingual reader for Prototypes. Stories, Japanese text and plate paths all come from
// data/anthology/stories.json. Routes: #prototypes (title page) · #prototypes/<category|all> (index filtered
// by subject) · #prototypes/<category|all>/<story-id> (one story).
const DATA_URL = "./data/anthology/stories.json";
const LANG_KEY = "yohaku-language";
const escapeHTML = text => String(text).replace(/[&<>"']/g, char => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[char]);
const numberLabel = n => String(n).padStart(2, "0");
export const yohakuRoute = (tab, story) => `#prototypes${tab && tab !== "all" || story ? `/${encodeURIComponent(tab || "all")}` : ""}${story ? `/${encodeURIComponent(story)}` : ""}`;
let dataPromise = null;

function getData() {
  if (!dataPromise) dataPromise = fetch(DATA_URL).then(response => {
    if (!response.ok) throw new Error(`Yohaku ${response.status}`);
    return response.json();
  }).catch(error => { dataPromise = null; throw error; });
  return dataPromise;
}

function readLanguage() {
  try { const value = localStorage.getItem(LANG_KEY); if (["both", "en", "ja"].includes(value)) return value; } catch {}
  return "both";
}
function saveLanguage(value) { try { localStorage.setItem(LANG_KEY, value); } catch {} }

// A small copper kettle: the book's recurring object. Static; it never animates.
const KETTLE = `<svg class="yohaku-kettle" viewBox="0 0 120 96" width="84" height="67" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M30 44c0-14 13-24 30-24s30 10 30 24v22c0 8-6 14-14 14H44c-8 0-14-6-14-14z"/><path d="M52 20c0-5 3-8 8-8s8 3 8 8"/><path d="M90 40l16-12c3-2 6 1 4 4l-14 14"/><path d="M30 50H18c-6 0-10 5-8 11"/><path d="M42 88h36"/><path d="M48 36c-3 4-4 9-4 15" opacity=".5"/></g></svg>`;

export function parseRoute(data, parts = []) {
  if (parts[0] === "anthology") parts = parts.slice(1); // earlier edition links
  let tab = data.categories.some(item => item.id === parts[0]) || parts[0] === "all" ? parts[0] : "all";
  const story = parts[1] ? data.stories.find(item => item.id === parts[1]) : null;
  if (story && tab !== "all" && story.category !== tab) tab = story.category;
  return {tab, story};
}

function tabsHTML(data, tab, label) {
  const link = (id, text, count) => `<li><a href="${yohakuRoute(id)}" class="yohaku-tab"${id === tab ? ' aria-current="true"' : ""}><span>${escapeHTML(text)}</span><small>${count}</small></a></li>`;
  return `<nav class="yohaku-tabs" aria-label="${escapeHTML(label)}"><ul>
    ${link("all", "All stories", data.stories.length)}
    ${data.categories.map(item => link(item.id, item.title, data.stories.filter(story => story.category === item.id).length)).join("")}
  </ul></nav>`;
}

function landingHTML(data, tab) {
  const category = data.categories.find(item => item.id === tab);
  const stories = category ? data.stories.filter(story => story.category === category.id) : data.stories;
  const intro = data.introduction?.ja;
  return `<div class="yohaku" data-view="landing">
    <header class="yohaku-title">
      ${KETTLE}
      <p class="yohaku-eyebrow">Oddly Enough · Prototypes</p>
      <h2 class="yohaku-name" id="yohakuName">${escapeHTML(data.title)}</h2>
      <p class="yohaku-name-ja" lang="ja">${escapeHTML(data.titleJa)}</p>
      <p class="yohaku-line">${escapeHTML(data.descriptionEn)}</p>
      <p class="yohaku-line-ja" lang="ja">${escapeHTML(data.descriptionJa)}</p>
      <p class="yohaku-meta">${data.stories.length} stories · ${data.categories.length} subjects · English and <span lang="ja">日本語</span></p>
    </header>
    ${intro ? `<details class="yohaku-intro"><summary><span lang="ja">${escapeHTML(intro.title)}</span><small>Introduction</small></summary>
      <div lang="ja">${intro.paragraphs.map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join("")}</div></details>` : ""}
    ${tabsHTML(data, tab, "Choose a subject")}
    <p class="yohaku-note">${escapeHTML(category ? category.description : "Choose a subject, or open any story below.")}</p>
    <ol class="yohaku-index" aria-label="${escapeHTML(category ? category.title : "All stories")}">
      ${stories.map(story => `<li><a class="yohaku-card" href="${yohakuRoute(tab, story.id)}" data-category="${escapeHTML(story.category)}">
        <span class="yohaku-card-no">${numberLabel(story.number)}</span>
        <span class="yohaku-card-titles"><span class="yohaku-card-en">${escapeHTML(story.displayTitle)}</span><span class="yohaku-card-ja" lang="ja">${escapeHTML(story.titleJa)}</span></span>
        ${category ? "" : `<span class="yohaku-card-cat">${escapeHTML(data.categories.find(item => item.id === story.category).title)}</span>`}
      </a></li>`).join("")}
    </ol>
    <footer class="yohaku-colophon"><span aria-hidden="true">❦</span><p>Yohaku <span lang="ja">余白</span> · ${data.stories.length} stories</p></footer>
  </div>`;
}

function adjacentLink(story, tab, direction) {
  if (!story) return `<span class="yohaku-nav-end">${direction === "previous" ? "The first story" : "The last story"}</span>`;
  return `<a class="yohaku-adjacent" href="${yohakuRoute(tab, story.id)}" rel="${direction === "previous" ? "prev" : "next"}"><span>${direction === "previous" ? "← Previous" : "Next →"}</span><strong>${numberLabel(story.number)} · ${escapeHTML(story.displayTitle)}</strong><em lang="ja">${escapeHTML(story.titleJa)}</em></a>`;
}

function storyHTML(data, tab, story, lang) {
  const category = data.categories.find(item => item.id === story.category);
  const stories = tab === "all" ? data.stories : data.stories.filter(item => item.category === tab);
  const index = stories.indexOf(story);
  const art = story.art;
  const title = escapeHTML(story.displayTitle);
  const pressed = value => `aria-pressed="${lang === value}"`;
  return `<div class="yohaku" data-view="story">
    <nav class="yohaku-back" aria-label="Back to the title page"><a href="${yohakuRoute(tab)}">← <span>Yohaku</span> <span lang="ja">余白</span> · all stories</a></nav>
    ${tabsHTML(data, story.category, "Subjects")}
    <article class="yohaku-story" data-category="${escapeHTML(story.category)}" data-lang="${lang}" aria-labelledby="yohakuStoryTitle">
      <header class="yohaku-story-head">
        <p class="yohaku-story-meta"><span>${escapeHTML(category.title)}</span><span>Story ${numberLabel(story.number)} / ${data.stories.length}</span></p>
        <h3 id="yohakuStoryTitle" tabindex="-1">${title}</h3>
        <p class="yohaku-story-title-ja" lang="ja">${escapeHTML(story.titleJa)}</p>
        <div class="yohaku-lang" role="group" aria-label="Language"><button type="button" data-lang="both" ${pressed("both")}>EN · <span lang="ja">日本語</span></button><button type="button" data-lang="en" ${pressed("en")}>English</button><button type="button" data-lang="ja" ${pressed("ja")}><span lang="ja">日本語</span></button></div>
      </header>
      <div class="yohaku-spread">
        <figure class="yohaku-plate">
          <button type="button" class="yohaku-plate-button" data-yohaku-plate aria-label="View the complete illustration for ${title}">
            <img src="${escapeHTML(art.src)}" alt="${escapeHTML(art.alt)}" width="${art.width}" height="${art.height}" loading="eager" decoding="async">
          </button>
          <figcaption><span>Plate ${numberLabel(story.number)}</span><span>Select to view at full size</span></figcaption>
          <p class="yohaku-art-error" hidden>The illustration could not load. <button type="button" data-retry-art>Try again</button></p>
        </figure>
        <div class="yohaku-text">
          <section class="yohaku-prose yohaku-en" lang="en-AU" aria-label="English text">
            ${story.paragraphs.map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join("\n")}
          </section>
          <section class="yohaku-prose yohaku-jp" lang="ja" aria-label="日本語">
            ${story.paragraphsJa.map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join("\n")}
          </section>
        </div>
      </div>
      <p class="yohaku-fin" aria-hidden="true">❧</p>
      <footer class="yohaku-story-footer"><span>End of story ${numberLabel(story.number)}</span><span>${index + 1} of ${stories.length}${tab === "all" ? "" : ` in ${escapeHTML(category.title)}`}</span></footer>
    </article>
    <nav class="yohaku-pagination" aria-label="Read another story">
      ${adjacentLink(stories[index - 1], tab, "previous")}
      ${adjacentLink(stories[index + 1], tab, "next")}
    </nav>
    <footer class="yohaku-colophon"><span aria-hidden="true">❦</span><p><a href="${yohakuRoute(tab)}">Return to the title page</a></p></footer>
    <dialog class="yohaku-dialog" id="yohakuPlateDialog" aria-labelledby="yohakuPlateTitle">
      <div class="yohaku-dialog-head"><div><p class="yohaku-dialog-label">Yohaku · Plate ${numberLabel(story.number)}</p><h2 id="yohakuPlateTitle">${title}</h2></div><button class="yohaku-dialog-close" type="button" aria-label="Close illustration" autofocus>Close ×</button></div>
      <div class="yohaku-dialog-stage" tabindex="0" aria-label="Illustration; scroll to explore at full size"><img src="${escapeHTML(art.src)}" alt="${escapeHTML(art.alt)}" width="${art.width}" height="${art.height}" loading="lazy"></div>
      <div class="yohaku-dialog-footer"><p class="yohaku-dialog-caption">Three scenes, read from top to bottom.</p><button class="yohaku-dialog-zoom" type="button" aria-pressed="false">Full size</button></div>
    </dialog>
  </div>`;
}

export async function showYohaku(view, parts, {isCurrent}) {
  const data = await getData();
  if (!isCurrent()) return;
  const {tab, story} = parseRoute(data, parts);
  view.dataset.prototype = "yohaku";
  if (!story) {
    document.title = "Yohaku 余白 · Prototypes · Oddly Enough";
    view.innerHTML = landingHTML(data, tab);
    return;
  }
  document.title = `${numberLabel(story.number)} ${story.displayTitle} · Yohaku 余白 · Oddly Enough`;
  view.innerHTML = storyHTML(data, tab, story, readLanguage());
  const article = view.querySelector(".yohaku-story");
  view.querySelectorAll(".yohaku-lang button").forEach(button => button.addEventListener("click", () => {
    article.dataset.lang = button.dataset.lang;
    saveLanguage(button.dataset.lang);
    view.querySelectorAll(".yohaku-lang button").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  }));
  const plateImage = view.querySelector(".yohaku-plate img");
  const error = view.querySelector(".yohaku-art-error");
  plateImage.addEventListener("error", () => { error.hidden = false; });
  plateImage.addEventListener("load", () => { error.hidden = true; });
  view.querySelector("[data-retry-art]").addEventListener("click", () => {
    plateImage.src = `${story.art.src}?retry=${Date.now()}`;
    view.querySelector(".yohaku-dialog-stage img").src = plateImage.src;
  });
  bindPlate(view, isCurrent);
  view.querySelector("#yohakuStoryTitle").focus({preventScroll: true});
}

function bindPlate(view, isCurrent) {
  const opener = view.querySelector("[data-yohaku-plate]");
  const dialog = view.querySelector("#yohakuPlateDialog");
  const stage = dialog.querySelector(".yohaku-dialog-stage");
  const zoom = dialog.querySelector(".yohaku-dialog-zoom");
  opener.addEventListener("click", () => {
    dialog.classList.remove("yohaku-actual");
    zoom.setAttribute("aria-pressed", "false");
    zoom.textContent = "Full size";
    dialog.returnValue = "";
    dialog.showModal();
    document.body.classList.add("yohaku-art-open");
    stage.scrollTo(0, 0);
  });
  zoom.addEventListener("click", () => {
    const actual = dialog.classList.toggle("yohaku-actual");
    zoom.setAttribute("aria-pressed", String(actual));
    zoom.textContent = actual ? "Fit plate" : "Full size";
    stage.scrollTo(0, 0);
  });
  dialog.querySelector(".yohaku-dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("yohaku-art-open");
    if (isCurrent() && dialog.returnValue !== "route") opener.focus({preventScroll: true});
  });
}
