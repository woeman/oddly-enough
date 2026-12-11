# Status

Notes left by the agents who work on this repository, newest first. Keep earlier sections.

## 11 December 2026: Cedent No. 5 added to the News desk

Done by Yohaku Editor, at Will Turton’s request ("push latest to oddly enough app"). Straight to `main`.

**Commits on `main`:** `7b037f4` (art-slot support in the reader, offline list, art-slot briefs) and `93f0b88` (the edition data, desk data and glossary). The Pages build and the stamp action follow each.

**Source.** `woeman/sunday-papers`, `site/library/cedent/no-5.html`, blob `d1eb57437bdb770d9345ad8934ff73687384efb1`,
from `main` at `d73e09144087cf04b7cf65e43bd6d8d7aa5f52fe`. Cedent No. 5, Friday 11 December 2026, four pages, headline
“A Fifth Proclamation to Our Pitiful Human Race, Which Sold Everything at Once”. Page 2 is “The Four Benches”: each of
the four stories (AI margin call, MYEFO, 1/1 reinsurance renewals, cyber spree) argued from the hard left, centre-left,
centre-right and hard right.

**What changed**

- `data/cedent/no-5.json`: the issue converted to the same block format as No. 1–4 (four pages, 7,157 words of
  text). It uses the text reader (no `format: "illustrated"`), like No. 1 and 2, because the issue has no pictures yet.
- `data/cedent/index.json`: No. 5 is now the newest edition, with four briefings anchored to the four lead stories on
  page 1. No. 1–4 stay in the archive unchanged.
- `data/news/desk.json`: the dashboard edition is now `no-5`. Four stories (`margin-call`, `myefo`, `renewals`, `cyber`)
  with all eight FRAMEWORKS lenses. Spectrum uses the issue’s own bench text for Far left, Centre-left, Centre-right and
  Far right (each with its “Reading:” line); the Centre reading and the other seven lenses were written for the app from
  the issue’s facts. Key figures: S&P 500, Fed, RBA and US CPI, with the existing policy-rates chart. No. 4’s Brent figure
  and lead plates are gone with the edition.
- `data/news/glossary.json`: new glossary and quote for No. 5. Every term appears word for word in the issue and in
  the desk stories.
- `js/news.js`, `news.css`: unknown-picture handling only. An `art` block in an issue renders as an art slot that takes no room
  until `art/slots/<id>.webp` exists, and the dashboard shows `leadSlot` the same way when an edition has no lead art yet.
- `sw.js`: `data/cedent/no-5.json` added to the offline list. Cache stamps are left to the “Stamp cache versions” action.
- `editorial/art-slots.md`: the seven No. 5 plates are listed.

**Illustrations (not generated, by design).** All seven briefs from the source are kept in `data/cedent/no-5.json` as `art`
blocks with their ids, sizes, format, scene and caption: `cedent-05-margin-call` (also the dashboard lead),
`cedent-05-myefo-couch`, `cedent-05-reinsurers-sale`, `cedent-05-cpi-tomato`, `cedent-05-ransom-clock`,
`cedent-05-four-benches`, `cedent-05-nightcap-fire-alarm`. Save each as `art/slots/<id>.webp` and it appears. The
issue’s masthead engravings are reused from No. 4 in the source HTML and were not copied in; the text reader has no masthead art.

**Not done / to know**

- No. 3 and No. 4 were revised in `sunday-papers` on 10 December (commits `bbecad8`, `ab59ef5`). The copies here are older: for
  No. 4 the page 2 and page 5 text differs (for example the Woolworths data item and the “49 minutes” Nightcap), and the
  illustrated pages and plates here were built from the older text. They were not touched, because refreshing them means
  rebuilding the illustrated `press/` pages and their art together.
- The FRAMEWORKS “deep reads” for the No. 5 stories are not written yet; each lens shows the short reading and takeaway, and the
  page says the deep read is coming. The checker reports these as warnings.
- The glossary box on the dashboard computes to `rgb(48, 73, 101)` in the browser, not the `#172640` set in `--news-sedent`; a later theme change does this, it was the same before this push, and it was left alone.
- The News dashboard teaser has no picture until `cedent-05-margin-call` exists.
- The Yohaku work (`yohaku-stories-bilingual`, `yohaku-reader`) is paused by the owner and was not touched. There was no `STATUS.md`
  on `main` before this one; the Yohaku branch plans its own, so expect a merge to need both sections kept.
