// Comics feed · desktop columns. On wide screens style.css lays the feed out as two or three
// columns; this script turns those columns into a masonry by giving each card a row span that
// matches its real height, so portrait ads, square photos and landscape strips pack together
// without gaps. Reading order stays the document order (left to right, then down), so keyboard
// and screen-reader order is unchanged. Very wide strips span every column.
(() => {
  const feed = document.getElementById("feed");
  if (!feed || !("ResizeObserver" in window)) return;
  const wide = matchMedia("(min-width: 1100px)");
  const WIDE_STRIP = 2; // aspect ratio at or above which a strip spans the full width

  let rowUnit = 4, gap = 28;
  function readGrid() {
    const style = getComputedStyle(feed);
    rowUnit = parseFloat(style.gridAutoRows) || 4;
    gap = parseFloat(style.getPropertyValue("--feed-gap")) || 28;
  }

  function size(post) {
    if (!feed.classList.contains("is-masonry")) return;
    const height = post.getBoundingClientRect().height;
    post.style.gridRowEnd = "span " + Math.max(1, Math.ceil((height + gap) / rowUnit));
  }

  const observer = new ResizeObserver(entries => { for (const entry of entries) size(entry.target); });

  function markWide(post) {
    const img = post.querySelector(".comic-media img.artwork");
    const w = Number(img?.getAttribute("width")), h = Number(img?.getAttribute("height"));
    post.classList.toggle("is-wide", w > 0 && h > 0 && w / h >= WIDE_STRIP);
  }

  function arrange() {
    observer.disconnect();
    const on = wide.matches;
    feed.classList.toggle("is-masonry", on);
    const posts = feed.querySelectorAll(":scope > .post");
    if (!on) {
      for (const post of posts) post.style.gridRowEnd = "";
      return;
    }
    readGrid();
    for (const post of posts) { markWide(post); size(post); observer.observe(post); }
  }

  // app.js re-renders the feed with innerHTML on every filter and shuffle.
  new MutationObserver(arrange).observe(feed, {childList: true});
  wide.addEventListener?.("change", arrange);
  arrange();
})();
