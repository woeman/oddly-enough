// An independent story reader. The source text lives unchanged beside the structured data.
const DATA_URL = "./data/anthology/stories.json";
const escapeHTML = text => String(text).replace(/[&<>"']/g, char => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[char]);
const numberLabel = n => String(n).padStart(2, "0");
export const storyRoute = (category, story) => `#prototypes/anthology/${encodeURIComponent(category)}/${encodeURIComponent(story)}`;
let dataPromise = null;
let pendingFocus = null;

function getData() {
  if (!dataPromise) dataPromise = fetch(DATA_URL).then(response => {
    if (!response.ok) throw new Error(`Anthology ${response.status}`);
    return response.json();
  }).catch(error => { dataPromise = null; throw error; });
  return dataPromise;
}

export function selectStory(data, parts = []) {
  const category = data.categories.find(item => item.id === parts[0]) || null;
  const stories = category ? data.stories.filter(story => story.category === category.id) : data.stories;
  const story = stories.find(item => item.id === parts[1]) || stories[0];
  return {category, stories, story, index: stories.indexOf(story)};
}

function storyOptions(data, category, selected) {
  const option = story => `<option value="${escapeHTML(story.id)}"${story.id === selected.id ? " selected" : ""}>${numberLabel(story.number)} · ${escapeHTML(story.displayTitle)}</option>`;
  if (category) return data.stories.filter(story => story.category === category.id).map(option).join("");
  return data.categories.map(group => `<optgroup label="${escapeHTML(group.title)}">${data.stories.filter(story => story.category === group.id).map(option).join("")}</optgroup>`).join("");
}

function adjacentLink(story, category, direction) {
  if (!story) return `<span class="anthology-nav-end">${direction === "previous" ? "The beginning of this selection" : "The end of this selection"}</span>`;
  return `<a class="anthology-next" href="${storyRoute(category, story.id)}" data-story-link><span>${direction === "previous" ? "← Previous story" : "Next story →"}</span><strong>${escapeHTML(story.displayTitle)}</strong></a>`;
}

export async function showAnthology(view, parts, {navigation, isCurrent}) {
  const data = await getData();
  if (!isCurrent()) return;
  const {category, stories, story, index} = selectStory(data, parts);
  const group = data.categories.find(item => item.id === story.category);
  const categoryID = category?.id || "all";
  const title = escapeHTML(story.displayTitle);
  const art = story.art;
  document.title = `${story.displayTitle} · Satirical Anthology · Oddly Enough`;
  view.dataset.prototype = "anthology";
  view.innerHTML = `${navigation}
    <header class="anthology-front">
      <div class="anthology-imprint"><span>Dismal Studio</span><span>Twenty-five illustrated stories</span></div>
      <h2>Satirical <em>Anthology</em></h2>
      <p>Small rituals. Quiet absurdities. Ordinary disappointments.</p>
      <div class="anthology-edition"><span>Six subjects</span><span aria-hidden="true">❦</span><span>Seventy-five scenes</span></div>
    </header>
    <nav class="anthology-filters" aria-label="Choose an anthology story">
      <div class="anthology-select-row">
        <label for="anthologyCategory"><span>Category</span><select id="anthologyCategory" aria-controls="anthologyStory anthologyReader">
          <option value="all"${category ? "" : " selected"}>All categories · ${data.stories.length} stories</option>
          ${data.categories.map(item => `<option value="${escapeHTML(item.id)}"${item.id === categoryID ? " selected" : ""}>${escapeHTML(item.title)} · ${item.count}</option>`).join("")}
        </select></label>
        <label for="anthologyStory"><span>Story</span><select id="anthologyStory" aria-controls="anthologyReader">${storyOptions(data, category, story)}</select></label>
      </div>
      <p class="anthology-category-note">${escapeHTML(category ? category.description : "Choose a subject or open any story. Each has its own illustrated page.")}</p>
    </nav>
    <article class="anthology-reader" id="anthologyReader" data-category="${escapeHTML(story.category)}" aria-labelledby="anthologyStoryTitle" lang="en-AU">
      <header class="anthology-story-head">
        <div class="anthology-story-meta"><span>${escapeHTML(group.title)}</span><span>Story ${numberLabel(story.number)} / ${data.stories.length}</span></div>
        <h3 id="anthologyStoryTitle" tabindex="-1">${title}</h3>
        <div class="anthology-story-intro"><p>${escapeHTML(story.tone)} · An illustrated short story</p><button type="button" class="anthology-read-text">Read the text <span aria-hidden="true">↓</span></button></div>
      </header>
      <div class="anthology-spread">
        <figure class="anthology-plate">
          <button type="button" class="novel-plate-button" data-anthology-plate aria-label="View the complete illustration for ${title}">
            <img src="${escapeHTML(art.src)}" alt="${escapeHTML(art.alt)}" width="${art.width}" height="${art.height}" loading="eager" fetchpriority="high" decoding="async">
            <span class="novel-plate-open" aria-hidden="true">Explore the illustration <span>↗</span></span>
          </button>
          <figcaption><span>Plate ${numberLabel(story.number)}</span><span>Three scenes · Tap to explore at full size</span></figcaption>
          <p class="anthology-art-error" hidden>The illustration could not load. <button type="button" data-retry-art>Try again</button></p>
        </figure>
        <div class="anthology-prose" id="anthologyText" tabindex="-1" aria-label="${title}, full story">
          ${story.paragraphs.map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join("\n")}
          <p class="anthology-story-fin" aria-label="End of story ${story.number}"><span aria-hidden="true">❧</span></p>
        </div>
      </div>
      <footer class="anthology-story-footer"><span>End of story ${numberLabel(story.number)}</span><span>${index + 1} of ${stories.length} in ${escapeHTML(category?.title || "all stories")}</span></footer>
    </article>
    <nav class="anthology-pagination" aria-label="Read another story">
      ${adjacentLink(stories[index - 1], categoryID, "previous")}
      ${adjacentLink(stories[index + 1], categoryID, "next")}
    </nav>
    <footer class="anthology-colophon"><span aria-hidden="true">❦</span><p>Satirical Anthology · ${data.stories.length} stories · ${data.categories.length} categories</p><button type="button" data-anthology-top>Return to the story selector ↑</button></footer>
    <dialog class="novel-plate-dialog anthology-plate-dialog" id="anthologyPlateDialog" aria-labelledby="anthologyPlateTitle">
      <div class="novel-dialog-head"><div><p class="novel-dialog-label">Satirical Anthology · Plate ${numberLabel(story.number)}</p><h2 id="anthologyPlateTitle">${title}</h2></div><button class="novel-dialog-close" type="button" aria-label="Close illustration" autofocus>Close ×</button></div>
      <div class="novel-dialog-stage" tabindex="0" aria-label="Illustration; scroll to explore at full size"><img src="${escapeHTML(art.src)}" alt="${escapeHTML(art.alt)}" width="${art.width}" height="${art.height}" loading="lazy"></div>
      <div class="novel-dialog-footer"><p class="novel-dialog-caption">Three scenes, read from top to bottom.</p><button class="novel-dialog-zoom" type="button" aria-pressed="false">Full size</button></div>
    </dialog>`;

  const categorySelect = view.querySelector("#anthologyCategory");
  const storySelect = view.querySelector("#anthologyStory");
  const navigate = (category, id, focus) => {
    const hash = storyRoute(category, id);
    pendingFocus = {hash, selector: focus};
    location.hash = hash;
  };
  categorySelect.addEventListener("change", () => {
    const selection = categorySelect.value;
    const candidates = selection === "all" ? data.stories : data.stories.filter(item => item.category === selection);
    const next = candidates.find(item => item.id === story.id) || candidates[0];
    navigate(selection, next.id, "#anthologyCategory");
  });
  storySelect.addEventListener("change", () => navigate(categoryID, storySelect.value, "#anthologyStory"));
  view.querySelectorAll("[data-story-link]").forEach(link => link.addEventListener("click", event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    pendingFocus = {hash: link.getAttribute("href"), selector: "#anthologyStoryTitle"};
  }));
  view.querySelector(".anthology-read-text").addEventListener("click", () => {
    const prose = view.querySelector("#anthologyText");
    prose.focus({preventScroll: true});
    prose.scrollIntoView({block: "start", behavior: "instant"});
  });
  view.querySelector("[data-anthology-top]").addEventListener("click", () => {
    categorySelect.focus({preventScroll: true});
    view.querySelector(".anthology-filters").scrollIntoView({block: "start", behavior: "instant"});
  });
  const plateImage = view.querySelector(".anthology-plate img");
  const error = view.querySelector(".anthology-art-error");
  plateImage.addEventListener("error", () => { error.hidden = false; });
  plateImage.addEventListener("load", () => { error.hidden = true; });
  view.querySelector("[data-retry-art]").addEventListener("click", () => {
    plateImage.src = `${art.src}?retry=${Date.now()}`;
    view.querySelector(".novel-dialog-stage img").src = plateImage.src;
  });
  bindPlate(view, isCurrent);
  if (pendingFocus?.hash === location.hash) view.querySelector(pendingFocus.selector)?.focus({preventScroll: true});
  pendingFocus = null;
}

function bindPlate(view, isCurrent) {
  const opener = view.querySelector("[data-anthology-plate]");
  const dialog = view.querySelector("#anthologyPlateDialog");
  const stage = dialog.querySelector(".novel-dialog-stage");
  const zoom = dialog.querySelector(".novel-dialog-zoom");
  opener.addEventListener("click", () => {
    dialog.classList.remove("novel-art-actual");
    zoom.setAttribute("aria-pressed", "false");
    zoom.textContent = "Full size";
    dialog.returnValue = "";
    dialog.showModal();
    document.body.classList.add("novel-art-open");
    stage.scrollTo(0, 0);
  });
  zoom.addEventListener("click", () => {
    const actual = dialog.classList.toggle("novel-art-actual");
    zoom.setAttribute("aria-pressed", String(actual));
    zoom.textContent = actual ? "Fit plate" : "Full size";
    stage.scrollTo(0, 0);
  });
  dialog.querySelector(".novel-dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("novel-art-open");
    if (isCurrent() && dialog.returnValue !== "route") opener.focus({preventScroll: true});
  });
}
