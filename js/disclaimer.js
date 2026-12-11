// The AI disclaimer: a short rotating notice once per visit (sessionStorage, with a cookie fallback),
// and the full note always reachable from the "AI disclaimer" link. Ported from the Dismal Literary Archive.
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

  // Each visit opens with a slim notice carrying one short line from data/ai-lines.json, picked by
  // js/ai-line.js and different from last visit's. The full note stays one tap away, here and in the
  // masthead. The plain line below shows if the lines can't be loaded.
  function linesFor(hash) {
    if (hash.startsWith('#comics')) return 'comics site';
    if (hash.startsWith('#uplink')) return 'uplink site';
    if (hash.startsWith('#news/cedent')) return 'cedent site';
    return 'site';
  }

  function showBanner() {
    const banner = document.createElement('aside');
    banner.className = 'note-banner';
    banner.setAttribute('aria-label', 'AI disclaimer');
    const line = document.createElement('p');
    const text = document.createElement('span');
    text.dataset.aiLine = linesFor(location.hash);
    text.textContent = 'Everything here was made with AI, read aloud under supervision.';
    const more = document.createElement('a');
    more.href = link.getAttribute('href');
    more.textContent = 'Read the AI disclaimer';
    line.append(text, ' ', more);
    const ok = document.createElement('button');
    ok.type = 'button';
    ok.textContent = 'OK';
    ok.setAttribute('aria-label', 'Dismiss the AI disclaimer notice');
    banner.append(line, ok);
    more.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      banner.remove();
      showNote().catch(() => location.assign(link.href));
    });
    ok.addEventListener('click', () => { rememberDismissal(); banner.remove(); });
    document.body.append(banner);
    window.aiLine?.apply(banner);
  }

  if (!wasDismissed()) showBanner();
})();
