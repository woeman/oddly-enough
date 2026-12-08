# Oddly Enough — Illustrated Edition 7

A continuous, mobile-friendly funny-pages feed, published at https://woeman.github.io/oddly-enough/.

## Finished comic artwork

The six finished illustrations lead the feed and replace the corresponding SVG placeholders. Their record IDs remain unchanged, so existing saved favourites still work.

| Strip | Record ID | Local artwork | Dimensions |
| --- | --- | --- | --- |
| The Appraisal | wasteland | assets/comics/the-appraisal.webp | 1491 × 1055 |
| Plasmid Performance | undersea | assets/comics/plasmid-performance.webp | 1491 × 1055 |
| Performance Review | grunt | assets/comics/performance-review.webp | 1491 × 1055 |
| The System | carragher | assets/comics/the-system.webp | 1491 × 1055 |
| The Same Scarf | neville | assets/comics/the-same-scarf.webp | 1491 × 1055 |
| Advanced Analysis | owen | assets/comics/advanced-analysis.webp | 2172 × 724 |

The artwork was supplied in the commissioning conversation. These full-resolution WebP exports preserve the decoded source pixels exactly, including lettering, panel borders and aged-paper texture. None is cropped or redrawn. Advanced Analysis is the previously completed wide football strip.

The collection contains 35 entries. The default feed shows **six finished multi-panel comics, five captioned editorial cartoons using PRUDENCE illustrations, ten fictional wasteland advertisements, and eight botanical photo funnies from the Alas Springs Post-Human**. All 29 raster images are stored in this repository; the existing captions and source credits are retained.

Six remaining SVG drafts are labelled as unfinished and available in **Sketchbook**: A Modest Announcement, Earnings Season, The Forecast, The Interview, The Robot Union and Ocean View. Category filters and Saved can also show drafts; Random draws from finished entries only. The **Satirical Ads** filter gathers the ten fictional advertisements, with their original Glowstead credits preserved.

## Reading

- Feed, category filters, saved favourites and random selection.
- Tap a comic or its enlarge button to open the reader. Choose **Full size** to inspect the original artwork; scroll or swipe within the image to read all panels. **Fit strip** restores the complete composition.
- **Read dialogue** provides the text of each of the six finished strips in a readable, accessible form.
- The first visible illustration loads eagerly; the rest load lazily. Known image dimensions reserve their space.
- Favourites keep the existing local storage key. Saving a strip does not rebuild the feed or move the reader's position.

## Offline and updates

Edition 7 versions the HTML references, manifest and service worker together. The shell is cached on installation; local artwork is cached as it is opened. Previously viewed artwork from both `assets/comics/` and `art/` can be read offline.

The service worker only handles this app's path and only removes obsolete caches whose names begin `oddly-enough-`. It does not delete other apps' caches on the same GitHub Pages origin. A navigation query such as `?edition=7` falls back to the cached index when offline.

## Development and publication

This is a static site with no build step. Serve the repository root with a local HTTP server for development. GitHub Pages publishes `main` from the repository root.

Before publishing an artwork batch, check actual image loading, complete panel composition, phone-size reading at full size, favourites across reload, filtering, random selection and service-worker offline behaviour. Update the edition consistently when the app shell changes.

The separate Sunday publication is not automatically synced into this feed.
