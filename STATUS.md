# Yohaku 余白 · status

Last updated: 10 December 2026 (Australia/Sydney).

## Done
- **Bilingual data.** `data/anthology/stories.json` now carries the supplied Japanese manuscript (`yohaku_full_japanese.txt`, used verbatim): `titleJa` and `paragraphsJa` on all 25 stories, plus `introduction.ja` (余白について), `titleJa` 余白 and a one-line `descriptionEn` / `descriptionJa` for the title page. Stories were matched to the existing English data by number and all 25 English titles matched the repo titles (case-insensitive); there were no mismatches. English text, ids, numbering, categories and art entries are unchanged. The collection `title` changed from "Satirical Anthology" to "Yohaku".
- **Introduction.** `yohaku/introduction.md` now holds the supplied 余白について text, replacing the garbled Japanese. The file had no English text, so nothing English was kept.
- **Reader** (`js/anthology.js`, wired from `modes.js`): fetches `stories.json`; Prototypes opens on the **Yohaku title page** (Yohaku, 余白, one-line description, optional 余白について introduction, six subject tabs, an index of all 25 stories with number, English and Japanese title). Each entry opens one story with its plate and the English and Japanese text (side by side on wide screens, stacked on narrow ones, with an English / 日本語 / both switch). A link on every story returns to the title page. Previous / next follow the selected tab.
- **Subject tabs** (existing category ids kept): Education & institutions (1, 8, 12, 17, 22) · Australian life & exchange (2, 7, 13, 21) · Dining & status (3, 9, 18, 23) · Nostalgia & memory (4, 14) · AI & agency (5, 10, 15, 19, 24) · Collecting & value (6, 11, 16, 20, 25).
- **Styling.** `anthology.css` is rewritten as the Yohaku stylesheet (warm off-white `#f7f3ec`, charcoal `#2c2a26`, copper `#b87333` with a darker `#8a5220` for text). The Thicker Papers / dark parchment rules were removed from `style.css`, along with the Thicker Papers reader in `modes.js`. The app chrome (top bar and dock) turns light while Prototypes is open; Comics, News and Uplink are unchanged. No gamification; the only motion is a 0.2s background fade on index cards (off for reduced motion).
- Routes: `#prototypes`, `#prototypes/<category|all>`, `#prototypes/<category|all>/<story-id>`. Earlier `#prototypes/anthology/...` links and old chapter links land on the Yohaku title page or story.
- Edition 20: asset queries, service-worker cache and manifest advanced; the Thicker Papers manuscript was dropped from the service-worker shell list. README updated.

## For Will to fix or decide
- **Story 25 (Binder), Japanese:** the supplied text contains a stray English word, "…カーペットの匂いが faintly した". It is left exactly as supplied. Please correct it in the source manuscript.
- **English one-liner.** The English description on the title page ("Twenty-five stories about the space between what is measured and what cannot be.") is a short paraphrase of the first line of 余白について. Replace it if you want other wording. The Japanese one-liner is that line verbatim.
- English and Japanese are separate retellings: paragraph counts differ in some stories, so the two columns are not aligned paragraph by paragraph.
- The art spec describes a different five-tab app (物語 / 紹介 / 仕様 / 索引 / 設定), reading-progress ticks and settings. These were not built: the existing four-mode app navigation was preserved as instructed, and nothing is stored beyond the language choice.
- `data/anthology/source.txt` (the original English manuscript, hash-pinned in `stories.json`) still begins "SATIRICAL ANTHOLOGY"; it is left byte-for-byte. `data/thicker-papers/` and `art/thicker-papers/` stay in the repository, unused. Delete them if you want the old material gone entirely.
- The original brief described `anthology.css` as already containing a warm off-white / copper / kettle stylesheet. The file on main was still the old green-parchment Satirical Anthology stylesheet, so it was rewritten here from the palette in `yohaku/art-spec.md`.

## Illustration-affecting notes
- The `webp` files were not touched or renamed. The brief said `art/anthology/1.webp … 25.webp`; the real files are `01-course-outline.webp` … `25-binder.webp`. Plates are matched by story number to those real filenames, as already recorded in each story's `art.src` in `stories.json`.
- The existing plates are three-panel, 1024 × 1536, with a dark engraved look. They are shown unchanged on the off-white page. The Yohaku art spec's revision rules (less border, desaturated panel 1, copper in panels 2 and 3) have not been applied and would need new art.
