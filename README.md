# Oddly Enough

A mobile-friendly reader of peculiar funny pages, satirical papers and prototypes, published at
https://woeman.github.io/oddly-enough/. Static site, no build step: GitHub Pages serves `main`
from the repository root. Edition history is in [CHANGELOG.md](CHANGELOG.md).

## Sections

The bottom dock switches modes. Routes are hashes, so Back and shared links work.

| Mode | Route | What it is | Main files |
| --- | --- | --- | --- |
| TODAY | `#today` (and the bare address) | One card from each section: comic of the day, Cedent headline, FRAMEWORKS short version, newest DOOMER strip, a key figure | `js/today.js`, `today.css` |
| COMICS | `#comics` | Shuffled feed of strips, ads and photo funnies, with Show and Setting filters, Saved, and a full-size reader | `app.js` (data at the top), `js/feed-columns.js`, `style.css` |
| PROTOTYPES | `#prototypes/<yohaku\|doomer\|thicker-papers>` | The shelf: *Yohaku* (bilingual stories), *D O O M E R* (bilingual comic anthology), *Thicker Papers* (locked novel) | `modes.js`, `yohaku/`, `js/doomer.js`, `data/doomer/`, `js/novel-vault.js` |
| NEWS | `#news`, `#news/cedent/<no>`, `#news/interim`, `#news/frameworks/<story>/<lens>` | Dashboard with key figures, the Cedent satirical paper, Interim updates, and FRAMEWORKS: eight lenses on each story | `js/news.js`, `js/news-instruments.js`, `js/framework-objects.js`, `news.css`, `data/news/`, `data/cedent/` |
| UPLINK | `#uplink` | Intergram's business feed, loaded on first visit | `uplink/`, `data/uplink/` |

Themes and backdrops: `js/themes.js`, `js/theme-motion.js`, `themes.css`. Shared chrome: `observatory.css`, `shell.css`.
The AI disclaimer opens each visit as a slim notice with one short line, picked at random by `js/ai-line.js` from `data/ai-lines.json` (a set each for the site, Comics, Cedent and Uplink) and never the same line twice running. The full note (`proprietors-note.html`) stays one tap away in the notice and the masthead. Every line must say "AI" outright: `node tools/check-ai-lines.mjs` checks the file, and the app skips any line that doesn't.

## Adding content

- **Comics:** add an entry to `SKETCHES` at the top of `app.js` and the picture to `assets/comics/` (WebP, real width and height).
- **DOOMER strips:** see `data/doomer/README.md`; draft with `data/doomer/GROK-PROMPT.md`.
- **FRAMEWORKS readings:** the rules are in `editorial/frameworks.md`; readings go in `data/news/desk.json`.
- **Cedent issues:** newest first in `data/cedent/index.json`, one JSON file per issue.
- **Pictures for empty art slots:** see `editorial/art-slots.md`. Drop `art/slots/<id>.webp` and it appears.

## Caching and stamps

Every `?v=` on a local file is a content hash written by `node tools/stamp.mjs`. After each merge to
main, the **Stamp cache versions** Action runs it and commits the result, so never edit stamps by hand
and pull requests never conflict over them. The service worker (`sw.js`) caches the app shell file by
file at install, so one missing file can't strand visitors on an old edition. Art is cached as it is viewed.

## Checks

Pull requests run the **Checks** Action:

```sh
node tools/stamp.mjs --refs            # every stamped file exists
node tests/doomer-check.mjs            # DOOMER strips are complete
node tests/news-frameworks-check.mjs   # every story has every lens, readings 30–100 words
node tests/smoke.mjs                   # every mode at phone and desktop size; needs Playwright
```

The smoke test saves screenshots to `tests/screenshots/` (uploaded as a build artifact on GitHub).

## Pictures from sibling sites

Uplink headshots and the AI-disclaimer plate still load from the `intergram` and `dismal-archive`
sites on the same GitHub Pages origin. Copying them into this repository (see the end of
`editorial/art-slots.md`) would make the app self-contained.
