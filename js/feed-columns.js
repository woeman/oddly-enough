// Give neighbours the same art height by sharing the row in proportion to their
// intrinsic widths. The feed stays in DOM order and needs no image-load reflow.
(() => {
  const feed = document.getElementById("feed");
  if (!feed) return;
  const desktop = matchMedia("(min-width: 1100px)");
  const panorama = matchMedia("(min-width: 1960px)");

  function arrange() {
    if (!desktop.matches) return;
    const columns = panorama.matches ? 3 : 2;
    const posts = [...feed.querySelectorAll(":scope > .post")];
    const ratios = posts.map(post => {
      const image = post.querySelector(".comic-media img");
      const width = Number(image?.getAttribute("width"));
      const height = Number(image?.getAttribute("height"));
      return width > 0 && height > 0 ? width / height : 1.5;
    });
    for (let start = 0; start < posts.length;) {
      // A wide strip opening a row gets the whole measure. Mid-row, it can
      // share with its neighbours without pushing a tall empty lane above it.
      const count = ratios[start] >= 2 ? 1 : columns;
      const row = ratios.slice(start, start + count);
      const allPortrait = row.every(ratio => ratio < 1);
      const sum = row.reduce((total, ratio) => total + ratio, 0);
      // Keep a lone ordinary card at column width at the end of a filter.
      const available = sum + (count - row.length) * 1.5;
      row.forEach((ratio, i) => {
        const post = posts[start + i];
        post.classList.toggle("portrait-row", allPortrait);
        const style = post.style;
        style.setProperty("--art-ratio", ratio);
        style.setProperty("--share", ratio / available);
        style.setProperty("--gutters", count - 1);
      });
      start += row.length;
    }
  }
  new MutationObserver(arrange).observe(feed, {childList: true});
  desktop.addEventListener("change", arrange);
  panorama.addEventListener("change", arrange);
  arrange();
})();
