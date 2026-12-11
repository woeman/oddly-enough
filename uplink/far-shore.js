import { esc } from './js/util.js';

const sections = ['signal', 'swap-orbit', 'drift'];

function picture(item, index) {
  const src = esc(item.src);
  const responsive = item.thumb
    ? `srcset="${esc(item.thumb)} 480w, ${src} ${item.width}w" sizes="(max-width: 640px) ${index === 0 ? '94vw' : '45vw'}, 295px"`
    : '';
  return `<a href="${src}" target="_blank" rel="noopener"><img src="${esc(item.thumb || item.src)}" ${responsive} alt="${esc(item.alt)}" width="${item.width}" height="${item.height}" loading="lazy" decoding="async"></a>`;
}

function entry(story) {
  return `<article><h2>${esc(story.title)}</h2><div class="far-pictures ${story.images.length > 1 ? 'sequence' : ''}">${story.images.map(picture).join('')}</div>
    <p>${esc(story.caption)}</p>${story.credit ? `<small>${esc(story.credit)}</small>` : ''}</article>`;
}

export function farShoreReader(feed, get) {
  const gallery = document.createElement('section');
  gallery.className = 'far-shore';
  gallery.hidden = true;
  feed.after(gallery);
  let collection, request = 0;

  return async function show(section) {
    const current = ++request;
    const active = section !== null;
    feed.hidden = active;
    gallery.hidden = !active;
    if (!active) return;
    document.title = 'Far Shore · Uplink · Oddly Enough';
    if (!gallery.firstChild) gallery.textContent = 'Loading Far Shore…';
    collection ||= get('far-shore.json', null);
    const data = await collection;
    if (current !== request) return;
    if (!data) {
      collection = null;
      gallery.innerHTML = '<a href="#uplink">← Uplink</a><p>Far Shore could not load.</p><button type="button">Try again</button>';
      gallery.querySelector('button').onclick = () => show(section);
      return;
    }

    const index = Math.max(0, sections.indexOf(section));
    const group = data.sections[index];
    const nav = data.sections.map((g, i) => `<a href="#uplink/far-shore/${sections[i]}" ${i === index ? 'aria-current="page"' : ''}>${esc(g.name)}</a>`).join('');
    gallery.innerHTML = `<header><a href="#uplink">← Uplink</a><h1 tabindex="-1">Far Shore</h1><nav aria-label="Far Shore collections">${nav}</nav></header>
      <div class="far-stories" aria-label="${esc(group.name)}">${group.stories.map(entry).join('')}</div>`;
    gallery.querySelector('h1').focus({preventScroll: true});
  };
}
