# Status

Notes left by the agents who work on this repository, newest first. Keep earlier sections.

## 11 December 2026 (afternoon): Cedent No. 5 frameworks written to full depth; issue audit

Done by Ceded Designer, at Will Turton’s request (“ensure everything in the cedent 5 is on oddly enough app … extremely high quality and applied to the frameworks properly”). Straight to `main`, on top of `a00d391`.

**Audit of `data/cedent/no-5.json` against the source** (`woeman/sunday-papers` `site/library/cedent/no-5.html`, blob `d1eb574`, unchanged since `1776b9b`): 729 text runs compared sentence by sentence; every one is present except two, both in the AUD/USD box on page 1, which had lost its label and value. All 7 `cedent-05-*` art blocks and every outbound source link are present.

**What changed**

- `data/cedent/no-5.json`: the AUD/USD box restored (label, ● 65.12¢ ▼1.4%, “about 6:30am AEDT, 11 Dec”), in the same h2/figure/note shape as the Dow and Gold boxes. The three “Inside Today” links pointed at `#p2`–`#p4` in a new tab, which is a dead route in the app; they now go to `#news/cedent/no-5/2`–`4`, as No. 4 does. Briefing anchors (`block-6/28/40/64`) are unchanged.
- `data/news/desk.json`: the missing layer is written. Every lens of all four stories now has a `deep` read for every position (128 deep reads, 2–4 paragraphs each, about 14,800 words), Prism `cards` (verdict, watch, sparring partner) for all seven thinkers, and `sources` on Spectrum, Signal and, where they add something, Macro and Geopol. The far-end Spectrum deep reads end with “the tell”, as the rule book asks. The validator now reports 0 warnings (it reported a warning for every missing deep read before).
- Corrections to the short layer, where the earlier pass misapplied a framework:
  - Cyber › Prism named Coase and Hobbes, who are not Prism thinkers. The summary and ⚡ line now use North (focus) and Smith; Coase stays where he belongs, on the Centre-right bench.
  - Cyber › Game: the payoffs make leaking (gang) and refusing (victim) dominant, so “Both defect” is the ringed equilibrium, but the readings called it the victims’ worst outcome and the summary described a victims’ coordination game. Summary, ⚡ line, “Both cooperate”, “Both defect” and takeaway now agree with the matrix.
  - MYEFO › Game: Treasury’s move labels (“Spare the sectors” / “Cut and hold firm”) contradicted the readings. Now “Negotiate, share the pain” / “Impose cuts, hold firm”; summary says plainly it is a prisoner’s dilemma.
  - MYEFO › Prism › Hayek used Smith’s “projectors” concept; now the knowledge problem.
- `data/news/concepts.json`: 16 concepts added for ideas the readings cite, each with a named origin: fictitious capital (Marx, 1894), financial instability hypothesis (Minsky, 1986), creative destruction (Schumpeter, 1942), reflexivity (Soros, 1987), paradox of thrift (Keynes, 1936), Burke’s partnership between generations (1790), the assignment problem (Mundell, 1962), countervailing power (Galbraith, 1952), war of attrition (Maynard Smith, 1974), disaster myopia (Guttentag and Herring, 1986), surveillance capitalism (Zuboff, 2019), governing the commons (Ostrom, 1990), externality (Pigou, 1920), the problem of social cost (Coase, 1960), Leviathan (Hobbes, 1651), interdependent security (Kunreuther and Heal, 2003).

**Sources and fact rules.** Deep reads use the issue’s own facts plus the Newsroom Analyst’s pack (`analysis-2026-12-11.md`, not in this repo), cited by outlet in the text and linked in `sources`. Where the pack and the issue differ (Nebius −5.9% vs −9.8%, Broadcom +2% vs +3%), the issue’s figure is used. Items the pack marks X-only or unverified (Kress pay, Blanche remarks, Bloomberg’s $8.5bn headline, “KrimCo”) are not used. Single-source items are attributed (Readassay counts; Kyodo on the BoJ). Nobody is described as having been charged; the breaches are not attributed to any state; no firm’s insurance is asserted.

**Checks run:** `node tests/news-frameworks-check.mjs` (OK, 0 warnings), `node tests/doomer-check.mjs` (OK), `node tools/stamp.mjs --refs` (OK), `node tests/smoke.mjs` (passed, 8 routes × 2 sizes), plus a browser pass over all 256 position views (4 stories × 32 positions at 390px and 1024px): every deep read opens with 2+ paragraphs, no raw `{{concept}}` markers, no horizontal overflow, the far-end “tell” box present, and the No. 5 reader shows all seven art slots across its four pages.

**Not done / to know**

- No pictures: the seven `cedent-05-*` slots still wait for `art/slots/<id>.webp` (images are with Codex/ChatGPT).
- No. 3 and No. 4 here still predate their 10 December revisions in `sunday-papers` (see the note below). Not touched.
- Cache stamps left to the “Stamp cache versions” action.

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
