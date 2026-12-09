# 余白 — Art & Interaction Spec

The bilingual reader opens from the Oddly Enough Prototypes shelf. Its current edition uses 26 original landscape illustrations in a continuous indigo, celadon and copper woodcut palette. One cover leads to a numbered index of all 25 individual stories. The earlier concept below records the initial three-panel treatment.

## 1. Overall Visual Language
- Palette: warm off-white background (#F7F3EC), soft charcoal text (#2C2A26), copper accent (#B87333) tied to the kettle motif.
- Typography: a humanist serif for story titles, a clean sans for body. Japanese text uses a readable gothic with slightly generous line-height.
- No dark mode. No parchment texture. The Thicker Papers antiquarian treatment is retired.
- Illustrations: existing three-panel webp files in art/anthology/ are retained and reframed with more breathing room — less border, more negative space around each panel.

## 2. App Structure (mirroring Oddly Enough)
- Bottom tab bar with five tabs: 物語 (Stories), 紹介 (Introduction), 仕様 (Art Spec), 索引 (Index), 設定 (Settings).
- Stories tab: vertical scroll, one story per screen, title + illustration + prose. Swipe or tap to advance.
- Introduction tab: the 余白 preface, full-width, serif, no illustration.
- Index tab: the six category clusters as tappable filters over the 25 numbered titles.
- Settings tab: font size, line spacing, reading progress reset.

## 3. Illustration Revision Rules
- Panel 1: the system or object (kettle, rubric, binder, menu). Muted, slightly desaturated.
- Panel 2: the human gesture (thumb on switch, peeling mandarin, writing in margin). Warmer, sharper focus.
- Panel 3: the residue — the object left behind or the person in after-moment. Soft light, no faces fully visible.
- Copper accent appears only in panel 2 or 3, never panel 1.
- No text inside illustrations. No captions. The prose carries meaning.

## 4. Interaction Guidelines
- Motion is subordinate to reading. Page transitions are crossfades under 300ms.
- No autoplay, no sound, no confetti, no streak counters.
- Reading progress saves per story; the Index shows a thin copper tick on completed titles.
- Long-press a story title reveals the category tag and estimated read time.

## 5. Hard No-List
- No gamification of any kind.
- No dark mode default.
- No notification prompts.
- No social sharing buttons inside the reading flow.
- No ads, no upsells, no "continue in app" prompts.

## 6. Deliverable Order
1. Introduction (余白) — Japanese, ~700 characters.
2. Revised 25-story anthology — Japanese edition with English identifiers.
3. Art spec (this document).
4. Per-story illustration revision briefs (section 3 expanded per title).
5. App shell: five-tab structure, CSS reset from Thicker Papers treatment.
