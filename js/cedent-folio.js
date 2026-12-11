// The issue markup and charts are bundled in the edition JSON. Shadow DOM
// keeps the newspaper's type and rules independent of the observatory app shell.
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pickerDate = new Intl.DateTimeFormat("en-AU", {day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const shortSections = ["Front page","Shop Floor","Penthouse & Pier","Markets","Nightcap","Colophon"];
const spotNames = ["the-chip-dossier","escape-of-water","wind-trigger","checking-the-wires","whisky-on-ice","the-brass-pressman"];

// Where you were in an edition: the page, the story and how far into it, kept on this device.
function readPlace(id) {
  try { const place = JSON.parse(localStorage.getItem("cedent-place:" + id) || "null"); return place && Date.now() - place.at < 30 * 864e5 ? place : null; }
  catch { return null; }
}

class CedentFolio extends HTMLElement {
  disconnectedCallback() {
    clearInterval(this.metricTimer);
    this.stopStories?.();
    if (this.openPrint) window.removeEventListener("beforeprint", this.openPrint);
  }
  render(archive, issue, pageNumber, anchor) {
    const page = issue.pages.find(p => String(p.n) === String(pageNumber)) || issue.pages[0];
    const route = n => "#news/cedent/" + issue.id + "/" + n;
    const root = this.attachShadow({mode:"open"});
    const pageIndex = issue.pages.indexOf(page);
    const prev = issue.pages[pageIndex-1], next = issue.pages[pageIndex+1];
    const sectionName = p => p.shortTitle || shortSections[p.n-1] || p.title;
    const links = issue.pages.map(p => '<a href="'+route(p.n)+'" '+(p.n===page.n?'aria-current="page"':'')+'>'+esc(sectionName(p))+'</a>').join("");
    const volumeOptions = archive.editions.map(e=>'<option value="'+esc(e.id)+'" '+(e.id===issue.id?'selected':'')+'>'+esc(e.no + " · " + (e.dateISO ? pickerDate.format(new Date(e.dateISO + "T00:00:00Z")) : e.date))+'</option>').join("");
    const pressCSS = './data/cedent/press/'+issue.id+'.css?v=4ddfd34f51'; // stamp:news-data
    const deskSpot = page.art?.desk ?? 'art/cedent/spot-'+spotNames[page.n-1]+'.webp';
    // Block editions (written as plain text and laid out here) all share one stylesheet, so a new
    // edition needs no stylesheet of its own. Hand-set editions keep their own press stylesheet.
    const blocks = issue.pages.some(p => p.blocks);
    const sheet = blocks ? './cedent-blocks.css?v=1d0d08ea95' : pressCSS;
    // A motto written as "Latin Words English words" is set as the Latin, then its translation.
    const motto = String(issue.ribbon || "").split(/\s+·\s+|\s+[—–]\s+/).length > 1 ? String(issue.ribbon).split(/\s+·\s+|\s+[—–]\s+/)
      : (String(issue.ribbon || "").match(/^(.+?)\s+([A-Z][^\s]*\s+[a-z].*)$/)?.slice(1) || [String(issue.ribbon || "")]);
    root.innerHTML = '<link rel="stylesheet" href="'+sheet+'"><link rel="stylesheet" href="./cedent-folio.css?v=ab625d2cd5">'+
      '<div class="folio'+(page.stories?' has-stories':'')+'"><nav class="utility" aria-label="Edition controls"><a href="#news">← Oddly Enough / News</a><label>Edition <select aria-label="Cedent edition">'+volumeOptions+'</select></label></nav>'+
      '<header class="folio-mast"><div class="wing-art left"></div><div class="titlelock"><a href="'+route(1)+'" aria-label="Cedent front page">Cedent</a><span>'+esc(issue.tagline)+'</span></div><div class="wing-art right"></div></header>'+
      '<div class="dateline"><strong>'+esc(issue.no)+'</strong><time datetime="'+esc(issue.dateISO)+'">'+esc(issue.date)+'</time></div>'+
      '<nav class="section-tabs" aria-label="Sections">'+links+'</nav>'+(page.stories||'')+'<details class="mobile-sections"><summary>'+esc(sectionName(page))+' <span>Sections ▾</span></summary><nav aria-label="Sections">'+links+'</nav></details>'+
      '<div class="newsprint">'+(page.n===1?'':'<header class="desk-heading"><div><p>Cedent · '+esc(issue.no)+' / '+page.n+'</p><h1 tabindex="-1">'+esc(page.title)+'</h1>'+(page.blurb?'<div>'+esc(page.blurb)+'</div>':'')+'</div><img src="'+esc(deskSpot)+'" alt="" width="120" height="100"></header>')+
      (page.n === 1 && page.blocks ? '<div class="edition-intro"><p class="motto">'+motto.map((line,i)=>'<span'+(i?' class="motto-en"':'')+'>'+esc(line)+'</span>').join("")+'</p><p class="datebar">'+esc(issue.datebar)+'</p><p class="standfirst">'+esc(issue.standfirst)+'</p></div>' : '')+
      page.html+'</div><nav class="folio-pager" aria-label="Turn the page"><a href="'+(prev?route(prev.n):'#news')+'">← '+esc(prev?sectionName(prev):'News desk')+'</a><span>'+page.n+' / '+issue.pages.length+'</span><a href="'+(next?route(next.n):'#news')+'">'+esc(next?sectionName(next):'News desk')+' →</a></nav></div>';
    // Expose editable text roles to the reader's section-specific ink preferences.
    for (const [role, selector] of Object.entries({
      body:'p,li,dd,td,blockquote', label:'small,time,figcaption,summary,label,.dateline',
      link:'a,button,select', heading:'h1,h2,h3,h4,h5,h6,h1 a,h2 a,h3 a,.titlelock a'
    })) {
      for (const element of root.querySelectorAll(selector)) element.part.add(role);
    }
    for (const side of ["left", "right"]) {
      if (page.art?.[side]) {
        const url = new URL(page.art[side], document.baseURI);
        root.querySelector(".wing-art."+side).style.backgroundImage = 'url("'+url.href+'")';
      }
    }
    document.title = page.title + " · Cedent " + issue.no + " · Oddly Enough";
    root.querySelector("select").onchange = e => { location.hash = "#news/cedent/" + encodeURIComponent(e.target.value); };
    const folds = [...root.querySelectorAll("details.jfold")];
    if (matchMedia("(min-width:1024px)").matches) {
      folds.filter(el=>!el.classList.contains("pr-jump")).forEach(el=>{el.open=true;});
    }
    this.openPrint = () => folds.forEach(el=>{el.open=true;});
    window.addEventListener("beforeprint",this.openPrint);
    if (page.n===1 && issue.metrics?.length) this.wireMetrics(root, issue.metrics);
    const primary = root.querySelector("h1");
    if (primary) primary.tabIndex = -1;
    const strip = root.querySelector(".ck-stories");
    if (strip) this.wireStories(root, strip, issue, page);
    // A card's small picture opens whole on a tap.
    root.addEventListener("click", event => {
      const img = event.target.closest?.(".ck-brief-head img");
      if (!img) return;
      event.preventDefault();
      let box = root.querySelector("dialog.ck-lightbox");
      if (!box) {
        box = document.createElement("dialog");
        box.className = "ck-lightbox";
        box.addEventListener("click", () => box.close());
        root.querySelector(".folio").append(box);
      }
      box.innerHTML = '<figure><img src="'+esc(img.currentSrc || img.src)+'" alt="'+esc(img.alt)+'">'+(img.alt ? '<figcaption>'+esc(img.alt)+'</figcaption>' : '')+'</figure>';
      box.showModal?.();
    });
    const anchorOK = /^block-\d+$/.test(anchor);
    const target = anchorOK ? root.querySelector('[data-block="'+anchor+'"]') : null;
    if (target) {
      for (let p=target.parentElement;p;p=p.parentElement) if(p.tagName==="DETAILS")p.open=true;
      target.tabIndex=-1;
      const goal = target.closest(".ck-brief") || target;
      const jump=()=>{if(this.isConnected && location.hash.endsWith("/"+anchor)){target.focus({preventScroll:true});goal.scrollIntoView({block:"start",behavior:"instant"});
        // Coming back to a story you were reading returns you to the very line you had reached.
        const place = readPlace(issue.id);
        if (place && String(place.page) === String(page.n) && place.block === anchor && place.into > 0) scrollTo({top: goal.getBoundingClientRect().top + scrollY + place.into, behavior:"instant"});}};
      Promise.all([...root.querySelectorAll('link[rel=stylesheet]')].map(link=>new Promise(done=>{
        if(link.sheet)done();else{link.addEventListener("load",done,{once:true});link.addEventListener("error",done,{once:true});}
      }))).then(()=>requestAnimationFrame(jump));
    } else if(pageNumber) primary?.focus({preventScroll:true});
  }
  // The Stories strip: it stays under the news tabs, names the story on screen, jumps to any story,
  // and remembers where you are so the Dashboard tab (and a reload) brings you back to the same line.
  wireStories(root, strip, issue, page) {
    const details = strip.querySelector("details");
    const now = strip.querySelector(".ck-stories-now");
    const resume = strip.querySelector(".ck-resume");
    const links = new Map([...strip.querySelectorAll("a[data-jump]")].map(a => [a.dataset.jump, a]));
    const heads = [...root.querySelectorAll(".block-edition [data-block]")];
    const box = head => head.closest(".ck-brief") || head;
    const route = block => "#news/cedent/" + issue.id + "/" + page.n + (block ? "/" + block : "");
    const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stick = 0;
    const measure = () => {
      const tabs = this.parentElement?.querySelector(":scope > .news-tabs");
      const css = tabs && getComputedStyle(tabs);
      // The exact height, not a rounded one, so no sliver of the story shows between the tabs and the strip.
      stick = css && css.position === "sticky" ? (parseFloat(css.top) || 0) + tabs.getBoundingClientRect().height : 0;
      this.style.setProperty("--ck-stick", stick + "px");
      this.style.setProperty("--ck-strip", strip.offsetHeight + "px");
    };
    // The story on screen: the lowest one that has reached the strip. Cards side by side share a row;
    // there the one you jumped to wins, or else the first in the row.
    let jumped = (location.hash.match(/\/(block-\d+)$/) || [])[1] || "";
    const current = () => {
      const line = strip.getBoundingClientRect().bottom + 16;
      let row = [], rowTop = -Infinity;
      for (const head of heads) {
        const top = box(head).getBoundingClientRect().top;
        if (top > line) continue;
        if (Math.abs(top - rowTop) < 2) row.push(head);
        else if (top > rowTop) { row = [head]; rowTop = top; }
      }
      return row.find(head => head.dataset.block === jumped) || row[0] || null;
    };
    let shown = "", saveTimer = 0, frame = 0;
    const save = pick => {
      if (!this.isConnected || !location.hash.startsWith("#news/cedent/" + issue.id)) return;
      const block = pick?.dataset.block || "";
      const place = {page: page.n, block, into: pick ? Math.round(scrollY - (box(pick).getBoundingClientRect().top + scrollY)) : Math.round(scrollY), at: Date.now()};
      try { localStorage.setItem("cedent-place:" + issue.id, JSON.stringify(place)); sessionStorage.setItem("news-cedent-href", route(block)); } catch {}
      if (location.hash !== route(block)) history.replaceState(null, "", route(block));
    };
    const update = () => {
      frame = 0;
      const pick = current();
      const id = pick?.dataset.block || "";
      if (id !== shown) {
        shown = id;
        now.textContent = (id && links.get(id)?.textContent) || page.shortTitle || page.title;
        for (const [key, link] of links) link.toggleAttribute("aria-current", key === id);
      }
      // Once the strip sits under the tabs it gets a solid edge above it and a soft one below it.
      strip.classList.toggle("stuck", strip.getBoundingClientRect().top <= stick + 1);
      if (scrollY > 200) resume.hidden = true;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => save(current()), 350);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const onKey = event => { if (event.key === "Escape" && details.open) { details.open = false; details.querySelector("summary").focus(); } };
    const onOutside = event => { if (details.open && !event.composedPath().includes(strip)) details.open = false; };
    addEventListener("scroll", onScroll, {passive:true});
    addEventListener("resize", measure);
    addEventListener("keydown", onKey);
    document.addEventListener("click", onOutside);
    this.stopStories = () => { removeEventListener("scroll", onScroll); removeEventListener("resize", measure); removeEventListener("keydown", onKey); document.removeEventListener("click", onOutside); clearTimeout(saveTimer); };
    // The news tabs are added just after the edition, so measure once they are in place.
    requestAnimationFrame(() => { measure(); update(); });
    // Opened fresh (no story named), offer to carry on from where you left off.
    const place = readPlace(issue.id);
    if (place?.block && !/\/block-\d+$/.test(location.hash)) {
      const pg = issue.pages.find(p => String(p.n) === String(place.page));
      const label = [...strip.querySelectorAll('a[href$="/' + place.page + '/' + place.block + '"]')][0]?.textContent;
      if (pg && label) { resume.href = "#news/cedent/" + issue.id + "/" + place.page + "/" + place.block; resume.textContent = "Carry on reading: " + label; resume.hidden = false; }
    }
    root.addEventListener("click", event => {
      const link = event.target.closest?.("a[data-jump]");
      if (!link) return;
      const head = root.querySelector('[data-block="'+link.dataset.jump+'"]');
      if (!head) return;
      event.preventDefault();
      details.open = false;
      jumped = head.dataset.block;
      const goal = box(head);
      goal.scrollIntoView({block:"start", behavior: reduce() ? "instant" : "smooth"});
      // Pictures loading on the way can move the story; once the scroll settles, finish the jump exactly.
      const settle = () => { const top = goal.getBoundingClientRect().top; if (Math.abs(top - parseFloat(getComputedStyle(goal).scrollMarginTop || 0)) > 12) goal.scrollIntoView({block:"start", behavior:"instant"}); };
      if ("onscrollend" in window) addEventListener("scrollend", settle, {once:true}); else setTimeout(settle, 1200);
      history.replaceState(null, "", link.getAttribute("href"));
    });
  }
  wireMetrics(root, metrics) {
    const get=id=>root.getElementById(id);
    if(!get("hNext") || !get("hPrev"))return;
    const dots=get("hDots");let i=0;
    dots.replaceChildren(...metrics.map(()=>document.createElement("i")));
    const show=step=>{
      i=(i+step+metrics.length)%metrics.length;const m=metrics[i];
      get("hLabel").textContent=m.l;get("hVal").innerHTML=esc(m.v)+"<small>"+esc(m.u)+"</small>";
      get("hDelta").innerHTML=m.d;get("hGag").textContent=m.g;
      [...dots.children].forEach((d,n)=>d.className=n===i?"on":"");
    };
    const turn=step=>{clearInterval(this.metricTimer);show(step);};
    get("hPrev").onclick=()=>turn(-1);get("hNext").onclick=()=>turn(1);
    show(0);
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches)this.metricTimer=setInterval(()=>{
      if(!document.hidden&&this.offsetParent)show(1);
    },6000);
  }
}
if(!customElements.get("cedent-folio"))customElements.define("cedent-folio",CedentFolio);

export function renderFolio(view, archive, issue, page, anchor) {
  const folio=document.createElement("cedent-folio");
  view.dataset.newsView="folio";
  view.replaceChildren(folio);
  folio.render(archive,issue,page,anchor);
}
