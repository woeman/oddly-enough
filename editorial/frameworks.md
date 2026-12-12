# Frameworks: how stories are read on the news desk

The FRAMEWORKS tab (`#news/frameworks/<story>/<framework>`) reads each desk story through eight lenses. This file is the rule book for loading a story. The page shows exactly what this file describes. It never makes up a reading, and gaps are flagged on the page.

## Where things live

| What | File |
| --- | --- |
| The eight frameworks, their positions and guiding questions | `data/news/frameworks.json` |
| Today's stories and their readings | `data/news/desk.json` → `stories[].frameworks` |
| Key figures and the policy-rate chart | `data/news/desk.json` → `metrics`, `charts` |
| Concept glossary for ◆ marked terms | `data/news/concepts.json` |
| Drawing code for each framework's object | `js/framework-objects.js` |
| Validator | `node tests/news-frameworks-check.mjs` |

Run the validator before every commit that touches the desk. It fails if any story is missing a framework, a summary, a position or the data a diagram needs. A draft can be checked on its own: `node tests/news-frameworks-check.mjs draft.json` (a whole desk file or a single story object).

## Loading a story, step by step

1. **Choose the story.** `desk.edition` must match the newest Cedent edition. Each story's `brief` is the zero-based index of a briefing in that edition's `data/cedent/index.json` entry. That briefing supplies the title, summary and link.
2. **Write all eight frameworks.** A story is complete only when every framework has a `summary`, a reading for every position, and that framework's diagram data (below). Don't skip a lens because it seems a poor fit. Say plainly that the effect is small, as the Nvidia Macro reading does.
3. **Stick to the edition's facts.** Every figure, date and quotation in a reading must appear in the Cedent edition or a linked source. Mark inference as inference ("a reading from this position would…"). Allegations stay allegations.
4. **Argue each position in its own voice.** The three middle Spectrum positions, and every Prism school, are written as their strongest honest advocate would put them. The Far left and Far right are written derisively, in a composite voice (never a real person's quote), because Will wants to learn to spot an extreme stance by how it sneers. Each far-end deep read ends with a short paragraph that names the tell: the words and targets of the derision.
5. **Validate, then look.** Run the validator, then open `#news/frameworks/<id>` and step through all eight tabs.

## The shape of one story

```json
{"id": "fed", "brief": 1, "frameworks": {
  "spectrum": {"summary": "…", "positions": {"Far left": ["…"], "Centre-left": ["…"], "Centre": ["…"], "Centre-right": ["…"], "Far right": ["…"]}},
  "prism":    {"summary": "…", "focus": "Friedman", "positions": {"Smith": ["…"], "Marx": ["…"], "Keynes": ["…"], "Hayek": ["…"], "Friedman": ["…"], "North": ["…"], "Buchanan": ["…"]}},
  "ethos":    {"summary": "…", "weights": {"Duties": 0.3, "Consequences": 0.55, "Virtues": 0.15}, "positions": {…}},
  "signal":   {"summary": "…", "nodes": {"Event": "short label", "Transmission": "short label", "Exposure": "short label"}, "positions": {…}},
  "macro":    {"summary": "…", "shifts": {"Demand": -0.6, "Supply": 0, "Policy response": 0.6}, "positions": {…}},
  "geopol":   {"summary": "…", "bearings": {"Actors": "short label", "Interests": "short label", "Constraints": "short label"}, "positions": {…}},
  "game":     {"summary": "…", "players": [{"name": "Fed", "cooperate": "Pause", "defect": "Hike"}, {"name": "White House", "cooperate": "Respect independence", "defect": "Lean on the Fed"}],
               "payoffs": {"Both cooperate": [3, 3], "A acts alone": [4, 2], "B acts alone": [2, 4], "Both defect": [1, 1]}, "positions": {…}},
  "behav":    {"summary": "…", "strength": {"Anchoring": 0.5, "Loss aversion": 0.55, "Herding": 0.75, "Availability": 0.4}, "positions": {…}}
}}
```

Position keys must match `data/news/frameworks.json` exactly, including case and hyphens. Each reading is an array of plain-text paragraphs, 30 to 100 words in total. The `summary` is one sentence of 220 characters or fewer. It is the headline of the lens and says what this lens reveals about this story.

## The eight frameworks and their objects

| Framework | Positions | Object on the page | Extra data |
| --- | --- | --- | --- |
| **Spectrum**: political positions | Far left · Centre-left · Centre · Centre-right · Far right | A semicircular red-to-violet-to-blue gauge. The needle swings to the selected position. | none |
| **Prism**: economic thinkers | Smith · Marx · Keynes · Hayek · Friedman · North · Buchanan | A glass prism splitting white light into seven rays, one per thinker | `focus`: the thinker who explains the story best. It is starred and opens first. |
| **Ethos**: ethical arguments | Duties · Consequences · Virtues | A triangle with a dot placed by the weights | `weights`: 0–1 each, summing to 1. They give where the moral weight of the story falls. |
| **Signal**: market transmission | Event · Transmission · Exposure | A three-node circuit with a pulse running along it | `nodes`: a label of under 60 characters for each node |
| **Macro**: the economy | Demand · Supply · Policy response | An AD–AS chart with shifted curves, plus a policy lever | `shifts`: −1 to 1. Demand and Supply move their curve (negative is left). Policy response sets the lever (negative eases, positive tightens). |
| **Geopol**: geopolitics | Actors · Interests · Constraints | A compass rose whose needle turns to each bearing | `bearings`: a label of under 60 characters for each |
| **Game**: strategic choices | Both cooperate · A acts alone · B acts alone · Both defect | A 2×2 payoff matrix with pure-strategy equilibria ringed automatically | `players`: two players, A first, each with `name`, `cooperate` and `defect` move labels. `payoffs`: ordinal ranks from 4 (best) to 1 (worst) as `[A, B]`. "A acts alone" means A defects while B cooperates. |
| **Behav**: behavioural biases | Anchoring · Loss aversion · Herding · Availability | Four VU meters | `strength`: 0–1 for each bias |

### Calibrating the numbers

The numbers are editorial judgements that make each diagram honest at a glance. They are not measurements.

- **Ethos weights**: ask which question a careful reader would argue about longest. Give it about 0.5. Never let any weight fall to 0.
- **Macro shifts**: ±0.6 or more for a direct shock such as a rate decision or a supply outage. ±0.2 or less for a second-order effect. Use 0 when there is no channel.
- **Game payoffs**: choose the standard game that fits. In a prisoner's dilemma (`3,3 / 4,1 / 1,4 / 2,2`), mutual defection is stable. In chicken (`3,3 / 4,2 / 2,4 / 1,1`), mutual defection is the worst outcome for both. In a coordination game, both cooperating is best for both. The readings must agree with the ringed cells.
- **Behav strength**: about 0.8 when the bias drives the story's framing. About 0.5 when it is present. About 0.3 when it is marginal.

## Key figures and charts

Each metric takes `id`, `label`, `short`, `tag` (a one-word name for narrow screens), `value`, `change`, `asOf`, `source`, a `url` and the `story` it supports. Then add one of the following:

- `series`: `{"kind": "step", "unit": "%", "note": "…", "points": [["YYYY-MM-DD", value], …], "until": "YYYY-MM-DD"}`. Use this for policy rates. Each point is the date the change took effect. Points must be ascending.
- `gauge`: `{"unit": "US$", "min": 60, "max": 130, "value": 89.7, "previous": 90.75, "marks": [{"value": 125, "label": "…"}]}`. Use this for a price against a reference level.

`charts` lists comparison charts by metric id. A chart may only compare series in the same unit (one axis, never two). The board shows the chart with a hover crosshair, keyboard stepping (arrow keys) and a data table. Every series point must come from the cited source. Never interpolate.

## Interim updates

## Depth fields (every lens, every story)

Each lens entry also carries:

- `fit`: `{"level": "blazing" | "smouldering" | "frosted", "reason": "one sentence"}`. Blazing means the lens explains the story; Smouldering means it adds something secondary; Frosted means it barely applies. The page opens on the best-fitting lens and dims Frosted ones.
- `takeaway`: two or three sentences that settle what the lens shows. Shown at the end of the deep read.
- `deep`: `{"<position>": ["para", …]}` with two to four paragraphs (170 to 280 words in all) for every position, required: a position without one shows "still being written". This is the cracking-read layer: real ideas, origins and the story's facts together.
- `sources` (optional): `[{"label": "…", "url": "https://…", "note": "…"}]`. The Cedent story link is added automatically.

Inside any reading, `{{concept-id}}` or `{{concept-id|shown text}}` marks a concept. The id must exist in `data/news/concepts.json` with `name`, `gist`, `who`, `work` and `year`; the validator rejects unknown ids. Add a concept only when its origin can be named accurately.

Story-level `tldr`: `{"line": "one or two sentences, under 140 characters", "verdict": "one poetic, brutally blunt sentence naming the lenses that matter and the ones that don't (lens names are highlighted by fit automatically)", "lenses": {"<framework id>": "one punchline under 90 characters", …}}`. It opens from the ⚡ beside each story title as a card over a dimmed page, with lenses ordered by fit and Frosted lenses folded into an "asleep" line.

Prism also takes `cards`: `{"<thinker>": {"verdict": "one or two words", "watch": "the next thing they'd look at", "spar": "<another Prism thinker>"}}`. These appear under the thinker card.

Prism and Ethos position metadata (school, emblem, key idea, and for Ethos a sourced quote) lives in `frameworks.json`. A Prism thinker may also carry `primer`, shown as "Meet the thinker" under every deep read for that thinker: `{"read": ["para", …], "takeaway", "markets": "how they would read a week of markets", "concepts": [{"name", "gist", "work", "year"}], "reading": [{"title", "year"}], "by"}`. Grok drafts these into `grok-bank/frameworks/<slug>.json` (fields name, school, dates, long_read, takeaway, concepts, how_they_read_markets, further_reading); check the facts and dates, cut repeats, take out dashes, then copy them in. Smith, Marx, Keynes, Hayek and Buchanan are in; Friedman and North are still to come. Thinkers with no Prism position (Veblen so far) stay in `grok-bank/` for later. Each framework's `how` and `use` notes for the small info toggle are there too.

Interim items (`data/news/interim.json`) keep their single `frameworks: [{name, reading}]` list. `editorial/interim-grok.md` covers the morning desk handoff.

## Prompt for drafting a story's frameworks (Grok or Claude)

> You are drafting the FRAMEWORKS readings for one Oddly Enough desk story. I will attach the Cedent edition text for the story, `data/news/frameworks.json` and `editorial/frameworks.md`. Return one JSON object in the "shape of one story" above, covering all eight frameworks and every position. Use only facts in the attached text or its linked sources, and quote nothing that is not quoted there. Write the middle Spectrum positions as their strongest fair advocate would, and the Far left and Far right in a derisive composite voice. Keep short readings to 30–100 words, plain text, Australian spelling. Add `fit`, `takeaway` and `deep` for every lens as described under Depth fields, marking concepts with `{{concept-id}}` from `concepts.json`. Choose diagram numbers with the calibration rules, and make sure the Game readings agree with the equilibria your payoffs imply. Return only the JSON.
