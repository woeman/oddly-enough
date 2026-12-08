# Oddly Enough — Illustrated Edition 8

A continuous, mobile-friendly funny-pages feed, published at https://woeman.github.io/oddly-enough/.

## Finished comic artwork

Ten newly supplied illustrations lead the feed. Six replace the remaining SVG drafts while retaining their record IDs, so existing saved favourites still work. Four add new entries. The original six finished strips remain in the collection.

| Strip | Record ID | Local artwork | Dimensions |
| --- | --- | --- | --- |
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

The artwork was supplied in the commissioning conversations. The ten Edition 8 files arrived with `.png` filenames but contain WebP data; they are copied byte-for-byte under descriptive `.webp` filenames. Their lettering, mastheads, panel borders and aged-paper texture are unchanged. The six Edition 7 assets are unchanged full-resolution WebP exports. None is cropped or redrawn. Advanced Analysis is the previously completed wide football strip.

The collection contains 39 entries. The default feed shows **15 finished multi-panel comics, the illustrated Alas Springs plate The Planning Application, five captioned editorial cartoons using PRUDENCE illustrations, ten fictional wasteland advertisements, and eight botanical photo funnies from the Alas Springs Post-Human**. All 39 raster images are stored in this repository; existing captions and source credits are retained.

There are no unfinished drafts in Edition 8, so **Sketchbook** is hidden. It appears automatically if a future entry uses the sketch format. Random draws from finished entries only. The **Satirical Ads** filter gathers the ten fictional advertisements, with their original Glowstead credits preserved.

## Reading

- Feed, category filters, saved favourites and random selection.
- Tap a comic or its enlarge button to open the reader. Choose **Full size** to inspect the original artwork; scroll or swipe within the image to read all panels. **Fit strip** restores the complete composition.
- **Read dialogue** provides the text of all 15 finished strips in a readable, accessible form. **Read caption** transcribes The Planning Application without repeating its printed caption in the feed.
- The first visible illustration loads eagerly; the rest load lazily. Known image dimensions reserve their space.
- Favourites keep the existing local storage key. Saving a strip does not rebuild the feed or move the reader's position.

## Offline and updates

Edition 8 versions the HTML references, manifest and service worker together. The shell is cached on installation; local artwork is cached as it is opened. Previously viewed artwork from both `assets/comics/` and `art/` can be read offline.

The service worker only handles this app's path and only removes obsolete caches whose names begin `oddly-enough-`. It does not delete other apps' caches on the same GitHub Pages origin. A navigation query such as `?edition=8` falls back to the cached index when offline.

## Development and publication

This is a static site with no build step. Serve the repository root with a local HTTP server for development. GitHub Pages publishes `main` from the repository root.

Before publishing an artwork batch, check actual image loading, complete panel composition, phone-size reading at full size, favourites across reload, filtering, random selection and service-worker offline behaviour. Update the edition consistently when the app shell changes.

The separate Sunday publication is not automatically synced into this feed.
