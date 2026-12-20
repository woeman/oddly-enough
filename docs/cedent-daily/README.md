# The daily Cedent: the morning routine

Grok writes the paper, ChatGPT draws it, and the site builds and publishes it by itself. No Claude needed.
The layout is Cedent No. 6's, locked: every day is a new set of words and pictures in the same pages.

## Each morning (about 15 minutes of pasting)

1. **Grok, set 1.** Open a new Grok chat. From [`GROK.md`](GROK.md), paste prompt 1, wait for "saved",
   then prompts 2, 3 and 4 the same way.
2. **The paper goes up.** A few minutes after prompt 3 is saved, today's Cedent is live on the site, with
   empty picture frames and Frameworks reading 1 to follow.
3. **ChatGPT.** Paste the one prompt in [`CHATGPT.md`](CHATGPT.md) into ChatGPT. Each batch of pictures it
   saves appears on the site a few minutes later.
4. **Grok, set 2.** Meanwhile, in the same Grok chat, paste prompts 5, 6, 7 and 8. Each Frameworks reading
   appears on the Frameworks page as it lands.
5. **Glance.** Open the site's Cedent and Frameworks pages on your phone. If something didn't appear, see
   below.

Yesterday's edition and its Frameworks readings stay on the site: the Cedent archive lists every edition, and
the Frameworks page has an **Edition** menu above the story to go back to earlier days.

## How it works

- Grok saves to a `grok/cedent-YYYY-MM-DD` branch, ChatGPT to `chatgpt/cedent-YYYY-MM-DD`, both under
  `incoming/cedent/YYYY-MM-DD/`. Neither touches the site itself.
- The **Daily Cedent** GitHub Action (`.github/workflows/cedent-daily.yml`) runs whenever either branch
  changes, and every half hour from 5am to 11pm Sydney time as a backstop. It runs
  `tools/cedent-daily.mjs`, which:
  - turns Grok's three page files into `data/cedent/no-N.json` (the next number) and lists it in the archive;
  - checks every Frameworks reading and puts the ones that pass on the Frameworks page, moving yesterday's
    readings to `data/news/desks/` so the Edition menu can reach them;
  - converts ChatGPT's pictures to the site's sizes in `art/cedent/no-N/`;
  - writes ChatGPT's brief to `art-briefs/today.md`, and a report to `incoming/cedent/YYYY-MM-DD/REPORT.md`;
  - then stamps the cache versions and publishes to `main`.
- Text from the bots is cleaned before it is published: only plain formatting and ordinary web links
  survive.
- If the same day is rebuilt (a corrected file, new pictures), it keeps its number. A day with nothing new is
  left alone, so a hand edit to a published edition stays unless that day's files change again.

## If something didn't appear

- **Open the report**: `incoming/cedent/<today>/REPORT.md` on `main`. "Not published" lists what stopped
  it; "Message for Grok" is ready to paste into the same Grok chat. "Published, worth a look" is advice only.
- **A Frameworks reading is missing**: the report names the lens and position that failed the check. Paste
  that line to Grok and ask it to fix and re-save the same file.
- **Run it now**: GitHub → Actions → Daily Cedent → Run workflow. Leave the date blank for today.
- **If a bot can't save to GitHub**: it gives you a file instead. On GitHub, open `incoming/cedent/` on
  `main`, then Add file → Upload files, and upload it into a folder named with today's date (type
  `incoming/cedent/2026-12-13/` before the file name in the path box if the folder doesn't exist yet). A
  code block works too: Add file → Create new file, name it `incoming/cedent/2026-12-13/edition-1.json`
  (or whichever part it is) and paste. Pictures can be uploaded one by one or as the zip.

## Test without publishing

GitHub → Actions → Daily Cedent → Run workflow → tick **Test only**. It rebuilds Cedent No. 6 from the
examples here in a throwaway copy, builds a made-up next day, and checks a broken file is refused, without
touching the site. The same test runs on every pull request (`tests/cedent-daily-check.mjs`).

## Files here

- `GROK.md`: the eight Grok prompts, in two sets of four.
- `calendar.md`: Gemini's dated calendar of releases, meetings and results to March 2027, with ten story
  hooks. Prompt 1 has Grok check today and the next 7 days in it. Dates marked [unconfirmed] need checking.
- `CHATGPT.md`: the ChatGPT pictures prompt.
- `example-edition-1.json`, `example-edition-2.json`, `example-edition-3.json`: Cedent No. 6 written the way
  Grok delivers it; the shape Grok copies. `example-fw.json`: one Frameworks story, the same way. Rewrite
  them with `node tools/cedent-daily.mjs template` if No. 6 changes.
