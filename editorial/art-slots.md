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
