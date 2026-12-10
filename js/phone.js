// Phone chrome: the More sheet behind the dock's last button. The layout itself is in mobile.css;
// on wider screens the More button stays hidden, so desktop never sees any of this.
(() => {
  'use strict';
  const sheet = document.getElementById('moreSheet');
  const more = document.querySelector('.dock-more');
  if (!sheet || !more || typeof sheet.showModal !== 'function') return;
  more.hidden = false;

  const open = () => { if (!sheet.open) sheet.showModal(); };
  const close = () => { if (sheet.open) sheet.close(); };
  more.addEventListener('click', open);
  sheet.querySelector('.more-close').addEventListener('click', close);
  // A tap on the dimmed page behind the sheet closes it.
  sheet.addEventListener('click', event => {
    if (event.target === sheet) close();
    else if (event.target.closest('a')) close();
  });
  sheet.querySelector('[data-more-surprise]').addEventListener('click', () => {
    close();
    document.getElementById('randomTop')?.click();
  });
  sheet.querySelector('[data-more-note]').addEventListener('click', () => {
    close();
    document.querySelector('.mast-actions .note-link')?.click();
  });
  // themes.js opens its picker from this button; close the sheet underneath first.
  sheet.querySelector('[data-open-themes]').addEventListener('click', close, true);

  // More lights up for the sections it holds.
  const mark = () => {
    const mode = document.body.dataset.mode;
    more.classList.toggle('dock-on', mode === 'prototypes' || mode === 'today');
    for (const link of sheet.querySelectorAll('a[href]')) {
      const here = location.hash.startsWith(link.getAttribute('href')) || (mode === 'today' && link.getAttribute('href') === '#today');
      if (here) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    }
  };
  new MutationObserver(mark).observe(document.body, {attributes: true, attributeFilter: ['data-mode']});
  window.addEventListener('hashchange', mark);
  mark();
})();
