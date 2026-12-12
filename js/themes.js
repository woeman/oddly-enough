// Apply saved appearance before the first paint. Backdrops and mastheads have separate catalogues.
(() => {
  'use strict';
  // Mastheads. The two painted plates keep their pictures; the rest are set in type and take their
  // colours from the reading palette. A type masthead can later carry a drawn wordmark: put its path
  // in wordmarkArt and the picture replaces the lettering (the lettering stays for the layout).
  const covers = {cedent:'Cedent Blue', fire:'Matchbox', broadsheet:'Broadsheet', atelier:'Atelier', marquee:'Marquee', bureau:'Bureau'};
  const typeCovers = new Set(['broadsheet','atelier','marquee','bureau']);
  const wordmarkArt = {broadsheet:'', atelier:'', marquee:'', bureau:''};
  // Marquee became the house masthead on 12 December 2026. Saved choices carry mastChoice: 2 from then
  // on, so an older saved 'cedent' (which was only the old default) moves to Marquee, while a reader who
  // picks the planet again keeps it.
  const houseCover = 'marquee';
  const backdrops = {paper:'Soft paper', magma:'Rolling Magma'};
  const palettes = {auto:'Follow current section', teal:'Deep teal & warm paper', cedent:'Newspaper indigo & cream', sepia:'Sepia & parchment', dusk:'Dusk blue-grey', sage:'Soft sage', lamplight:'Lamplight (soft dark)', plum:'Midnight plum', charcoal:'Charcoal (dark mode)', navy:'Cedent navy (dark)', midnight:'Midnight ink (dark)', slate:'Slate blue (dark)'};
  const sectionPalettes = {today:'brass', comics:'terracotta', news:'cedent', uplink:'signal', yohaku:'teal', doomer:'plum', 'thicker-papers':'archive'};
  const chartRoles = {primary:'First series', secondary:'Second series', paper:'Chart paper', labels:'Labels', grid:'Gridlines'};
  const scopes = {
    all:['Whole site', ''], today:['Today','#todayView'], comics:['Comics','#main, #lightbox'],
    prototypes:['Prototypes','#protoView'], news:['News','#newsView'], uplink:['Uplink','#uplinkView'],
    navigation:['Navigation','.dock.modes, .mast-actions']
  };
  const roles = {
    body:['Body text','p,li,dd,blockquote,td,.column-body,.news-rail-desc,.bubble,.dm-prose,.yh-prose','--ui-ink'],
    label:['Labels and captions','small,time,label,summary,figcaption,.today-kicker,.edition-label,.stamp,.news-eyebrow,.chip-label,.dm-folio,.yh-folio','--ui-muted'],
    link:['Links and controls','a,button,select,.today-link','--ui-accent'],
    heading:['Headings','h1,h2,h3,h4,h5,h6,h1 a,h2 a,h3 a,h4 a,.news-rail-headline','--ui-ink']
  };
  const key = 'oddly-enough-background-v1';
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hex = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  const known = (list,value) => typeof value === 'string' && Object.hasOwn(list,value);
  const ranges = {
    brightness:['Backdrop brightness',25,140,100],
    mastLight:['Masthead brightness',25,140,100],
    fade:['Masthead fade',0,100,0]
  };
  function level(name, value) {
    const [, min, max, initial] = ranges[name];
    return Number.isFinite(value) ? Math.max(min, Math.min(max, Math.round(value / 5) * 5)) : initial;
  }
  function readInks(saved) {
    const inks = {};
    for (const scope of Object.keys(scopes)) {
      for (const role of Object.keys(roles)) {
        const colour = saved?.cedent?.[scope]?.[role];
        if (!hex(colour)) continue;
        (inks[scope] ||= {})[role] = colour;
      }
    }
    return {cedent:inks};
  }
  function read() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Storage may be disabled. */ }
    // Import the two surviving visual choices independently from earlier house themes.
    const backdrop = saved?.backdrop === 'magma' || saved?.theme === 'magma' ? 'magma' : 'paper';
    const matchbox = saved?.cover === 'fire' || (saved?.theme === 'matchbox' && saved?.linked !== false);
    const charts = {cedent:{}};
    for (const role of Object.keys(chartRoles)) {
      const value = saved?.charts?.cedent?.[role];
      if (hex(value)) charts.cedent[role] = value;
    }
    const chosen = saved?.mastChoice === 2 && known(covers, saved?.cover);
    const cover = chosen ? saved.cover : typeCovers.has(saved?.cover) ? saved.cover : matchbox ? 'fire' : houseCover;
    return {mastChoice:2, palette:known(palettes,saved?.palette) ? saved.palette : 'auto', backdrop, cover, charts, motion:saved?.motion !== false,
      brightness:level('brightness',saved?.brightness), mastLight:level('mastLight',saved?.mastLight),
      fade:level('fade',saved?.fade), expanded:saved?.expanded === true, inks:readInks(saved?.inks)};
  }
  let prefs = read();
  let section = 'news'; // Shared stationery for the standalone proprietor’s note.
  let canvas, dialog, opener, effects, loading, toggle, inkStyle;
  const controls = () => dialog.querySelector('form').elements;
  function store() {
    if (previewOnly) return;
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch { /* Keep the in-memory choices. */ }
  }
  function setLight() {
    root.style.setProperty('--backdrop-filter', 'brightness('+prefs.brightness+'%)');
    root.style.setProperty('--mast-light', prefs.mastLight+'%');
    root.style.setProperty('--mast-opacity', String(1 - prefs.fade / 100));
    if (!dialog) return;
    for (const [name, [, , , initial]] of Object.entries(ranges)) {
      const slider = controls()[name];
      slider.value = prefs[name];
      slider.setAttribute('aria-valuetext', prefs[name]+' percent');
      dialog.querySelector('output[for="'+slider.id+'"]').value = prefs[name]+'%';
      dialog.querySelector('[data-reset="'+name+'"]').disabled = prefs[name] === initial;
    }
  }
  // Generate only explicit reader overrides. Scope and selector names come from these catalogues.
  function applyInks() {
    const palette = prefs.inks.cedent || {};
    const rules = [];
    for (const [scope,[,selector]] of Object.entries(scopes)) {
      const target = selector || 'main,.dock.modes,.mast-actions,.proprietor-note,#lightbox,dialog:not(#theme-picker)';
      for (const [role,[,elements]] of Object.entries(roles)) {
        const colour = palette[scope]?.[role];
        if (!hex(colour)) continue;
        rules.push(':where('+target+') :where('+elements+'){color:'+colour+' !important}');
        if (scope === 'all' || scope === 'news') {
          rules.push('cedent-folio::part('+role+'){color:'+colour+' !important}');
        }
      }
    }
    if (!inkStyle && rules.length) {
      inkStyle = document.createElement('style');
      inkStyle.media = 'screen';
      document.head.append(inkStyle);
    }
    if (inkStyle) inkStyle.textContent = rules.join('\n');
    if (!dialog) return;
    const form = controls(), scope = form.scope.value, role = form.role.value;
    const own = palette[scope]?.[role], inherited = palette.all?.[role];
    const fallback = getComputedStyle(root).getPropertyValue(roles[role][2]).trim();
    form.ink.value = hex(own) ? own : hex(inherited) ? inherited : fallback;
    dialog.querySelector('.ink-value').textContent = form.ink.value;
    dialog.querySelector('[data-clear-ink]').disabled = !hex(own);
  }
  function applyChartColours() {
    const overrides = prefs.charts.cedent || {};
    for (const role of Object.keys(chartRoles)) {
      const name = '--chart-'+role;
      if (overrides[role]) root.style.setProperty(name, overrides[role]);
      else root.style.removeProperty(name);
      if (dialog) dialog.querySelector('[data-chart="'+role+'"]').value = getComputedStyle(root).getPropertyValue(name).trim();
    }
    if (dialog) dialog.querySelector('[data-reset-charts]').disabled = !Object.keys(overrides).length;
  }
  function apply() {
    const {cover, backdrop, motion, expanded} = prefs;
    const animated = backdrop === 'magma';
    root.dataset.theme = prefs.palette === 'auto' ? sectionPalettes[section] : prefs.palette;
    root.dataset.cover = cover;
    root.dataset.mastKind = typeCovers.has(cover) ? 'type' : 'art';
    if (wordmarkArt[cover]) {
      root.dataset.markArt = '';
      root.style.setProperty('--mark-art', 'url("'+new URL(wordmarkArt[cover], document.baseURI).href+'")');
    } else {
      delete root.dataset.markArt;
      root.style.removeProperty('--mark-art');
    }
    root.dataset.backdrop = backdrop;
    root.dataset.stock = animated ? 'illustrated' : 'plain';
    root.dataset.mastSize = expanded ? 'full' : 'slim';
    setLight();
    applyInks();
    applyChartColours();
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.title = expanded ? 'Reduce masthead' : 'Enlarge masthead';
      toggle.setAttribute('aria-label', toggle.title);
    }
    if (!canvas) return;
    const play = animated && motion && !reducedMotion.matches && !document.hidden;
    canvas.hidden = !animated;
    if (effects) effects.set(backdrop, play);
    else if (play && !loading) {
      loading = import('./theme-motion.js?v=2eb4b06067').then(module => {
        effects = module.createBackdrop(canvas);
        apply();
      }).catch(() => { loading = undefined; });
    }
    if (dialog) {
      const form = controls();
      form.palette.value = prefs.palette;
      form.backdrop.value = backdrop;
      form.cover.value = cover;
      form.motion.checked = animated && motion && !reducedMotion.matches;
      form.motion.disabled = !animated || reducedMotion.matches;
      dialog.querySelector('.motion-status').textContent = !animated ? 'Still background' : reducedMotion.matches ? 'Reduced motion is on' : '';
    }
  }
  function save() { store(); apply(); }
  const page = new URL(location.href);
  const params = page.searchParams;
  // ?preview shows a masthead and palette without saving them (used by masthead-lab.html), so a
  // comparison page never changes the reader's own choices.
  const previewOnly = params.has('preview');
  if (previewOnly) {
    if (known(covers, params.get('mast'))) prefs.cover = params.get('mast');
    if (known(palettes, params.get('palette'))) prefs.palette = params.get('palette');
    if (params.get('size') === 'full') prefs.expanded = true;
    prefs.backdrop = 'paper';
  } else if (['backdrop','masthead','theme','palette'].some(key => params.has(key))) {
    const oldTheme = params.get('theme');
    if (oldTheme) {
      prefs.palette = 'cedent';
      prefs.backdrop = oldTheme === 'magma' ? 'magma' : 'paper';
      prefs.cover = oldTheme === 'matchbox' ? 'fire' : houseCover;
    }
    if (known(palettes, params.get('palette'))) prefs.palette = params.get('palette');
    if (params.has('backdrop')) prefs.backdrop = params.get('backdrop') === 'magma' ? 'magma' : 'paper';
    if (params.has('masthead')) {
      const mast = params.get('masthead');
      prefs.cover = typeCovers.has(mast) ? mast : ['fire','matchbox'].includes(mast) ? 'fire' : 'cedent';
    }
    store();
    for (const key of ['backdrop','masthead','theme','palette']) params.delete(key);
    history.replaceState(history.state, '', page);
  }
  document.addEventListener('oddly-section', event => {
    if (known(sectionPalettes, event.detail) && event.detail !== section) {
      section = event.detail;
      apply();
    }
  });
  apply();

  function preview(on) {
    root.classList.toggle('preview-backdrop', on);
    const button = dialog.querySelector('.scene-preview');
    button.textContent = on ? 'Back to settings' : 'View backdrop';
    button.setAttribute('aria-pressed', String(on));
  }
  function rangeControl(name) {
    const [title,min,max] = ranges[name];
    const id = name === 'brightness' ? 'oe-brightness' : 'oe-'+name;
    return '<div class="appearance-range"><label for="'+id+'">'+title+'</label><output for="'+id+'"></output>'+
      '<input id="'+id+'" name="'+name+'" type="range" min="'+min+'" max="'+max+'" step="5">'+
      '<button type="button" data-reset="'+name+'" aria-label="Reset '+title.toLowerCase()+'">Reset</button></div>';
  }
  const options = list => Object.entries(list).map(([id, value]) =>
    '<option value="'+id+'">'+(Array.isArray(value) ? value[0] : value)+'</option>').join('');
  function buildPicker() {
    dialog = document.createElement('dialog');
    dialog.id = 'theme-picker';
    dialog.setAttribute('aria-labelledby','theme-heading');
    const chartInputs = Object.entries(chartRoles).map(([role,label]) =>
      '<label class="ink-field">'+label+'<input type="color" data-chart="'+role+'"></label>'
    ).join('');
    dialog.innerHTML = '<div class="theme-title"><h2 id="theme-heading">Appearance</h2><button type="button" class="scene-preview" aria-pressed="false">View backdrop</button><button type="button" class="theme-done" autofocus>Done</button></div>'+
      '<form><label class="palette-choice">Reading palette<select name="palette">'+options(palettes)+'</select></label>'+
      '<details class="appearance-group"><summary>Backdrop</summary>'+
      '<label class="cover-choice">Paper or motion<select name="backdrop">'+options(backdrops)+'</select></label>'+
      '<footer><label><input type="checkbox" name="motion"> Animate background</label><small class="motion-status"></small></footer>'+
      rangeControl('brightness')+'</details>'+
      '<details class="appearance-group"><summary>Masthead</summary><div class="masthead-settings">'+
      '<div class="mast-sample" aria-hidden="true"><span></span><span class="type-mark"><span class="tm-a">Oddly</span> <span class="tm-b">Enough</span></span></div>'+
      '<label class="cover-choice">Style<select name="cover">'+options(covers)+'</select></label>'+
      '</div>'+
      rangeControl('mastLight')+rangeControl('fade')+'</details>'+
      '<details class="appearance-group"><summary>Text colours</summary><p>Choose an ink for the whole site or one section.</p>'+
      '<label class="ink-field">Apply to<select name="scope">'+options(scopes)+'</select></label>'+
      '<label class="ink-field">Text<select name="role">'+options(roles)+'</select></label>'+
      '<label class="ink-field">Colour<span><output class="ink-value"></output> <input type="color" name="ink"></span></label>'+
      '<button type="button" data-clear-ink>Use inherited colour</button></details>'+
      '<details class="appearance-group" id="chart-settings"><summary>Chart colours</summary>'+
      '<div class="chart-sample" aria-hidden="true"><svg viewBox="0 0 160 36"><path class="sample-grid" d="M0 10h160M0 25h160"/><path class="sample-first" d="M0 25h48v-12h68V7h44"/><path class="sample-second" d="M0 9h76v11h84"/></svg><span>Figures</span></div>'+
      chartInputs+'<button type="button" data-reset-charts>Restore theme chart colours</button></details></form>';
    document.body.append(dialog);
    const form = dialog.querySelector('form');
    form.querySelector('[data-reset-charts]').onclick = () => {
      delete prefs.charts.cedent; applyChartColours(); store();
    };
    function changeInk(value) {
      const palette = prefs.inks.cedent ||= {};
      const colours = palette[form.elements.scope.value] ||= {};
      const role = form.elements.role.value;
      if (value) colours[role] = value; else delete colours[role];
      applyInks();
    }
    form.oninput = ({target}) => {
      if (known(ranges,target.name)) { prefs[target.name] = level(target.name,target.valueAsNumber); setLight(); }
      if (target.name === 'ink') changeInk(target.value);
      if (known(chartRoles,target.dataset.chart) && hex(target.value)) {
        (prefs.charts.cedent ||= {})[target.dataset.chart] = target.value;
        applyChartColours();
      }
    };
    form.onchange = ({target}) => {
      switch (target.name) {
        case 'scope': case 'role': applyInks(); return;
        case 'backdrop': if (known(backdrops,target.value)) prefs.backdrop = target.value; break;
        case 'palette': if (known(palettes,target.value)) prefs.palette = target.value; break;
        case 'cover': if (known(covers,target.value)) prefs.cover = target.value; break;
        case 'motion': prefs.motion = target.checked; break;
        case 'ink': changeInk(target.value); break;
        default: if (known(ranges,target.name)) prefs[target.name] = level(target.name,target.valueAsNumber);
      }
      save();
    };
    for (const button of form.querySelectorAll('[data-reset]')) {
      button.onclick = () => { const name = button.dataset.reset; prefs[name] = ranges[name][3]; save(); };
    }
    form.querySelector('[data-clear-ink]').onclick = () => { changeInk(null); store(); };
    dialog.querySelector('.scene-preview').onclick = () => preview(!root.classList.contains('preview-backdrop'));
    dialog.querySelector('.theme-done').onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const b = dialog.getBoundingClientRect();
      if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => { preview(false); opener?.focus({preventScroll:true}); });
  }
  document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('theme-backdrop');
    toggle = document.querySelector('.mast-toggle');
    if (toggle) {
      toggle.hidden = false;
      toggle.onclick = () => { prefs.expanded = !prefs.expanded; save(); };
    }
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-open-chart-settings]');
      if (!button) return;
      opener = button;
      if (!dialog) buildPicker();
      const settings = dialog.querySelector('#chart-settings');
      settings.open = true;
      apply(); dialog.showModal(); settings.querySelector('summary').focus();
    });
    for (const button of document.querySelectorAll('[data-open-themes]')) {
      button.hidden = false;
      button.addEventListener('click', () => {
        opener = button;
        if (!dialog) buildPicker();
        apply(); dialog.showModal();
      });
    }
    apply();
    reducedMotion.addEventListener('change', apply);
    document.addEventListener('visibilitychange', apply);
    window.addEventListener('storage', event => {
      if (!previewOnly && (event.key === key || event.key === null)) { prefs = read(); apply(); }
    });
  }, {once:true});
})();
