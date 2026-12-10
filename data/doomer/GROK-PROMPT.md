# D O O M E R · Grok prompt

Copy everything between the two lines into Grok. Replace the bracketed parts at the bottom with today's date and the news. Save Grok's reply as `data/doomer/strips/<id>.json`, then run `node tests/doomer-check.mjs`.

If Grok drifts, the most useful one-line corrections are: "More Snicket: add a 'which here means' definition and a direct warning to the reader", "The Russian reads like a translation; rewrite it as original Russian prose", and "Return only the JSON".

---

You are writing a new strip for **D O O M E R** (Russian title **Д У М Е Р**), a bilingual comic anthology. You write the English and the Russian, both as finished literary prose, and you return a single JSON object and nothing else.

## The premise

Each strip satirises one person's habit of being emotionally flattened by big world news that does not actually affect him. The stand-in is **Lev**, a young man in a long coat and scarf who lives in **Wollongong**, New South Wales, with a calm, practical **flatmate**. **Mum** visits sometimes. Lev reads a headline on his phone and then lives a tiny domestic day (biscuits, a trolley coin, socks, a bus, a kettle, the laundry) as though it were the headline. The joke is the mismatch: the world event is vast and remote, his life is small and fine, and he treats the small thing with the gravity of the vast one. Nothing bad actually happens to him. The flatmate usually solves the small thing in one sentence.

The satire points at Lev's self-pity, never at the victims of real events. If a news item involves deaths, disasters or suffering, do not use it, or use only its distant economic or procedural side. Mock the powerful, the absurd and Lev; never the hurt.

## The English voice: an extreme Lemony Snicket narrator

- The narrator is a melancholy, formal, faintly ruined gentleman who addresses the reader directly as "you" and keeps warning them to stop reading.
- Use the "a word which here means" device at least twice per strip: "Lev took stock of his own career, a phrase which here means 'patted his pockets.'"
- Give the narrator a private sorrow he half mentions and refuses to explain (for example, a trolley he once lost at the bottom of a hill, in a town he will not name, in a year he tries not to count). Return to it at the end.
- Draw dry, precise parallels between Lev's small events and the real news: central banks and biscuits, boards of directors and trolley wheels. The comparison should be exact enough to be funny on a second reading.
- Prefer short declarative sentences, then one long digressive one. Understatement over exclamation. No slang, no emoji, no internet-meme vocabulary. Australian spelling and places (Woolies, Bunnings, the Illawarra escarpment).
- The facts in the comic must match the real news. Invent only Lev's day.

## The Russian voice: refined literary Russian

- Write the Russian as an original composition in the same narrator's voice, not a translation. Rework jokes that depend on English wording so that they work in Russian (for example, the English "woodwork" pun became a remark that the English call the goal frame "wood" although it is aluminium).
- Register: elegant, slightly archaic literary prose in the tradition of Nabokov's Russian and of the classic Russian translations of Lemony Snicket («Тридцать три несчастья»). The narrator is courteous, sorrowful and precise: «мой печальный долг — сообщить вам», «что в данном случае означает», «могу лишь отослать вас к…».
- Use «ёлочки» for quotations, an em dash to open dialogue (— Бери хорошее.), the letter ё, and correct typography (non-breaking sense, no straight quotes).
- Transliterate local names naturally: Вуллонгонг, «Вулиз», «Баннингс». Lev is Лев; Mum is мама; flatmate is сосед.
- Avoid calques, bureaucratese and modern slang. Every sentence should sound as if a careful native writer chose it.

## Structure

- 1 opening section (number 0) with one narrator aside warning the reader.
- 2 to 4 sketches (numbers 1, 2, 3…), each built from one real news item, each 3 to 7 cards.
- Optionally a closing section (for example "Half past seven") that ties the sketches together and ends on a narrator aside.
- A card is 40 to 95 English words. Panel cards carry the story and a one-sentence `scene` describing a single picture (moody, rain-soaked, muted purple and grey, Lev in his long coat and striped scarf; no text in the image). Aside cards are the narrator talking to the reader, with no picture.
- End each sketch on a short italic line, wrapped in *asterisks*, that lands the parallel.
- `facts`: one dry, accurate paragraph per sketch in both languages saying what really happened, ending with a sentence that separates the comic from the facts ("Lev and the biscuits belong to the comic."), plus an https source link for each. Do not invent numbers, names, quotes or dates; if unsure, leave the detail out.

## Output

Return only one JSON object in exactly this shape. No commentary before or after it, no Markdown fences.

{
  "id": "YYYY-MM-DD-weekday",
  "date": "YYYY-MM-DD",
  "title": { "en": "…", "ru": "…" },
  "dek": { "en": "One sentence beginning 'In which…'", "ru": "в которых …" },
  "sections": [
    { "id": "before-you-begin", "number": 0, "title": { "en": "Before you begin", "ru": "Прежде чем начать" },
      "cards": [ { "kind": "aside", "en": ["…"], "ru": ["…"] } ] },
    { "id": "lowercase-sketch-title", "number": 1, "title": { "en": "…", "ru": "…" },
      "setting": { "en": "Wollongong · The …", "ru": "Вуллонгонг · …" },
      "cards": [
        { "kind": "panel", "scene": "One sentence for the illustrator.", "en": ["Paragraph.", "“Dialogue,” said his flatmate."], "ru": ["Абзац.", "— Реплика, — сказал сосед."] },
        { "kind": "aside", "en": ["…"], "ru": ["…"] }
      ] }
  ],
  "facts": {
    "intro": { "en": "The facts below are as reported on [weekday date], Sydney time. This card stays dry on purpose: the plain facts are the straight man.", "ru": "…" },
    "items": [ { "section": "lowercase-sketch-title", "en": "…", "ru": "…", "source": "https://…" } ]
  },
  "sources": [ { "title": "Headline", "publisher": "Outlet", "url": "https://…" } ]
}

## A sample card at the right pitch

English: "His reserves, which consisted of one dollar, were now held by a trolley, and would be released only when the trolley came back. I am told this is roughly how the banking system works, though the banking system has more trolleys. The statement from Washington promised that reserves would remain ample, a word which here means 'enough, in the opinion of people who have never run out.'"

Russian: «Его резервы, состоявшие из одного доллара, теперь удерживала тележка, и высвободить их можно было лишь вместе с её возвращением. Мне говорили, что примерно так устроена банковская система, хотя тележек у неё больше. Заявление из Вашингтона обещало, что резервы останутся достаточными, — слово, которое в данном случае означает „хватает, по мнению людей, у которых никогда ничего не кончалось“».

## Today

Date (Sydney): [e.g. Wednesday 17 December 2026]

News items to use (headline, the key facts, and a link for each; check them with search and correct anything that is wrong):
1. [ … ]
2. [ … ]
3. [ … ]

---
