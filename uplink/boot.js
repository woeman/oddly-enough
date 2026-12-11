// Uplink inside Oddly Enough: Intergram's business feed (js/ copied from woeman/intergram),
// started only when the UPLINK mode first opens. Data lives in data/uplink/.
import { farShoreReader } from './far-shore.js?v=35bed31483';
import { setAccounts } from './js/ui.js';
import { setMediaBase, url } from './js/media.js';
import { initTalk } from './js/talk.js';
import { initUplink, showUplink, stopUplink } from './js/uplink.js?v=1efa84a7a6';

// Pictures are served from Intergram's own published media folder on the same GitHub Pages site.
// If they are later committed here under uplink/media/, change this one line to 'uplink/media/'.
const MEDIA_BASE = '../intergram/media/';
const close = '<button class="icon-btn" data-close aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
const IDENTITY = `<dialog id="identity" class="sheet paper" aria-labelledby="identity-title">
  <header class="sheet-head"><h2 id="identity-title">Your name</h2>${close}</header>
  <form><p>This is what the locals will call you in the comments. It's only saved on this device.</p>
    <label class="field"><span>Handle</span><span class="at-input"><b aria-hidden="true">@</b><input name="handle" maxlength="22" autocomplete="off" autocapitalize="none" spellcheck="false" required></span></label>
    <small class="fine">Letters, numbers, dots and underscores.</small><p class="err" role="alert"></p>
    <fieldset><legend>Badge colour</legend><div class="hues"></div></fieldset>
    <button class="text-btn" type="submit">Save</button></form></dialog>`;

async function get(file, fallback) {
  try { const r = await fetch('./data/uplink/' + file + '?v=d37a0453b8'); // stamp:uplink-data
    if (!r.ok) throw new Error(file); return await r.json(); }
  catch (error) { console.warn('Uplink data', file, error); return fallback; }
}

export async function boot(view) {
  const host = view.parentElement;
  host.insertAdjacentHTML('beforeend', IDENTITY);
  for (const dlg of host.querySelectorAll('dialog#identity')) {
    dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }
  setMediaBase(MEDIA_BASE);
  const [signal, replies, uplink] = await Promise.all([
    get('posts.json', { posts: [], accounts: {} }),
    get('replies.json', { voices: {}, topics: [], awards: [] }),
    get('uplink.json', { profiles: {}, posts: [], news: [] }),
  ]);
  if (!uplink.posts.length) throw new Error('Uplink feed is empty');
  setAccounts(signal.accounts);
  initTalk(replies);
  // A borrowed Signal picture opens full size; the Signal post viewer lives in Intergram.
  initUplink(uplink, signal.posts, signal.accounts, post => {
    const item = post.items?.find(i => i.src);
    if (item) window.open(url(item.src), '_blank', 'noopener');
  });
  const showFarShore = farShoreReader(view, get);
  window.OddlyUplink = {
    show(rest) {
      if (rest[0] === 'far-shore') {
        stopUplink();
        return showFarShore(rest[1] || 'signal');
      }
      showFarShore(null);
      showUplink(rest);
    },
    stop() { showFarShore(null); stopUplink(); }
  };
}
