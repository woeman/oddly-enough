# Frameworks · Approved designs for Claude

Cedent No. 6 · 12 December 2026 · [All section designs](../README.md)

Start with [Prism through Signal](Readings-01.png), [Macro through Behav](Readings-02.png) and the [crystalline Prism](Prism-Crystalline.png). Open [index.html](index.html) locally after checkout to switch between all 109 PNGs. The gallery contains 66 full readings, 40 control views and three overview images.

These references supersede the reading panels in the earlier Cedent page mockups and the generic labels in the [daily brief](../Frameworks-Grok-Daily.txt). The example stories, numbers and source lines illustrate the layout. Populate each edition from its own verified reporting.

## What to build

1. Keep the story selector, Brief, lens tabs, fit indicators and interactive graphics at the top. In Prism, use the faceted crystal with seven rays. Highlight the selected ray, name and button together. The original Prism in the controls folder is for comparison only.
2. Under the graphic, show the selected perspective, then three numbered rows with fine rules. Give each row one short sentence. Keep any relevant caveat or satire label adjacent to the reading.
3. Keep **Concepts in this reading** visible in a fine gold border. Include the concept, a plain-English explanation, author, year and work. Distinguish the original work from the story's reporting sources.
4. Start **Deep Read** closed. Expand it to reveal the three labelled points below. Each should add something the opening rows have yet to cover. Use the lens labels consistently across editions.
5. Keep the comparison or exploration link, optional thinker profile, sources and return to the story. In Fusion, show one question per thinker with a link to the corresponding reading.

## Daily fields by lens

| Lens | Three visible rows | Three Deep Read rows | Example |
| --- | --- | --- | --- |
| [Prism](01-Prism/) | Principle · Application · Limit | Theory · Rival view · Test | [Desktop](01-Prism/Desktop/03-Keynes-Desktop.png) · [Phone](01-Prism/Mobile/03-Keynes-Mobile.png) |
| [Spectrum](02-Spectrum/) | Priority · Response · Who pays | Best case · Objection · Side effect | [Desktop](02-Spectrum/Desktop/02-Centre-left-Desktop.png) · [Phone](02-Spectrum/Mobile/02-Centre-left-Mobile.png) |
| [Ethos](03-Ethos/) | Obligation · Conflict · Judgement | Justification · Other duty · Hard case | [Desktop](03-Ethos/Desktop/01-Duties-Desktop.png) · [Phone](03-Ethos/Mobile/01-Duties-Mobile.png) |
| [Signal](04-Signal/) | Event · Transmission · Exposure | Mechanism · Interruption · Watch | [Desktop](04-Signal/Desktop/02-Transmission-Desktop.png) · [Phone](04-Signal/Mobile/02-Transmission-Mobile.png) |
| [Macro](05-Macro/) | Shock · Effect · Policy | Near term · Longer term · Trade-off | [Desktop](05-Macro/Desktop/03-Policy-response-Desktop.png) · [Phone](05-Macro/Mobile/03-Policy-response-Mobile.png) |
| [Geopol](06-Geopol/) | Objective · Leverage · Constraint | Strategy · Countermove · Turning point | [Desktop](06-Geopol/Desktop/03-Constraints-Desktop.png) · [Phone](06-Geopol/Mobile/03-Constraints-Mobile.png) |
| [Game](07-Game/) | Incentive · Interaction · Stability | Payoffs · Deviation · New terms | [Desktop](07-Game/Desktop/04-Both-defect-Desktop.png) · [Phone](07-Game/Mobile/04-Both-defect-Mobile.png) |
| [Behav](08-Behav/) | Possible bias · Evidence · Alternative | Best case · Rival account · Test | [Desktop](08-Behav/Desktop/03-Herding-Desktop.png) · [Phone](08-Behav/Mobile/03-Herding-Mobile.png) |

## States to check

- [Fusion on desktop](01-Prism/Desktop/08-Fusion-Desktop.png) and [phone](01-Prism/Mobile/08-Fusion-Mobile.png) bring the seven Prism readings together. Keep all 32 original position keys intact.
- [Controls](09-Controls/) includes both layouts for every lens. `Compact` shows Deep Read closed. `Reference` shows sources open, with the thinker profile expanded in Prism.
- Check [All lenses](09-Controls/Prism-All-Mobile.png), [Story](09-Controls/Prism-Story-Mobile.png) and [You be the judge](09-Controls/Behav-Question-Mobile.png). Ensure each control works by touch and keyboard and exposes its current state.
- Use the PNGs as visual references. Build responsive, selectable text and live controls. Check narrow phones, desktop and long source titles. Changing a story or perspective should update the graphic, reading, concept and sources together.

## Implementation pointers

Start with the [lens definitions](../../../../../data/news/frameworks.json), [editorial specification](../../../../../editorial/frameworks.md), [reader](../../../../../js/news.js), [instruments](../../../../../js/news-instruments.js), [phone layout](../../../../../js/phone-frameworks.js) and [phone styles](../../../../../frameworks-phone.css). Coordinate the Grok prompt, importer, [validation](../../../../../tests/news-frameworks-check.mjs) and rendering so the six short fields agree. Preserve access to older editions with paragraph readings. This folder contains design references only.
