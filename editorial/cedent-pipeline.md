# Cedent: from three drafts to a finished edition in one go

> **Replaced on 12 December 2026 by the daily Cedent:** [`docs/cedent-daily/README.md`](../docs/cedent-daily/README.md). Grok now writes JSON that the site builds and publishes by itself; this page is kept for the record.

Grok writes the words, ChatGPT draws the pictures, Claude puts them together. The layout is
automatic: every edition uses one shared template (`cedent-blocks.css`, laid out by
`js/news.js` and `js/cedent-folio.js`), so nothing is formatted by hand. For that to work, each
of the three has to deliver in the shape below.

## 1. Grok: the text

**Deliver:** one HTML file, `site/library/cedent/no-N.html` in `woeman/sunday-papers`, laid out
like No. 5, minus its Four Benches page. Plain structure only: no inline styles, no floats, no layout tables.

**Sections.** Three pages, in this order, each opening with its title:
1. Front page
2. The Penthouse & The Shop Floor
3. Markets & The Record (ends with the Colophon)

There is no Four Benches page any more (dropped 11 Dec 2026, Will's call): it repeated the
Spectrum lens in Frameworks. Grok still writes the four takes per main story, in a hidden "For
Frameworks" section after the Colophon; they go into `data/news/desk.json` (Spectrum), not into
Cedent. On import, each main story's `h3` block gets `"fw": "<desk story id>"`, and the template
ends that story with a link to its eight Frameworks readings.

**Each story**, in this order:
- Kicker: one short line, e.g. `The AI Margin Call · Wall Street · The Neoclouds`
- Headline (`<h3>` for a main story, `<h2>` for a section banner or short item)
- Deck: one or two sentences
- Byline (optional)
- An ART note for its picture (see below)
- Paragraphs
- Chaser (optional): a paragraph that starts with `<b>Chaser</b>`
- Sources: one paragraph that starts with `<b>Sources</b>`, then outlet names linked to the
  pages. It is folded into a closed "Sources" toggle automatically.

**How much.** Every edition meets the minimums in "How full an edition is" in
`editorial/cedent-style.md`: five main stories of 450 to 800 words, at least 12 market cards, at
least eight Shop Floor briefs, four or more Overheard lines, laments and letters, and "Name · value"
key figures under each section opener.

**Short items** (market figures, Overheard, Letters, the Battler's Lament, Quote of the Day,
Briefs from the Floor): a heading, at most 700 characters of text, and one ART note. They are
set as compact cards with a small picture beside the heading, market items together first and
the satire after. Mark market items with ● (real, sourced figure) in the heading. Never put a
satire or "invented" label in a heading: invented speakers end their own line with `· invented`,
and the front page and Colophon say once what is invented (see `editorial/cedent-style.md`).

**Figure lists** (the Margin Ledger and anything like it): one `<li>` per figure, written
`Name · value`.
- The name is at most 24 characters: `Neocloud capex 27–30 (BI)`, not `Neocloud capex, 2027–30 (BI)`.
- The value is at most 22 characters, numbers only: `49,148.59, −3.13%`.
- A change is `from → to` with both values: `$1.27tn → $754.8bn`.
- Every row must fit on one line of a 390 px phone. Anything longer belongs in a sentence, not a list.

**Real figures.** Put ● (`<span class="real" title="Real figure, sourced">●</span>`) after a real,
sourced figure. Anything invented is labelled as satire or sample.

**Colophon (required, last thing on page 3):** a heading exactly `The Colophon`, three paragraphs
(how the edition was made, what is invented, the edition in numbers), a glossary of every technical term the edition uses, at least 25, (`<dl>` of `<dt>` term and `<dd>`
definition: accurate first, then super derisive), and the closing disclaimer paragraph. It is set as the edition's closing section
and listed in the Stories menu.

**Pictures in the text.** Where a picture goes, write an ART note:
`<!-- ART id="cedent-NN-short-name" size="1500x1000" -->` followed by the scene, the format and a
one-line caption. Use `cedent-NN-` with the edition number, and a short name of lowercase words
and hyphens. One ART note per story or short item.

## 2. ChatGPT: the pictures

**Deliver:** one WebP per ART note, named exactly `<ART id>.webp`, quality about 80. Cedent
etching style: cream paper, navy line, fine cross-hatching, no lettering unless the brief asks,
no real person's likeness. Keep the subject away from the outer 6% of the frame.

| Picture | Shape and size | How it shows |
| --- | --- | --- |
| Lead story picture | 3:2 landscape, 1500×1000 | Full width above the story, at most about 15rem tall on a phone |
| Other main stories | 3:2 landscape, 1500×1000 (4:5 portrait allowed) | Full width above the story |
| Short item (card) | Square, 800×800 | An 88 px square beside the heading on a phone, 112 px on desktop; full size on a tap |
| Section spot (page heads, the Colophon) | Square, 800×800 | Up to 12rem wide |

Card pictures are seen tiny first: one clear subject, centred, strong silhouette, little detail
at the edges. Each file at most 400 KB; a wide picture may also come as a 720 px wide copy named
`<ART id>-720.webp`.

Never reuse a picture from an earlier edition. If a picture is not ready, deliver nothing for
that id: the page leaves the space out rather than showing a stand-in.

## 3. Claude: putting it together

1. Convert Grok's HTML into `data/cedent/no-N.json`: one block per element (`k` kicker, `h2`,
   `h3`, `h4`, `deck`, `by` byline, `p`, `note` for Sources and small print, `li`, `dt`/`dd`,
   `table`, `art` for an ART note, `colophon` for the Colophon). A cross-head inside a main story
   (Grok's `<h4 class="cross">`) becomes `h5`, so the story stays one piece. Pictures go in each page's
   `plates`, keyed by the block they sit with, with `src`, `width`, `height`, `alt`, and
   `wide: true` for landscape story pictures.
2. Put ChatGPT's files in `art/cedent/no-N/`.
3. Add the edition to `data/cedent/index.json` with `"format": "illustrated"` and
   `"layout": "blocks"`, newest first. The home page takes its picture from the first picture
   on the front page, so nothing else is needed for it.
4. Run the checks (`node tools/stamp.mjs --refs`, then the Checks workflow on the pull request).
   They fail if a figure row wraps, Sources are not folded, a card picture is not a thumbnail,
   the Stories strip does not reach a story, or the Colophon is missing.

## What the template does by itself

- A dark blue **Stories** strip under the Dashboard / Frameworks tabs, always on screen: it names
  the story you are in and opens to every story in the edition, by section.
- Your **reading place** is kept on the device: Frameworks and back via the Dashboard tab, or a
  reload, returns you to the same line.
- On a phone, pictures sit above text, never wrapped by it. On desktop (1024 px and wider) small
  pictures float right and the text wraps round them; title pictures span the column. Every
  picture keeps its shape while loading.
- Figure lists as name-left, value-right rows; Sources folded; the Colophon as the closing
  section.
- **The Back Pages** before the Colophon: ticker, mock share board, obituary, classifieds,
  letters to the editor, market stars and more glossary terms, picked by date from Grok's banks
  (`data/cedent/extras.json`; see "The Back Pages" in `editorial/cedent-style.md`). Nobody writes
  these each morning.

## Standing prompts

The full morning prompts, with every house rule in them, are `docs/cedent-morning-grok-prompt.md`
and `docs/cedent-morning-chatgpt-prompt.md`; the ChatGPT one is made by
`node tools/cedent-art-brief.mjs N`. The short versions below are kept for reference.

### Short versions

**Grok:** "Write Cedent No. N for today in `site/library/cedent/no-N.html`, following
`editorial/cedent-pipeline.md` in woeman/oddly-enough section 1 exactly: three pages, every story
with kicker, headline, deck, ART note, paragraphs and a Sources paragraph; figure lists as
`Name · value` with names of at most 24 characters and values of at most 22; ● on real figures;
end with The Colophon."

**ChatGPT:** "Draw every ART note in Cedent No. N, following section 2 of
`editorial/cedent-pipeline.md`: one WebP per id, named `<id>.webp`, 1500×1000 for stories and
800×800 squares for short items, Cedent etching style, no reused pictures."

**Claude:** "Import Cedent No. N following section 3 of `editorial/cedent-pipeline.md`, open a
pull request, and tell me when the checks pass."
