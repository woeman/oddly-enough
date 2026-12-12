# Cedent morning prompt: Grok (the words)

> **Replaced on 12 December 2026 by the daily Cedent:** [`docs/cedent-daily/README.md`](cedent-daily/README.md). Grok now writes JSON that the site builds and publishes by itself; this page is kept for the record.

Fill in the two blanks marked `{…}` and paste everything inside the box into Grok. The house rules
come from `editorial/cedent-style.md` and `editorial/cedent-pipeline.md`; if those change, change
this too.

```text
Write today's edition of Cedent, a satirical Australian finance newspaper: Cedent No. {N}, dated {weekday day month year}.

WHERE TO SAVE (exactly)
- Repo woeman/sunday-papers, branch main, file site/library/cedent/no-{N}.html. One HTML file, nothing else changed.
- If you cannot write to GitHub, give me the whole file as a download named no-{N}.html. If you cannot do that either, give me the whole file in one code block, nothing before or after it.
- Copy the structure of site/library/cedent/no-5.html in that repo: same masthead, ribbon, datebar line and block order, but three pages: No. 5's page 2, The Four Benches, is gone (see THE THREE PAGES). Plain HTML only: no inline styles, no floats, no layout tables.

NEWS
- State the reporting cutoff once, in the datebar line, as a Sydney time ("News to 6:00am AEDT, Saturday 12 December"). Use the news of the last 24 hours to that cutoff: markets (Wall Street close, ASX, Asia and London closes, AUD, gold, oil, iron ore, bond yields, bitcoin), central banks, Australian economic and political news, reinsurance and insurance, cyber.
- Read the pages themselves, not search snippets. Where sources disagree on a figure, use the one most sources give and say in the Confessional which disagreed.
- Any price taken after the cutoff (a later market refresh) is labelled with its own time; never mix it in unmarked.
- Keep three kinds of statement apart, in every story and every retelling: confirmed facts (sourced), forecasts and claims (say whose, and when they said it: "Swiss Re expects…", "the hackers claim…"), and invented material (labelled, as in VOICE). A subgroup is never a total; a later release can test an earlier decision but never caused it.
- Every real figure gets <span class="real" title="Real figure, sourced">●</span> after it and a named, linked source. Give times in AEDT, or say (US) for a US date.
- Never invent a fact, a quote from a real person or a figure. Leave a story out rather than guess, and list what you left out in The Crown's Confessional on page 3.

VOICE
- The Crown addresses its pitiful subjects: dry, wry, quick, Australian. Short sentences. The joke sits on top of the facts, never instead of them.
- Invented things (letters, overheard lines, the worked example, Nightcap, and the For Frameworks takes) are clearly invented. Each invented speaker line ends "— who they are · invented". Say once on the front page and once in the Colophon what is invented.

HEADINGS
- Lead each section with the reader's question, not the industry's: "If cover gets cheaper, why might your bill still go up?" beats a list of broker forecasts.
- No satire or "invented" labels in any heading. Write "Overheard on the Bond Desk", not "Overheard on the Bond Desk · satire". Keep ● in a heading only for a real figure ("Gold ●").

THE THREE PAGES, in this order
1. Front page: the Crown's proclamation (h2, deck, one paragraph naming every story), then five main stories, then Overheard on the Bond Desk, The Battler's Lament, Quote of the Day (a real quote, sourced), Letters to the Crown.
2. The Penthouse & The Shop Floor. Each opens with its name (h2), one line under it, and four to six key figures as "Name · value" <li> lines (real, sourced in the section). The Penthouse: one full main-length article on reinsurance (layers, prices, terms, what it means for Australian premiums), at least two Penthouse briefs, and a worked loss-ratio example. The Penthouse opens with the reader's renewal question and the mechanism that answers it, then the illustrated calculation (labelled illustrative). The Shop Floor: at least eight briefs on Australian insurance, claims, retail and cyber, each 60 to 120 words with a fact, a source and the consequence for someone local. No Shop Floor brief repeats a page-one story. If you cannot find eight fresh ones, write fewer and say so in the Confessional rather than padding.
3. Markets & The Record: The Closing Bell (prices first: one instrument per row, as Name | Last | Change | % with a signed change, "+1.09%" or "−3.13%", units on the price, and the time each was taken), then the market board, then The Royal Gazette of Rate Decisions table (Court | Rate | Decree, one row per central bank: the Fed and the RBA first, then the ECB, Bank of England, Bank of Japan, Bank of Canada, RBNZ, SNB, People's Bank of China (1-year LPR), RBI, Bank of Korea, Bank Indonesia, Riksbank, Norges Bank, Banxico, Banco Central do Brasil (Selic) and SARB; each row gives the rate, the last decision with its date, and the next meeting, taken from the bank's own statement and linked in the note under the table), then The Crown's Confessional (what you could not confirm and left out, where sources disagreed, and what is coming next), Sources (one list of every outlet, headline and date), then The Colophon last.
   Do not write a ticker, horoscopes, classifieds, obituaries, mock company tables or extra letters to the editor: the site adds its own Back Pages from a separate bank.
   Cedent is pure satire: no page of left-right opinion takes. The site links each main story to its Frameworks readings instead.

HOW MUCH (minimums; these are articles, not paragraphs)
- Five main stories on the front page, each 450 to 800 words in 8 to 14 paragraphs, with one or two cross-heads as <h4 class="cross">. Each covers: what happened, with the figures; the background (why); what it means for insurers and for an ordinary Australian's super, mortgage or bills; what comes next, with dates.
- Market board: at least 12 cards, each an <h2> with the name and ●, the price and change, then one line with the time it was taken, a linked source and what moved it. Cover S&P 500, Nasdaq, Dow, ASX 200, Nikkei, Hang Seng, FTSE 100, AUD/USD, gold, Brent, iron ore and the Australian 10-year yield; add the US 10-year, VIX and bitcoin when you find them. A price taken during trading says so. Leave out any you cannot confirm and say so in the Confessional; never fill a card with a guess.
- At least four Overheard lines, four Battler's Lament lines (each a different suburb or town and job) and four Letters to the Crown, each letter with a Crown reply of two to four sentences whose facts are real and sourced.
- The Closing Bell lists every figure on the board, plus the week's moves, bond yields and the dollar against yen, euro, pound and yuan (RBA 4pm rates).
- The Nightcap (invented, labelled): 300 to 450 words. An opening line, an ART note, "The week in five lines" as an <h4 class="cross"> with five <li> each built on a real figure from today's edition, two or three paragraphs of the Crown's reflection on the week, "What the Crown will watch" as an <h4 class="cross"> with the coming dates, and a one-line sign-off.
- The Colophon: three paragraphs and a glossary of at least 25 terms (see THE COLOPHON).

FOR THE FRONT PAGES (after the Colophon, in <section id="for-front" hidden>; the site builds each section's front page from it)
- For each of the three pages, an <h3> with the page's name, then:
  - Lead: which story leads (its headline as written), a short headline of at most 60 characters, and a deck of at most 30 words that gives the answer or the stakes in plain words.
  - Elsewhere: up to four other stories from that page, each with a short headline of at most 50 characters and a teaser of at most 20 words. Every teaser says something true that the story itself says.
  - Prices (page 1 only): the four market cards to show on the front, by name.
  - Dates to watch (page 3): three to five coming dates, each "date · what happens", taken from the stories.
- No new facts here: every line must be backed by the story it points to.

FOR FRAMEWORKS (after the Colophon, in <section id="for-frameworks" hidden>; it is not printed in Cedent)
- For each main story: an <h3> with the story's headline, then four takes as <p>: Far left (derisive), Centre-left (measured), Centre-right (measured), Far right (derisive), each ending "Reading: {thinker} ({dates}), {one line on the idea}". Thinkers' ideas are paraphrased, never quoted.

EACH STORY, in this order
Kicker (one short line), headline (h3), deck (one or two sentences), byline, ART note, paragraphs with one or two <h4 class="cross"> cross-heads, Chaser (a paragraph starting <b>Chaser</b>, one line), Sources (one paragraph starting <b>Sources</b>, outlet names linked to the pages).

FIGURE LISTS
One <li> per figure as "Name · value". Name at most 30 characters, value at most 22; a change is "from → to".

PICTURES
Where a picture goes, write an ART note: <!-- ART id="cedent-{NN}-short-name" size="1500x1000" --> then a "scene" (one visual joke, big shapes that read on a phone, invented figures only, no real person's likeness), a "format" line and a one-line caption that describes that same scene. Main stories 1500x1000. Short items, market cards, briefs and the Colophon 800x800. One ART note per story, market card and brief.

THE COLOPHON (last thing on page 3)
- Heading exactly: The Colophon
- Three paragraphs: who Cedent is for and how today's edition was read and checked; what in this edition is invented, said once, and how the pictures are made; the edition in numbers (words, main stories, briefs, market cards, sources, ART notes).
- A glossary (<dl>) of every technical term today's edition uses, at least 25, in alphabetical order. Each definition is accurate first, so a reader learns what the term means, then super derisive and satirical in its last clause: aim at the jargon and the institutions, never at readers or private people. Example: "MYEFO: the Mid-Year Economic and Fiscal Outlook: the budget's December sequel, in which Treasury explains why May's numbers were wrong. Released when you are buying prawns, on purpose."
- The closing line: "Written with AI from the sources listed. Not financial advice."

When done, reply with the file location, the reporting cutoff (or the download), the word count of each main story, the number of market cards, briefs, Overheard lines, laments and letters, the number of ART notes, and anything you left out.
```

After Grok: Claude checks the counts against "How full an edition is" in `editorial/cedent-style.md`
and fills any gap from real reporting before import. Claude imports the edition into
`data/cedent/no-N.json` (three pages; each main story's `h3` block gets `"fw": "<desk story id>"`,
which adds the Frameworks link; cross-heads become `h5`), moves the For Frameworks
takes into the Spectrum lens of `data/news/desk.json`, then runs
`node tools/cedent-art-brief.mjs N` to make the ChatGPT prompt (see the ChatGPT template).
The For the front pages section becomes each page's `front` object in `data/cedent/no-N.json`
(`lead`, `elsewhere`, `prices`, `dates`; see No. 6 for the shape). Check each short headline and teaser
against its story before import: they are read first and most.
