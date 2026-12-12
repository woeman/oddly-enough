# Status

Notes left by the agents who work on this repository, newest first. Keep earlier sections.

## 12 December 2026 (evening): thinker portraits on the phone too

- Will okayed showing the thinker portraits on phones (an exception to the phone layout rule, for the portraits only). `news.css`: 72px round portrait beside the name, 104px at the top of Meet the thinker; desktop sizes unchanged.

## 12 December 2026 (evening): thinker portraits

- ChatGPT's seven engraved portraits (branch `chatgpt/frameworks-portraits`, 800px PNGs) shrunk to 320px webp in `art/frameworks/thinkers/` and linked by `position.portrait` in `data/news/frameworks.json` (Prism only).
- Desktop (1024px and up): a round portrait sits beside the thinker's name in the Prism reading (`phoneReading` in `js/phone-frameworks.js`, which is used at every width), and Meet the thinker opens with the portrait beside the takeaway. Phone layout unchanged: portraits are hidden there and, being lazy, not downloaded.
- Market card pictures (`chatgpt/cedent-market-cards`) not landed yet.

## 12 December 2026 (evening, last): North in, all seven thinkers done

- North primer added (Prism position 5), drafted with Grok and checked: Parliament's curbs dated to after the Glorious Revolution of 1688; the Black Death east and west line cut (that argument is better known from later writers); dashes out; Rise of the Western World credited to Robert Thomas too.
- Keynes: Grok's newer file kept in `grok-bank/`. Only its interwar paragraph (Versailles, the gold standard) and How to Pay for the War (1940) were taken; the rest repeated what was live or had slips (the rentier line, "lower bound" wording).

## 12 December 2026 (evening, later): Friedman in Meet the thinker

- Friedman primer added (Prism position 4), drafted with Grok and checked: six of twelve paragraphs kept (about 510 words, repeats of the markets read cut), dashes out, Monetary History credited to Anna Schwartz too, the 1968 natural-rate paper named as his AEA address. North branch still empty.

## 12 December 2026 (evening): Marx and Keynes in Meet the thinker

- "Meet the thinker" primers added for Marx and Keynes (`data/news/frameworks.json`, Prism positions 1 and 2), drafted with Grok and checked. Marx: repeated paragraphs cut to about 550 words; The German Ideology marked as written 1846, published 1932. Keynes: "liquidity trap" credited to later writers; the multiplier note credits Richard Kahn (1931). Dashes taken out of both. Grok files copied to `grok-bank/frameworks/`.
- Friedman and North branches still empty.

## 12 December 2026 (late afternoon): Cedent refined

At Will's request ("the market tab for all prices is sloppy … nightcap is almost completely empty … why is the colophon empty? … the frameworks are super duper thin").

- Market board (desktop only): every small card sits on one grid, a 96px picture column and a text column, so titles, figures and notes line up. Cards with no picture yet get a framed empty slot (`.ck-slot`, from `briefHTML(..., kind)` in `js/news.js`). Pictures for the 11 empty slots are coming from ChatGPT on `chatgpt/cedent-market-cards`.
- Nightcap (`no-6.json`, page 3): a full closing column, about 400 words, with "The week in five lines" and "What the Crown will watch". Invented and labelled; every figure is from the edition.
- Colophon: three paragraphs on how the edition was made, and a 37-term glossary.
- Frameworks: all 160 deep reads written (`data/news/desk.json`, 170 to 280 words each), so no position shows "still being written". Unsourced details in a few short readings fixed. New "Meet the thinker" panel under a Prism deep read (`position.primer` in `data/news/frameworks.json`, rendered in `js/news-instruments.js`): Smith, Hayek and Buchanan in, drafted with Grok and checked (Buchanan: "rational ignorance" swapped for log-rolling, as it is Downs's idea; "politics without romance" dated to the 1979 lecture). Grok files kept in `grok-bank/frameworks/` (Veblen kept for later; Marx, Keynes, Friedman and North branches still empty).
- Minimums added to `editorial/cedent-style.md`, `editorial/cedent-pipeline.md`, `editorial/frameworks.md` and `docs/cedent-morning-grok-prompt.md` (Nightcap 300 to 450 words, Colophon 3 paragraphs and at least 25 terms, every Frameworks position a deep read).

Checks: `node tools/stamp.mjs --refs`, `node tests/news-frameworks-check.mjs` (0 warnings), `node tests/doomer-check.mjs` (OK). Checked in a remote browser at 1440 and 500 wide.

## 12 December 2026 (afternoon): a fuller Cedent, every week

At Will's request ("I really want Cedent looking full and good and useful every week. These aren't articles, they're paragraphs.").

- `data/cedent/no-6.json`: the five main stories are now full articles (about 700 to 760 words, cross-heads as `h5`). The market board went from 5 to 15 cards, each figure read from a live page with its time and source. Penthouse and Shop Floor openers now show "In this section" and "At a glance" key figures on desktop. More Penthouse and Shop Floor briefs, overheard lines, laments (invented, labelled) and letters with factual Crown replies. Closing Bell table expanded; Confessional lists what was left out (copper, Comex gold settle, iron ore close, brokers' 1 January renewal reports).
- `js/news.js`, `cedent-blocks.css`, `js/cedent-folio.js`: cards without pictures (`ck-noart`), section openers with contents and key figures, paired briefs, `h5` cross-heads. Desktop only; phone layout unchanged.
- Minimums for every edition are in `editorial/cedent-style.md` ("How full an edition is"), `editorial/cedent-pipeline.md` and the morning prompts in `docs/`. `tools/cedent-art-brief.mjs` no longer reuses file names; `art-briefs/no-6.md` lists 11 new market cards still to draw.

Checks: `node tools/stamp.mjs --refs`, `node tests/news-frameworks-check.mjs`, `node tests/doomer-check.mjs` (OK). Smoke test not run here (no local browser); checked in a remote browser at 1440 and 500 wide.

## 12 December 2026: masthead prototypes (PR, not merged)

At Will's request ("the planet stuff is too childish. Leave it as an option but let's get some prototypes"). Will picked **Marquee**, which is now the house masthead. Readers whose saved masthead was the old default (`cedent`) move to Marquee; saved choices now carry `mastChoice: 2`, so anyone who picks the planet again keeps it. Matchbox choices are kept.

- Four type-set mastheads, pickable under Theme > Masthead > Style: **Broadsheet** (blackletter between newspaper rules), **Atelier** (Didone, italic against roman), **Marquee** (Art Deco gilt on the section colour) and **Bureau** (modernist lowercase, left). The planet and Matchbox stay as options.
- Styles live in `mastheads.css`; fonts are self-hosted OFL files in `fonts/` (credits in `fonts/README.md`). `js/themes.js` sets `data-mast-kind="type"` for these and keeps an empty `wordmarkArt` slot per style: put an image path there and the lettering is swapped for the image (`data-mark-art`, `--mark-art`).
- `masthead-lab.html` compares every masthead above Comics, News, Uplink and Prototypes, on phone or desktop, in any palette, slim or tall. It drives `index.html?preview&mast=…&palette=…`, which applies the choice without saving it.

Checks: `node tools/stamp.mjs --refs`, `node tests/news-frameworks-check.mjs`, `node tests/doomer-check.mjs` (OK). Smoke test not run here (no browser); checked in a remote browser on phone and desktop.

## 11 December 2026 (night): Cedent No. 5 stand-in descriptions and the hearing plate

At Will's request. Only `data/cedent/no-5.json` and one new image changed.

- The seven `art/slots/cedent-05-*` plates still show recycled pictures, but their descriptions had been written for the new drawings. Each description now says what the stand-in actually shows. When a new drawing replaces a slot file, rewrite its description too.
- Page 1, Quote of the Day: the plate showed computer chips trailing out of the hearing room, which could read as a claim that something leaked. The picture now uses `art/cedent/no-5/p1-b100-hearing.webp`, a crop of the same drawing without the chips (508 × 324), with a matching description. The original `p1-b100.webp` is kept in the repo but no longer used.

Checks: `node tools/stamp.mjs --refs` (OK), `node tests/news-frameworks-check.mjs` (OK). `tests/smoke.mjs` could not run here (no browser installed); the Checks workflow runs it on push.

## 11 December 2026 (evening): Cedent No. 3 and No. 4 checked against their 10 December revisions; copy and data polish

Done by Ceded Designer, at Will Turton’s request (“please refresh … make sure all the content is phrased extremely well … the app is pristine and crystal clear”). Straight to `main`, on top of `b59f682`, in three commits: `511277f` (reader pages and deep reads), `0e4396f` (text editions and the loss-ratio correction) and this note with the art-slot list.

**Audit first.** Both sources were downloaded from `woeman/sunday-papers` `main` and matched by blob: `no-3.html` `6b15f14` (revision `bbecad8`) and `no-4.html` `920319b` (revision `ab59ef5`). Every text run, page by page, was compared with the illustrated folio pages the reader actually shows (`data/cedent/press/no-3.json`, `no-4.json`). **The folio was already on the revised text**, set in `3b467bd` on 10 December: the short proclamations, barrel vs voyage, the Nvidia lead on disclosure controls, the “49 minutes” Nightcap, the de-duplicated Shop Floor, incurred ÷ earned in every place, the 4:41 (EDGAR) vs 4:42 (CNBC) note and the linked sources. The only differences were the masthead and section headers, which the folio draws itself, and the text of the two four-panel comics. The note further down saying No. 3 and No. 4 “predate their 10 December revisions” was true of the text files (`data/cedent/no-3.json`, `no-4.json`), not of what readers see.

**What changed**

- `data/cedent/no-3.json`, `no-4.json`: the text editions were rebuilt from the folio pages, so they now carry the revised copy too: no “claims paid” loss ratio, the old Nightcap or the Obituary for a Trade. Every folio text run is present (checked automatically, 0 missing). In-app links go to `#news/cedent/no-N/2`–`6`. Source blob and commit are recorded. These files are a fallback; the reader uses `press/`.
- `data/cedent/press/no-3.json`: the proclamation was headed “A **Second** Proclamation”, but No. 4 is the Fourth and No. 5 the Fifth, so it now reads “A Third Proclamation”. The Plate XIX three-panel strip on page 6 was a blank box, because its inline URL resolved from the issue stylesheet to `data/cedent/press/art/…`, which doesn’t exist. The inline style is gone and `press/no-3.css` sets the URL, as `no-4.css` already does. The strip now draws.
- `data/cedent/press/no-4.json`, clarity only, with no facts changed:
  - the Nvidia lead now attributes the time plainly: “49 minutes before the cutoff by the EDGAR acceptance time, StockNewsroom reports”;
  - “Sedent source pack” on page 4 now reads **Cedent** (the jokes about the name on page 6 are intended and stay);
  - the loose “via the pack” / “per the pack” / “the pack” labels now say “the Analyst’s pack” (or “in its source pack” where the Newsroom Analyst is already named), and the IRGC claim is marked “not re-opened by the Crown”;
  - the calendar’s “US November CPI (Analyst; one source)” now reads “(time not yet confirmed by a second source)”, as page 1 says.
- `data/cedent/no-1.json`, `no-2.json`: these still used the old definition, “claims paid divided by premiums earned”. The Shop Floor paragraph, table header and Corrections line now use the 10 December wording, incurred losses ÷ earned premiums, with a dated “Corrected 11 December” note. `sunday-papers` No. 2 and the No. 1 prototype still have the old line; this correction exists only in the app.
- `data/news/desk.json`: five deep reads opened with the same sentence as the short reading above them (MYEFO › Game › Both defect ×2, Renewals › Behav › Anchoring, Cyber › Behav › Anchoring and Availability). Their openings are rewritten so the deep read adds to the short reading rather than repeating it. No facts changed.
- `editorial/art-slots.md`: the four ART ids from the 10 December revisions are listed. `cedent-03-barrel-vs-voyage`, `cedent-03-biscuit-ratio`, `cedent-04-filing-bell` and `cedent-04-nightcap-49-minutes` are **already drawn** (`art/cedent/barrel.webp`, `biscuit-1…4`, `bell.webp`, `nightcap-1…4`) and sit in the folio as `<figure id>`s, so they are deliberately not `art/slots/` slots. No art file was touched.
- Desk, glossary, concepts, interim and the Today card hold nothing stale from No. 3 or No. 4 (they are on No. 5). `index.json` entries for No. 3 and No. 4 already match the revised headlines, and their word counts are within ten words of a fresh recount of the sources.

**Checks run:**
- JSON parse of every changed file.
- `node tests/news-frameworks-check.mjs`: OK, 0 warnings.
- `node tests/doomer-check.mjs`: OK, with its existing warnings.
- `node tools/stamp.mjs --refs`: OK.
- `node tests/smoke.mjs`: passed, 8 routes × 2 sizes.
- The 256-position FRAMEWORKS pass at 390 and 1024px: 0 problems.
- A browser sweep of every page of No. 1–5, plus `#news`, `#news/frameworks`, `#today` and home, at 390, 1024 and 1440px (96 views), counting shadow-DOM pictures: 0 page errors, 0 broken pictures, 0 dead `#p2`-style links, 0 sideways scroll, 0 raw `{{…}}`. It also found no requests for missing local files: the only one before this change was the No. 3 strip.
- The same sweep with the text reader forced on for No. 3 and No. 4: clean.

**Still open (unchanged facts, flagged in the editions themselves):** No. 4: Woolworths “not cards or passwords”, the Reuters vs StockNewsroom compliance-chief reporting line (both shown), the Business Times oil settle, the CNBC Broadcom/Adobe items. No. 3: the CNBC Supermicro/Megaspeed statement, the Guardian/POLITICO ballot detail, and the Axios and The Market Online figures. The seven `cedent-05-*` slots now show recycled No. 3/No. 4 plates as placeholders (`229cc3c`, landed during this pass); fresh artwork from Codex/ChatGPT should overwrite those `art/slots/<id>.webp` files. Cache stamps are left to the “Stamp cache versions” action.

## 11 December 2026 (evening): Cedent No. 5 editorial fixes and placeholder plates

At Will’s request. Straight to `main`.

- `art/slots/cedent-05-*.webp`: the seven No. 5 slots are filled with recycled plates from No. 3 and No. 4 (original-22, original-1, original-5, original-20, original-26, original-strip-3, nightcap-2) until the new artwork arrives. Overwrite each file with the new picture; the captions already describe the new scenes.
- `data/cedent/no-5.json` and `data/news/desk.json`: editorial fixes to the Grok draft. The cyber headline and deck no longer put Bunnings, Crown and Queensland’s justice department on 2027 Dataleaks’ list (the ABC names none of them). The ● note now says the news reports are sourced and lists what is invented. Other fixes: the Nvidia “morning after” timing, one cause for the sell-off across the CPI story and Jesmond letter, Data Channel credited for the ASX 200 cyber analysis, the unsourced Broadcom line on the Counting House bench cut, 1/1 figures attributed (one participant; early retro sample), a minus sign in the layer table, Broadcom’s guarantee terms, and process notes (Reuters 401, Huang’s salary, “No CDN”, “the editor asked”) removed.
- Not changed: the source issue in `woeman/sunday-papers` (`site/library/cedent/no-5.html`) still has the original text. “My liege” and “Your highness” were left as house style.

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
