// Art slots: places in the layout that are ready for a picture.
// Each slot is an element with data-art-slot="<id>", data-art-size="<w>x<h>" and data-art-brief.
// Drop a picture at art/slots/<id>.webp and the slot shows it; until then the slot takes no room.
// Open the app with ?artslots (or run localStorage.setItem("oddly-art-slots", "1")) to outline
// every slot with its id, size and brief. The full list is in editorial/art-slots.md.
(() => {
  const ROOT = new URL("art/slots/", document.baseURI);
  const showMarks = /[?&]artslots\b/.test(location.search) || (() => { try { return localStorage.getItem("oddly-art-slots") === "1"; } catch { return false; } })();
  if (showMarks) document.documentElement.classList.add("show-art-slots");
  const tried = new Map();
  // art/slots/index.json is written by tools/stamp.mjs from the files in art/slots/.
  const available = fetch(new URL("index.json?v=19f3821b07", ROOT)).then(r => r.ok ? r.json() : {slots: []}).then(m => new Set(m.slots || [])).catch(() => new Set()); // stamp:art-slots

  function fill(el) {
    if (el.dataset.artReady) return;
    el.dataset.artReady = "1";
    const [w, h] = (el.dataset.artSize || "").split("x").map(Number);
    if (w && h) el.style.setProperty("--art-ratio", `${w} / ${h}`);
    const id = el.dataset.artSlot;
    if (!/^[a-z0-9-]+$/.test(id)) return;
    if (!tried.has(id)) tried.set(id, available.then(ids => !ids.has(id) ? null : new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img.src);
      img.onerror = () => resolve(null);
      img.src = new URL(id + ".webp", ROOT).href;
    })));
    tried.get(id).then(src => {
      if (!src) return;
      el.style.setProperty("--art", `url("${src}")`);
      el.classList.add("has-art");
    });
  }

  const scan = root => root.querySelectorAll?.("[data-art-slot]").forEach(fill);
  scan(document);
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) {
      if (node.nodeType !== 1) continue;
      if (node.matches("[data-art-slot]")) fill(node);
      scan(node);
    }
  }).observe(document.documentElement, {childList: true, subtree: true});
})();
