// The issue markup and charts are bundled in the edition JSON. Shadow DOM
// keeps the newspaper's type and rules independent of the observatory app shell.
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pickerDate = new Intl.DateTimeFormat("en-AU", {day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const shortSections = ["Front page","Shop Floor","Penthouse & Pier","Markets","Nightcap","Colophon"];
const spotNames = ["the-chip-dossier","escape-of-water","wind-trigger","checking-the-wires","whisky-on-ice","the-brass-pressman"];

class CedentFolio extends HTMLElement {
  disconnectedCallback() {
    clearInterval(this.metricTimer);
    this.contentsWatch?.disconnect();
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
    const pressCSS = './data/cedent/press/'+issue.id+'.css?v=fa986db421'; // stamp:news-data
    const deskSpot = page.art?.desk ?? 'art/cedent/spot-'+spotNames[page.n-1]+'.webp';
    // Block editions (written as plain text and laid out here) all share one stylesheet, so a new
    // edition needs no stylesheet of its own. Hand-set editions keep their own press stylesheet.
    const blocks = issue.pages.some(p => p.blocks);
    const sheet = blocks ? './cedent-blocks.css?v=bcb3e2ae75' : pressCSS;
    // A motto written as "Latin Words English words" is set as the Latin, then its translation.
    const motto = String(issue.ribbon || "").split(/\s+·\s+|\s+[—–]\s+/).length > 1 ? String(issue.ribbon).split(/\s+·\s+|\s+[—–]\s+/)
      : (String(issue.ribbon || "").match(/^(.+?)\s+([A-Z][^\s]*\s+[a-z].*)$/)?.slice(1) || [String(issue.ribbon || "")]);
    root.innerHTML = '<link rel="stylesheet" href="'+sheet+'"><link rel="stylesheet" href="./cedent-folio.css?v=97427a0065">'+
      '<div class="folio"><nav class="utility" aria-label="Edition controls"><a href="#news">← Oddly Enough / News</a><label>Edition <select aria-label="Cedent edition">'+volumeOptions+'</select></label></nav>'+
      '<header class="folio-mast"><div class="wing-art left"></div><div class="titlelock"><a href="'+route(1)+'" aria-label="Cedent front page">Cedent</a><span>'+esc(issue.tagline)+'</span></div><div class="wing-art right"></div></header>'+
      '<div class="dateline"><strong>'+esc(issue.no)+'</strong><time datetime="'+esc(issue.dateISO)+'">'+esc(issue.date)+'</time></div>'+
      '<nav class="section-tabs" aria-label="Sections">'+links+'</nav><details class="mobile-sections"><summary>'+esc(sectionName(page))+' <span>Sections ▾</span></summary><nav aria-label="Sections">'+links+'</nav></details>'+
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
    // The contents list jumps within the page without reloading it; the floating button returns to it.
    const contents = root.querySelector(".ck-contents");
    root.addEventListener("click", event => {
      const link = event.target.closest?.("a[data-jump]");
      if (!link) return;
      const block = link.dataset.jump === "contents" ? null : root.querySelector('[data-block="'+link.dataset.jump+'"]');
      // A card's picture sits above its heading, so land on the card to show the picture too.
      const goal = link.dataset.jump === "contents" ? contents : block?.closest(".ck-brief") || block;
      if (!goal) return;
      event.preventDefault();
      if (link.dataset.jump === "contents") contents.querySelector("details").open = true;
      else if (!matchMedia("(min-width:900px)").matches) contents?.querySelector("details")?.removeAttribute("open");
      goal.scrollIntoView({block:"start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
      // Pictures loading on the way can move the story; once the scroll settles, finish the jump exactly.
      const settle = () => { const top = goal.getBoundingClientRect().top; if (Math.abs(top - parseFloat(getComputedStyle(goal).scrollMarginTop || 0)) > 12) goal.scrollIntoView({block:"start", behavior:"instant"}); };
      if ("onscrollend" in window) addEventListener("scrollend", settle, {once:true}); else setTimeout(settle, 1200);
      history.replaceState(null, "", link.getAttribute("href"));
    });
    const toContents = root.querySelector(".ck-to-contents");
    if (contents && toContents && "IntersectionObserver" in window) {
      this.contentsWatch?.disconnect();
      this.contentsWatch = new IntersectionObserver(([entry]) => { toContents.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0; });
      this.contentsWatch.observe(contents);
    }
    if (contents && matchMedia("(min-width:900px)").matches) contents.querySelector("details").open = true;
    const anchorOK = /^block-\d+$/.test(anchor);
    const target = anchorOK ? root.querySelector('[data-block="'+anchor+'"]') : null;
    if (target) {
      for (let p=target.parentElement;p;p=p.parentElement) if(p.tagName==="DETAILS")p.open=true;
      target.tabIndex=-1;
      const jump=()=>{if(this.isConnected && location.hash.endsWith("/"+anchor)){target.focus({preventScroll:true});target.scrollIntoView({block:"start",behavior:"instant"});}};
      Promise.all([...root.querySelectorAll('link[rel=stylesheet]')].map(link=>new Promise(done=>{
        if(link.sheet)done();else{link.addEventListener("load",done,{once:true});link.addEventListener("error",done,{once:true});}
      }))).then(()=>requestAnimationFrame(jump));
    } else if(pageNumber) primary?.focus({preventScroll:true});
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
