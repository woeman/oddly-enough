// Read the saved edition before the first paint, including preferences from the original picker.
(() => {
  'use strict';
  const themes = {
    paper: ['Newsprint', 'Aged ivory stock', '#e6d8bb'],
    slate: ['Carbon', 'Soft charcoal', '#222429'],
    observatory: ['Observatory', 'Vintage sci-fi', '#0b212b'],
    dusk: ['Afterglow', 'Desert colour drift', '#493447'],
    ripple: ['Tidepool', 'Coastal rock pool', '#153b39'],
    swirl: ['Marbled Vinyl', 'Liquid light show', '#3b1935'],
    wave: ['Chromascope', 'Spectral ribbons', '#1b2144'],
    fire: ['Matchbox', 'Woodcut flames', '#341a13'],
    spiral: ['Hypnotic Spiral', 'Turning optical print', '#281c25'],
    magma: ['Magma Bed', 'Slow basalt current', '#312321'],
    aurora: ['Ghost Aurora', 'Polar light curtains', '#192430'],
    foil: ['Peacock Foil', 'Iridescent featherwork', '#1a2e30'],
    tram: ['Last Tram to the Hadal Zone', 'Light in the deep', '#10292c'],
    organ: ['The Weather Organ', 'Rain, pipes and salt', '#392c38'],
    moth: ['The Moth That Ate the Broadcast', 'Wings and phosphor', '#282525'],
    lunar: ['Side B of the Moon', 'Stylus and lunar dust', '#292735']
  };
  const illustrated = new Set(['tram', 'organ', 'moth', 'lunar']);
  const moving = new Set(['dusk', 'ripple', 'swirl', 'wave', 'fire', 'spiral', 'magma', 'aurora', 'foil', ...illustrated]);
  const key = 'oddly-enough-background-v1';
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const valid = value => typeof value === 'string' && Object.hasOwn(themes, value);
  function brightness(value) {
    return Number.isFinite(value) ? Math.min(140, Math.max(25, Math.round(value / 5) * 5)) : 100;
  }
  function read() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Private browsing. */ }
    const theme = valid(saved?.theme) ? saved.theme : 'paper';
    return {theme, cover:valid(saved?.cover) ? saved.cover : theme,
      linked:saved?.linked !== false, motion:saved?.motion !== false, brightness:brightness(saved?.brightness)};
  }
  let prefs = read();
  let canvas, dialog, opener, effects, loading;
  function setLight() {
    const level = prefs.brightness;
    root.style.setProperty('--backdrop-filter', level === 100 ? 'none' : 'brightness('+level+'%)');
    if (!dialog) return;
    const slider = dialog.querySelector('#oe-brightness');
    slider.value = level;
    slider.setAttribute('aria-valuetext', level+' percent');
    dialog.querySelector('output[for="oe-brightness"]').value = level+'%';
    dialog.querySelector('.reset-light').disabled = level === 100;
  }
  function apply() {
    const {theme, linked, motion} = prefs;
    const cover = linked ? theme : prefs.cover;
    root.dataset.theme = theme;
    root.dataset.cover = cover;
    setLight();
    root.classList.toggle('has-jacket', cover !== 'observatory');
    root.classList.toggle('has-lettering', cover !== 'observatory' && cover !== 'ripple' && !illustrated.has(cover));
    document.querySelector('meta[name="theme-color"]').content = themes[theme][2];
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
      const controls = dialog.querySelector('form').elements;
      dialog.querySelector('.scene-preview').hidden = !illustrated.has(theme);
      if (!illustrated.has(theme)) preview(false);
      controls.backdrop.value = theme;
      controls.linked.checked = linked;
      controls.cover.value = cover;
      controls.cover.disabled = linked;
      controls.cover.closest('label').hidden = linked;
      controls.motion.checked = animated && motion && !reducedMotion.matches;
      controls.motion.disabled = !animated || reducedMotion.matches;
      dialog.querySelector('.motion-status').textContent = !animated ? 'Still background' : reducedMotion.matches ? 'Reduced motion is on' : '';
    }
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch { /* Keep the in-memory choice. */ }
    apply();
  }
  // A gallery link changes only the backdrop. Keep the reader's light and motion settings.
  const page = new URL(location.href);
  const requested = page.searchParams.get('backdrop');
  if (illustrated.has(requested)) {
    prefs.theme = requested;
    save();
    page.searchParams.delete('backdrop');
    history.replaceState(history.state, '', page);
  } else {
    apply();
  }
  function preview(on) {
    root.classList.toggle('preview-backdrop', on);
    const button = dialog.querySelector('.scene-preview');
    button.textContent = on ? 'Back to themes' : 'View backdrop';
    button.setAttribute('aria-pressed', String(on));
  }
  function buildPicker() {
    dialog = document.createElement('dialog');
    dialog.id = 'theme-picker';
    dialog.setAttribute('aria-labelledby', 'theme-heading');
    const entries = Object.entries(themes);
    const options = entries.map(([id, [name, description]]) => {
      const thumb = moving.has(id) ? 'art/theme-backdrops/'+id+'-preview.webp' :
        id === 'observatory' ? 'art/observatory/ring-sea-small.webp' : 'art/theme-headers/'+id+'-small.webp';
      return '<label class="theme-option"><input type="radio" name="backdrop" value="'+id+'"><img src="'+thumb+'" alt="" width="144" height="44"><span class="option-caption"><strong>'+name+'</strong><small>'+description+'</small></span></label>';
    }).join('');
    const covers = entries.map(([id, [name]]) => '<option value="'+id+'">'+name+'</option>').join('');
    dialog.innerHTML = '<div class="theme-title"><h2 id="theme-heading">Appearance</h2><button type="button" class="scene-preview" aria-pressed="false">View backdrop</button><button type="button" class="theme-done" autofocus>Done</button></div>'+
      '<form>'+
      '<div class="masthead-settings"><label><input type="checkbox" name="linked"> Match masthead to backdrop</label>'+
      '<label class="cover-choice">Masthead<select name="cover">'+covers+'</select></label></div>'+
      '<div class="backdrop-light"><label for="oe-brightness">Backdrop brightness</label><output for="oe-brightness" aria-hidden="true"></output>'+
      '<div class="light-track"><span class="light-sample" aria-hidden="true"></span>'+
      '<input id="oe-brightness" name="brightness" type="range" min="25" max="140" step="5" value="100"></div>'+
      '<button type="button" class="reset-light" aria-label="Reset backdrop brightness">Reset</button></div>'+
      '<fieldset><legend>Backdrop</legend><div class="theme-options">'+options+'</div></fieldset>'+
      '<footer><label><input type="checkbox" name="motion"> Animate background</label><small class="motion-status"></small></footer></form>';
    document.body.append(dialog);
    dialog.querySelector('#oe-brightness').oninput = event => {
      prefs.brightness = brightness(event.target.valueAsNumber);
      setLight();
    };
    dialog.querySelector('.reset-light').onclick = () => { prefs.brightness = 100; save(); };
    dialog.querySelector('form').onchange = event => {
      const input = event.target;
      if (input.name === 'backdrop') prefs.theme = input.value;
      if (input.name === 'cover') prefs.cover = input.value;
      if (input.name === 'linked') {
        if (!input.checked) prefs.cover = prefs.theme;
        prefs.linked = input.checked;
      }
      if (input.name === 'motion') prefs.motion = input.checked;
      if (input.name === 'brightness') prefs.brightness = brightness(input.valueAsNumber);
      save();
    };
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
