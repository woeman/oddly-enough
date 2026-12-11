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

// Fewer words by default on phones: each view shows its gist, and one button opens the rest.
// mobile.css hides the extras while the view has no data-phone-more="open".
(() => {
  'use strict';
  const phone = matchMedia('(max-width: 700px)');
  const spots = [
    // [view, which sub-view (or null), where the button goes, its label]
    ['#newsView', 'dashboard', '.desk-figures', 'Charts, glossary and the archive', '.desk-figures'],
    ['#newsView', 'frameworks', '.lens-reading', 'Read the full take', '.lens-stage'],
  ];
  const open = new Set();
  function place() {
    for (const [selector, sub, anchor, label, reveal] of spots) {
      const view = document.querySelector(selector);
      if (!view || (sub && view.dataset.newsView !== sub)) continue;
      const key = selector + sub;
      if (open.has(key)) view.dataset.phoneMore = 'open'; else delete view.dataset.phoneMore;
      const spot = view.querySelector(anchor);
      if (!spot || !phone.matches) { view.querySelector('.phone-more')?.remove(); continue; }
      let button = view.querySelector('.phone-more');
      if (button && button.previousElementSibling === spot) { button.setAttribute('aria-expanded', String(open.has(key))); continue; }
      button?.remove();
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'phone-more';
      button.innerHTML = '<span></span><i aria-hidden="true"></i>';
      button.querySelector('span').textContent = label;
      button.setAttribute('aria-expanded', String(open.has(key)));
      button.addEventListener('click', () => {
        const opening = !open.has(key);
        opening ? open.add(key) : open.delete(key);
        place();
        // Start the reader at the top of what just appeared.
        const target = view.querySelector(opening ? reveal : anchor);
        if (target) scrollTo({top: target.getBoundingClientRect().top + scrollY - 90, behavior: 'auto'});
      });
      spot.after(button);
    }
  }
  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; place(); }); } };
  const news = document.getElementById('newsView');
  if (news) new MutationObserver(later).observe(news, {childList: true, subtree: true});
  phone.addEventListener('change', later);
  later();
})();
