// The AI disclaimer: shown once per visit (sessionStorage, with a cookie fallback), always
// reachable from the "AI disclaimer" link. Ported from the Dismal Literary Archive.
(() => {
  const key = 'oddly-enough-disclaimer-seen';
  const cookie = key + '=1';

  function wasDismissed() {
    try {
      if (sessionStorage.getItem(key)) return true;
    } catch { /* Storage can be disabled even on an ordinary page load. */ }
    try {
      return document.cookie.split('; ').includes(cookie);
    } catch {
      return false;
    }
  }

  function rememberDismissal() {
    try {
      sessionStorage.setItem(key, '1');
    } catch {
      try {
        const path = new URL('.', location.href).pathname;
        document.cookie = cookie + '; Path=' + path + '; SameSite=Lax';
      } catch { /* Dismissal still works when the browser disallows persistence. */ }
    }
  }

  // The plate is served from the Dismal Literary Archive on the same site. If a data-fallback is
  // given (for example after the picture is committed here), a failed load switches to it.
  function plateFallback(root) {
    for (const img of root.querySelectorAll('img.note-plate[data-fallback]')) {
      const swap = () => { if (img.src !== new URL(img.dataset.fallback, location.href).href) img.src = img.dataset.fallback; };
      img.addEventListener('error', swap, {once: true});
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) swap();
    }
  }

  const pageAccept = document.querySelector('.note-page .note-accept');
  if (pageAccept) {
    plateFallback(document);
    pageAccept.addEventListener('click', rememberDismissal);
    return;
  }

  const link = document.querySelector('a.note-link');
  if (!link || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  let pending;

  async function createDialog() {
    const response = await fetch(link.href);
    if (!response.ok) throw new Error('Could not load the AI disclaimer');
    const source = new DOMParser().parseFromString(await response.text(), 'text/html');
    const article = document.importNode(source.querySelector('.proprietor-note'), true);
    const dialog = document.createElement('dialog');
    dialog.className = 'proprietor-dialog';
    dialog.setAttribute('aria-labelledby', 'note-title');
    const accept = article.querySelector('.note-accept');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = accept.className;
    button.textContent = accept.textContent;
    button.addEventListener('click', () => dialog.close());
    accept.replaceWith(button);
    // The dialog greets visitors with a two-line version; the full statement is one tap away.
    const short = article.querySelector('.note-short');
    const full = article.querySelector('.note-full');
    if (short && full) {
      short.hidden = false;
      full.hidden = true;
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'note-more';
      more.textContent = 'Read the full statement';
      more.addEventListener('click', () => {
        short.hidden = true;
        full.hidden = false;
        more.remove();
      });
      short.after(more);
    }
    dialog.append(article);
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', rememberDismissal);
    document.body.append(dialog);
    plateFallback(dialog);
    return dialog;
  }

  async function showNote() {
    pending ??= createDialog().catch(error => {
      pending = null;
      throw error;
    });
    const dialog = await pending;
    if (!dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector('#note-title').focus({preventScroll: true});
    }
  }

  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    showNote().catch(() => location.assign(link.href));
  });

  // A shared link to a particular page should open on that page, so a deep link gets a slim notice
  // instead of the full dialog. The front page and Comics still show the dialog once per visit.
  function showBanner() {
    const banner = document.createElement('aside');
    banner.className = 'note-banner';
    banner.setAttribute('aria-label', 'AI disclaimer');
    banner.innerHTML = '<p>Everything here was made by machines, read aloud under supervision. <a href="' + link.getAttribute('href') + '">Read the AI disclaimer</a></p><button type="button" aria-label="Dismiss the AI disclaimer notice">OK</button>';
    banner.querySelector('a').addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      banner.remove();
      showNote().catch(() => location.assign(link.href));
    });
    banner.querySelector('button').addEventListener('click', () => { rememberDismissal(); banner.remove(); });
    document.body.append(banner);
  }

  const deepLink = !['', '#', '#comics', '#today'].includes(location.hash);
  if (!wasDismissed()) {
    if (deepLink) showBanner();
    else showNote().catch(() => { /* The permanent link remains available. */ });
  }
})();
