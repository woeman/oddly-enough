# Oddly Enough — After-hours Edition 10

A continuous, mobile-friendly funny-pages feed, published at https://woeman.github.io/oddly-enough/.

## Yohaku and the private prototype

Prototypes opens the illustrated bilingual *Yohaku*. The cover lists all 25 stories. Link directly to `#prototypes/yohaku/ja/15` or `#prototypes/yohaku/en/15` for a particular story and language. The approved Japanese manuscript and its English literary translation are in `yohaku/ja.txt` and `yohaku/en.txt`. Each story has an original full plate and a lighter mobile rendition. Language, type size and the most recently opened story are remembered on the device.

Thicker Papers opens at `#prototypes/thicker-papers`. Its existing numbered chapter links pass through the same password form. The current edition ships an encrypted manuscript and five encrypted plates. Closing the page, switching collections or selecting **Lock Thicker Papers** releases the decoded edition. This change applies to the live edition. Earlier public revisions still contain the formerly published files.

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
- **PROTOTYPES** (`#prototypes`, `#prototypes/<chapter>`): “Thicker Papers”, Volume One, chapters one to four, revision v6: the Lemony Snicket-style satirical novel of the college diploma system. The markdown manuscript is committed byte-for-byte as `data/thicker-papers/v6.md` and rendered by a small safe markdown renderer in `modes.js` (HTML escaped first; headings, paragraphs, italics, bold, hard line breaks, `---` rules, `\* \* \*` section breaks shown as ⁂, blockquotes). A header and a contents list built from the chapter headings sit above the text.
- **NEWS** (`#news`): a compact dashboard with the newest Cedent edition, three expandable reading briefs, and a single archive ordered by publication date, newest first. Publication, topic and date dropdowns filter the archive; older date groups and stories stay collapsed until opened.
  - `#news/cedent/<no-1|no-2|no-3|no-4>[/<page>]` opens the dedicated Cedent reader, one section at a time. Edition and section selectors, contents links, previous/next links and browser Back are supported.
  - Cedent No. 4 (10 December 2026) is the newest imported issue. Reported stories remain dated 8 December, and the dispatch archive remains dated 9 December; the dashboard displays those dates instead of presenting old items as today's news.
  - Filters and opened items are preserved during the session. The publication is labelled **Cedent** throughout the navigation and masthead; the original authors' historical naming jokes remain in the issue text.

- **UPLINK** (`#uplink`): Intergram's business feed, copied from woeman/intergram (`uplink/js/`, `data/uplink/`, scoped styles in `uplink/uplink.css`). It loads only when first opened; its pictures come from Intergram's published `media/` folder on the same site.

The AI disclaimer (`js/disclaimer.js`, `proprietors-note.html`) shows once per visit and stays linked above the dock.

## Thicker Papers illustrated edition (edition 16)

The Prototypes reader now opens as an aged printed volume with five original engraved plates: a paperwork frontispiece and one illustration for each of the four chapters. The contemporary warehouse-college setting, lanyards, minibus and ordinary institutional interiors remain faithful to the manuscript; the illustration medium is antique pen and ink with fine crosshatching on worn paper.

The original `data/thicker-papers/v6.md` is unchanged. Its four bracketed illustration directions are replaced by figures only at render time. Every narrative paragraph and the author's placeholder-name note remain available. The numbered chapter routes remain `#prototypes/1` through `#prototypes/4`.

Each plate includes descriptive alternative text, a caption and a **View plate** button. The native dialog supports **Full size** / **Fit plate**, scrolling across the original artwork, Escape to close and focus restoration. The cover image loads eagerly; chapter images load lazily and are cached after being viewed. All five images are 1536 × 1024 WebP files under `art/thicker-papers/`.

The parchment, charcoal and muted green treatment is scoped to Prototypes. Comics, News and Uplink keep their existing appearances. The installed-app shell and service-worker cache advance to edition 16.

Edition 17 centres the cover frontispiece within its wider desktop page; the art and manuscript are unchanged. Live checks confirmed all five images load, chapter links land below the fixed header, and the enlarged viewer supports full-size scrolling, Escape dismissal and focus return.

## Satirical Anthology (edition 19)

The **Prototype collection** dropdown separates **Thicker Papers · Volume One** from **Satirical Anthology · 25 stories**. The existing chapter links and manuscript remain intact. The anthology starts at `#prototypes/anthology` and displays one complete, independent story at a time, with category and story dropdowns and previous/next navigation.

| Category | Stories |
| --- | --- |
| Education & institutions | 1, 8, 12, 17, 22 |
| Australian life & exchange | 2, 7, 13, 21 |
| Dining & status | 3, 9, 18, 23 |
| Nostalgia & memory | 4, 14 |
| AI & agency | 5, 10, 15, 19, 24 |
| Collecting & value | 6, 11, 16, 20, 25 |

`data/anthology/source.txt` is the supplied manuscript copied byte-for-byte. `data/anthology/stories.json` preserves every original story title and narrative paragraph, with additional display titles, category metadata, image dimensions and descriptive alternatives. The working title of story 14 is retained. The original characters and settings are illustrated without branded film characters or trading cards.

Each story has its own 1024 × 1536 WebP plate under `art/anthology/`: three detailed horizontal scenes, read from top to bottom, with the complete composition visible in the page. On wider screens the artwork and full prose sit side by side; narrower screens stack them. **Read the text** jumps past the plate. The enlarged native dialog supports full-size inspection, scrolling, Escape dismissal and return of focus to the opening button. Only the selected story's illustration loads.

Deep links use `#prototypes/anthology/<category>/<story-id>`; `all` retains the manuscript's original order for previous/next navigation. Selecting a category keeps the current story if it belongs to that category, otherwise it opens the category's first story. Unknown category or story values fall back to a valid selection. Back and Forward restore the selections. Category and collection controls retain keyboard focus across changes, and a route change dismisses open artwork.

The app shell, manifest and service-worker cache advance to edition 19. The small anthology module, styles and story data are cached with the shell; individual plates are cached after viewing. The anthology uses no external image host or additional runtime dependency. Edition 18's collapsed News stories, Comics and Uplink remain available.


## News desk (edition 22)

The dashboard replaces the separate date blocks and inline six-page Cedent dump. `js/news.js` loads only when News is opened; `news.css` is scoped to the news view and retains the Observatory artwork and palette. Briefings come from the latest indexed issue, explain why each topic matters, and link to the relevant passage. Satirical commentary and reporting remain labelled, with the original source links.

Cedent No. 4 was imported from `woeman/sunday-papers/site/library/cedent/no-4.html` (source blob `d04b3c291a953ffb4551b986132cb5f622867247`). The six-section text edition preserves the authored prose, headings, captions, definitions, all 19 tables and the five internal page links. As with the earlier app text editions, illustrated plates and SVG charts are not reproduced. Source metadata is recorded in `data/cedent/no-4.json`. The source's editorial status identifies this as the current issue; no whole-issue publication time was supplied, so only its publication date is shown. The reported-story update time is displayed separately.

Publication ordering uses `dateISO` / `publishedAt` metadata. New Cedent issues belong at the top of `data/cedent/index.json`; supply dates, topics, section labels and optional `briefings` to update the dashboard. This is an imported publication archive, not an automatic live-news synchronisation.

Edition 22 includes the news module, stylesheet and Cedent No. 4 in the service-worker shell. Existing artwork and other reading modes are retained. For a manual responsive check, open `tests/news-preview.html`, choose 320, 390 or 900 pixels, navigate within the embedded app and select **Check layout**. The preview is excluded from indexing and is not linked in the app navigation.

Edition 23 revalidates the news data and versions its cache URLs with the app shell. This prevents an existing browser HTTP cache from pairing the new dashboard with an older Cedent index.

Edition 24 keeps market values unbroken on narrow screens. Tables retain a readable minimum width inside their own horizontal scroll region, with a phone-sized reading cue. The page itself stays within the viewport.
