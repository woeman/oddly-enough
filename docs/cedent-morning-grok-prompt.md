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
- Use the news of the last 24 hours to about 6am Sydney time: markets (Wall Street close, ASX futures, AUD, gold, bitcoin), central banks, Australian economic and political news, reinsurance and insurance, cyber.
- Every real figure gets <span class="real" title="Real figure, sourced">●</span> after it and a named, linked source. Give times in AEDT, or say (US) for a US date.
- Never invent a fact, a quote from a real person or a figure. Leave a story out rather than guess, and list what you left out in The Crown's Confessional on page 3.

VOICE
- The Crown addresses its pitiful subjects: dry, wry, quick, Australian. Short sentences. The joke sits on top of the facts, never instead of them.
- Invented things (letters, overheard lines, the worked example, Nightcap, and the For Frameworks takes) are clearly invented. Each invented speaker line ends "— who they are · invented". Say once on the front page and once in the Colophon what is invented.

HEADINGS
- No satire or "invented" labels in any heading. Write "Overheard on the Bond Desk", not "Overheard on the Bond Desk · satire". Keep ● in a heading only for a real figure ("Gold ●").

THE THREE PAGES, in this order
1. Front page: the Crown's proclamation (h2, deck, one paragraph naming every story), then each main story, then the market cards (S&P 500, AUD/USD, Dow, ASX 200 futures, gold, bitcoin: price first, then change and time), The Royal Gazette of Rate Decisions table, Overheard on the Bond Desk, The Battler's Lament, Quote of the Day (a real quote, sourced), Letters to the Crown.
2. The Penthouse & The Shop Floor: reinsurance by layer, a worked loss-ratio example, the shop-floor briefs.
3. Markets & The Record: The Closing Bell (prices first, each with its time), The Crown's Confessional (what you could not confirm and left out, and what is coming next), Sources (one list of every outlet, headline and date), then The Colophon last.
   Do not write a ticker, horoscopes, classifieds, obituaries, mock company tables or extra letters to the editor: the site adds its own Back Pages from a separate bank.
   Cedent is pure satire: no page of left-right opinion takes. The site links each main story to its Frameworks readings instead.

FOR FRAMEWORKS (after the Colophon, in <section id="for-frameworks" hidden>; it is not printed in Cedent)
- For each main story: an <h3> with the story's headline, then four takes as <p>: Far left (derisive), Centre-left (measured), Centre-right (measured), Far right (derisive), each ending "Reading: {thinker} ({dates}), {one line on the idea}". Thinkers' ideas are paraphrased, never quoted.

EACH STORY, in this order
Kicker (one short line), headline (h3), deck (one or two sentences), byline, ART note, paragraphs, Chaser (a paragraph starting <b>Chaser</b>, one line), Sources (one paragraph starting <b>Sources</b>, outlet names linked to the pages).

FIGURE LISTS
One <li> per figure as "Name · value". Name at most 24 characters, value at most 22, numbers only; a change is "from → to".

PICTURES
Where a picture goes, write an ART note: <!-- ART id="cedent-{NN}-short-name" size="1500x1000" --> then a "scene" (one visual joke, big shapes that read on a phone, invented figures only, no real person's likeness), a "format" line and a one-line caption that describes that same scene. Main stories 1500x1000. Short items, market cards and the Colophon 800x800. One ART note per story or short item.

THE COLOPHON (last thing on page 3)
- Heading exactly: The Colophon
- One paragraph: a short word from the Crown, saying once what in this edition is invented.
- A glossary (<dl>) of 5 to 8 terms from today's stories. Each definition is accurate first, so a reader learns what the term means, then super derisive and satirical in its last clause: aim at the jargon and the institutions, never at readers or private people. Example: "MYEFO: the Mid-Year Economic and Fiscal Outlook: the budget's December sequel, in which Treasury explains why May's numbers were wrong. Released when you are buying prawns, on purpose."
- The closing line: "Written with AI from the sources listed. Not financial advice."

When done, reply with the file location (or the download), the number of ART notes, and anything you left out.
```

After Grok: Claude imports the edition into `data/cedent/no-N.json` (three pages; each main story's
`h3` block gets `"fw": "<desk story id>"`, which adds the Frameworks link), moves the For Frameworks
takes into the Spectrum lens of `data/news/desk.json`, then runs
`node tools/cedent-art-brief.mjs N` to make the ChatGPT prompt (see the ChatGPT template).
