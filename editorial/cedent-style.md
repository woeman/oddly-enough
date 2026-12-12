# Cedent house style

The rules every edition follows, whoever writes it. Grok's and ChatGPT's morning prompts
(`docs/cedent-morning-grok-prompt.md`, `docs/cedent-morning-chatgpt-prompt.md`) carry them, and the
template (`cedent-blocks.css`, `js/news.js`) enforces the layout ones by itself.

## Voice

- A satirical Australian finance paper, written as the Crown addressing its subjects. Dry, wry and
  quick; the joke sits on top of facts that are real, sourced and timed.
- Every real figure carries ● and a source. Anything invented (letters, overheard quotes, the
  worked example, Nightcap) is invented in full, never half-true.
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
page 3, folded.

## Sections

Cedent is pure satire. Left-right opinion takes belong in Frameworks (the Spectrum lens), never on a
Cedent page: no Four Benches.

1. Front page: the Crown's proclamation, the five main stories, the market board (prices first),
   the Rate Decisions table, Overheard, the Battler's Lament, Quote of the Day, Letters.
2. The Penthouse & The Shop Floor: the reinsurance article, Penthouse briefs, the loss ratio worked
   example, then the Shop Floor briefs.
3. Markets & The Record: The Closing Bell (prices first, the picture beside them), the Crown's
   Confessional, The Colophon, and Sources, folded, at the very back (the template moves them there).

## How full an edition is (the minimums, every week)

Set 12 Dec 2026 after No. 6 came out thin ("these aren't articles, they're paragraphs"). An
edition that misses one of these is not ready; fill it from real reporting, never by padding.

| Part | Minimum |
| --- | --- |
| Main stories (front page) | Five, each 450 to 800 words in 8 to 14 paragraphs |
| Each main story holds | What happened with the figures; the background (why it happened); what it means for insurers and for an ordinary reader's super, mortgage or bills; what comes next, with dates; one or two cross-heads; a Chaser; Sources |
| Market board (front page) | On a desktop the cards share one grid: a 96px picture slot (an empty frame until drawn), then name, figure and note in the same positions. At least 12 sourced, timed figures: S&P 500, Nasdaq, Dow, ASX 200, Nikkei, Hang Seng, FTSE 100, AUD/USD, gold, Brent, iron ore, Australian 10-year; add US 10-year, VIX and bitcoin when found. Each card: price, change, the time it was taken, a linked source, one line on what moved it |
| Section openers (The Penthouse, The Shop Floor) | A line under the name and 4 to 6 "Name · value" key figures from the section, each sourced in the section |
| The Penthouse | One full article (450 to 800 words, as above) plus at least two briefs, plus the worked example |
| The Shop Floor | At least eight briefs, 60 to 120 words each, each with a fact and a source |
| Overheard on the Bond Desk | At least four lines |
| The Battler's Lament | At least four lines, each a different place and job |
| Letters to the Crown | At least four letters, each with a Crown reply of two to four sentences whose facts are real and sourced |
| The Closing Bell | Every figure on the board, plus the week's moves, bond yields and the dollar against yen, euro, pound and yuan |
| The Confessional | Every figure looked for and left out, every place sources disagreed, and what is coming next |
| The Nightcap (invented, labelled) | 300 to 450 words: an opening line, "The week in five lines" (five `li`, each a real figure from the edition), two or three paragraphs of the Crown's reflection, "What the Crown will watch" with dates, and a one-line sign-off. Its picture follows the opening line so it sits beside the text on a desktop |
| The Colophon | Three paragraphs (who Cedent is for and how the edition was checked; what is invented and how the pictures are made; the edition in numbers: words, stories, briefs, cards, sources, pictures drawn and still to draw), then a glossary of every technical term the edition uses, at least 25 terms, alphabetical, and the closing disclaimer line |
| Frameworks (News desk) | Every lens has a deep read for every position (2 to 4 paragraphs, 170 to 280 words), so no position shows "still being written". See `editorial/frameworks.md` |

- A figure that cannot be confirmed is left out and named in the Confessional; it is never guessed
  to fill a slot. A price taken during trading says so ("11:29am Singapore time, intraday").
- Cross-heads inside a main story are `h5` blocks in the JSON (an `h4` would start a new card).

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

- Every technical term the edition uses (at least 25), alphabetical, accurate first, then savage. The definition must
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
- Each main story ends with a small link to its eight readings in Frameworks.
- Market cards sit in a three-column grid with the price first. A card with no picture yet still
  shows as a card.
- A section opener (The Penthouse, The Shop Floor) shows, beside its picture, "In this section" (a
  list of its stories and briefs that jumps to each) and "At a glance" (its "Name · value" lines).
  On a phone the opener stays as it was.
- Short pieces with at most one small picture (Penthouse briefs, the newer Shop Floor briefs) sit
  two to a row; a small picture that follows a paragraph sits beside that paragraph.
- Sources are folded everywhere, at the end of each story and at the back of page 3.

## Phone layout

Fixed. Change nothing below 1024 px without asking Will first.

## The disclaimer

The short AI disclaimer (top of the site, and the Colophon's closing line) is the only standing
notice. Don't add longer ones.
