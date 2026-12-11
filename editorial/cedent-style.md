# Cedent house style

The rules every edition follows, whoever writes it. Grok's and ChatGPT's morning prompts
(`docs/cedent-morning-grok-prompt.md`, `docs/cedent-morning-chatgpt-prompt.md`) carry them, and the
template (`cedent-blocks.css`, `js/news.js`) enforces the layout ones by itself.

## Voice

- A satirical Australian finance paper, written as the Crown addressing its subjects. Dry, wry and
  quick; the joke sits on top of facts that are real, sourced and timed.
- Every real figure carries ● and a source. Anything invented (letters, overheard quotes, the
  Four Benches, the worked example, Nightcap) is invented in full, never half-true.
- Short sentences. No hedging filler, no "it remains to be seen".

## Headings

- No satire or "invented" labels in headings. `Overheard on the Bond Desk`, not
  `Overheard on the Bond Desk · satire, all of it`. The template strips them anyway.
- The front-page note and the Colophon say once, plainly, what is invented. Each invented speaker
  still ends with `· invented` after the name, in the line itself, not the heading.
- ● stays in a heading when the item is a real, sourced figure (`Gold ●`).

## Order of a story

Kicker, headline, deck, byline, picture, paragraphs, Chaser, Sources. Sources are one paragraph
starting `<b>Sources</b>`; the template folds them shut. The full source list sits at the back of
page 4, folded.

## Sections

1. Front page: the Crown's proclamation, the lead story, then the other main stories, the market
   cards (prices first), the Rate Decisions table, Overheard, the Battler's Lament, Quote of the Day,
   Letters.
2. The Four Benches: each story's facts, then four takes (The Barricade, The Commons, The Counting
   House, The Ramparts) with one reading each, then "Who are these people?".
3. The Penthouse & The Shop Floor: reinsurance by layer, the loss ratio worked example, briefs.
4. Markets & The Record: The Closing Bell (prices first, the picture beside them), the Crown's
   Confessional, The Colophon, and Sources, folded, at the very back (the template moves them there).

## The Back Pages

The template adds The Back Pages to every edition, just before the Colophon: a ticker tape (four
lines), The Mock Board (five invented companies with made-up prices), one obituary, one classified
from each section, two Letters to the Editor, three Market Stars signs (the rest folded) and three
More Terms (the rest of the glossary folded). The picks change with the edition's date.

- The words come from Grok's banks in `text/grok-bank/cedent-*.md`, built into
  `data/cedent/extras.json` by `node tools/cedent-extras.mjs`. Neither Grok's morning prompt nor
  the edition writes them.
- Everything there is invented and says so once at the top. Before a bank goes in, check it names
  no real company, person, brand or product: rename look-alikes so they read as made up
  (QuantumLurch, Rearguard Mosaic), and swap brands for plain words (earbud, market-data terminal).
- To top a bank up, ask Grok for more in the same format, add them to the markdown file, run the
  tool and commit both files.

## The Colophon glossary

- Five to eight terms from that day's stories, accurate first, then savage. The definition must
  teach a reader what the term means; the last clause takes it apart.
- Super derisive and satirical, never vague. Aim at the jargon and the institutions, not at readers
  or private people.
- Example: **MYEFO** · the Mid-Year Economic and Fiscal Outlook: the budget's December sequel, in
  which Treasury explains why May's numbers were wrong. Released when you are buying prawns, on purpose.
- Example: **Combined ratio** · claims plus expenses, as a share of premium. Under 100% the insurer
  made money on underwriting; over 100% it made money on your money instead, and calls that a strategy.

## Pictures

| Slot | Shape | How it shows on desktop | On a phone |
| --- | --- | --- | --- |
| Main story (h3) | 3:2 landscape, 1500×1000 | Full width of a two-column story, or the first column | Full width above the story |
| Second story picture | 3:2 or 4:5 | Floats right in the text, text wraps round it | Its own block |
| Short item, market card, section head | Square, 800×800 | Small square beside the heading | 88 px square |
| The Colophon | Square, 800×800 | Floats right, about a quarter of the width; the word and glossary run beside and under it | Its own block |
| The Closing Bell | Square, 800×800 | A title picture beside the price table, never above it | Its own block |

- Cedent etching only: cream paper, navy line, fine cross-hatching, one rust accent at most, no real
  person's likeness, no lettering unless the brief quotes a word.
- Every caption describes what is in its own picture. If a picture changes, its caption changes.
- No picture repeats from an earlier edition.
- Art briefs: `node tools/cedent-art-brief.mjs N` lists every slot with a fixed file name
  (`art/cedent/no-N/p{page}-b{block}.webp`) and writes `art-briefs/no-N.md` with the ChatGPT prompt.

## Desktop layout (the template does this; nothing is set by hand)

- 1024 px and wider: a compact broadsheet. Long stories, and any story with a title picture, set in
  two columns with a hairline rule; short pieces stay one column.
- Small pictures float right and the text wraps; title pictures span the column above the text.
- The four benches sit two by two; their reading notes line up.
- Market cards sit in a three-column grid with the price first.
- Sources are folded everywhere, at the end of each story and at the back of page 4.

## Phone layout

Fixed. Change nothing below 1024 px without asking Will first.

## The disclaimer

The short AI disclaimer (top of the site, and the Colophon's closing line) is the only standing
notice. Don't add longer ones.
