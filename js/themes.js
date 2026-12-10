// Apply saved appearance before the first paint. Backdrops and mastheads have separate catalogues.
(() => {
  'use strict';
  const themes = {
    cedent: ['Cedent Paper', 'Navy ink on warm stock', '#f7f0df'],
    'cedent-inverse': ['Cedent Navy', 'Warm paper ink on navy', '#172640'],
    matchbox: ['Matchbox Soot', 'Soot brown and faded red', '#302825'],
    slate: ['Warm Charcoal', 'Ivory on graphite', '#292726'],
    midnight: ['Midnight Blue', 'Parchment and copper', '#1c2b38'],
    olive: ['Faded Olive', 'Grey olive and warm linen', '#343532'],
    paper: ['Soft Linen', 'Warm, low-glare paper', '#d8cdbb'],
    magma: ['Magma Bed', 'Slow basalt current', '#312321'],
    aurora: ['Ghost Aurora', 'Polar light curtains', '#192430'],
    observatory: ['Observatory', 'Vintage sci-fi', '#0b212b'],
    ripple: ['Tidepool', 'Coastal rock pool', '#153b39'],
    dusk: ['Afterglow', 'Desert colour drift', '#493447']
  };
  const covers = {
    paper:'Newsprint', slate:'Carbon', observatory:'Observatory', dusk:'Afterglow', ripple:'Tidepool',
    swirl:'Marbled Vinyl', wave:'Chromascope', fire:'Matchbox', spiral:'Hypnotic Spiral',
    magma:'Magma Bed', aurora:'Ghost Aurora', foil:'Peacock Foil', tram:'Last Tram to the Hadal Zone',
    organ:'The Weather Organ', moth:'The Moth That Ate the Broadcast', lunar:'Side B of the Moon'
  };
  // The keys are also the backdrops. Presets pair existing artwork with a reading palette.
  const presets = {
    cedent: {name:'Cedent', cover:'paper', ink:'#172640', brightness:100, mastLight:95, fade:10},
    'cedent-inverse': {name:'Cedent Inverse', cover:'slate', ink:'#f7f0df', brightness:100, mastLight:90, fade:20},
    slate: {name:'Charcoal Press', cover:'slate', ink:'#efe5d3', brightness:100, mastLight:100, fade:0},
    midnight: {name:'Blue Hour', cover:'observatory', ink:'#ede6d8', brightness:100, mastLight:85, fade:20},
    olive: {name:'Olive Cloth', cover:'moth', ink:'#e4e1d6', brightness:100, mastLight:75, fade:40},
    matchbox: {name:'Matchbox', cover:'fire', ink:'#f2debc', brightness:100, mastLight:85, fade:15},
    magma: {name:'Magma', cover:'magma', ink:'#f3dfce', brightness:70, mastLight:90, fade:15}
  };
  const chartRoles = {primary:'First series', secondary:'Second series', paper:'Chart paper', labels:'Labels', grid:'Gridlines'};
  const overprinted = new Set(['observatory','ripple','tram','organ','moth','lunar']);
  const moving = new Set(['magma','aurora','ripple','dusk']);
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
  const matchCover = theme => presets[theme]?.cover || (known(covers,theme) ? theme : 'slate');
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
    for (const theme of Object.keys(themes)) {
      for (const scope of Object.keys(scopes)) {
        for (const role of Object.keys(roles)) {
          const colour = saved?.[theme]?.[scope]?.[role];
          if (!hex(colour)) continue;
          inks[theme] ||= {};
          (inks[theme][scope] ||= {})[role] = colour;
        }
      }
    }
    return inks;
  }
  function read() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Storage may be disabled. */ }
    const theme = known(themes,saved?.theme) ? saved.theme : saved?.theme ? 'slate' : 'cedent';
    const retired = known(covers,saved?.theme) && !known(themes,saved.theme);
    // Before house themes, linked midnight and olive backdrops displayed the Carbon jacket.
    const legacyCarbon = saved && !saved.charts && saved.linked !== false && ['midnight','olive'].includes(theme);
    const cover = legacyCarbon ? 'slate' : retired && saved.linked !== false ? saved.theme :
      known(covers,saved?.cover) ? saved.cover : matchCover(theme);
    const charts = {};
    for (const id of Object.keys(themes)) {
      for (const role of Object.keys(chartRoles)) {
        const value = saved?.charts?.[id]?.[role];
        if (hex(value)) (charts[id] ||= {})[role] = value;
      }
    }
    return {theme, cover, charts, artwork:saved?.artwork !== false, colourComics:saved?.colourComics === true,
      linked:saved?.linked !== false && !retired && !legacyCarbon, motion:saved?.motion !== false,
      brightness:level('brightness',saved?.brightness), mastLight:level('mastLight',saved?.mastLight ?? (theme === 'cedent' ? presets.cedent.mastLight : 100)),
      fade:level('fade',saved?.fade ?? (theme === 'cedent' ? presets.cedent.fade : 0)), expanded:saved?.expanded === true,
      inks:readInks(saved?.inks)};
  }
  let prefs = read();
  let canvas, dialog, opener, effects, loading, toggle, inkStyle;
  const controls = () => dialog.querySelector('form').elements;
  const currentCover = () => prefs.linked ? matchCover(prefs.theme) : prefs.cover;
  function store() {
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
    const palette = prefs.inks[prefs.theme] || {};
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
    const overrides = prefs.charts[prefs.theme] || {};
    for (const role of Object.keys(chartRoles)) {
      const name = '--chart-'+role;
      if (overrides[role]) root.style.setProperty(name, overrides[role]);
      else root.style.removeProperty(name);
      if (dialog) dialog.querySelector('[data-chart="'+role+'"]').value = getComputedStyle(root).getPropertyValue(name).trim();
    }
    if (dialog) dialog.querySelector('[data-reset-charts]').disabled = !Object.keys(overrides).length;
  }
  function apply() {
    const {theme, linked, motion, expanded} = prefs;
    const cover = currentCover();
    root.dataset.theme = theme;
    root.dataset.artwork = prefs.artwork ? 'theme' : 'original';
    root.dataset.colourComics = String(prefs.artwork && prefs.colourComics);
    root.dataset.cover = cover;
    root.dataset.stock = moving.has(theme) || theme === 'observatory' ? 'illustrated' : 'plain';
    root.dataset.mastSize = expanded ? 'full' : 'slim';
    root.classList.toggle('has-jacket', cover !== 'observatory');
    root.classList.toggle('has-lettering', !overprinted.has(cover));
    document.querySelector('meta[name="theme-color"]').content = themes[theme][2];
    setLight();
    applyInks();
    applyChartColours();
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.title = expanded ? 'Reduce masthead' : 'Enlarge masthead';
      toggle.setAttribute('aria-label', toggle.title);
    }
    if (!canvas) return;
    const animated = moving.has(theme);
    const play = animated && motion && !reducedMotion.matches && !document.hidden;
    canvas.hidden = !animated;
    if (effects) effects.set(theme, play);
    else if (play && !loading) {
      loading = import('./theme-motion.js?v=2eb4b06067').then(module => {
        effects = module.createBackdrop(canvas);
        apply();
      }).catch(() => { loading = undefined; });
    }
    if (dialog) {
      const form = controls();
      for (const button of dialog.querySelectorAll('[data-preset]')) {
        const id = button.dataset.preset, preset = presets[id];
        const selected = theme === id && cover === preset.cover && prefs.brightness === preset.brightness &&
          prefs.mastLight === preset.mastLight && prefs.fade === preset.fade;
        button.setAttribute('aria-pressed', String(selected));
      }
      form.artwork.checked = prefs.artwork;
      form.colourComics.checked = prefs.colourComics;
      form.colourComics.disabled = !prefs.artwork;
      form.backdrop.value = theme;
      form.linked.checked = linked;
      form.cover.value = cover;
      form.motion.checked = animated && motion && !reducedMotion.matches;
      form.motion.disabled = !animated || reducedMotion.matches;
      dialog.querySelector('.motion-status').textContent = !animated ? 'Still background' : reducedMotion.matches ? 'Reduced motion is on' : '';
    }
  }
  function save() { store(); apply(); }
  function selectPreset(theme) {
    const {cover,brightness,mastLight,fade} = presets[theme];
    Object.assign(prefs, {theme, cover, linked:true, brightness, mastLight, fade});
  }
  const page = new URL(location.href);
  const requested = page.searchParams.get('backdrop'), jacket = page.searchParams.get('masthead');
  // Older gallery bookmarks now open their artwork as a masthead.
  if (known(themes,requested)) prefs.theme = requested;
  const selectedCover = known(covers,jacket) ? jacket : known(covers,requested) && !known(themes,requested) ? requested : null;
  if (selectedCover) { prefs.cover = selectedCover; prefs.linked = false; }
  const edition = page.searchParams.get('theme');
  if (known(presets,edition)) selectPreset(edition);
  if (known(themes,requested) || selectedCover || known(presets,edition)) {
    store();
    page.searchParams.delete('backdrop'); page.searchParams.delete('masthead'); page.searchParams.delete('theme');
    history.replaceState(history.state, '', page);
  }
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
    const swatches = Object.entries(themes).map(([id,[name,description,colour]]) => {
      const thumb = moving.has(id) ? 'art/theme-backdrops/'+id+'-preview.webp' :
        id === 'observatory' ? 'art/observatory/ring-sea-small.webp' : '';
      return '<label class="theme-option"><input type="radio" name="backdrop" value="'+id+'">'+
        (thumb ? '<img src="'+thumb+'" alt="" width="144" height="42">' : '<span class="ink-paper" style="background-color:'+colour+'"></span>')+
        '<span class="option-caption"><strong>'+name+'</strong><small>'+description+'</small></span></label>';
    }).join('');
    const editions = Object.entries(presets).map(([id,preset]) =>
      '<button type="button" data-preset="'+id+'" aria-pressed="false" style="--sample-paper:'+themes[id][2]+';--sample-ink:'+preset.ink+'">'+
      '<span class="preset-sample" aria-hidden="true">Aa</span><span>'+preset.name+'</span></button>'
    ).join('');
    const chartInputs = Object.entries(chartRoles).map(([role,label]) =>
      '<label class="ink-field">'+label+'<input type="color" data-chart="'+role+'"></label>'
    ).join('');
    dialog.innerHTML = '<div class="theme-title"><h2 id="theme-heading">Appearance</h2><button type="button" class="scene-preview" aria-pressed="false">View backdrop</button><button type="button" class="theme-done" autofocus>Done</button></div>'+
      '<form><fieldset class="preset-list"><legend>House themes</legend><div>'+editions+'</div></fieldset>'+
      '<details class="appearance-group edition-art-settings"><summary>Artwork</summary>'+
      '<label><input type="checkbox" name="artwork"> Match artwork to theme</label>'+
      '<label><input type="checkbox" name="colourComics"> Include full-colour comics</label></details>'+
      '<details class="appearance-group"><summary>Backdrop</summary><fieldset aria-label="Backdrop"><div class="theme-options">'+swatches+'</div></fieldset>'+
      '<footer><label><input type="checkbox" name="motion"> Animate background</label><small class="motion-status"></small></footer>'+
      rangeControl('brightness')+'</details>'+
      '<details class="appearance-group"><summary>Masthead</summary><div class="masthead-settings">'+
      '<div class="mast-sample" aria-hidden="true"><span></span></div>'+
      '<label class="cover-choice">Artwork<select name="cover">'+options(covers)+'</select></label>'+
      '<label><input type="checkbox" name="linked"> Match masthead to backdrop</label></div>'+
      rangeControl('mastLight')+rangeControl('fade')+'</details>'+
      '<details class="appearance-group"><summary>Text colours</summary><p>Choose colours for this backdrop.</p>'+
      '<label class="ink-field">Apply to<select name="scope">'+options(scopes)+'</select></label>'+
      '<label class="ink-field">Text<select name="role">'+options(roles)+'</select></label>'+
      '<label class="ink-field">Colour<span><output class="ink-value"></output> <input type="color" name="ink"></span></label>'+
      '<button type="button" data-clear-ink>Use inherited colour</button></details>'+
      '<details class="appearance-group" id="chart-settings"><summary>Chart colours</summary>'+
      '<div class="chart-sample" aria-hidden="true"><svg viewBox="0 0 160 36"><path class="sample-grid" d="M0 10h160M0 25h160"/><path class="sample-first" d="M0 25h48v-12h68V7h44"/><path class="sample-second" d="M0 9h76v11h84"/></svg><span>Figures</span></div>'+
      chartInputs+'<button type="button" data-reset-charts>Restore theme chart colours</button></details></form>';
    document.body.append(dialog);
    const form = dialog.querySelector('form');
    for (const button of form.querySelectorAll('[data-preset]')) {
      button.onclick = () => {
        selectPreset(button.dataset.preset);
        save();
      };
    }
    form.querySelector('[data-reset-charts]').onclick = () => {
      delete prefs.charts[prefs.theme]; applyChartColours(); store();
    };
    function changeInk(value) {
      const palette = prefs.inks[prefs.theme] ||= {};
      const colours = palette[form.elements.scope.value] ||= {};
      const role = form.elements.role.value;
      if (value) colours[role] = value; else delete colours[role];
      applyInks();
    }
    form.oninput = ({target}) => {
      if (known(ranges,target.name)) { prefs[target.name] = level(target.name,target.valueAsNumber); setLight(); }
      if (target.name === 'ink') changeInk(target.value);
      if (known(chartRoles,target.dataset.chart) && hex(target.value)) {
        (prefs.charts[prefs.theme] ||= {})[target.dataset.chart] = target.value;
        applyChartColours();
      }
    };
    form.onchange = ({target}) => {
      switch (target.name) {
        case 'scope': case 'role': applyInks(); return;
        case 'artwork': prefs.artwork = target.checked; break;
        case 'colourComics': prefs.colourComics = target.checked; break;
        case 'backdrop': prefs.theme = target.value; break;
        case 'cover': prefs.cover = target.value; prefs.linked = false; break;
        case 'linked': prefs.cover = currentCover(); prefs.linked = target.checked; break;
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
      if (event.key === key || event.key === null) { prefs = read(); apply(); }
    });
  }, {once:true});
})();
