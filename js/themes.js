// Set the saved palette before the first paint. Only moving backgrounds load the renderer.
(() => {
  'use strict';
  const themes = {
    paper: ['Newsprint', 'Warm paper', '#e9e5dc'],
    slate: ['Carbon', 'Soft charcoal', '#222429'],
    observatory: ['Observatory', 'Vintage sci-fi', '#0b212b'],
    dusk: ['Afterglow', 'Slow colour drift', '#543850'],
    ripple: ['Tidepool', 'Water ripples', '#11434c'],
    swirl: ['Marbled Vinyl', 'Psychedelic swirls', '#46213f'],
    wave: ['Chromascope', 'Chromatic waves', '#192b50'],
    fire: ['Matchbox', 'Slow flames', '#321922']
  };
  const moving = new Set(['dusk', 'ripple', 'swirl', 'wave', 'fire']);
  const preferenceKey = 'oddly-enough-background-v1';
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function read() {
    try { return JSON.parse(localStorage.getItem(preferenceKey)) || {}; }
    catch { return {}; }
  }
  function choose(value) {
    return Object.hasOwn(themes, value) ? value : 'paper';
  }
  let preferences = read();
  let theme = choose(preferences.theme);
  let motion = preferences.motion !== false;
  let canvas, dialog, toggle, status, opener, effects;
  let loading;
  function palette() {
    root.dataset.theme = theme;
    root.classList.toggle('has-jacket', theme !== 'observatory');
    root.classList.toggle('has-lettering', theme !== 'observatory' && theme !== 'ripple');
    document.querySelector('meta[name="theme-color"]').content = themes[theme][2];
  }
  palette();
  function save() {
    try { localStorage.setItem(preferenceKey, JSON.stringify({theme, motion})); }
    catch { /* Retain this session's choice when storage is unavailable. */ }
  }
  function sync() {
    palette();
    if (!canvas) return;
    const animated = moving.has(theme);
    const play = animated && motion && !reducedMotion.matches && !document.hidden;
    canvas.hidden = !animated;
    if (effects) effects.set(theme, play);
    else if (animated && !loading) {
      loading = import('./theme-motion.js?v=29').then(module => {
        effects = module.createBackdrop(canvas);
        sync();
      }).catch(() => { loading = undefined; });
    }
    if (dialog) {
      dialog.querySelector('input[value="'+theme+'"]').checked = true;
      toggle.checked = animated && motion && !reducedMotion.matches;
      toggle.disabled = !animated || reducedMotion.matches;
      status.textContent = !animated ? 'Still background' : reducedMotion.matches ? 'Reduced motion is on' : '';
    }
  }
  function buildPicker() {
    dialog = document.createElement('dialog');
    dialog.id = 'theme-picker';
    dialog.setAttribute('aria-labelledby', 'theme-heading');
    const options = Object.entries(themes).map(([id, [name, description]]) => {
      const thumb = id === 'observatory' ? 'art/observatory/ring-sea-small.webp' : 'art/theme-headers/'+id+'-small.webp';
      return '<label class="theme-option"><input type="radio" name="oe-theme" value="'+id+'"><img src="'+thumb+'" alt="" width="144" height="44"><span class="option-caption"><strong>'+name+'</strong><small>'+description+'</small></span></label>';
    }).join('');
    dialog.innerHTML = '<div class="theme-title"><h2 id="theme-heading">Appearance</h2><button type="button" class="theme-done" autofocus>Done</button></div><fieldset><legend class="sr-only">Background and header</legend><div class="theme-options">'+options+'</div></fieldset><footer><label><input type="checkbox"> Animate background</label><small></small></footer>';
    document.body.append(dialog);
    toggle = dialog.querySelector('footer input');
    status = dialog.querySelector('footer small');
    dialog.querySelector('fieldset').addEventListener('change', event => {
      theme = choose(event.target.value);
      save(); sync();
    });
    toggle.addEventListener('change', () => { motion = toggle.checked; save(); sync(); });
    dialog.querySelector('.theme-done').onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const b = dialog.getBoundingClientRect();
      if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => { opener?.focus({preventScroll:true}); });
  }
  function init() {
    canvas = document.getElementById('theme-backdrop');
    for (const button of document.querySelectorAll('[data-open-themes]')) {
      button.hidden = false;
      button.addEventListener('click', () => {
        opener = button;
        if (!dialog) buildPicker();
        sync(); dialog.showModal();
      });
    }
    sync();
    reducedMotion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('storage', event => {
      if (event.key !== preferenceKey && event.key !== null) return;
      preferences = read(); theme = choose(preferences.theme); motion = preferences.motion !== false;
      sync();
    });
  }
  document.addEventListener('DOMContentLoaded', init, {once:true});
})();
