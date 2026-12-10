# Oddly Enough News Dashboard — Clarity Review
**Date:** 10 December 2026 · **Reviewer:** Leo (Grok) · **Scope:** News tab dashboard, Frameworks tab, desk data

---

## Verdict

**Strong skeleton, uneven flesh.** The hero, briefings, and metrics strip give you a proper front page in one glance. The archive and filter row are where it frays. For a v1 it's well past prototype.

---

## What works

### The front page reads as a front page
- **Edition hero** with lead art and alt text that does narrative work ("A quarterly filing passes through the SEC window beneath a disabled alarm bell").
- **Three "Inside the edition" briefings** as story hooks — immediate mental model.
- **Key figures strip** with sparklines and gauges: Fed funds, RBA cash rate, Brent crude. Real sources, real dates, real URLs. The Brent gauge against a wartime-peak mark is the kind of contextualisation that makes a number mean something.
- **Dual-rate step chart** (Fed vs RBA, Jan 2025–Dec 2026) with a caption that does the analysis for you: "The RBA has raised five times in 2026 and the Fed twice since September. The gap between them is now 0.60 percentage points." That's the caption doing the work a sub-editor would do.

### The dispatches split is the best single idea on the page
Satire and reported fact side by side, same story, no editorialising about which is which. That trains the eye the way the Spectrum far-ends train the ear. It's the Sunday-papers contrast made structural rather than tonal.

### The Frameworks tab is architecturally coherent
- Eight frameworks, each with a genuine visual instrument rather than a generic chart: semicircular gauge (Spectrum), prism with seven rays (Prism), weighted triangle (Ethos), three-node circuit (Signal), AD–AS chart (Macro), compass rose (Geopol), 2×2 payoff matrix (Game), VU meters (Behav).
- **Fit taxonomy** (blazing / smouldering / frosted) with one-sentence reasons, page opens on the best-fitting lens, frosted lenses dimmed.
- **TLDR card** via the lightning bolt: lenses ordered by fit, frosted folded into an "asleep" line. Good scannability for a deep structure.
- **Depth fields** per lens: fit, takeaway, deep reads (2–4 paragraphs), optional sources, concept markup with glossary validation.
- **Validator** (`tests/news-frameworks-check.mjs`) enforces completeness — every story needs all eight frameworks, every position, every diagram's data. Fails loudly. That's the right discipline.
- **Editorial spec** (`editorial/frameworks.md`) is unusually thorough: calibration rules for diagram numbers, position-key matching rules, concept markup syntax, a drafting prompt for Grok/Claude.

### The Nvidia sample writing is strong
- Far-left lands in one image: warehouse worker fired by lunch, executives retained at $15m each. Then the deep read unpacks Item 4 of the 10-Q with the actual disclosure language.
- Far-right does the same move in reverse, aimed at sovereignty, and closes by naming its own tells — "globalist boards", "Davos governance", "compliance consultants". Self-labelling is what makes the derision pedagogical instead of just nasty.
- Centre positions are the hardest to write well and these are clean. The centrist reading opens with what did *not* happen — nothing restated, figures matched, filing timely.
- Centre-right flags its own awkward detail (compliance chief reporting line) — intellectual honesty as a feature.
- Prism's focus on North (formal rules held, informal failed) with the Hayek line about the price not seeing what the hotline never escalated is a cross-lens connection that justifies the whole instrument.
- Far-end voices are specified as derisive *composite* voices, never real quotes — a deliberate pedagogical choice.

---

## Where clarity frays

### Filter row and archive
- Three selects plus a reset in a grid that collapses awkwardly on narrow screens.
- Results count sits in a visually disconnected strip.
- Briefings section has two different fallback behaviours depending on whether the latest Cedent edition exists — a reader will never see that seam, but a maintainer will.

### Frameworks tab — undefined on the page
- The fit taxonomy (blazing / smouldering / frosted) is evocative but never defined on the page itself, only in code and the editorial spec. A first-time reader won't know what the icons mean.
- The "how" and "use" notes per framework are the only on-page explanation of what each instrument does, and they live behind a small info toggle.
- Calibration numbers (Ethos weights, Macro shifts, Game payoffs, Behah strength) are editorial judgements made explicit in the spec ("not measurements") — but that caveat isn't surfaced visibly on the page, so a 0.75 Herding strength could be misread as a statistic.

### Concept markup is sparse
- In the Nvidia story, two concept links spotted (`exit-voice`, `separation-ownership-control`) across a 120 KB file dense with sourced quotation. If the concept system is meant to carry the educational load, it should be denser.

### Short readings undershoot the spec
- Spec says 30–100 words per position reading; several Prism positions land well under 30. Not wrong, but the range assumes more substance than some positions deliver.

### Depth may overwhelm
- The depth is so thorough a casual reader may bounce before reaching the takeaway. Progressive disclosure is doing work, but the default open state could be tighter.

### Far-end derision needs visual flagging
- The spec says each far-end deep read ends by naming the tell, which helps — but only if that closing paragraph is visually distinct from the rest of the reading. A casual reader might mistake parody for reporting.

---

## The gap that matters most

**No cross-link between Dashboard and Frameworks.**

Right now the dashboard informs and the Frameworks tab analyses, but they don't talk to each other. A gauge or briefing that deep-links straight to, say, the Macro lens on that story would close the loop the whole app is built around.

Suggested pattern: each metric and each briefing carries a `story` id (metrics already do) and a framework deep-link — e.g. tapping the Brent gauge opens the Hormuz story on the Signal lens, because oil is a transmission story. Tapping the Fed gauge opens the Fed story on Macro.

---

## Priority recommendation

1. **Build the dashboard → framework cross-link first.** It's the feature that makes the other eight frameworks worth opening.
2. Surface the fit taxonomy definition on the Frameworks page (one line, not a modal).
3. Add a visible "editorial judgement, not measurement" note near diagram numbers.
4. Harden the filter row for narrow screens.
5. Increase concept-markup density in deep reads.

---

## Files reviewed

| File | Role |
| --- | --- |
| `data/news/frameworks.json` | Eight frameworks, positions, guiding questions, metadata |
| `editorial/frameworks.md` | Rule book: loading, shape, objects, calibration, drafting prompt |
| `data/news/desk.json` | Edition no-4: metrics, charts, Nvidia story (Spectrum + Prism sampled) |
| News tab page (CSS + modes.js + framework-objects.js) | Structure and rendering reviewed at high level |

---

*End of review.*