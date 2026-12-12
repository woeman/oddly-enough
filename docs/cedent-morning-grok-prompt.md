# Cedent morning prompt: Grok (the words)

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
- Use the news of the last 24 hours to about 6am Sydney time: markets (Wall Street close, ASX, Asia and London closes, AUD, gold, oil, iron ore, bond yields, bitcoin), central banks, Australian economic and political news, reinsurance and insurance, cyber.
- Read the pages themselves, not search snippets. Where sources disagree on a figure, use the one most sources give and say in the Confessional which disagreed.
- Every real figure gets <span class="real" title="Real figure, sourced">●</span> after it and a named, linked source. Give times in AEDT, or say (US) for a US date.
- Never invent a fact, a quote from a real person or a figure. Leave a story out rather than guess, and list what you left out in The Crown's Confessional on page 3.

VOICE
- The Crown addresses its pitiful subjects: dry, wry, quick, Australian. Short sentences. The joke sits on top of the facts, never instead of them.
- Invented things (letters, overheard lines, the worked example, Nightcap, and the For Frameworks takes) are clearly invented. Each invented speaker line ends "— who they are · invented". Say once on the front page and once in the Colophon what is invented.

HEADINGS
- No satire or "invented" labels in any heading. Write "Overheard on the Bond Desk", not "Overheard on the Bond Desk · satire". Keep ● in a heading only for a real figure ("Gold ●").

THE THREE PAGES, in this order
1. Front page: the Crown's proclamation (h2, deck, one paragraph naming every story), then five main stories, then the market board, The Royal Gazette of Rate Decisions table, Overheard on the Bond Desk, The Battler's Lament, Quote of the Day (a real quote, sourced), Letters to the Crown.
2. The Penthouse & The Shop Floor. Each opens with its name (h2), one line under it, and four to six key figures as "Name · value" <li> lines (real, sourced in the section). The Penthouse: one full main-length article on reinsurance (layers, prices, terms, what it means for Australian premiums), at least two Penthouse briefs, and a worked loss-ratio example. The Shop Floor: at least eight briefs on Australian insurance, claims, retail and cyber, each 60 to 120 words with a fact and a source.
3. Markets & The Record: The Closing Bell (prices first, each with its time), The Crown's Confessional (what you could not confirm and left out, where sources disagreed, and what is coming next), Sources (one list of every outlet, headline and date), then The Colophon last.
   Do not write a ticker, horoscopes, classifieds, obituaries, mock company tables or extra letters to the editor: the site adds its own Back Pages from a separate bank.
   Cedent is pure satire: no page of left-right opinion takes. The site links each main story to its Frameworks readings instead.

HOW MUCH (minimums; these are articles, not paragraphs)
- Five main stories on the front page, each 450 to 800 words in 8 to 14 paragraphs, with one or two cross-heads as <h4 class="cross">. Each covers: what happened, with the figures; the background (why); what it means for insurers and for an ordinary Australian's super, mortgage or bills; what comes next, with dates.
- Market board: at least 12 cards, each an <h2> with the name and ●, the price and change, then one line with the time it was taken, a linked source and what moved it. Cover S&P 500, Nasdaq, Dow, ASX 200, Nikkei, Hang Seng, FTSE 100, AUD/USD, gold, Brent, iron ore and the Australian 10-year yield; add the US 10-year, VIX and bitcoin when you find them. A price taken during trading says so. Leave out any you cannot confirm and say so in the Confessional; never fill a card with a guess.
- At least four Overheard lines, four Battler's Lament lines (each a different suburb or town and job) and four Letters to the Crown, each letter with a Crown reply of two to four sentences whose facts are real and sourced.
- The Closing Bell lists every figure on the board, plus the week's moves, bond yields and the dollar against yen, euro, pound and yuan (RBA 4pm rates).
- The Nightcap (invented, labelled): 300 to 450 words. An opening line, an ART note, "The week in five lines" as an <h4 class="cross"> with five <li> each built on a real figure from today's edition, two or three paragraphs of the Crown's reflection on the week, "What the Crown will watch" as an <h4 class="cross"> with the coming dates, and a one-line sign-off.
- The Colophon: three paragraphs and a glossary of at least 25 terms (see THE COLOPHON).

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

When done, reply with the file location (or the download), the word count of each main story, the number of market cards, briefs, Overheard lines, laments and letters, the number of ART notes, and anything you left out.
```

After Grok: Claude checks the counts against "How full an edition is" in `editorial/cedent-style.md`
and fills any gap from real reporting before import. Claude imports the edition into
`data/cedent/no-N.json` (three pages; each main story's `h3` block gets `"fw": "<desk story id>"`,
which adds the Frameworks link; cross-heads become `h5`), moves the For Frameworks
takes into the Spectrum lens of `data/news/desk.json`, then runs
`node tools/cedent-art-brief.mjs N` to make the ChatGPT prompt (see the ChatGPT template).
