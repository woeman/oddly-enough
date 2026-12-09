# Oddly Enough — After-hours Edition 10

A continuous, mobile-friendly funny-pages feed, published at https://woeman.github.io/oddly-enough/.

## Finished comic artwork

The collection includes Essential Personnel, The Return, The Hard Years, A Greener Future, Like New and Retirement Income alongside the 39 earlier entries. All 45 records, their artwork and their stable IDs are retained, so existing saved favourites still work. Edition 10 mixes the reading order on every visit.

| Strip | Record ID | Local artwork | Dimensions |
| --- | --- | --- | --- |
| Essential Personnel | essential-personnel | assets/comics/essential-personnel.webp | 1536 × 1024 |
| The Return | the-return | assets/comics/the-return.webp | 1536 × 1024 |
| The Hard Years | the-hard-years | assets/comics/the-hard-years.webp | 1536 × 1024 |
| A Greener Future | a-greener-future | assets/comics/a-greener-future.webp | 1536 × 1024 |
| Like New | like-new | assets/comics/like-new.webp | 1536 × 1024 |
| Retirement Income | retirement-income | assets/comics/retirement-income.webp | 1536 × 1024 |
| Ocean View | leak | assets/comics/ocean-view.webp | 1536 × 1024 |
| The Interview | guild | assets/comics/the-interview.webp | 1536 × 1024 |
| Earnings Season | chip | assets/comics/earnings-season.webp | 1536 × 1024 |
| A Modest Announcement | rate | assets/comics/a-modest-announcement.webp | 1536 × 1024 |
| The Robot Union | union | assets/comics/the-robot-union.webp | 1536 × 1024 |
| Character Features | character-features | assets/comics/character-features.webp | 1536 × 1024 |
| The Replay | the-replay | assets/comics/the-replay.webp | 1536 × 1024 |
| The Planning Application | the-planning-application | assets/comics/the-planning-application.webp | 1536 × 1024 |
| The Forecast | farm | assets/comics/the-forecast.webp | 1536 × 1024 |
| Quarterly Targets | quarterly-targets | assets/comics/quarterly-targets.webp | 1536 × 1024 |
| The Appraisal | wasteland | assets/comics/the-appraisal.webp | 1491 × 1055 |
| Plasmid Performance | undersea | assets/comics/plasmid-performance.webp | 1491 × 1055 |
| Performance Review | grunt | assets/comics/performance-review.webp | 1491 × 1055 |
| The System | carragher | assets/comics/the-system.webp | 1491 × 1055 |
| The Same Scarf | neville | assets/comics/the-same-scarf.webp | 1491 × 1055 |
| Advanced Analysis | owen | assets/comics/advanced-analysis.webp | 2172 × 724 |

The artwork was supplied in the commissioning conversations. The six Edition 9 source PNGs have been exported as full-resolution lossless WebP files; decoded pixels are verified identical, retaining every letter, border and paper texture. Together they take 17,696,360 bytes instead of the PNG originals' 26,160,967 bytes. The Hard Years also corrects “slept” to “sleep” in its middle speech balloon. The ten Edition 8 files arrived with `.png` filenames but contain WebP data; those files remain byte-for-byte copies under descriptive `.webp` filenames. The six Edition 7 assets are unchanged full-resolution WebP exports. None is cropped or redrawn. Advanced Analysis is the previously completed wide football strip.

The collection contains 45 entries. The default feed shows **21 finished multi-panel comics, the illustrated Alas Springs plate The Planning Application, five captioned editorial cartoons using PRUDENCE illustrations, ten fictional wasteland advertisements, and eight botanical photo funnies from the Alas Springs Post-Human**. All 45 raster images are stored in this repository; existing captions and source credits are retained.

There are no unfinished drafts in Edition 10, so **Sketchbook** is hidden. It appears automatically if a future entry uses the sketch format. Random draws from finished entries only. The **Satirical Ads** filter gathers the ten fictional advertisements, with their original Glowstead credits preserved.

## A fresh mix, after hours

- A fresh Fisher–Yates shuffle runs when the page opens or reloads. When browser storage is available, the opening entry differs from the previous visit. Every entry remains present exactly once; the original ODDLY catalogue numbers stay fixed.
- **Shuffle feed** makes another mix on demand and keeps the current category or Saved filter. The existing **Random** control still jumps to a single random finished entry.
- Filtering, saving and opening the reader keep the current visit's order steady. The previous opening entry is stored separately from saved favourites. If storage is unavailable, shuffling and saving still work for the current session.
- The darker interface uses smoked plum and charcoal, faded teal and dusty rose, ochre type, halftone grain and psychedelic printed rings. Texture sits behind the content, leaving artwork and dialogue legible. Controls have visible focus states and comfortable touch targets; decorative effects are static.

## Reading

- Shuffled feed, category filters, saved favourites, on-demand reshuffling and random selection.
- Tap a comic or its enlarge button to open the reader. Choose **Full size** to inspect the original artwork; scroll or swipe within the image to read all panels. **Fit strip** restores the complete composition.
- **Read dialogue** provides the text of all 21 finished strips in a readable, accessible form. **Read caption** transcribes The Planning Application without repeating its printed caption in the feed.
- The first visible illustration loads eagerly; the rest load lazily. Known image dimensions reserve their space.
- Favourites keep the existing local storage key. Saving a strip does not rebuild the feed or move the reader's position.

## Animated artwork

The existing `format: "image"` renderer uses a native `<img>` and supports animated GIF and animated WebP files in both the feed and enlarged reader. Store an animation in `assets/comics/` or `art/`, reference its file in the entry's `art` field, and provide its actual width and height. Animation timing and looping follow the file's encoded settings. The directory-based artwork cache also applies to these files after they load successfully.

This is a viewer: there is no in-app upload, animation editor, transcoder or custom play/pause control. Video files such as MP4/WebM would require a separate video renderer. The six Edition 9 additions are still images.

## Offline and updates

Edition 10 versions the HTML references, manifest and service worker together. The shell is cached on installation; local artwork is cached as it is opened. Previously viewed artwork from both `assets/comics/` and `art/` can be read offline.

The service worker only handles this app's path and only removes obsolete caches whose names begin `oddly-enough-`. It does not delete other apps' caches on the same GitHub Pages origin. A navigation query such as `?edition=10` falls back to the cached index when offline.

## Development and publication

This is a static site with no build step. Serve the repository root with a local HTTP server for development. GitHub Pages publishes `main` from the repository root.

Before publishing an artwork batch, check actual image loading, complete panel composition, phone-size reading at full size, favourites across reload, filtering, random selection and service-worker offline behaviour. Update the edition consistently when the app shell changes.

The separate Sunday publication is not automatically synced into this feed.

## Reading modes (edition 15)
The bottom dock switches between four modes, routed by hash so Back and deep links work:
- **COMICS** (`#comics`): the comics-only feed of every strip in `assets/comics/`. The bare address still opens the original mixed feed, and the category chips (All, Saved, …) and the ✧ button work as before.
- **PROTOTYPES** (`#prototypes`, `#prototypes/<category|all>`, `#prototypes/<category|all>/<story-id>`): **Yohaku 余白**, a bilingual (English / 日本語) literary edition of 25 stories. It opens on the Yohaku title page, never on a story. See “Yohaku (edition 20)” below.
- **NEWS** (`#news`, `#news/cedent/<no-1|no-2|no-3>[/<page>]`), top to bottom:
  1. A Sedent/Cedent volume dropdown (No. 3, No. 2, No. 1). Picking a volume expands the full text edition, all six pages.
  2. The three reported stories from `data/news.json` (Edition No. 05, 8 December).
  3. “Today’s dispatches · 9 December 2026” (`data/news/satire-2026-12-09.json`): seven satirical items on the day’s news. Each card separates the “Satire” commentary from “What was reported”, with linked sources.

- **UPLINK** (`#uplink`): Intergram's business feed, copied from woeman/intergram (`uplink/js/`, `data/uplink/`, scoped styles in `uplink/uplink.css`). It loads only when first opened; its pictures come from Intergram's published `media/` folder on the same site.

The AI disclaimer (`js/disclaimer.js`, `proprietors-note.html`) shows once per visit and stays linked above the dock.

## Yohaku 余白 (edition 20)

Yohaku replaces the earlier Prototypes treatments (the dark parchment “Thicker Papers” novel and the “Satirical Anthology” reader). Prototypes now opens on the **Yohaku title page**: the name, 余白, a one-line description, an optional 余白について introduction, six subject tabs and an index of all 25 stories (number, English title, Japanese title). Each entry opens one story; **← Yohaku 余白 · all stories** leads back.

| Subject tab | Stories |
| --- | --- |
| Education & institutions | 1, 8, 12, 17, 22 |
| Australian life & exchange | 2, 7, 13, 21 |
| Dining & status | 3, 9, 18, 23 |
| Nostalgia & memory | 4, 14 |
| AI & agency | 5, 10, 15, 19, 24 |
| Collecting & value | 6, 11, 16, 20, 25 |

- `data/anthology/stories.json` is the single data source (loaded by `js/anthology.js` with `fetch`). English fields (`title`, `displayTitle`, `paragraphs`) are unchanged; Japanese fields are `titleJa` and `paragraphsJa`, plus `introduction.ja`. The English title is the stable identifier (`id`, `number`). The Japanese text is the supplied manuscript, verbatim. English and Japanese are separate retellings, so paragraphs are not aligned one-to-one.
- Each story shows its plate (`art/anthology/NN-<id>.webp`, matched by number; the art files are untouched) and the English and Japanese text side by side on wide screens, stacked on narrow ones, with an English / 日本語 / both switch (remembered locally, nothing else is stored).
- `anthology.css` is the whole Yohaku stylesheet: warm off-white paper, soft charcoal ink, one copper accent from the kettle. No dark mode, no parchment texture, no counters or badges; the only motion is a short background fade on index cards, switched off for reduced motion.
- Service-worker cache and asset queries are at edition 20. `data/thicker-papers/` and `art/thicker-papers/` remain in the repository as an archive but nothing loads them. `data/anthology/source.txt` is the original English manuscript, kept byte-for-byte.
