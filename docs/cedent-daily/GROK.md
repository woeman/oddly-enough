# Cedent: the eight Grok prompts

Grok writes the whole paper and its Frameworks readings. Use **one Grok chat** for all eight, in order:
each prompt leans on what Grok wrote before it. Paste a prompt, wait for Grok to say it saved, paste the next. Grok saves one file at a time and reads
each back before going on; it offers a download only if GitHub refuses the same file three times.
Nothing to fill in: Grok works out today's date (Sydney) itself.

- **Set 1 (the paper):** prompt 1 is page 1, prompt 2 is page 2, prompt 3 is page 3, prompt 4 is the
  Frameworks reading for main story 1.
- **Set 2 (Frameworks):** prompts 5 to 8 are the readings for main stories 2 to 5.

The site publishes on its own a few minutes after Grok saves: the paper once all three pages are in, each
Frameworks reading as it lands, the pictures as ChatGPT saves them. If something is wrong with a file, the
site says what in `incoming/cedent/<date>/REPORT.md`, with a message to paste back to Grok.

The shapes Grok copies are in this folder: `example-edition-1.json`, `example-edition-2.json`,
`example-edition-3.json` (Cedent No. 6, the edition this layout was built on) and `example-fw.json`
(one of its Frameworks stories).

---

## Set 1

### Prompt 1 · page 1 and the day's details

```text
You are writing today's edition of Cedent, a satirical Australian finance newspaper in the Oddly Enough site (GitHub repo woeman/oddly-enough). Today means today's date in Sydney (AEDT). Cedent comes out every day in exactly the same layout; only the news, the words and the pictures change. You write all of it, in eight parts, in this chat. This is part 1 of 8: the day's details and page 1. Read every rule here; parts 2 to 8 use the same rules.

WHERE TO SAVE (exactly; every part the same way)
- Repository woeman/oddly-enough. Branch grok/cedent-YYYY-MM-DD with today's Sydney date (for example grok/cedent-2026-12-13). Create it from main if it doesn't exist; reuse it if it does.
- This part is the file incoming/cedent/YYYY-MM-DD/edition-1.json (same date). Change no other file and open no pull request. The site picks the file up by itself.
- ONE FILE AT A TIME. Save exactly one file per commit. Never save files in parallel, never put several files in one save, and never start a save while another is still going: GitHub refuses overlapping saves to the same branch.
- CHECK IT LANDED. After each save, read the file back from the branch (https://raw.githubusercontent.com/woeman/oddly-enough/grok/cedent-YYYY-MM-DD/incoming/cedent/YYYY-MM-DD/edition-1.json) and confirm it is there in full before you do anything else.
- IF GITHUB REFUSES (for example "concurrent push", a conflict or a timeout): wait about 30 seconds, take the branch's newest commit, and save that one file again on its own. Up to 3 tries for that file.
- DOWNLOAD ONLY AS A LAST RESORT. Only after 3 failed tries for this file, give me it as a download named edition-1.json and tell me which file it is and the error GitHub gave. If you can't do that either, give me the whole file in one code block with nothing before or after it. Never offer a download for a file that saved.
- When done, reply in three lines: where you saved it (and that you read it back), your news cutoff, and anything you left out.

THE FORMAT
- One JSON file, valid JSON: double quotes around every key and string, no comments, no trailing commas.
- Open https://raw.githubusercontent.com/woeman/oddly-enough/main/docs/cedent-daily/example-edition-1.json and copy its shape exactly: the same keys, the same order of sections, the same block types. It is a real past edition; write today's news, never its words.
- Text goes in "x" and may use only these HTML tags: <b>, <i>, <a href='https://…'>, <q>, <br>. Write HTML attributes in single quotes so the JSON stays valid. No other HTML, no styles, no scripts.
- Put ● directly before every real, sourced figure (●4.85%, ●US$84.77). The site turns it into the real-figure mark. Never put ● on an invented or sample figure.
- Blocks are {"t": type, "x": text}. Types: "k" kicker (one short line above a headline), "h2" section heading, "h3" main-story headline, "h4" brief or item headline, "h5" cross-head inside a story, "deck" standfirst, "by" byline, "p" paragraph, "li" list line, "note" small print (a Sources line starts with <b>Sources</b>), "q" pull quote, "s" a market price line, "table" (with "rows": [["Head","Head"],["cell","cell"]]), "art" a picture, "colophon" the Colophon.
- "ref": give a short label (lowercase, hyphens) to any block the front page points at, and use that label in "front". Labels are unique in the file.
- Pictures: {"t": "art", "id": "short-name", "size": "1500x1000" or "800x800", "scene": "…", "x": "caption", "alt": "…"}. id: lowercase words and hyphens, unique in the edition (it becomes the file name ChatGPT saves). scene: one visual joke in big shapes that read on a phone, invented figures only, no real person's likeness, no words in the picture. x: a one-line wry caption that matches the scene. alt: one plain sentence describing the picture for a blind reader. Main stories 1500x1000, placed straight after the byline. Section headings 800x800, placed straight after the h2. Market cards never get a picture (they have standing engravings).

NEWS
- Use the news of the last 24 hours to your cutoff (say it once, as a Sydney time, in the proclamation's note: "News to 6:00am AEDT, Sunday 13 December"). Markets (Wall Street, ASX, Asia, London, the dollar, gold, oil, iron ore, bond yields, bitcoin), central banks, Australian economy and politics, insurance and reinsurance, cyber, and the world news that moves money.
- VARIETY: the five main stories must cover at least four different areas, and no more than two may be about share markets or interest rates. Look widely: trade, energy, housing, jobs, tech, climate and disasters, food, transport, a company's fall, a court ruling, a strange market. Lead with the most important story, not the most familiar one. Don't repeat yesterday's five stories unless something big changed; check yesterday's edition at https://raw.githubusercontent.com/woeman/oddly-enough/main/data/cedent/index.json.
- Read the pages themselves, not search snippets. Where sources disagree on a figure, use the one most give and say so on page 3.
- Keep three kinds of statement apart in every story: confirmed facts (sourced), forecasts and claims (say whose, and when they said it), and invented material (labelled). Never invent a fact, a figure or a quote from a real person. Leave a story out rather than guess.
- Times in AEDT, or say (US) for a US date.

VOICE
- The Crown addresses its pitiful subjects: dry, wry, quick, Australian, cheeky. Short sentences. The joke sits on top of the facts, never instead of them. Aim at institutions and jargon, never at readers or private people.
- Invented things (Overheard, the Battler's Lament, Letters, the Nightcap, the sample sums) are labelled once in their heading or first line. Each invented speaker line ends "— who they are · invented".
- Headlines ask or answer the reader's question in plain words, not the industry's.

THE DAY'S DETAILS (top of the file, before "page")
- "date": today, "YYYY-MM-DD". "price": a joke price line ("Price: a little less than yesterday's barrel"). "standfirst", "tagline", "ribbon": copy from the example unless you have a better line.
- "topics": three to six of economy, world, technology, insurance, politics, climate, energy, property, work.
- "briefings": one per main story, in page order: {"story": story id, "title": at most 40 characters, "summary": one sentence with the key figure, "reason": one sentence on why it matters to an Australian}.
- "metrics": four to six key real figures from today's stories, each {"id","label","short","tag","value","change","asOf","source","url","story","lens"} as in the example (leave out "series"). url is the page the figure came from.
- "glossary": ten terms from today's stories, each {"term","story","define"}: accurate first, then a derisive last clause.
- "quote": {"text": a line from the Crown on the day, "story": story id, "note": "The Crown, on …"}.

STORY IDS
- Give each main story an id: one to three lowercase words with hyphens ("oil", "rba-hold", "woolworths-hack"). Put it as "fw" on the story's h3, in its briefing as "story", and use it again in parts 4 to 8.

PAGE 1, "page": {"title": "Front page", "shortTitle": "Front page", "blurb": one line, "front": {...}, "blocks": [...]}, blocks in this order:
1. The proclamation: k "By Order of the Crown"; h2 the proclamation's title ("A … Proclamation to Our Pitiful Human Race, Which …"); art 800x800; deck one sentence; p one paragraph naming every main story; note "● marks the key real figures, sourced and timed · News to …".
2. Five main stories, all five on this page. Each: k (section · place), h3 headline with "fw" and a "ref", deck (one or two sentences), by ("By Order of the Crown · The Crown's … Desk"), art 1500x1000, then 8 to 14 paragraphs (450 to 800 words) with two or three h5 cross-heads, covering what happened with the figures, why, what it means for insurers and for an ordinary Australian's super, mortgage or bills, and what comes next with dates; then p starting <b>Chaser</b> (one wry line); then note starting <b>Sources</b> with the outlets linked.
   Page 1 must hold all five main stories, each with its own h3 carrying its own "fw" story id and "ref". A page 1 with fewer than five is incomplete: finish it before you save. A complete page 1 is roughly the example's size (about 60 KB).
3. h2 "Overheard on the Bond Desk · satire, all of it; the lines are invented", art 800x800, then five li lines.
4. h2 "The Battler's Lament · satire; voices invented" with a ref, art 800x800, five li lines (each a different suburb or town and job).
5. h2 "Quote of the Day ●" with a ref, art 800x800, p the quote (a real quote from today's news), note who said it, where and when, linked.
6. h2 "Letters to the Crown" with a ref, art 800x800, then five letters: each a p (the invented letter, "Your highness, …") followed by a note starting "The Crown replies:" (two to four sentences whose facts are real).
7. h2 "Inside Today", then three li: "p.2 · <a href='#news/cedent/no-0/2'>…what page 2 holds…</a>", "p.3 · <a href='#news/cedent/no-0/3'>…</a>", "Frameworks · <a href='#news/frameworks'>Each main story read through the lenses, from far left to far right</a>". (The site fixes the edition number in those links.)

PAGE 1 "front" (every line backed by its story; no new facts):
- "lead": {"ref": the lead story's h3 ref, "kicker"}.
- "elsewhere": the other four main stories, each {"ref", "kicker", "headline" at most 50 characters, "teaser" at most 20 words}.
- "lens": {"story": a story id, "lens": one of spectrum, prism, ethos, signal, macro, geopol, game, behav, "label": "Frameworks · " and the lens name, "question": the reader's question at most 60 characters, "reading": one sentence, "evidence": one sentence with a real figure, "test": one question that would prove the reading wrong}.
- "quote": {"ref": the ref of one Overheard li}.
- "also": the refs of the Battler's Lament, Quote of the Day and Letters headings, and "alsoNames": {ref: short name} for each.
```

### Prompt 2 · page 2, The Penthouse & The Shop Floor

```text
Part 2 of 8, same chat, same rules as part 1. Save it exactly as part 1 says (one file per commit, read it back, retry that file alone up to 3 times, download only after 3 failed tries), to the same branch, as incoming/cedent/YYYY-MM-DD/edition-2.json (download fallback: edition-2.json). Shape: https://raw.githubusercontent.com/woeman/oddly-enough/main/docs/cedent-daily/example-edition-2.json

The file is {"date": "YYYY-MM-DD", "page": {"title": "The Penthouse & The Shop Floor", "shortTitle": "Penthouse & Shop Floor", "blurb": one line, "front": {...}, "blocks": [...]}}.

Blocks, in this order:
1. h2 "The Penthouse", art 800x800, p one line on today's subjects, then five or six li key figures as "Name · value" (name at most 24 characters, value at most 22; real and sourced on this page).
2. The Penthouse article, full main-story length (450 to 800 words): k, h3 with a ref (no "fw"), deck, by, art 1500x1000, paragraphs with two h5 cross-heads, Chaser, Sources. Subject: reinsurance or the big end of insurance and finance today (prices, capital, catastrophes, cyber, ratings), opening with the reader's question and the mechanism that answers it, ending with what it means for Australian premiums.
3. Three Penthouse briefs, each h4 with a ref, p (60 to 120 words), note Sources.
4. The Sum, Slowly: h4 with a ref ("The Sum, Slowly · <today's idea> · illustrative"), p the formula, p one line of explanation, three or four li sample figures marked "(sample)" with no ●, note one line on the result, then art 800x800. Pick a different idea each day (loss ratio, combined ratio, rate on line, compound interest, inflation and wages, mortgage repayments, yields and prices, exchange rates…).
5. h2 "The Shop Floor", art 800x800, p "Briefs · plain English", five or six li key figures as above.
6. h3 "Briefs from the Floor" with a ref, then at least eight briefs on Australian insurance, claims, retail, work, housing and cyber. Each: h4 (give three of them a ref), p of 60 to 120 words with a fact, a source and the consequence for someone local, note "<b>Source</b> outlet, date" linked. Give the first six briefs an art 800x800 each, placed straight after the brief's p. No brief repeats a page-1 story.

The example page 2 is about 30 KB. A page 2 under about 20 KB is missing parts: finish it before you save.

"front":
- "lead": {"ref": the Penthouse article's ref, "kicker", "headline": the reader's question at most 60 characters, "deck": at most 30 words giving the answer or the stakes}.
- "sum": {"ref": The Sum's ref, "title": "The Sum, Slowly", "text": one sentence, "caption": a short line, "prefix": "$" or "", "unit": "m" or "%" or "", "parts": [["Name", number], … two to four parts], "ratio": one line with the sum written out}.
- "briefs": {"title": "The Shop Floor", "count": the number of briefs, "ref": the Briefs from the Floor ref, "items": three {"ref","kicker","headline"}}.
- "also": the three Penthouse brief refs, "alsoTitle": "Further reading", "alsoNames": {ref: short name}.
```

### Prompt 3 · page 3, Markets & The Record

```text
Part 3 of 8, same chat, same rules. Save it exactly as part 1 says (one file per commit, read it back, retry that file alone up to 3 times, download only after 3 failed tries), as incoming/cedent/YYYY-MM-DD/edition-3.json on the same branch (download fallback: edition-3.json). The example page 3 is about 65 KB. A page 3 under about 40 KB is missing parts: finish it before you save. Shape: https://raw.githubusercontent.com/woeman/oddly-enough/main/docs/cedent-daily/example-edition-3.json

The file is {"date": "YYYY-MM-DD", "page": {"title": "Markets & The Record", "shortTitle": "Markets & Record", "blurb": one line, "front": {...}, "blocks": [...]}}.

Blocks, in this order:
1. h2 "The Closing Bell · every price is real, with the time it was taken" with a ref, art 800x800, then a table: ["Instrument","Last","Change","%"] and one row per instrument (signed changes such as "+19.60" and "+0.28%" or "−3.13%", units on the price, ● on each name), covering every market card below plus the week's moves and the dollar against yen, euro, pound and yuan (RBA 4pm rates). Then a note naming the sources.
2. The market board, at least 12 cards, in this order where you can confirm them: S&P 500, Nasdaq, Dow, ASX 200, Nikkei 225, Hang Seng, FTSE 100, AUD / USD, Gold, Brent crude, Iron ore, VIX, Australia 10-year, US 10-year, Bitcoin. Each card is exactly three blocks: h2 "Name ●" (give the first card a ref), s "price ▲0.28%" or "price ▼2.44%", p one line with the move, the time it was taken, the source and what moved it. A price taken during trading says so. Leave out any you can't confirm; never guess.
3. note "The Royal Gazette of Rate Decisions", then a table ["Court","Rate","Decree"]: the Fed and the RBA first, then the ECB, Bank of England, Bank of Japan, Bank of Canada, RBNZ, SNB, People's Bank of China (1-year LPR), RBI, Bank of Korea, Bank Indonesia, Riksbank, Norges Bank, Banxico, Banco Central do Brasil (Selic) and SARB. Each row: the rate (with ●), the last decision with its date, and the next meeting, from the bank's own statement. Then a note linking the statements.
4. h2 "Sources · the Crown's reading list, opened this morning" with a ref, art 800x800, then one li per source used anywhere today: "Outlet · <a href='…'>headline</a> · date". Then p "● marks a real figure; each carries its as-at time."
5. h3 "The Crown's Confessional · what we could not confirm" with a ref, then li lines: what you left out and why, where sources disagreed, what was read second hand, and "Coming next (AEDT): …" with dates.
6. The Nightcap (invented): h4 "The Nightcap · invented" with a ref, p an opening line, art 800x800, h5 "The week in five lines", five li each built on a real figure from today's edition, two or three p of the Crown's reflection, h5 "What the Crown will watch", p the coming dates, p a one-line sign-off.
7. art 800x800 for the Colophon, then {"t": "colophon", "x": …} last: "<h2>The Colophon <span>how this edition was made, and a glossary of every term in it</span></h2>" then three <p> (who Cedent is for and how today's edition was read and checked; what is invented and how the pictures are made; the edition in numbers), then a glossary as <dl> with one <div><dt>Term</dt><dd>Definition</dd></div> per term, at least 25 terms from today's edition in alphabetical order, each accurate first and derisive in its last clause, then <p>Written with AI from the sources listed. Not financial advice.</p>. In the Colophon you may also use <h2>, <p>, <dl>, <div>, <dt>, <dd>.

"front":
- "lead": {"ref": the Closing Bell ref, "kicker": "Markets · <weekday day month>", "headline": "The Closing Bell", "deck": at most 30 words on the day's biggest moves}.
- "record": {"ref": the Confessional ref, "kicker": "The Record", "headline": "The Crown's Confessional", "teaser": at most 20 words}.
- "dates": three to five ["date", "what happens"] pairs from the stories.
- "elsewhere": [{"ref": the Nightcap ref, "kicker": "The Nightcap", "headline", "teaser"}], "elsewhereTitle": "After the bell".
- "also": [first market card ref, Sources ref], "alsoTitle": "Also on this page", "alsoNames": {first card ref: "The market board and rate decisions", Sources ref: "Sources · N entries"}.
- "prices": the names of four market cards to show on the front, exactly as their h2 says without the ●.
```

### Prompt 4 · Frameworks for main story 1

```text
Part 4 of 8, same chat, same rules. Now the Frameworks reading for main story 1 (the first h3 on page 1). Frameworks reads each main story through eight lenses so a student can see how different schools of thought would judge it. Save it exactly as part 1 says (one file per commit, read it back, retry that file alone up to 3 times, download only after 3 failed tries), as incoming/cedent/YYYY-MM-DD/fw-1.json on the same branch (download fallback: fw-1.json).

Open https://raw.githubusercontent.com/woeman/oddly-enough/main/docs/cedent-daily/example-fw.json and copy its shape exactly: every key, every lens, every position, the same kinds of values. Lens and position names must match it letter for letter. It is a past story; write about today's.

The file is one story: {"id": story 1's id from page 1, "short": two or three words, "tldr": {...}, "frameworks": {spectrum, prism, ethos, signal, macro, geopol, game, behav}}.
- tldr: "line" (the story in one sentence, under 140 characters), "verdict" (which lenses matter and which don't, one sentence), "lenses" (one line per lens, under 90 characters each).
- The positions, letter for letter: spectrum Far left, Centre-left, Centre, Centre-right, Far right; prism Smith, Marx, Keynes, Hayek, Friedman, North, Buchanan; ethos Duties, Consequences, Virtues; signal Event, Transmission, Exposure; macro Demand, Supply, Policy response; geopol Actors, Interests, Constraints; game Both cooperate, A acts alone, B acts alone, Both defect; behav Anchoring, Loss aversion, Herding, Availability.
- Each lens: "summary" (one sentence, under 220 characters); "positions" (every position, each one paragraph of 30 to 80 words); "rows" (every position again, each {"read": three points, "deep": three points}, every point at most 20 words, plain text; the six points answer these six questions in order, three in "read" then three in "deep": spectrum Priority, Response, Who pays, Best case, Objection, Side effect; prism Principle, Application, Limit, Theory, Rival view, Test; ethos Obligation, Conflict, Judgement, Justification, Other duty, Hard case; signal Event, Transmission, Exposure, Mechanism, Interruption, Watch; macro Shock, Effect, Policy, Near term, Longer term, Trade-off; geopol Objective, Leverage, Constraint, Strategy, Countermove, Turning point; game Incentive, Interaction, Stability, Payoffs, Deviation, New terms; behav Possible bias, Evidence, Alternative, Best case, Rival account, Test); "fit" {"level": "blazing" for the two or three lenses that go to the heart of the story, "smouldering" for useful ones, "frosted" for a stretch, "reason": one sentence}; "takeaway" (one or two sentences); "sources" (two or three {"label","url","note"}); and the lens's own extras exactly as in the example: prism "focus" and "cards" (each thinker {"verdict","watch","spar"}), ethos "weights" (adding to 1), signal "nodes" and geopol "bearings" (labels under 60 characters), macro "shifts" (−1 to 1), game "players" (two, each {"name","cooperate","defect"}) and "payoffs" (pairs of whole numbers 1 to 4), behav "strength" (0 to 1).
- Leave out "deep" (the long readings). No HTML anywhere in this file.
- Thinkers' ideas are paraphrased, never quoted. Spectrum's Far left and Far right are invented satirical voices; the centre positions are measured. Every factual claim comes from today's story.
- You may mark a concept with {{concept-id|words}} only if that id is in https://raw.githubusercontent.com/woeman/oddly-enough/main/data/news/concepts.json; otherwise write plain words.

When done, reply with where you saved it and which lenses you rated blazing.
```

---

## Set 2

### Prompt 5 · Frameworks for main story 2

```text
Part 5 of 8, same chat, same rules as part 4: the Frameworks reading for main story 2 (the second h3 on page 1), with that story's id. Save it exactly as part 1 says (one file per commit, read it back, retry that file alone up to 3 times, download only after 3 failed tries), as incoming/cedent/YYYY-MM-DD/fw-2.json on the same branch (download fallback: fw-2.json). Same shape as fw-1.json and https://raw.githubusercontent.com/woeman/oddly-enough/main/docs/cedent-daily/example-fw.json. Rate the lenses for this story on its own merits. Reply with where you saved it and which lenses you rated blazing.
```

### Prompt 6 · Frameworks for main story 3

```text
Part 6 of 8, same chat, same rules as part 4: the Frameworks reading for main story 3 (the third h3 on page 1), with that story's id. Save it exactly as part 1 says (one file per commit, read it back, retry that file alone up to 3 times, download only after 3 failed tries), as incoming/cedent/YYYY-MM-DD/fw-3.json on the same branch (download fallback: fw-3.json). Same shape as fw-1.json and https://raw.githubusercontent.com/woeman/oddly-enough/main/docs/cedent-daily/example-fw.json. Rate the lenses for this story on its own merits. Reply with where you saved it and which lenses you rated blazing.
```

### Prompt 7 · Frameworks for main story 4

```text
Part 7 of 8, same chat, same rules as part 4: the Frameworks reading for main story 4 (the fourth h3 on page 1), with that story's id. Save it exactly as part 1 says (one file per commit, read it back, retry that file alone up to 3 times, download only after 3 failed tries), as incoming/cedent/YYYY-MM-DD/fw-4.json on the same branch (download fallback: fw-4.json). Same shape as fw-1.json and https://raw.githubusercontent.com/woeman/oddly-enough/main/docs/cedent-daily/example-fw.json. Rate the lenses for this story on its own merits. Reply with where you saved it and which lenses you rated blazing.
```

### Prompt 8 · Frameworks for main story 5

```text
Part 8 of 8, same chat, same rules as part 4: the Frameworks reading for main story 5 (the fifth h3 on page 1), with that story's id. Save it exactly as part 1 says (one file per commit, read it back, retry that file alone up to 3 times, download only after 3 failed tries), as incoming/cedent/YYYY-MM-DD/fw-5.json on the same branch (download fallback: fw-5.json). Same shape as fw-1.json and https://raw.githubusercontent.com/woeman/oddly-enough/main/docs/cedent-daily/example-fw.json. Rate the lenses for this story on its own merits. Then reply with a short list of everything you saved today (eight files) and anything you left out.
```

## If the site reports a problem

Open `incoming/cedent/<date>/REPORT.md` on the `main` branch. Under "Message for Grok" it gives the exact
fixes; paste that into the same Grok chat. Warnings under "Published, worth a look" don't stop anything.
