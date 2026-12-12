# Working on Oddly Enough

- Static site, no build step. GitHub Pages publishes `main` from the repository root.
- **Never edit `?v=` stamps or the service worker's `CACHE_NAME` by hand.** After each merge to main the
  "Stamp cache versions" Action runs `node tools/stamp.mjs` and commits fresh stamps. New files can be
  added with any placeholder stamp (`?v=0`). A path the app builds at run time needs a `// stamp:<group>`
  comment on the same line; the groups are listed in `tools/stamp.mjs`.
- New files the app needs offline go in `SHELL_URLS` in `sw.js`. Installation no longer fails if one is missing,
  but `node tools/stamp.mjs --refs` (run on every pull request) reports it.
- Before opening a pull request run `node tests/doomer-check.mjs`, `node tests/news-frameworks-check.mjs`
  and, where Playwright is available, `node tests/smoke.mjs`.
- Artwork slots awaiting pictures are listed in `editorial/art-slots.md`; each slot in the page carries
  `data-art-slot` with its size and brief.
- Cedent comes out daily without Claude: Grok and ChatGPT save to `incoming/cedent/<date>/` on their own
  branches, and the "Daily Cedent" Action runs `tools/cedent-daily.mjs` to build, check and publish it
  (`docs/cedent-daily/README.md`). A day is rebuilt only when its incoming files change. If you change the
  page format or `data/cedent/no-6.json`, run `node tools/cedent-daily.mjs template` and
  `node tests/cedent-daily-check.mjs`.
