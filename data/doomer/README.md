# D O O M E R · how to add a strip

A strip is one day's news turned into a few sketches. Adding one takes four steps.

1. Draft it with Grok using `GROK-PROMPT.md` (paste in the day's headlines and facts).
2. Save Grok's JSON as `strips/<date>-<word>.json`, for example `strips/2026-12-17-wednesday.json`. The file name must match the `id` inside.
3. Add that id to the end of `"strips"` in `anthology.json`.
4. Run `node tests/doomer-check.mjs` from the repo root and fix any ERROR lines.

Pictures are optional. Put them in `art/doomer/<date>/` and set `"picture"`, `"alt"` and (optionally) its pixel `"width"` and `"height"` on the card. A panel with no picture shows as text, and its `"scene"` line is your brief for the illustrator.

## Strip format

```json
{
  "id": "2026-12-10-thursday",
  "date": "2026-12-10",
  "title": { "en": "Three Thursday sketches", "ru": "Три наброска одного четверга" },
  "dek":   { "en": "One sentence under the title in the contents.", "ru": "…" },
  "sections": [
    {
      "id": "ample-reserves",
      "number": 1,
      "title":   { "en": "Ample Reserves", "ru": "Резервы в достатке" },
      "setting": { "en": "Wollongong · The biscuit aisle", "ru": "Вуллонгонг · Отдел печенья" },
      "cards": [
        {
          "kind": "panel",
          "scene": "What the picture shows, in English, for the illustrator.",
          "picture": "art/doomer/2026-12-10/01-outside-woolies.webp",
          "width": 623, "height": 414,
          "alt": { "en": "Short description of the picture.", "ru": "…" },
          "en": ["Paragraph one.", "“Dialogue,” said his flatmate.", "*An italic closing line.*"],
          "ru": ["Первый абзац.", "— Реплика, — сказал сосед.", "*Курсивная последняя строка.*"]
        },
        { "kind": "aside", "en": ["The narrator speaks directly, on a dark card."], "ru": ["…"] }
      ]
    }
  ],
  "facts": {
    "intro": { "en": "The facts below are as reported on …", "ru": "…" },
    "items": [
      { "section": "ample-reserves", "en": "Plain facts.", "ru": "Голые факты.", "source": "https://…" }
    ]
  },
  "sources": [ { "title": "Headline", "publisher": "Outlet", "url": "https://…" } ]
}
```

Rules the page relies on:

- `number` 0 is an opening section (usually one narrator aside); sketches count from 1.
- `kind` is `panel` (picture optional) or `aside` (the narrator's dark card, never a picture).
- Text is a list of paragraphs. Wrap a phrase in `*asterisks*` for italics. Nothing else is formatted.
- Each card should be 40 to 95 English words so it sits under its picture on a phone.
- `facts.items[].section` must match a section `id`. `facts` is reserved and cannot be a section id.
- Russian dialogue opens with an em dash and uses «ёлочки» for quotes.
