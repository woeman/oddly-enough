# Cedent morning prompt: ChatGPT (the pictures)

> **Replaced on 12 December 2026 by the daily Cedent:** [`docs/cedent-daily/README.md`](cedent-daily/README.md). Grok now writes JSON that the site builds and publishes by itself; this page is kept for the record.

ChatGPT draws from Grok's edition, but it doesn't read Grok's file itself. Claude imports Grok's
edition, then makes the brief:

```sh
node tools/cedent-art-brief.mjs N
```

That writes `art-briefs/no-N.md`: a table of every picture slot (fixed file names
`art/cedent/no-N/p{page}-b{block}.webp`) and, under "ChatGPT prompt", the text to paste. It takes
each picture's subject from Grok's ART note where there is one, otherwise from the story's kicker,
headline, deck and first paragraph. Paste that box into ChatGPT as it stands.

A full edition has about 40 slots: five main story pictures, a square for every market card (12 to
15), every Shop Floor and Penthouse brief, the section heads, the satire and the Colophon. When the
list is over 20 pictures, paste it in two goes (the first 20, then the rest) and ask ChatGPT for the
same branch both times. A slot that already has its picture keeps its file name; a new slot never
reuses a name that belongs to another picture.

The prompt it makes always has this shape (the numbered list is filled in from the edition):

```text
You are drawing the pictures for Cedent No. {N}, a satirical Australian finance newspaper published in the Oddly Enough site (GitHub repo woeman/oddly-enough).

House style for every picture: Cedent etching: an antique newspaper engraving on cream paper, navy ink line with fine cross-hatching, one restrained rust accent at most, Victorian financial-press caricature. Wry and satirical, never cruel. No lettering unless the brief quotes a word to show. No real person's likeness: invented figures only. Keep the subject clear of the outer 6% of the frame.

Shapes: 1500x1000 pictures are 3:2 landscape and run full width above a story; 800x800 squares are seen first as a small thumbnail, so give them one clear subject, centred, with a strong silhouette.

Draw these {count} pictures, one per item, in this order:

1. File art/cedent/no-{N}/p1-b6.webp · 1500x1000 · for "{headline}"
   Subject: {the ART note's scene, or kicker · headline · deck · first paragraph}
   Caption it must match: {the ART note's caption, when there is one}
   Make it a visual joke about the story, not a literal illustration of the headline.
2. …

Delivery, exactly:
- Save each picture as WebP, quality about 80, at most 400 KB, under the exact file name given above, in the repo woeman/oddly-enough on a new branch named cedent-no-{N}-art, then open a pull request to main titled "Cedent No. {N} pictures". Do not change any other file.
- If you cannot write to GitHub, put all the pictures in one zip named cedent-no-{N}-art.zip, with the file names above (without the art/cedent/no-{N}/ folders is fine), and give me the download link.
- If a picture cannot be made, skip it and list it at the end. Never reuse a picture from an earlier edition.
```

After ChatGPT: Claude adds each picture to the edition's `plates` under its block number, checks
that every caption matches its picture, runs the checks and merges.
