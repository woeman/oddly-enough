# Art slots: where pictures can go next

This is the brief for whoever makes pictures for Oddly Enough (ChatGPT, Gemini or a person).
Every slot below is already in the page. It takes no room until its picture exists, so the site
never shows a broken box.

## How to fill a slot

1. Make the picture at the size listed (or larger at the same ratio).
2. Save it as WebP, quality about 80, named exactly `<slot id>.webp`.
3. Put it in `art/slots/`. That is all: the page finds it by name.
4. To see every slot outlined with its id, size and brief, open the site with `?artslots`
   (for example `https://woeman.github.io/oddly-enough/?artslots#today`).

No text or lettering in pictures unless the brief asks for it: headlines and captions are set in
the page so they stay readable and translatable. Keep the subject clear of the outer 6% of the
frame, because phones crop slightly.

## House styles

| Style | Used by | Look |
| --- | --- | --- |
| Funny pages | Comics, Today | Dusty 1970s print, halftone grain, smoked plum, faded teal, ochre, dusty rose |
| Cedent etching | News, FRAMEWORKS | Antique engraving, fine crosshatching, sepia ink on cream, one spot colour (rust) |
| Observatory | App chrome | Night-sky teal, brass, star-atlas line work |
| DOOMER | DOOMER shelf | Rain-grey Wollongong, sodium light, wet asphalt, quiet and photographic |
| Yohaku | Yohaku shelf | Soft painted interiors, dusk teal, warm lamplight |

## The slots

| Slot id | Size | Where it shows | Mood and subject |
| --- | --- | --- | --- |
| `today-masthead` | 1600×400 | Top of TODAY | Funny pages. The Oddly Enough press at dawn, papers coming off the rollers, a cat on the paper stack |
| `today-verdict-nvidia` | 800×450 | TODAY, short-version card (Nvidia story) | Cedent etching. A filing cabinet with one drawer labelled by a sticky note, a dozing night watchman |
| `today-verdict-fed` | 800×450 | TODAY, when the Fed story leads | Cedent etching. A thermostat on a marble wall being nudged up by a gloved hand |
| `today-verdict-hormuz` | 800×450 | TODAY, when the Hormuz story leads | Cedent etching. A tanker squeezing through a narrow strait drawn like a bottle neck |
| `today-cedent` | 1250×833 | TODAY, Cedent card, only when an issue has no lead art | Cedent etching of that issue's lead story |
| `today-doomer` | 800×450 | TODAY, DOOMER card, only when a strip has no plate | DOOMER. Lev under a supermarket awning in the rain, phone light on his face |
| `comics-banner` | 1600×300 | Top of the Comics feed | Funny pages. A cluttered cartoonist's desk at night: ink pots, half-lettered strips, a mug of cold tea |
| `comics-saved-empty` | 600×400 | Comics, Saved, when nothing is saved | Funny pages. An empty scrapbook with one paper heart pinned to it |
| `offline` | 600×400 | Any section that fails to load | Funny pages. The press with its plug pulled out, a cat asleep in the paper tray |
| `news-dashboard-banner` | 1600×300 | Top of the News dashboard | Cedent etching. A newsroom: compositors, ticker tape, a rate chart pinned to the wall |
| `fw-verdict-nvidia` | 480×320 | FRAMEWORKS, short-version strip (Nvidia) | Cedent etching vignette, same subject as `today-verdict-nvidia`, tighter crop |
| `fw-verdict-fed` | 480×320 | FRAMEWORKS, short-version strip (Fed) | As `today-verdict-fed`, tighter crop |
| `fw-verdict-hormuz` | 480×320 | FRAMEWORKS, short-version strip (Hormuz) | As `today-verdict-hormuz`, tighter crop |
| `shelf-yohaku` | 1600×300 | Prototypes shelf banner on Yohaku | Yohaku. Twenty-five lit windows in one dusk apartment block |
| `shelf-doomer` | 1600×300 | Prototypes shelf banner on DOOMER | DOOMER. Wet Wollongong street at dusk, one figure, long reflections |
| `shelf-thicker-papers` | 1600×300 | Prototypes shelf banner on Thicker Papers | Antique pen and ink: a warehouse of filing boxes stacked like a cathedral |

### Cedent No. 5 plates (11 December 2026)

Seven plates for the text edition of Cedent No. 5, taken from the `<!-- ART id="cedent-05-…" -->` briefs in the
source issue (`sunday-papers`, `site/library/cedent/no-5.html`). Each is an `art` block in
`data/cedent/no-5.json` and a slot in the reader, hidden until the file exists. Full format, scene and caption
text for each is in that JSON. All are Cedent etching: cream paper, navy line, cross-hatching, no real likenesses.

| Slot id | Size | Where it shows | Subject |
| --- | --- | --- | --- |
| `cedent-05-margin-call` | 1500×1000 | Cedent No. 5 page 1, above the AI margin-call story; also the News dashboard lead (`leadSlot` in `data/news/desk.json`) | Lead engraving, landscape 3:2. A half-built glasshouse of server racks, works paused awaiting finance |
| `cedent-05-myefo-couch` | 1000×1250 | Cedent No. 5 page 1, MYEFO story | Lead engraving, portrait 4:5. A Treasury clerk finds $13.2bn down the back of a couch |
| `cedent-05-reinsurers-sale` | 1000×1250 | Cedent No. 5 page 1, 1/1 renewals story | Lead engraving, portrait 4:5. A Bermuda counting-house with a shop window sale |
| `cedent-05-cpi-tomato` | 800×800 | Cedent No. 5 page 1, US prices story | Small engraving, square. A greengrocer’s scales: petrol falls, the tomato does not |
| `cedent-05-ransom-clock` | 800×1000 | Cedent No. 5 page 1, cyber story | Small engraving, portrait. A station clock over a waiting room, its face replaced with a countdown |
| `cedent-05-four-benches` | 1600×400 | Cedent No. 5 page 2, head of The Four Benches | Wide strip, 4:1. A parliamentary gallery with four carved benches |
| `cedent-05-nightcap-fire-alarm` | 800×800 | Cedent No. 5 page 3, The Nightcap | Small vignette, square. A brass fire alarm in a club at midnight |

### Cedent No. 3 and No. 4 plates (10 December revision, already drawn)

The four `<!-- ART … -->` briefs from the 10 December revisions of No. 3 and No. 4 (`sunday-papers` `bbecad8`, `ab59ef5`)
are already illustrated in the folio reader (`data/cedent/press/no-3.json`, `no-4.json`), so they are **not** hidden
`art/slots/` slots: each is a `<figure id="…">` with its picture in `art/cedent/`. To redraw one, overwrite the file(s)
named here at the same size; do not add an `art/slots/<id>.webp`, which nothing reads for these ids.

| ART id | Size | Where it shows | Current file(s) |
| --- | --- | --- | --- |
| `cedent-03-barrel-vs-voyage` | 1250×833 | No. 3 page 1, lead plate of the Hormuz story | `art/cedent/barrel.webp` |
| `cedent-03-biscuit-ratio` | 4 × 600×600 | No. 3 page 2, before Corrections: the loss-ratio comic | `art/cedent/biscuit-1.webp` … `biscuit-4.webp` |
| `cedent-04-filing-bell` | 1250×833 | No. 4 page 1, lead plate of the Nvidia story | `art/cedent/bell.webp` |
| `cedent-04-nightcap-49-minutes` | 4 × 600×600 | No. 4 page 5, head of the Nightcap | `art/cedent/nightcap-1.webp` … `nightcap-4.webp` |

New stories add new ids automatically: `today-verdict-<story id>` and `fw-verdict-<story id>`,
using the ids in `data/news/desk.json`.

## Adding a slot in code

Any element can be a slot:

```html
<div data-art-slot="my-slot-id" data-art-size="1600x300"
     data-art-brief="One line: style, subject, mood" aria-hidden="true"></div>
```

`js/art-slots.js` sets the aspect ratio from `data-art-size`, loads `art/slots/<id>.webp` if it
exists, and adds the `has-art` class. Add the slot to the table above in the same pull request.

## What could be developed next

These are larger ideas the art could lead, roughly in order of payoff.

1. **Lens emblems for FRAMEWORKS.** Eight small engraved roundels (256×256), one per lens, to replace
   the line icons on the lens bar and head each deep read. Ids would be `lens-spectrum` … `lens-behav`.
2. **Thinker portraits.** Seven engraved busts for the Prism thinkers (Smith, Marx, Keynes, Hayek,
   Friedman, North, Buchanan) at 320×320, to sit in the thinker card in place of the glyph.
3. **A Today illustration per day.** One 1600×400 banner per date (`today-masthead-2026-12-11`),
   falling back to `today-masthead`. This would make TODAY worth opening every morning.
4. **Category plates for Comics settings.** Seven 600×200 strips (Wasteland, Undersea, Outer Space,
   PEEVED, Outback, Fantasy, Current Affairs) to head the feed when a Setting filter is on.
5. **Interim tape.** A narrow 1600×120 ticker-tape engraving across the top of INTERIM.
6. **Uplink headshots in this repo.** Uplink and the AI disclaimer still load pictures from the
   `intergram` and `dismal-archive` sites. Copying those files into `uplink/media/` and `art/` and
   changing `MEDIA_BASE` in `uplink/boot.js` would make the app self-contained.
