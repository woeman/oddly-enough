// Dated desk figures and framework controls. Editorial readings live in the desk JSON.
const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));
const frameworks = {
  spectrum: ["Spectrum", "Political positions", ["Far left", "Centre-left", "Centre", "Centre-right", "Far right"], ["Who owns or controls the resources at stake?", "Who bears the cost, and could public policy share it differently?", "Which compromise could the evidence support?", "How would the proposal affect enterprise, institutions and incentives?", "How might an argument framed around national sovereignty interpret this event?"]],
  prism: ["Prism", "Economic thinkers", ["Smith", "Marx", "Keynes", "Hayek", "Friedman", "North", "Buchanan"], ["How do specialisation and competition shape the outcome?", "Who owns the productive assets and who receives the surplus?", "Could weak demand or uncertainty change spending?", "What local information do prices convey or obscure?", "How might monetary policy change expectations?", "Which formal rules or informal institutions shape the decision?", "What incentives face officials and organised interests?"]],
  ethos: ["Ethos", "Ethical arguments", ["Duties", "Consequences", "Virtues"], ["What obligation applies even if meeting it is costly?", "How are benefits and harms distributed?", "What would good judgement require of the decision-maker?"]],
  signal: ["Signal", "Market transmission", ["Event", "Transmission", "Exposure"], ["What changed first, and when did it become public?", "Through which price, contract or decision could the effect travel?", "Which balance sheets or household budgets would feel the effect?"]],
  macro: ["Macro", "The economy", ["Demand", "Supply", "Policy response"], ["Would consumption, investment, government spending or exports change?", "Does the event alter productive capacity or the cost of supply?", "What could policymakers change, and with what delay?"]],
  geopol: ["Geopol", "Geopolitics", ["Actors", "Interests", "Constraints"], ["Who controls the relevant decision, territory or resource?", "What outcome would each actor prefer?", "Which alliances, dependencies or domestic pressures limit their choices?"]],
  game: ["Game", "Strategic choices", ["Both cooperate", "A acts alone", "B acts alone", "Both defect"], ["What makes cooperation attractive to both parties?", "What does A gain from acting while B cooperates?", "What does B gain from acting while A cooperates?", "What would each side lose if both declined to cooperate?"]],
  behav: ["Behav", "Behavioural biases", ["Anchoring", "Loss aversion", "Herding", "Availability"], ["What starting figure might anchor the reader’s judgement?", "Would people react differently to the same change framed as a loss?", "Are participants responding to evidence or following one another?", "Is a vivid recent example carrying too much weight?"]],
};
const safeSource = url => /^https?:\/\//.test(url || "") ? escape(url) : "";
const route = id => "#news/frameworks/" + encodeURIComponent(id);

export function resolveStories(desk, edition) {
  if (!edition || desk.edition !== edition.id) return [];
  return (desk.stories || []).flatMap(story => {
    const brief = edition.briefings?.[story.brief];
    if (!brief) return [];
    return [{...brief, ...story, href: "#news/cedent/" + encodeURIComponent(edition.id) + "/" + brief.page +
      (/^block-\d+$/.test(brief.anchor || "") ? "/" + brief.anchor : "")}];
  });
}

class EditionFigures extends HTMLElement {
  disconnectedCallback() { clearInterval(this.timer); }
  setup(metrics, stories) {
    if (!metrics.length) { this.hidden = true; return; }
    let index = 0;
    let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.innerHTML = `<section class="figure-board" aria-label="Edition figures">
      <div class="figure-heading"><h2>In figures</h2><span data-counter></span></div>
      <div class="figure-face" data-face></div>
      <div class="figure-controls" aria-label="Change figure"><button data-prev aria-label="Previous figure">←</button><button data-play></button><button data-next aria-label="Next figure">→</button></div>
    </section>`;
    const face = this.querySelector("[data-face]");
    const play = this.querySelector("[data-play]");
    const draw = () => {
      const m = metrics[index];
      const story = stories.find(s => s.id === m.story);
      this.querySelector("[data-counter]").textContent = (index + 1) + " / " + metrics.length;
      face.innerHTML = `<p class="figure-label">${escape(m.label)}</p><strong class="figure-value">${escape(m.value)}</strong><p class="figure-change">${escape(m.change)}</p><p class="figure-source">${escape(m.asOf)} · <a href="${safeSource(m.url)}" target="_blank" rel="noopener noreferrer">${escape(m.source)}</a></p>${story ? `<a class="figure-story" href="${story.href}">Read the story ↗</a>` : ""}`;
    };
    const updatePlay = () => {
      clearInterval(this.timer);
      play.textContent = paused ? "Play" : "Pause";
      play.setAttribute("aria-label", paused ? "Play figure rotation" : "Pause figure rotation");
      if (!paused && metrics.length > 1) this.timer = setInterval(() => {
        if (document.hidden || this.closest("[hidden]") || this.matches(":hover") || face.contains(document.activeElement)) return;
        index = (index + 1) % metrics.length; draw();
      }, 10000);
    };
    const move = step => {
      paused = true; updatePlay();
      index = (index + step + metrics.length) % metrics.length; draw();
    };
    this.querySelector("[data-prev]").onclick = () => move(-1);
    this.querySelector("[data-next]").onclick = () => move(1);
    play.onclick = () => { paused = !paused; updatePlay(); };
    let start;
    face.addEventListener("touchstart", e => { start = e.touches[0]; }, {passive:true});
    face.addEventListener("touchend", e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX, dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
      start = null;
    }, {passive:true});
    this.querySelector(".figure-controls").hidden = metrics.length < 2;
    this.querySelector("[data-counter]").hidden = metrics.length < 2;
    draw(); updatePlay();
  }
}
customElements.define("edition-figures", EditionFigures);

export function showFrameworks(view, stories, edition, storyId, lensId) {
  if (!stories.length) {
    view.innerHTML = '<section class="desk-work"><a href="#news">← News desk</a><h1>Explore a story</h1><p>Framework readings will appear here when a story is selected for the desk.</p></section>';
    return;
  }
  const story = stories.find(s => s.id === storyId) || stories[0];
  const lens = Object.hasOwn(frameworks, lensId) ? lensId : "spectrum";
  const [name, subtitle, choices, questions] = frameworks[lens];
  const base = route(story.id);
  document.title = name + " · " + story.title + " · Oddly Enough";
  view.dataset.newsView = "frameworks";
  view.innerHTML = `<section class="desk-work"><a href="#news">← News desk</a>
    <label class="news-filter story-picker"><span>Explore a story</span><select id="analysisStory">${stories.map(s => `<option value="${escape(s.id)}"${s.id === story.id ? " selected" : ""}>${escape(s.title)}</option>`).join("")}</select></label>
    <header class="story-heading"><p class="news-eyebrow">Cedent ${escape(edition.no)} · ${escape(edition.date)}</p><h1>${escape(story.title)}</h1><p>${escape(story.summary)}</p><a href="${story.href}">Read the source story ↗</a></header>
    <nav class="lens-selector" aria-label="Analysis frameworks">${Object.entries(frameworks).map(([id, f]) => `<a href="${base}/${id}"${lens === id ? ' aria-current="page"' : ""}>${escape(f[0])}</a>`).join("")}</nav>
    <section class="lens-stage" data-shape="${lens}"><h2>${escape(subtitle)}</h2><div class="lens-points">${choices.map((c,i) => `<button type="button" data-point="${i}" aria-pressed="${i === 0}">${escape(c)}</button>`).join("")}</div>
    <div class="lens-reading" aria-live="polite"></div></section></section>`;
  view.querySelector("#analysisStory").onchange = e => { location.hash = route(e.target.value) + "/" + lens; };
  const points = [...view.querySelectorAll("[data-point]")];
  const select = index => {
    const label = choices[index];
    points.forEach((el, i) => el.setAttribute("aria-pressed", String(i === index)));
    const copy = story.readings?.[lens]?.[label];
    view.querySelector(".lens-reading").innerHTML = copy?.length ?
      `<details open><summary>${escape(label)} · Analysis</summary>${copy.map(p => `<p>${escape(p)}</p>`).join("")}</details>` :
      `<p class="news-eyebrow">Reading question · ${escape(label)}</p><p>${escape(questions[index])}</p><details><summary>From the published edition</summary><p>${escape(story.reason)}</p><a href="${story.href}">Open Cedent ↗</a></details>`;
  };
  points.forEach((el,i) => { el.onclick = () => select(i); });
  select(0);
}

export function showPeeved(view, issues, id) {
  view.dataset.newsView = "peeved";
  document.title = "PEEVED · Oddly Enough";
  const issue = issues.find(i => i.id === id) || issues[0];
  view.innerHTML = `<section class="desk-work peeved-shelf"><a href="#news">← News desk</a><header><p class="news-eyebrow">Football &amp; punditry</p><h1>PEEVED</h1></header>${issue ? `<nav class="lens-selector" aria-label="PEEVED issues">${issues.map(i => `<a href="#news/peeved/${encodeURIComponent(i.id)}"${i.id===issue.id?' aria-current="page"':''}>${escape(i.title)}</a>`).join("")}</nav><h2>${escape(issue.title)}</h2><p>${escape(issue.date)}</p>${(issue.columns||[]).map(c => `<article><h3>${escape(c.title)}</h3>${(c.paragraphs||[]).map(p => `<p>${escape(p)}</p>`).join("")}${c.replay ? `<details><summary>Show the replay</summary><p>${escape(c.replay)}</p>${safeSource(c.url) ? `<a href="${safeSource(c.url)}" rel="noopener noreferrer" target="_blank">Match report ↗</a>` : ""}</details>` : ""}</article>`).join("")}` : "<p>The first public edition is in preparation.</p>"} </section>`;
}

const sydneyTime = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney", dateStyle: "medium", timeStyle: "short",
});
export function showInterim(view, feed, selected, currentEdition) {
  const updates = [...(feed.updates || [])]
    .filter(item => item.id && item.headline && Number.isFinite(Date.parse(item.publishedAt)))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  const entry = updates.find(item => item.id === selected);
  const visible = entry ? [entry] : updates;
  view.dataset.newsView = "interim";
  document.title = (entry ? entry.headline + " · " : "") + "Interim · Oddly Enough";
  const external = s => safeSource(s.url) ? `<a href="${safeSource(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.label || s.source)}</a>` : "";
  view.innerHTML = `<section class="desk-work interim-page"><a href="#news">← News desk</a>
    <header><p class="news-eyebrow">Intraday updates · Sydney time</p><h1>Interim</h1></header>
    ${selected ? '<a href="#news/interim">All updates</a>' : ""}
    ${selected && !entry ? "<p>This update is unavailable.</p>" : ""}
    ${visible.length ? visible.map(u => `<article class="wire-item"><time datetime="${escape(u.publishedAt)}">${escape(sydneyTime.format(new Date(u.publishedAt)))} · Sydney</time>
      <h2><a href="#news/interim/${encodeURIComponent(u.id)}">${escape(u.headline)}</a></h2><p>${escape(u.change)}</p>
      ${u.metrics?.length ? `<dl class="wire-figures">${u.metrics.map(m => `<div><dt>${escape(m.label)}</dt><dd><strong>${escape(m.value)}</strong><small>${escape(m.context)} · ${external(m)}</small></dd></div>`).join("")}</dl>` : ""}
      ${(u.frameworks || []).map(f => `<details><summary>${escape(f.name)}</summary><p>${escape(f.reading)}</p></details>`).join("")}
      ${u.sources?.length ? `<p class="wire-sources">Sources · ${u.sources.map(external).join(" · ")}</p>` : ""}
      ${/^#news\/cedent\/[\w-]+(?:\/\d+(?:\/block-\d+)?)?$/.test(u.related?.href || "") ? `<a href="${escape(u.related.href)}">From Cedent · ${escape(u.related.title)} ↗</a>` : ""}
    </article>`).join("") : `<p>No intraday updates have been published yet.</p>${currentEdition ? `<a href="#news/cedent/${encodeURIComponent(currentEdition.id)}">Read the morning edition ↗</a>` : ""}`}
  </section>`;
}
