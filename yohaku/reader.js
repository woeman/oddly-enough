const plates = [
  ["00-cover","夕暮れの台所。窓辺にやかんと折った紙がある。","At dusk, a kettle and a folded sheet sit beside a kitchen window."],
  ["01-course","バスで講師の授業計画に目をやる乗客。","A passenger glances at a lecturer’s folded course outline on a bus."],
  ["02-exchange","四枚の皿のそばでやかんのスイッチを押さえる手。","A thumb holds down the kettle switch beside four washed plates."],
  ["03-roppongi","夜の六本木。タクシーの列を過ぎて駅へ歩く人。","A woman walks past the taxi queue towards the station in Roppongi."],
  ["04-train","車窓に倉庫が流れ、少女の手にはみかんの皮。","A girl peels a mandarin as warehouses pass her train window."],
  ["05-prompt","パソコンのそばに食べかけのサンドイッチ。","A half-eaten sandwich beside an open laptop."],
  ["06-pull-rates","カードの箔に反射した光を見ている親子。","A father and son watch the small reflection cast by a foil card."],
  ["07-mateship","パブを出た友人たちと郊外の鉄道。","Two old friends outside a suburban pub near a railway line."],
  ["08-outcomes","審査の席で示された表計算の画面。","A spreadsheet is turned towards a university reviewer."],
  ["09-viewing","窓のない食堂の奥、流しに立つ調理人。","A cook at the sink beyond the windowless dining room."],
  ["10-model","紅茶を持って窓の下の隣人を見ている女性。","Over a cup of tea, a woman watches a neighbour with shopping bags."],
  ["11-limited","開封した一枚のカードをカメラに見せる人。","A collector holds a newly opened card towards a camera."],
  ["12-scholarship","スーパーで品出しをする学生と買い物かごを持つ同級生。","A student stacking shelves meets a classmate carrying a basket."],
  ["13-roast","三人分の食器と、遠い端に置かれたグレービー。","A long dining table set for three, with gravy at the far end."],
  ["14-river","美術館で川の絵に見入る少女。","A girl stands before a painting of a river while her mother waits."],
  ["15-autocomplete","画面を前に、鉛筆で書き写した文を読む人。","A writer reads from a pencilled notebook beside a screen."],
  ["16-the-pull","窓辺で小さな橋の絵が描かれたカードを見つめる手元。","A collector examines the little bridge on a common card by the window."],
  ["17-orientation","共用の冷蔵庫の二本の牛乳と名前のラベル。","Two milk bottles in a shared fridge, one newly labelled."],
  ["18-omakase","カウンター越しにひと皿を置く板前。","A chef sets down a single dish across a quiet counter."],
  ["19-patch","夕方のオフィスに並ぶ画面と共有文書。","An employee at a shared document in an office of matching screens."],
  ["20-trade","開いたバインダーの向こうから差し出されたカード。","A young collector slides a card across the open binders."],
  ["21-leaving","機内の窓からの光が、折り目のあるメモに差す。","Light from a plane window catches the fold in a note."],
  ["22-assessment","採点表の隣でレポートに別紙を留める手。","A lecturer staples a separate comment to a marked essay."],
  ["23-special","店の戸口で手を上げる常連と、応じる店主。","A regular at the doorway and a cook exchange a raised hand."],
  ["24-context","会議のあと、職場で二通目のメールを書く女性。","An office worker writes a second email after a meeting."],
  ["25-binder","コートの奥で古いバインダーの隣に置かれる一枚のカード。","One card is placed beside an old binder behind the winter coats."]
];

// Desktop companions are keyed to the same edition order as the original plates.
const companions = {
  1: {
    before: {"kind": "scene", "file": "01-erased-circle.webp", "width": 764, "height": 508, "ja": "エリス博士が台所のテーブルで、鉛筆でつけた丸を消している。", "en": "Dr Ellis rubs out a pencil circle at the kitchen table."},
  },
  2: {
    before: {"kind": "ornament", "file": "02-four-plates.webp", "width": 560, "height": 176},
    after: {"kind": "ornament", "file": "02-kettle-switch.webp", "width": 560, "height": 176},
  },
  3: {
    before: {"kind": "scene", "file": "03-cooling-plates.webp", "width": 764, "height": 508, "ja": "冷めていく料理に男性がスマートフォンを向け、向かいの女性は手元の画面を見ている。", "en": "A diner photographs his plate while the woman opposite looks at her phone."},
  },
  4: {
    before: {"kind": "ornament", "file": "04-kiosk-train.webp", "width": 560, "height": 176},
    after: {"kind": "ornament", "file": "04-mandarin-peel.webp", "width": 560, "height": 176},
  },
  5: {
    after: {"kind": "scene", "file": "05-unsent.webp", "width": 764, "height": 508, "ja": "空になった包み紙の横で、指がノートパソコンのキーの上に止まっている。", "en": "Beside the empty sandwich wrapper, a finger pauses over the laptop keys."},
  },
  6: {
    before: {"kind": "ornament", "file": "06-sealed-packs.webp", "width": 321, "height": 210},
    after: {"kind": "ornament", "file": "06-mug-and-foil.webp", "width": 388, "height": 210},
  },
  7: {
    after: {"kind": "scene", "file": "07-timetable.webp", "width": 762, "height": 506, "ja": "信号のそばで、一人の男が携帯に届いた時刻表に目を落とす。", "en": "At a suburban crossing, a man looks down at the timetable on his phone."},
  },
  8: {
    after: {"kind": "scene", "file": "08-corridor.webp", "width": 762, "height": 506, "ja": "大学の廊下で、うつむく二人の間をヘッドホンをした学生が通り過ぎる。", "en": "A student wearing headphones walks between two staff members looking down in a university corridor."},
  },
  9: {
    before: {"kind": "scene", "file": "09-untouched-dish.webp", "width": 762, "height": 506, "ja": "薄暗い店内で、壁に金色の映像が映る中、客がまだ口をつけていない料理を携帯で撮る。", "en": "In the dark dining room a diner photographs an untouched dish while a golden film plays on the wall."},
  },
  10: {
    before: {"kind": "ornament", "file": "10-laptop.webp", "width": 442, "height": 162},
    after: {"kind": "ornament", "file": "10-teacup.webp", "width": 407, "height": 210},
  },
  11: {
    before: {"kind": "ornament", "file": "11-sealed-pack.webp", "width": 660, "height": 220},
    after: {"kind": "ornament", "file": "11-card-sleeve.webp", "width": 660, "height": 220},
  },
  12: {
    after: {"kind": "scene", "file": "12-bus-lecture.webp", "width": 1032, "height": 516, "ja": "夜のバスで、学生がサンドイッチを手にスマートフォンの講義を見ている。", "en": "On the bus home, the student eats a sandwich and watches a lecture on her phone."},
  },
  13: {
    after: {"kind": "scene", "file": "13-front-step.webp", "width": 1032, "height": 516, "ja": "鍵を手に玄関先で立ち止まる人。二軒先で芝刈り機を押している姿が見える。", "en": "A diner pauses on the front step, key in hand. Two doors down, someone pushes a mower."},
  },
  14: {
    before: {"kind": "ornament", "file": "14-key-ring.webp", "width": 660, "height": 220},
    after: {"kind": "ornament", "file": "14-purse.webp", "width": 660, "height": 220},
  },
  15: {
    before: {"kind": "ornament", "file": "15-graphite.webp", "width": 660, "height": 220},
    after: {"kind": "ornament", "file": "15-notebook.webp", "width": 660, "height": 220},
  },
  16: {
    before: {"kind": "scene", "file": "16-under-bed.webp", "width": 960, "height": 635, "ja": "ベッドの下に押し込んだ箱のそばに、カードが一枚落ちている。", "en": "A lone trading card lies on the floor beside a box pushed under the bed."},
    after: {"kind": "scene", "file": "16-boot-on-line.webp", "width": 960, "height": 635, "ja": "カードの絵の中で、石橋の下の釣り人が片方の長靴を釣り上げている。", "en": "In the picture on the card, a fisherman beneath a stone bridge lifts a single boot on his line."},
  },
  17: {
    before: {"kind": "ornament", "file": "17-milky-tea.webp", "width": 414, "height": 300},
    after: {"kind": "ornament", "file": "17-salt-label.webp", "width": 353, "height": 219},
  },
  18: {
    after: {"kind": "scene", "file": "18-under-counter.webp", "width": 960, "height": 635, "ja": "カウンターの板の陰で、客がそっとスマートフォンをのぞいている。", "en": "Below the sushi counter, the diner checks his phone in the shadow of the wooden ledge."},
  },
  19: {
    before: {"kind": "ornament", "file": "19-desk-lamp.webp", "width": 473, "height": 300},
    after: {"kind": "ornament", "file": "19-morning-keys.webp", "width": 480, "height": 160},
  },
  20: {
    after: {"kind": "scene", "file": "20-old-pocket.webp", "width": 960, "height": 635, "ja": "年上の客が、同じ絵のカードを二枚重ねてポケットに入れる。隣のポケットは空いたまま。", "en": "The older collector slides two copies of the same picture into one binder pocket, leaving the next pocket empty."},
  },
  21: {
    before: {"kind": "scene", "file": "21-packing.webp", "width": 1024, "height": 508, "ja": "部屋の床に荷物を広げ、女性が開いたスーツケースのそばに膝をついている。", "en": "A woman kneels beside her open suitcase, with belongings spread across the apartment floor."},
  },
  22: {
    before: {"kind": "scene", "file": "22-handback.webp", "width": 1024, "height": 508, "ja": "返却されたレポートの端を持ち上げ、学生が裏面を確かめる。", "en": "A student lifts a corner of the returned essay to check the other side."},
  },
  23: {
    before: {"kind": "ornament", "file": "23-curtain.webp", "width": 860, "height": 199},
    after: {"kind": "ornament", "file": "23-coin-dish.webp", "width": 860, "height": 203},
  },
  24: {
    before: {"kind": "scene", "file": "24-meeting.webp", "width": 1024, "height": 508, "ja": "会議の席で、女性が同僚と同じ資料に目を落としている。", "en": "At a meeting, a woman studies the paper being discussed across the table."},
  },
  25: {
    before: {"kind": "ornament", "file": "25-coat-hems.webp", "width": 860, "height": 229},
    after: {"kind": "ornament", "file": "25-card-edge.webp", "width": 860, "height": 199},
  },
};

const root = new URL(".", import.meta.url);
const key = "oddly-yohaku-language";
const route = (lang, n = 0) => "#prototypes/yohaku/" + lang + (n ? "/" + n : "");
function preference() {
  try { return localStorage.getItem(key) === "en" ? "en" : "ja"; } catch { return "ja"; }
}
function remember(lang) { try { localStorage.setItem(key, lang); } catch {} }
function parseBook(text, lang) {
  const sections = text.trimEnd().split(/\n+(?=\d+\. [^\n]+\n)/);
  const [title, ...intro] = sections.shift().split("\n\n");
  const stories = sections.map((section, i) => {
    const [head, ...body] = section.split("\n\n");
    const headings = head.split("\n");
    if (!headings[0].startsWith((i + 1) + ". ") || (lang === "ja" && !headings[1])) throw new Error("Invalid story heading");
    return {title: lang === "ja" ? headings[1] : headings[0].replace(/^\d+\. /, ""), body};
  });
  if (stories.length !== 25) throw new Error("Incomplete anthology");
  return {title, intro, stories};
}
let booksPromise;
async function getBooks() {
  if (!booksPromise) booksPromise = Promise.all(["ja","en"].map(async lang => {
    const response = await fetch(new URL(lang + ".txt", root));
    if (!response.ok) throw new Error("Yohaku manuscript unavailable");
    return [lang, parseBook(await response.text(), lang)];
  })).then(Object.fromEntries).catch(error => { booksPromise = null; throw error; });
  return booksPromise;
}
const escapeText = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const imageURL = (n, small = false) => new URL("art/" + plates[n][0] + (small ? "-sm" : "") + ".webp", root).href;
const number = n => String(n).padStart(2,"0");
function companionPicture(plate, jp) {
  const src = new URL('art/desktop/' + plate.file, root).href;
  const alt = jp ? plate.ja : plate.en;
  // A phone fetches only the original illustration. Picture also responds to
  // resizing a story already open without rerendering its prose or moving focus.
  return '<picture class="yh-extra yh-' + plate.kind + '"><source media="(min-width:1100px)" srcset="' + src + '">' +
    '<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" width="' + plate.width + '" height="' + plate.height +
    '" alt="' + escapeText(alt || '') + '" decoding="async"></picture>';
}
function storyPlates(n, image, jp) {
  const art = companions[n];
  const before = art.before ? companionPicture(art.before, jp) : '';
  const after = art.after ? companionPicture(art.after, jp) : '';
  return '<div class="yh-plates">' + before + '<figure>' + image + '</figure>' + after + '</div>';
}
function paragraph(text, i) { return '<p data-paragraph="' + i + '">' + escapeText(text) + '</p>'; }

// Left and right arrow keys turn the page while a story is open.
let turning = null, listening = false;
function listen() {
  if (listening) return;
  listening = true;
  document.addEventListener("keydown", event => {
    const view = turning?.view;
    if (!view?.isConnected || view.hidden || view.dataset.prototype !== "yohaku" || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest?.("input, textarea, select, [contenteditable], dialog[open]")) return;
    const target = event.key === "ArrowLeft" ? turning.prev : event.key === "ArrowRight" ? turning.next : null;
    if (!target) return;
    event.preventDefault();
    location.hash = target;
  });
}

export async function showYohaku(view, parts, {navigation, isCurrent}) {
  const books = await getBooks();
  if (!isCurrent()) return;
  let lang = ["ja","en"].includes(parts[0]) ? parts[0] : preference();
  const candidate = Number(["ja","en"].includes(parts[0]) ? parts[1] : parts[0]);
  const n = Number.isInteger(candidate) && candidate >= 1 && candidate <= 25 ? candidate : 0;
  view.dataset.prototype = "yohaku";
  let readerSize, lastRead = 0;
  try {
    lastRead = Number(localStorage.getItem("oddly-yohaku-last"));
    if (n) localStorage.setItem("oddly-yohaku-last", String(n));
  } catch {}
  const resume = Number.isInteger(lastRead) && lastRead >= 1 && lastRead <= 25 ? lastRead : 0;
  try { readerSize = localStorage.getItem("oddly-yohaku-size"); } catch {}
  view.dataset.typeSize = readerSize === "large" ? "large" : "normal";

  function render() {
    const jp = lang === "ja", other = jp ? "en" : "ja";
    const book = books[lang], story = book.stories[n-1];
    document.title = (story?.title || book.title) + " · Yohaku · Oddly Enough";
    const langSwitch = '<div class="yh-langs" role="group" aria-label="Reading language"><button type="button" lang="ja" data-lang="ja" aria-pressed="'+jp+'">日本語</button><button type="button" lang="en" data-lang="en" aria-pressed="'+!jp+'">English</button></div>';
    const coverLink = route(lang);
    const contentsLabel = jp ? "目次" : "Contents";
    const image = '<img class="yh-plate" src="'+imageURL(n)+'" srcset="'+imageURL(n,true)+' 864w, '+imageURL(n)+' 1536w" sizes="'+(n ? '(max-width: 640px) 100vw, 736px' : '(max-width: 640px) 94vw, 440px')+'" alt="'+escapeText(plates[n][jp ? 1 : 2])+'" width="1536" height="1024" decoding="async" fetchpriority="high">';
    const picker = '<div class="yh-tools">'+(n ? '<a class="yh-back" href="'+coverLink+'">← '+contentsLabel+'</a>' : '<span class="yh-imprint" lang="en">Dismal Studio</span>')+langSwitch+'</div>';
    const storyHref = id => route(lang,id);
    let html;
    if (!n) {
      const entries = book.stories.map((item,i) => '<li><a href="'+storyHref(i+1)+'"><span class="yh-no">'+number(i+1)+'</span><span>'+escapeText(item.title)+'<small lang="'+other+'">'+escapeText(books[other].stories[i].title)+'</small></span><span aria-hidden="true">↗</span></a></li>').join("");
      html = '<header class="yh-cover"><div class="yh-cover-art">'+image+'</div><div class="yh-cover-type"><h1>'+escapeText(book.title)+'</h1><span lang="'+other+'">'+escapeText(books[other].title)+'</span><div class="yh-intro">'+book.intro.map(paragraph).join("")+'</div><a class="yh-start" href="'+storyHref(resume || 1)+'">'+(resume ? (jp ? "続きを読む · " : "Continue · ") + number(resume) : (jp ? "第一話を読む" : "Read the first story"))+' <span aria-hidden="true">→</span></a></div></header><nav class="yh-index" aria-labelledby="yhContents"><h2 id="yhContents">'+contentsLabel+'</h2><ol>'+entries+'</ol></nav>';
    } else {
      const prev = n > 1 ? '<a href="'+storyHref(n-1)+'">← '+(jp?"前の話":"Previous")+'<strong>'+escapeText(book.stories[n-2].title)+'</strong></a>' : '<a href="'+coverLink+'">← '+contentsLabel+'</a>';
      const next = n < 25 ? '<a href="'+storyHref(n+1)+'">'+(jp?"次の話":"Next")+' →<strong>'+escapeText(book.stories[n].title)+'</strong></a>' : '<a href="'+coverLink+'">'+contentsLabel+' ↗</a>';
      html = '<article class="yh-story"><header class="yh-title"><span class="yh-folio">'+number(n)+' / 25</span><h1 tabindex="-1">'+escapeText(story.title)+'</h1><span lang="'+other+'">'+escapeText(books[other].stories[n-1].title)+'</span></header>'+storyPlates(n, image, jp)+'<div class="yh-text-tools"><button type="button" class="yh-size" aria-pressed="'+(view.dataset.typeSize==="large")+'">'+(jp?"文字を大きく":"Larger type")+'</button></div><div class="yh-prose">'+story.body.map(paragraph).join("")+'</div><nav class="yh-turn" aria-label="'+(jp?"話を移動":"Story navigation")+'">'+prev+next+'</nav></article>';
    }
    turning = {view, prev: n > 1 ? route(lang, n-1) : n ? coverLink : null, next: n && n < 25 ? route(lang, n+1) : null};
    view.innerHTML = navigation+'<div class="yh-book" lang="'+(jp?"ja":"en-AU")+'">'+picker+html+'</div>';
    for (const btn of view.querySelectorAll("[data-lang]")) btn.addEventListener("click", () => {
      if (lang === btn.dataset.lang) return;
      lang = btn.dataset.lang;
      remember(lang);
      history.replaceState(null,"",route(lang,n));
      render();
      view.querySelector('[data-lang="'+lang+'"]').focus({preventScroll:true});
    });
    view.querySelector(".yh-size")?.addEventListener("click", event => {
      const large = view.dataset.typeSize !== "large";
      view.dataset.typeSize = large ? "large" : "normal";
      event.currentTarget.setAttribute("aria-pressed", String(large));
      try { localStorage.setItem("oddly-yohaku-size", view.dataset.typeSize); } catch {}
    });
  }
  remember(lang);
  listen();
  render();
}
