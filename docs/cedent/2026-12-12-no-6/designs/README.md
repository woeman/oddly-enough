# Cedent · Approved design references

**No. 6 · Saturday 12 December 2026** · [Layout rules](Layout-rules.md) · [Full assessment](../README.md) · [Approved Frameworks designs](frameworks/README.md) · [Earlier Frameworks brief](Frameworks-Grok-Daily.txt)

Will approved the six PNGs below as the visual reference for recurring Cedent editions. Open the matching desktop and mobile pair for each section. The images show section openings with edited extracts. Full articles, sources, illustrations, tools and end matter remain available through the reader.

| Section | Desktop · 1440 CSS px | Mobile · 390 CSS px |
| --- | --- | --- |
| 1 · Front page | [Desktop PNG](Cedent-01-Desktop.png) | [Mobile PNG](Cedent-01-Mobile.png) |
| 2 · The Penthouse & The Shop Floor | [Desktop PNG](Cedent-02-Desktop.png) | [Mobile PNG](Cedent-02-Mobile.png) |
| 3 · Markets & The Record | [Desktop PNG](Cedent-03-Desktop.png) | [Mobile PNG](Cedent-03-Mobile.png) |

## Frameworks update

Use the [approved Frameworks guide](frameworks/README.md) for the reading panels, Deep Read, all dropdowns and the crystalline Prism. The [first four lenses](frameworks/Readings-01.png) and [remaining four lenses](frameworks/Readings-02.png) show the new labels at a glance. These details take precedence over the earlier page-one example and daily brief for this tab.

## Notes for Claude

Start with [Layout-rules.md](Layout-rules.md). The desktop PNGs are 1800 pixels wide at 1.25×. The phone PNGs are 780 pixels wide at 2×. Use the CSS widths in the table when comparing screenshots. The artwork, headline lengths, prices and story counts vary between editions.

- **Shared design.** Keep one masthead, the engraved wings, serif hierarchy, fine rules and compact controls. The mobile front page should show the headline and opening sentence before the first swipe.
- **Page one.** The four supporting stories become compact rows on phones. For the Behav panel, follow the [Herding example](frameworks/08-Behav/Mobile/03-Herding-Mobile.png) and retain the current Frameworks selector.
- **Page two.** The lead explains the renewal question. The illustrated calculation and local reporting follow. The example figures are explicitly illustrative.
- **Page three.** At 320 and 390 CSS px the instrument, price and signed daily change should be visible together. The Back Pages sit inside this section. Check Previous and Next in both directions across section boundaries. The original desktop smoke run flagged two Previous transitions around page two.

## Where the content comes from

| Purpose | Repository files |
| --- | --- |
| Issue, plates and story anchors | [No. 6 data](../../../../data/cedent/no-6.json) · [Edition index](../../../../data/cedent/index.json) · [Illustrations](../../../../art/cedent/no-6/) |
| Section rendering and navigation | [News reader](../../../../js/news.js) · [Folio](../../../../js/cedent-folio.js) |
| Presentation | [Folio styles](../../../../cedent-folio.css) · [Block styles](../../../../cedent-blocks.css) |
| Comparison and regression checks | [News preview](../../../../tests/news-preview.html) · [Smoke tests](../../../../tests/smoke.mjs) |

The [daily bullet brief](Frameworks-Grok-Daily.txt) is a proposal for future editing. The [earlier long-form brief](../Frameworks-Grok-Editor.txt) documents the existing format. This folder contains reference material only. No reader changes have been applied.
