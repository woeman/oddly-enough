# Cedent: the ChatGPT pictures prompt

One standing prompt. Paste it once Grok has saved page 3 and the site has had about five minutes to build the
edition: by then `art-briefs/today.md` lists every picture slot in today's paper, with its scene, caption,
size and file name, and the exact place to save. The brief updates itself as pictures land, so the same
prompt picks up where it left off if you run it again later.

```text
Draw today's pictures for Cedent, the satirical finance paper in the Oddly Enough site.

1. Open the brief: https://github.com/woeman/oddly-enough/blob/main/art-briefs/today.md (raw text: https://raw.githubusercontent.com/woeman/oddly-enough/main/art-briefs/today.md). Check that its title has today's date in Sydney; if it shows an older date, stop and tell me the paper isn't built yet.
2. Follow the brief exactly: its house style, its sizes, one picture per slot under "Still to draw", in order, each a visual joke on its scene that matches its caption. No words in the pictures, no real person's likeness.
3. Save exactly where the brief says: repository woeman/oddly-enough, branch chatgpt/cedent-YYYY-MM-DD (today's Sydney date, as in the brief), folder incoming/cedent/YYYY-MM-DD/art/, each file named <slot id>.png with the slot id exactly as listed. Change nothing else and open no pull request.
4. Work in batches of up to eight and save each batch before starting the next.
5. If you can't save to GitHub, put the pictures in one zip named cedent-YYYY-MM-DD-art.zip with the same file names and give me the download link.
6. When done, reply with how many you saved, where, and any slot you skipped.
```

If ChatGPT can't open the link, open the brief yourself on GitHub, copy all of it, and paste it in place of
step 1. If it hands you a zip, upload it as described in `README.md` ("If a bot can't save to GitHub").
