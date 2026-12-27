const $ = (id) => document.getElementById(id);
// classic poems in the public domain
const samples = [
  {
    poet: "Emily Dickinson",
    title: "“Hope” is the thing with feathers",
    font: "Lora",
    body: "“Hope” is the thing with feathers -\nThat perches in the soul -\nAnd sings the tune without the words -\nAnd never stops - at all -\n\nAnd sweetest - in the Gale - is heard -\nAnd sore must be the storm -\nThat could abash the little Bird\nThat kept so many warm -\n\nI’ve heard it in the chillest land -\nAnd on the strangest Sea -\nYet - never - in Extremity,\nIt asked a crumb - of me.",
  },
  {
    poet: "Christina Rossetti",
    title: "Who Has Seen the Wind?",
    font: "Caveat",
    body: "Who has seen the wind?\nNeither I nor you:\nBut when the leaves hang trembling,\nThe wind is passing through.\n\nWho has seen the wind?\nNeither you nor I:\nBut when the trees bow down their heads,\nThe wind is passing by.",
  },
  {
    poet: "William Blake",
    title: "The Sick Rose",
    font: "Special Elite",
    body: "O Rose thou art sick.\nThe invisible worm,\nThat flies in the night\nIn the howling storm:\n\nHas found out thy bed\nOf crimson joy:\nAnd his dark secret love\nDoes thy life destroy.",
  },
  {
    poet: "Robert Louis Stevenson",
    title: "The Swing",
    font: "Dancing Script",
    body: "How do you like to go up in a swing,\nUp in the air so blue?\nOh, I do think it the pleasantest thing\nEver a child can do!\n\nUp in the air and over the wall,\nTill I can see so wide,\nRivers and trees and cattle and all\nOver the countryside—\n\nTill I look down on the garden green,\nDown on the roof so brown—\nUp in the air I go flying again,\nUp in the air and down!",
  },
];
const colors = [
  "#F2C879",
  "#8FAE8B",
  "#9CC5C0",
  "#C9707A",
  "#F8F0DC",
  "#C3D9BD",
];
const FONTS = [
  "Gabriela",
  "Lora",
  "Caveat",
  "Dancing Script",
  "Special Elite",
  "Quicksand",
  "Playfair Display",
  "Cormorant Garamond",
  "Libre Baskerville",
  "Great Vibes",
  "Parisienne",
  "Sacramento",
  "Indie Flower",
  "Shadows Into Light",
  "Courier Prime",
  "Nunito",
];
// the font column holds "poemFont" or "poemFont|titleFont"
const fontCss = (f) => `"${FONTS.includes(f) ? f : "Lora"}",serif`;
const fontOf = (p) => fontCss(String(p.font || "").split("|")[0]);
const titleFontOf = (p) => {
  const [body, title] = String(p.font || "").split("|");
  return fontCss(title || body);
};
function flower(x, y, r, c) {
  let o = "";
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566;
    o += `<circle cx="${x + Math.cos(a) * r}" cy="${y + Math.sin(a) * r}" r="${r * 0.8}" fill="${c}"/>`;
  }
  return o + `<circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="#f4c96a"/>`;
}
const stem = (x, y, b, l = (y + b) / 2 + 8) =>
  `<path d="M${x} ${b}Q${x - 12} ${(y + b) / 2} ${x} ${y}" stroke="#4F7A5A" stroke-width="3" fill="none"/><ellipse cx="${x + 5}" cy="${l}" rx="11" ry="5" fill="#8FAE8B" transform="rotate(-35 ${x + 5} ${l})"/>`;
function scene(h, look = {}) {
  const pick = SKIES.indexOf(look.sky),
    k = pick < 0 ? h % 4 : pick,
    sky = ["#9CC5C0", "#17342F", "#F2C879", "#f6d5b8", "#c9bfe0"][k];
  // each cover holds both a sun and a moon; CSS shows the one for the theme
  const x = 50 + (h % 100);
  let o = `<rect class="${k === 1 ? "sky night-sky" : "sky"}" width="200" height="300" fill="${sky}"/><g class="sun">`;
  for (let i = 0; i < 8; i++)
    o += `<path d="M${x} 46v-12" stroke="#E9A23B" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 45} ${x} 85)"/>`;
  o += `<circle cx="${x}" cy="85" r="29" fill="#FFF3C4" stroke="#E9A23B" stroke-width="4"/></g><g class="moon" fill="#F8F0DC"><path d="M${x} 55a30 30 0 1 0 28 41a24 24 0 0 1 -28 -41Z"/>`;
  for (let i = 1; i < 16; i++)
    o += `<circle cx="${((h % 97) + i * 53) % 200}" cy="${(i * 37) % 170}" r="${i % 3 ? 1.3 : 2.4}"/>`;
  o += "</g>";
  o += `<path d="M0 205Q60 160 120 200T200 190V300H0Z" fill="#8FAE8B"/><path d="M0 250Q80 205 200 245V300H0Z" fill="#4F7A5A"/>`;
  const mix = /^mix\d+(-\d+)?$/.test(look.flower);
  if (mix) o += bouquet(...look.flower.slice(3).split("-").map(Number));
  for (let i = 0; !mix && i < 6; i++) {
    const x = 18 + i * 33,
      y = 215 + (((h % 13) + i * 29) % 50);
    o +=
      stem(x, y, 300) +
      (look.flower && FLOWERS[look.flower]
        ? at(x, y, 0.5 + (i % 3) * 0.1, look.flower)
        : flower(
            x,
            y,
            7 + ((i + h) % 4),
            ["#F8F0DC", "#F2C879", "#A23E48"][(i + h) % 3],
          ));
  }
  return `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
}
let comments = [];
const LIKE = "♥like"; // likes are stored as hidden comment rows
const MARK = "♥m|"; // bookmarks too: "♥m|1" saved, "♥m|0" removed, newest wins
const keyOf = (p) => `${p.poet}|${p.title}|${p.at || 0}`;
function paintComments() {
  if (!cur?.poems[n]) return;
  const list = comments.filter(
    (c) => isFor(c.poem, cur.poems[n]) && c.text !== LIKE && !c.text.startsWith("♥c|") && !c.text.startsWith(MARK),
  );
  $("tsum").textContent = $("talkbtn").textContent = `Comments (${list.length})`;
  $("clist").replaceChildren(...list.map(commentCard));
  $("cn").hidden = true;
  $("ct").placeholder = user ? `Comment as ${user.name}` : "Sign in to comment";
  if (!list.length) $("clist").textContent = "No comments yet. Be the first.";
}
// a comment like is a hidden row; each reader's latest one wins
function commentCard(c) {
  const el = (tag, cls, text = "") => {
    const e = document.createElement(tag);
    e.className = cls;
    e.textContent = text;
    return e;
  };
  const tag = `♥c|${c.at}|`,
    state = new Map();
  comments
    .filter((x) => x.poem === c.poem && x.text.startsWith(tag))
    .sort((x, y) => x.at - y.at)
    .forEach((x) => state.set(x.name, x.text.slice(tag.length).startsWith("1|" + c.name)));
  const count = [...state.values()].filter(Boolean).length,
    on = !!user && !!state.get(user.name);
  const card = el("p", "cmt"),
    like = el("button", "clike", `${on ? "♥" : "♡"} ${count || "Like"}`);
  like.type = "button";
  like.setAttribute("aria-pressed", on);
  like.setAttribute("aria-label", `Like ${c.name}’s comment, ${count} likes`);
  like.onclick = async () => {
    if (!user) return ($("cmsg").textContent = "Sign in to like a comment.");
    if (!apiReady) return ($("cmsg").textContent = "Likes can’t be saved in this view.");
    like.disabled = true;
    const row = { poem: c.poem, name: user.name, text: `${tag}${on ? 0 : 1}|${c.name}`, at: Date.now() };
    try {
      await saveRow("comments", row);
      comments.push(row);
      paintComments();
    } catch (e) {
      like.disabled = false;
      $("cmsg").textContent = "Your like wasn’t saved.";
    }
  };
  card.dataset.at = c.at;
  card.append(
    el("span", "cface", c.name.charAt(0).toUpperCase()),
    el("b", "", c.name),
    el("span", "ctext", c.text),
    el("small", "", new Date(c.at).toLocaleDateString()),
    like,
  );
  return card;
}
let marks = [];
try {
  const m = JSON.parse(localStorage.getItem("marks"));
  if (Array.isArray(m)) marks = m;
} catch (e) {}
function paintMark() {
  $("mn").textContent = marks.length || "";
  if (!cur?.poems[n]) return;
  const on = !!user && marks.includes(keyOf(cur.poems[n]));
  $("mark").textContent = on ? "Bookmarked" : "Bookmark";
  $("mark").setAttribute("aria-pressed", on);
  $("leaf").classList.toggle("marked", on);
}
const roman = (n) => {
  let o = "";
  for (const [v, r] of [[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]])
    while (n >= v) (o += r), (n -= v);
  return o;
};
// the numeral keeps one font, whatever font the poet picks for the title
const numeral = (n) => {
  const s = document.createElement("span");
  s.className = "numeral";
  s.textContent = roman(n) + ".";
  return s;
};
// untitled poems go by their first line
const label = (p) => p.title || p.body.trim().split("\n")[0];
const favKey = (name, book) => (book ? "book:" + book.id : name);
let shelfBooks = [];
let apiReady = false,
  saved = [],
  books = [],
  cur = null,
  n = 0;

function hash(s) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return h;
}
let onlyFavs = false,
  favs = [];
try {
  favs = JSON.parse(localStorage.getItem("favs")) || [];
} catch (e) {}
const okCover = (c) =>
  typeof c === "string" && c.startsWith("data:image/jpeg;base64,");
function openBook(name, poems, i, book) {
  book ||= shelfBooks.find((b) => b.id === poems[0].book_id);
  cur = { name, poems, book };
  n = i ?? (poems.length > 1 ? -1 : 0); // -1 is the contents page
  $("cover").style.setProperty("--c", bookColor(name, poems, book));
  $("talk").style.setProperty("--c", bookColor(name, poems, book)); // comments match the book
  $("book").showModal();
  document.documentElement.classList.add("reading");
  show(); // after opening, so line positions can be measured
}
$("book").addEventListener("close", () => document.documentElement.classList.remove("reading"));
const SKIES = ["Day", "Night", "Golden", "Peach", "Lavender"];
// newest chosen look among a poet's poems
// "Mixed": a random arrangement, the same every time for the same number
function bouquet(seed, count) {
  let n = (seed % 2147483646) + 1;
  const rand = () => (n = (n * 48271) % 2147483647) / 2147483647;
  const names = (count ? ORDER.slice(0, count) : Object.keys(FLOWERS)).sort(() => rand() - 0.5);
  let art = "";
  for (let i = 0; i < 11; i++) {
    const x = 14 + (i % 6) * 34 + rand() * 18 - (i > 5 ? -10 : 8),
      y = (i > 5 ? 254 : 214) + rand() * 30;
    art += `<path d="M${x} ${y}V300" stroke="#4F7A5A" stroke-width="3"/><g transform="translate(${x} ${y}) rotate(${rand() * 40 - 20}) scale(${0.5 + rand() * 0.3})">${FLOWERS[names[i % names.length]]}</g>`;
  }
  return art;
}
// three starter flowers, then one more for every three poems
const ORDER = ["Rose", "Daisy", "Tulip", "Blossom", "Bluebell", "Sunflower", "Lily", "Lavender", "Peony", "Poppy", "Lotus", "Marigold", "Hibiscus", "Forget-me-not"];
const unlockedCount = () =>
  Math.min(ORDER.length, 3 + Math.floor(saved.filter((p) => p.user_id === user?.id).length / 3));
const isOpen = (name) => ORDER.indexOf(name) < unlockedCount();
const unlocksAt = (name) => (ORDER.indexOf(name) - 2) * 3;
const newMix = () => `mix${Math.floor(Math.random() * 1e6)}-${unlockedCount()}`;
function lookOf(poems) {
  const p = poems.findLast((x) => String(x.font || "").split("|").length > 2);
  const [, , color, flower, sky] = String(p?.font || "").split("|");
  return { color: /^#[0-9a-f]{6}$/i.test(color) ? color : "", flower, sky };
}
const bookColor = (name, poems, book) =>
  lookOf(book ? [book] : poems).color || colors[hash(name) % 6];
// one entry per book: [poet, pages, book]
function group() {
  const map = new Map();
  [...samples, ...saved].forEach((p) => {
    const k = p.book_id || p.poet;
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(p);
  });
  return [...map].map(([k, poems]) => [
    poems[0].poet,
    poems.sort((a, b) => (a.position || 0) - (b.position || 0) || a.at - b.at),
    shelfBooks.find((b) => b.id === k),
  ]);
}
function render() {
  $("fn").textContent = favs.length ? "(" + favs.length + ")" : "";
  const q = $("search").value.trim().toLowerCase();
  books = group().filter(
    ([k, v, bk]) =>
      (!onlyFavs || favs.includes(favKey(k, bk))) &&
      (k + (bk?.title || "") + v.map(label).join(" ")).toLowerCase().includes(q),
  );
  $("shelves").replaceChildren(
    ...books.map(([name, poems, book]) => {
      const b = document.createElement("button"),
        art = document.createElement("span"),
        tag = document.createElement("span");
      b.type = "button";
      b.className = "hang";
      art.className = "art";
      tag.className = "tag";
      b.style.setProperty("--c", bookColor(name, poems, book));
      const c = book
        ? okCover(book.cover) && book.cover
        : poems.map((p) => p.cover).filter(okCover).pop();
      if (c) {
        const img = new Image();
        img.src = c;
        img.alt = "";
        art.append(img);
      } else art.innerHTML = scene(hash(name), lookOf(book ? [book] : poems));
      const t = document.createElement("b"),
        a = document.createElement("small");
      t.textContent = book?.title || label(poems[0]);
      t.style.fontFamily = titleFontOf(book?.font ? book : poems[0]);
      a.textContent = "by " + name;
      tag.append(t, a);
      b.append(art, tag);
      b.onclick = () => openBook(name, poems, null, book);
      return b;
    }),
  );
  $("status").textContent = books.length
    ? apiReady
      ? "Scroll the gallery and pick a book."
      : "Pick a book. Adding poems is unavailable in this view."
    : onlyFavs
      ? "No favorites here yet. Open a book and tap the heart."
      : "No books match. Try another word.";
}
function paintHeart() {
  if (!cur?.poems[n]) return;
  const on = !!user && load("liked", []).includes(keyOf(cur.poems[n]));
  $("heart").textContent = on ? "♥" : "♡";
  $("heart").setAttribute("aria-pressed", on);
  $("heart").setAttribute(
    "aria-label",
    on ? "Unlike this poem" : "Like this poem",
  );
}
function show(dir) {
  const p = cur.poems[n];
  $("need").hidden = true;
  const contents = n < 0;
  for (const id of ["mark", "heart", "talkbtn"]) $(id).hidden = contents;
  if (contents) showTalk(false);
  $("toc").hidden = contents || cur.poems.length < 2;
  if (contents) return showContents(dir);
  paintHeart();
  paintMark();
  paintComments();
  $("ct").value = $("cmsg").textContent = "";
  $("body").style.fontFamily = fontOf(p);
  $("title").style.fontFamily = titleFontOf(p);
  $("poet").textContent = cur.name;
  $("count").textContent = `Poem ${n + 1} of ${cur.poems.length}`;
  $("title").textContent = p.title;
  if (cur.poems.length > 1) $("title").prepend(numeral(n + 1), " ");
  $("body").replaceChildren(
    ...p.body.split("\n").map((text) => {
      const line = document.createElement("div");
      line.textContent = text || "\u00a0";
      return line;
    }),
  );
  $("body").scrollTop = 0;
  document.querySelector(".open").scrollTop = 0; // phones scroll the whole book
  $("prev").disabled = n < (cur.poems.length > 1 ? 0 : 1);
  $("next").disabled = n === cur.poems.length - 1;
  bloom(dir || 0);
}
function showContents(dir) {
  const { poems, book, name } = cur;
  $("poet").textContent = name;
  $("count").textContent = `${poems.length} poems`;
  $("title").textContent = book?.title || "Contents";
  $("title").style.fontFamily = titleFontOf(book || poems[0]);
  $("body").style.fontFamily = fontOf(book || poems[0]);
  let section = "";
  $("body").replaceChildren(
    ...poems.flatMap((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "entry";
      b.append(numeral(i + 1), "  ", label(p));
      b.onclick = () => {
        n = i;
        show(1);
      };
      if (!p.section || p.section === section) return [b];
      const h = document.createElement("h3");
      h.textContent = "✿ " + (section = p.section);
      return [h, b];
    }),
  );
  $("body").scrollTop = 0;
  $("prev").disabled = true;
  $("next").disabled = false;
  bloom(dir || 0);
}
$("toc").onclick = () => {
  n = -1;
  show(-1);
};
// Each new poem surfaces line by line, with a few petals drifting past
function bloom(dir) {
  document.querySelectorAll(".drift").forEach((e) => e.remove());
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const phone = matchMedia("(hover: none), (max-width: 600px)").matches;
  // Only lines on screen are animated; the rest cost work nobody can see.
  const lines = [$("title"), ...$("body").children].filter(
    (el) => el.getBoundingClientRect().top < innerHeight,
  );
  lines.forEach((el, i) =>
    el.animate(
      [
        { opacity: 0, transform: `translate3d(${dir * 14}px, 8px, 0)` },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      {
        duration: phone ? 450 : 900,
        delay: phone ? Math.min(i * 45, 450) : Math.min(i * 110, 1300),
        easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",
        fill: "backwards",
      },
    ),
  );
}
$("post").onclick = async () => {
  const name = user?.name,
    text = $("ct").value.trim(),
    poem = keyOf(cur.poems[n]);
  if (!name || !text) {
    $("cmsg").textContent = name ? "Write a comment first." : "Sign in to comment.";
    return;
  }
  if (!apiReady) {
    $("cmsg").textContent = "Comments can’t be saved in this view.";
    return;
  }
  $("post").disabled = true;
  try {
    const at = Date.now();
    await saveRow("comments", { poem, name, text, at });
    comments.push({ poem, name, text, at });
    comments.sort((a, b) => a.at - b.at);
    paintComments();
    $("ct").value = $("cmsg").textContent = "";
  } catch (e) {
    $("cmsg").textContent =
      "Your comment wasn’t posted. You may only have view access.";
  }
  $("post").disabled = false;
};
$("mark").onclick = () => {
  if (!signedIn()) return;
  const k = keyOf(cur.poems[n]);
  setMark(k, !marks.includes(k));
};
// each bookmark is a small book with a ribbon, its first line and a remove button
function listMarks() {
  const found = group()
    .flatMap(([name, poems]) => poems.map((p, i) => ({ name, poems, p, i })))
    .filter((x) => marks.includes(keyOf(x.p)));
  const el = (tag, cls, text = "") => {
    const e = document.createElement(tag);
    e.className = cls;
    e.textContent = text;
    return e;
  };
  $("mlist").classList.toggle("empty", !found.length);
  $("mlist").replaceChildren(
    ...found.map((x) => {
      const row = el("div", "bm"),
        open = el("button", "bm-open"),
        book = el("span", "bm-book"),
        words = el("span", "bm-words"),
        title = el("b", "", label(x.p)),
        remove = el("button", "bm-remove", "Remove");
      open.type = remove.type = "button";
      book.style.setProperty("--c", bookColor(x.name, x.poems));
      title.style.fontFamily = titleFontOf(x.p);
      words.append(
        title,
        el("small", "", "by " + x.name),
        el("i", "", x.p.body.trim().split("\n")[0]),
      );
      row.style.setProperty("--c", book.style.getPropertyValue("--c"));
      open.append(book, words);
      open.onclick = () => {
        $("mbox").close();
        openBook(x.name, x.poems, x.i);
      };
      remove.setAttribute("aria-label", "Remove bookmark: " + label(x.p));
      remove.onclick = () => {
        setMark(keyOf(x.p), false);
      };
      row.append(open, remove);
      return row;
    }),
  );
  if (!found.length)
    $("mlist").textContent = "No bookmarks yet. Open a poem and tap Bookmark.";
  if (syncError && user && Object.keys(load("pending:" + user.id, {})).length) {
    const warn = el("p", "syncwarn", `Not synced to your other devices yet. Sign out and sign in again. (${syncError})`);
    warn.setAttribute("role", "status");
    $("mlist").append(warn);
  }
}
$("marks").onclick = () => {
  listMarks();
  $("mbox").showModal();
  checkLikes(); // fetch what was saved on other devices
};
$("mclose").onclick = () => $("mbox").close();
paintMark();
$("burger").onclick = () =>
  $("burger").setAttribute(
    "aria-expanded",
    $("menu").classList.toggle("shown"),
  );
document.addEventListener("click", (e) => {
  if (!$("burger").contains(e.target)) {
    $("menu").classList.remove("shown");
    $("burger").setAttribute("aria-expanded", "false");
  }
});
$("prev").onclick = () => {
  n--;
  show(-1);
};
$("next").onclick = () => {
  n++;
  show(1);
};
$("add").onclick = () => {
  if (editBook || !pages.length) startBook();
  $("pick").replaceChildren(
    new Option("Start a new book", ""),
    ...shelfBooks
      .filter((b) => b.user_id === user.id)
      .map((b) => new Option("Add to: " + b.title, b.id)),
  );
  $("pick").hidden = false;
  $("write").showModal();
};
$("cancel").onclick = () => $("write").close();
$("search").oninput = render;
$("heart").onclick = async () => {
  if (!signedIn()) return;
  const poem = keyOf(cur.poems[n]);
  let liked = load("liked", []);
  const on = !liked.includes(poem);
  liked = on ? [...liked, poem] : liked.filter((k) => k !== poem);
  // a book stays in Favorites while any of its poems is liked
  const fk = favKey(cur.name, cur.book);
  favs = favs.filter((x) => x !== fk && x !== cur.name);
  if (cur.poems.some((p) => liked.includes(keyOf(p)))) favs.push(fk);
  try {
    localStorage.setItem("liked", JSON.stringify(liked));
    localStorage.setItem("favs", JSON.stringify(favs));
  } catch (e) {}
  paintHeart();
  render();
  // tell the author, once per reader and poem
  const name = user.name;
  const sent = load("sentLikes", []);
  const id = name + "|" + poem;
  if (!on || !apiReady || sent.includes(id)) return;
  const row = { poem, name, text: LIKE, at: Date.now() };
  try {
    await saveRow("comments", row);
    comments.push(row);
    localStorage.setItem("sentLikes", JSON.stringify([...sent, id]));
  } catch (e) {}
};
function tab(f) {
  onlyFavs = f;
  $("all").setAttribute("aria-pressed", !f);
  $("favs").setAttribute("aria-pressed", f);
  render();
}
$("all").onclick = () => {
  $("search").value = "";
  tab(false);
  $("shelves").scrollTo({ left: 0, behavior: "smooth" });
};
$("favs").onclick = () => tab(true);
$("random").onclick = () => {
  const g = group(),
    [name, poems] = g[(Math.random() * g.length) | 0];
  openBook(name, poems, (Math.random() * poems.length) | 0);
};
$("left").onclick = () =>
  $("shelves").scrollBy({
    left: -$("shelves").clientWidth * 0.6,
    behavior: "smooth",
  });
$("right").onclick = () =>
  $("shelves").scrollBy({
    left: $("shelves").clientWidth * 0.6,
    behavior: "smooth",
  });
function shrink(file, cw = 240, q = 0.7) {
  const ch = cw * 1.5;
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onerror = no;
    r.onload = () => {
      const i = new Image();
      i.onerror = no;
      i.onload = () => {
        const c = document.createElement("canvas");
        c.width = cw;
        c.height = ch;
        const k = Math.max(cw / i.width, ch / i.height),
          w = i.width * k,
          h = i.height * k,
          x = c.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, cw, ch);
        x.drawImage(i, (cw - w) / 2, (ch - h) / 2, w, h);
        ok(c.toDataURL("image/jpeg", q));
      };
      i.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
$("ff").onchange = $("tf").onchange = () => {
  $("fb").style.fontFamily = fontCss($("ff").value);
  $("ft").style.fontFamily = fontCss($("tf").value || $("ff").value);
};
$("ff").onchange();
// Greeting follows the reader's own clock; the line after it changes now and then
const lines = [
  "Take a slow breath and pick a poem.",
  "Let a few quiet lines keep you company.",
  "There is no hurry here.",
  "Which little book is calling you?",
  "Stay for one poem, or many.",
  "Put the kettle on and turn a page.",
];
let line = Math.floor(Math.random() * lines.length);
function greet() {
  const h = new Date().getHours();
  const hi =
    h >= 5 && h < 12
      ? "Good morning."
      : h >= 12 && h < 18
        ? "Good afternoon."
        : h >= 18 && h < 22
          ? "Good evening."
          : "Hello, night owl.";
  $("hello").textContent = hi + " " + lines[line];
}
greet();
setInterval(() => {
  line = (line + 1) % lines.length;
  greet();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("hello").animate([{ opacity: 0 }, { opacity: 1 }], 900);
}, 15000);
for (let i = 0; i < 22; i++) {
  const e = document.createElement("span");
  e.className = "petal";
  e.setAttribute("aria-hidden", "true");
  e.style.cssText = `left:${Math.random() * 95}%;animation-duration:${12 + Math.random() * 10}s;animation-delay:-${Math.random() * 20}s`;
  document.querySelector("main").append(e);
}
for (let i = 0; i < 30; i++) {
  const e = document.createElement("span");
  e.className = "fly";
  e.setAttribute("aria-hidden", "true");
  e.style.cssText = `left:${Math.random() * 97}%;top:${Math.random() * 92}%;animation-duration:${6 + Math.random() * 8}s,${1.5 + Math.random() * 2.5}s;animation-delay:-${Math.random() * 10}s,-${Math.random() * 4}s`;
  document.body.append(e);
}
function plant() {
  return meadow();
  const el = document.querySelector(".garden"),
    w = el.clientWidth || 1000,
    s = w <= 560 ? 0.6 : 0.7, // scaled so they never cover the books
    vw = w / s,
    n = Math.max(3, Math.round(vw / 130)),
    c = ["#A23E48", "#F2C879", "#F8F0DC", "#9CC5C0"];
  let g = "";
  for (let i = 0; i < n; i++)
    [
      [-50, 74, 6],
      [-28, 48, 9],
      [0, 24, 12],
      [27, 54, 8],
      [48, 76, 6],
    ].forEach(([dx, y, r], j) => {
      const x = ((i + 0.5) * vw) / n + dx,
        t = y + ((i * 23 + j * 11) % 12);
      g += `<g style="animation-delay:-${(i + j) % 7}s">${stem(x, t, 148, Math.min(t + 30, 110))}${flower(x, t, r, c[(i + j) % 4])}</g>`;
    });
  el.setAttribute("viewBox", `0 0 ${vw} 150`);
  el.innerHTML =
    g +
    `<path d="M0 136Q${vw / 4} 122 ${vw / 2} 136T${vw} 136V230H0Z" fill="#4F7A5A"/>`;
}
plant();
addEventListener("resize", plant);
let v = "";
[
  [18, 196, "#F2C879"],
  [66, 128, "#A23E48"],
  [114, 76, "#F8F0DC"],
].forEach(([x0, len, col]) => {
  const x = (y) => x0 + 8 * Math.sin(y / 30);
  let d = `M${x(0)} 0`;
  for (let y = 4; y <= len; y += 4) d += `L${x(y)} ${y}`;
  v += `<path d="${d}" stroke="#4F7A5A" stroke-width="3" fill="none"/>`;
  for (let y = 16, i = 0; y < len - 12; y += 19, i++) {
    const s = i % 2 ? 1 : -1,
      cx = x(y) + s * 11,
      cy = y + 5;
    v += `<ellipse cx="${cx}" cy="${cy}" rx="12" ry="6" fill="#8FAE8B" transform="rotate(${s * 28} ${cx} ${cy})"/>`;
  }
  v += flower(x(len), len, 8, col);
});
document.querySelectorAll(".vine").forEach((e) => {
  e.setAttribute("viewBox", "0 0 170 220");
  e.innerHTML = v;
});
async function saveRow(table, row) {
  const headers = { "Content-Type": "application/json" };
  if (session?.access_token)
    headers.Authorization = `Bearer ${session.access_token}`;
  const response = await fetch("/api/data", {
    method: "POST",
    headers,
    body: JSON.stringify({ table, row }),
  });
  if (!response.ok) throw await failure(response);
  return response.json();
}

async function loadSupabase() {
  try {
    const response = await fetch("/api/data", { cache: "no-store" });
    if (!response.ok) throw new Error("Supabase load failed");
    const data = await response.json();
    shelfBooks = data.books || [];
    saved = data.poems.filter(
      (p) =>
        typeof p.poet === "string" &&
        typeof p.title === "string" &&
        typeof p.body === "string",
    );
    comments = data.comments.filter(
      (c) =>
        typeof c.poem === "string" &&
        typeof c.name === "string" &&
        typeof c.text === "string",
    );
    apiReady = true;
  } catch (error) {
    apiReady = false;
  }
  render();
  paintComments();
  badge();
  if (!apiReady)
    $("status").textContent =
      "Saved poems couldn’t load. Check the Supabase configuration.";
}

render();
loadSupabase();

// Escape closes the menu
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !$("menu").classList.contains("shown")) return;
  $("menu").classList.remove("shown");
  $("burger").setAttribute("aria-expanded", "false");
  document.activeElement.blur();
});

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch (e) {
    return fallback;
  }
}
let session = load("authSession", null);
let user = null;

function rememberSession(data) {
  session = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at,
  };
  user = data.user;
  try {
    localStorage.setItem("authSession", JSON.stringify(session));
  } catch (e) {}
  paintUser();
}

function clearSession() {
  session = null;
  user = null;
  try {
    localStorage.removeItem("authSession");
  } catch (e) {}
  paintUser();
}

function paintUser() {
  $("me").hidden = !user;
  if (user) paintMe();
  $("join").hidden = $("login").hidden = !!user;
  for (const id of ["all", "favs", "marks", "random", "add"])
    $(id).hidden = !user;
  if (user) {
    $("fp").value = user.name;
    $("need").hidden = true;
  } else if (onlyFavs) tab(false); // don't leave a signed-out reader in Favorites
  if (cur) {
    paintHeart();
    paintMark();
  }
  badge();
}

// liking and bookmarking need an account
function signedIn() {
  if (user) return true;
  $("need").hidden = false;
  $("need").scrollIntoView({ block: "nearest" });
  return false;
}
$("nx").onclick = () => ($("need").hidden = true);
$("nlogin").onclick = () => $("login").onclick();
$("njoin").onclick = () => $("join").onclick();

async function authRequest(action, payload = {}) {
  const response = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Account request failed.");
  return data;
}

const invalid = (ids) => ids.map($).find((f) => !f.checkValidity());
$("join").onclick = () => {
  $("smsg").textContent = "Create an account that works on any device.";
  $("signup").showModal();
};
$("login").onclick = () => {
  $("lmsg").textContent = "";
  $("signin").showModal();
};
$("scancel").onclick = () => $("signup").close();
$("lcancel").onclick = () => $("signin").close();
$("signup").onclose = () => ($("sp").value = "");
$("signin").onclose = () => ($("lp").value = "");
$("sgo").onclick = async () => {
  const bad = invalid(["sn", "sp"]);
  if (bad) return bad.reportValidity();
  const name = $("sn").value.trim();
  if (!name) return ($("smsg").textContent = "Please enter a pen name.");
  $("sgo").disabled = true;
  try {
    const data = await authRequest("signup", {
      name,
      password: $("sp").value,
    });
    if (data.requiresConfirmation) {
      $("smsg").textContent =
        "Check your email to confirm your account, then sign in.";
      $("sgo").disabled = false;
      return;
    }
    rememberSession(data);
    $("signup").close();
  } catch (e) {
    $("smsg").textContent = e.message;
  }
  $("sgo").disabled = false;
};
$("lgo").onclick = async () => {
  const bad = invalid(["le", "lp"]);
  if (bad) return bad.reportValidity();
  $("lgo").disabled = true;
  try {
    const data = await authRequest("login", {
      pen_name: $("le").value.trim(),
      password: $("lp").value,
    });
    rememberSession(data);
    $("signin").close();
  } catch (e) {
    $("lmsg").textContent = e.message;
  }
  $("lgo").disabled = false;
};
$("out").onclick = () => {
  clearSession();
  $("fp").value = "";
  $("profile").close();
};

async function restoreSession() {
  if (!session?.access_token) {
    paintUser();
    return;
  }
  try {
    const response = await fetch("/api/auth", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    user = data.user;
  } catch (e) {
    clearSession();
  }
  paintUser();
}
restoreSession();

// Profile: the poems shelved under your pen name
function works() {
  const mine = saved.filter((p) => p.user_id === user.id);
  const button = (text, label, run) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.setAttribute("aria-label", label);
    b.onclick = () => run(b);
    return b;
  };
  const rows = mine.map((p) => {
    const [poet, poems, book] = group().find(([, list]) => list.includes(p));
    const row = document.createElement("div");
    row.className = "work";
    const open = button(label(p), "Read " + label(p), () => {
      $("profile").close();
      openBook(poet, poems, poems.indexOf(p), book);
    });
    open.className = "saved";
    const edit = button("Edit", "Edit " + label(p), () => editPoem(p));
    const del = button("Delete", "Delete " + label(p), async (b) => {
      // first tap asks, second tap deletes
      if (!b.dataset.sure) {
        b.dataset.sure = 1;
        b.textContent = "Tap to confirm";
        setTimeout(() => {
          delete b.dataset.sure;
          b.textContent = "Delete";
        }, 4000);
        return;
      }
      b.disabled = true;
      try {
        await changeRow("DELETE", p);
        if (book && poems.length === 1)
          await changeRow("DELETE", book, undefined, "books");
        await loadSupabase();
        works();
      } catch (e) {
        b.disabled = false;
        $("stats").textContent = "That poem couldn’t be deleted.";
      }
    });
    const likes = comments.filter(
      (c) => c.text === LIKE && c.name !== user.name && isFor(c.poem, p),
    ).length;
    const meta = document.createElement("small");
    meta.textContent = `♥ ${likes}` + (p.at ? ` · ${new Date(p.at).toLocaleDateString()}` : "");
    const line = document.createElement("q");
    line.textContent = p.body.trim().split("\n")[0];
    const share = button("Share", "Share " + label(p), async (b) => {
      const text = `${label(p)}\nby ${p.poet}\n\n${p.body}`;
      try {
        if (navigator.share) return await navigator.share({ text });
        await navigator.clipboard.writeText(text);
        b.textContent = "Copied";
      } catch (e) {
        if (e.name === "AbortError") return;
        b.textContent = "Couldn’t share";
      }
      setTimeout(() => (b.textContent = "Share"), 2000);
    });
    const actions = document.createElement("div");
    actions.append(edit, share, del);
    row.append(open, line, meta, actions);
    return row;
  });
  $("stats").innerHTML =
    `<span><b>${mine.length}</b> ${mine.length === 1 ? "poem" : "poems"}</span><span><b>${myLikes().length}</b> ${myLikes().length === 1 ? "like" : "likes"}</span>`;
  // every three poems grows one bloom: opened slots show your flower, the rest are buds
  const step = mine.length % 3,
    grown = Math.floor(mine.length / 3),
    left = 3 - step;
  const slot = (open) =>
    open
      ? `<svg class="on" viewBox="-28 -28 56 56">${FLOWERS[myFlower()]}</svg>`
      : '<svg viewBox="-28 -28 56 56"><path d="M0 24V6" stroke="#8fae8b" stroke-width="4"/><path d="M0 8C-14 4-12-14 0-22C12-14 14 4 0 8Z" fill="none" stroke="#8fae8b" stroke-width="3" stroke-dasharray="5 4"/></svg>';
  $("stats").insertAdjacentHTML(
    "beforeend",
    `<p class="bloom"><span role="img" aria-label="${step} of 3 poems toward your next bloom">${[0, 1, 2].map((i) => slot(i < step)).join("")}</span><br>${left} more ${left === 1 ? "poem" : "poems"} to your next bloom${unlockedCount() < ORDER.length ? `, which unlocks ${ORDER[unlockedCount()]}` : ""}${grown ? ` · ${grown} ${grown === 1 ? "bloom" : "blooms"} grown` : ""}</p>`,
  );
  $("plist").replaceChildren(...rows);
  if (!rows.length)
    $("plist").textContent = "No poems yet. Add your first one from the menu.";
}

// Edit and delete: the server must check that the poem belongs to this account
async function changeRow(method, poem, row, table = "poems") {
  const response = await fetch("/api/data", {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token}`,
    },
    body: JSON.stringify({ table, id: poem.id, at: poem.at, row }),
  });
  if (!response.ok) throw await failure(response);
}
let editBook = null, // the saved book being edited, if any
  pages = [],
  removed = [],
  pi = 0; // page on screen
const blank = () => ({ title: "", body: "", section: "", font: "Lora" });
function stash() {
  Object.assign(pages[pi], {
    title: $("ft").value.trim(),
    body: $("fb").value.trimEnd(),
    section: $("fs").value.trim(),
    font: `${$("ff").value}|${$("tf").value}`.replace(/\|$/, ""),
  });
}
function openPage(i) {
  pi = i;
  const p = pages[i],
    [ff, tf] = String(p.font || "").split("|");
  $("ft").value = p.title;
  $("fb").value = p.body;
  $("fs").value = p.section || "";
  $("ff").value = ff || "Lora";
  $("tf").value = tf || "";
  $("ff").onchange();
  countWords();
  $("tabs").replaceChildren(
    ...pages.map((_, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = roman(k + 1);
      b.setAttribute("aria-label", "Page " + (k + 1));
      b.setAttribute("aria-pressed", k === pi);
      b.onclick = () => {
        stash();
        openPage(k);
      };
      return b;
    }),
  );
  $("tabs").children[i].scrollIntoView({ block: "nearest", inline: "nearest" });
  $("pl").disabled = !i;
  $("pr").disabled = i === pages.length - 1;
  $("rm").disabled = pages.length < 2;
}
function startBook(book, page) {
  editBook = book || null;
  pages = book
    ? group().find(([, , b]) => b === book)?.[1].map((p) => ({ ...p })) || []
    : [];
  if (!pages.length) pages = [blank()];
  removed = [];
  dropCover = false;
  const [, , color, flower, sky] = String(book?.font || "").split("|");
  bcolor = color || "";
  const mixed = !book ? newMix() : /^mix/.test(flower) ? flower : "";
  $("bf").options[0].value = mixed;
  $("bf").value = flower || mixed;
  $("bs").value = sky || "";
  $("bt").value = book?.title || "";
  $("btf").value = String(book?.font || "").split("|")[1] || "";
  $("fc").value = "";
  $("fp").value = user.name;
  $("fp").readOnly = true;
  $("save").textContent = book ? "Save book" : "Place on shelf";
  $("write").querySelector("h2").textContent = book ? "Edit your book" : "Add your book";
  openPage(Math.max(0, pages.findIndex((p) => p.id === page?.id)));
  paintLook();
}
function editPoem(p) {
  startBook(shelfBooks.find((b) => b.id === p.book_id), p);
  $("pick").hidden = true;
  $("profile").close();
  $("write").showModal();
  // the tab row can only scroll once the dialog is on screen
  $("tabs").children[pi].scrollIntoView({ block: "nearest", inline: "nearest" });
}
$("pick").onchange = () => {
  startBook(shelfBooks.find((b) => String(b.id) === $("pick").value));
  if (editBook) $("addpage").onclick();
};
$("addpage").onclick = () => {
  stash();
  pages.push({ ...blank(), font: pages[pi].font, section: pages[pi].section });
  openPage(pages.length - 1);
  $("ft").focus();
};
function movePage(step) {
  stash();
  [pages[pi], pages[pi + step]] = [pages[pi + step], pages[pi]];
  openPage(pi + step);
}
$("pl").onclick = () => movePage(-1);
$("pr").onclick = () => movePage(1);
$("rm").onclick = () => {
  const b = $("rm");
  // first tap asks, second tap removes
  if (b.dataset.sure !== String(pi)) {
    b.dataset.sure = pi;
    b.textContent = "Tap to confirm";
    setTimeout(() => {
      delete b.dataset.sure;
      b.textContent = "Remove page";
    }, 3000);
    return;
  }
  delete b.dataset.sure;
  b.textContent = "Remove page";
  const [gone] = pages.splice(pi, 1);
  if (gone.id) removed.push(gone);
  openPage(Math.min(pi, pages.length - 1));
};
$("save").onclick = async () => {
  stash();
  const empty = pages.findIndex((p) => !p.body.trim());
  if (empty >= 0) {
    openPage(empty);
    $("msg").textContent = `Page ${roman(empty + 1)} has no poem yet.`;
    return;
  }
  if (!apiReady) {
    $("msg").textContent = "Books can’t be saved in this view.";
    return;
  }
  $("save").disabled = true;
  try {
    const picture = $("fc").files[0] ? await shrink($("fc").files[0]) : "";
    const book = {
      title: $("bt").value.trim() || `Poems by ${user.name}`,
      cover: picture || (dropCover ? "" : editBook?.cover || ""),
      font: [pages[0].font.split("|")[0], $("btf").value, bcolor, $("bf").value, $("bs").value]
        .join("|")
        .replace(/\|+$/, ""),
    };
    // ids are kept as we go, so trying again never makes copies
    if (editBook) await changeRow("PATCH", editBook, book, "books");
    else editBook = { id: (await saveRow("books", book)).id };
    Object.assign(editBook, book);
    for (const [i, p] of pages.entries()) {
      p.at ||= Date.now() + i;
      const row = {
        title: p.title,
        body: p.body,
        section: p.section,
        font: p.font,
        cover: "",
        position: i + 1,
      };
      if (p.id) await changeRow("PATCH", p, row);
      else
        p.id = (
          await saveRow("poems", { ...row, at: p.at, book_id: editBook.id })
        ).id;
    }
    while (removed.length) {
      await changeRow("DELETE", removed[0]);
      removed.shift();
    }
    await loadSupabase();
    editBook = null;
    pages = [];
    $("write").close();
  } catch (e) {
    $("msg").textContent =
      `Your book wasn’t fully saved. Your text is still here, so try again. (${e.message})`;
    $("msg").scrollIntoView({ block: "nearest" });
  }
  $("save").disabled = false;
};
// comments and likes follow a poem even after its title changes
const isFor = (key, p) =>
  key === keyOf(p) ||
  (!!p.at && key.startsWith(p.poet + "|") && key.endsWith("|" + p.at));
const myLikes = () => {
  if (!user) return [];
  const mine = saved.filter((p) => p.user_id === user.id);
  return comments
    .filter((c) => c.text === LIKE && c.name !== user.name)
    .flatMap((c) => {
      const p = mine.find((x) => isFor(c.poem, x));
      return p ? [{ ...c, title: label(p) }] : [];
    })
    .sort((x, y) => y.at - x.at);
};
// likes and comments from other people on your poems
const myNotes = () => {
  if (!user) return [];
  const mine = saved.filter((p) => p.user_id === user.id);
  return comments
    .filter((c) => c.name !== user.name && !c.text.startsWith("♥c|") && !c.text.startsWith(MARK))
    .flatMap((c) => {
      const p = mine.find((x) => isFor(c.poem, x));
      return p ? [{ ...c, title: label(p), p }] : [];
    })
    .sort((x, y) => y.at - x.at);
};
// read notifications are remembered on this device
const noteKey = (l) => `${l.at}|${l.name}`;
const unread = (l) =>
  l.at > seenAt() && !load("read:" + user.id, []).includes(noteKey(l));
function markRead(list) {
  const done = new Set([...load("read:" + user.id, []), ...list.map(noteKey)]);
  try {
    localStorage.setItem("read:" + user.id, JSON.stringify([...done].slice(-500)));
  } catch (e) {}
  badge();
}
function openNote(l) {
  const found = group().find(([, poems]) => poems.includes(l.p));
  if (!found) return;
  markRead([l]);
  $("profile").close();
  const [name, poems, book] = found;
  openBook(name, poems, poems.indexOf(l.p), book);
  if (l.text === LIKE) return;
  showTalk(true);
  const card = $("clist").querySelector(`[data-at="${Number(l.at)}"]`);
  card?.classList.add("found");
  card?.scrollIntoView({ block: "center" });
}
const seenAt = () => load("seen:" + user.id, 0);
function badge() {
  syncMarks();
  const fresh = user ? myNotes().filter(unread).length : 0;
  $("me").dataset.new = fresh || "";
  $("me").setAttribute(
    "aria-label",
    fresh ? `Your profile, ${fresh} new notifications` : "Your profile",
  );
  $("nn").textContent = fresh ? `(${fresh})` : "";
}
function notes() {
  const list = myNotes();
  const button = (cls, text, onclick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = text;
    b.onclick = onclick;
    return b;
  };
  const items = list.map((l) => {
    const row = document.createElement("div");
    row.className = unread(l) ? "note new" : "note";
    const go = button(
      "ngo",
      l.text === LIKE
        ? `♥ ${l.name} liked “${l.title}”`
        : `✎ ${l.name} commented on “${l.title}”: ${l.text}`,
      () => openNote(l),
    );
    const when = document.createElement("small");
    when.textContent = new Date(l.at).toLocaleDateString();
    row.append(go, when);
    if (unread(l))
      row.append(button("nread", "Mark as read", () => (markRead([l]), notes())));
    return row;
  });
  if (list.some(unread))
    items.unshift(button("nall", "Mark all as read", () => (markRead(list), notes())));
  $("nlist").replaceChildren(...items);
  if (!items.length)
    $("nlist").textContent = "Nothing new yet. They’ll appear here.";
}
function profileTab(showNotes) {
  $("plist").hidden = showNotes;
  $("nlist").hidden = !showNotes;
  $("tworks").setAttribute("aria-pressed", !showNotes);
  $("tnotes").setAttribute("aria-pressed", showNotes);
  if (!showNotes) return;
  notes();
  badge();
}
$("tworks").onclick = () => profileTab(false);
$("tnotes").onclick = () => profileTab(true);
$("me").onclick = () => {
  $("pn").value = user.name;
  paintFlower();
  works();
  showPicker(false);
  profileTab(false);
  badge();
  $("profile").showModal();
};
// check for new likes every minute
async function checkLikes() {
  if (!user || !apiReady || document.hidden) return;
  try {
    const response = await fetch("/api/data", { cache: "no-store" });
    if (!response.ok) return;
    comments = (await response.json()).comments.filter(
      (c) => typeof c.text === "string",
    );
    badge();
  } catch (e) {}
}
setInterval(checkLikes, 60000);

// Hop between sign up and sign in
$("tologin").onclick = () => {
  $("signup").close();
  $("login").onclick();
};
$("tojoin").onclick = () => {
  $("signin").close();
  $("join").onclick();
};
// Desktop flowers: a layered cottage meadow of grass, lavender, tulips and daisies
function meadow() {
  const el = document.querySelector(".garden"),
    s = (el.clientHeight || 112) / 150,
    w = (el.clientWidth || 1200) / s,
    at = (i, k) => ((i * 37 + k * 19) % 101) / 101, // steady "random"
    leaf = (x, y, a, c) =>
      `<path d="M0 0Q10 -9 26 0Q10 7 0 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(${a})"/>`,
    stalk = (x, t) =>
      `<path d="M${x} 150Q${x - 8} ${(t + 150) / 2} ${x} ${t}" stroke="#6f9468" stroke-width="2.5" fill="none"/>` +
      leaf(x - 3, 126, -145, "#8FAE8B") +
      leaf(x - 2, 112, -35, "#7c9d78");
  const bloom = [
    // daisy
    (x, t) => {
      let p = "";
      for (let a = 0; a < 360; a += 36)
        p += `<ellipse cx="${x}" cy="${t - 9}" rx="4" ry="10" fill="#FBF3E2" transform="rotate(${a} ${x} ${t})"/>`;
      return p + `<circle cx="${x}" cy="${t}" r="5.5" fill="#F2C879"/>`;
    },
    // lavender
    (x, t) => {
      let p = "";
      for (let k = 0; k < 7; k++)
        p += `<ellipse cx="${x + (k % 2 ? 4 : -4)}" cy="${t + k * 6}" rx="4.5" ry="6" fill="${k % 3 ? "#a99bc4" : "#c3b6d8"}"/>`;
      return p;
    },
    // tulip
    (x, t) =>
      `<path d="M${x - 11} ${t - 12}L${x - 5} ${t - 4}L${x} ${t - 15}L${x + 5} ${t - 4}L${x + 11} ${t - 12}Q${x + 14} ${t + 11} ${x} ${t + 11}Q${x - 14} ${t + 11} ${x - 11} ${t - 12}Z" fill="#dc9a98"/>`,
  ];
  let g = "";
  for (let i = 0, x = 0; x < w; i++, x += 11) {
    const h = 24 + at(i, 1) * 34;
    g += `<path d="M${x - 4} 150Q${x} ${150 - h / 2} ${x + (at(i, 2) - 0.5) * 24} ${150 - h}Q${x + 2} ${150 - h / 2} ${x + 4} 150Z" fill="${i % 2 ? "#4F7A5A" : "#66895f"}"/>`;
  }
  for (let i = 0, x = 24; x < w; i++, x += 38 + at(i, 3) * 24) {
    const kind = (i * 2 + Math.floor(i / 5)) % 3,
      t = 38 + at(i, 4) * 62;
    g += `<g style="animation-delay:-${i % 7}s">${stalk(x, t)}${bloom[kind](x, t)}</g>`;
  }
  el.setAttribute("viewBox", `0 0 ${w} 150`);
  el.innerHTML =
    g +
    `<path d="M0 140Q${w / 4} 130 ${w / 2} 140T${w} 140V230H0Z" fill="#4F7A5A"/>`;
}

// Desktop vines: a climbing rose draped from each top corner
function roseVine() {
  const leaf = (x, y, a, k = 1) =>
      `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0Q12 -14 32 0Q12 14 0 0Z" fill="${a % 2 ? "#8FAE8B" : "#6f9468"}"/><path d="M2 0H25" stroke="#dfeccd" stroke-width="1" opacity=".5"/></g>`,
    rose = (x, y, r, c, d) =>
      `<g transform="translate(${x} ${y}) scale(${r / 20})">` +
      [0, 72, 144, 216, 288]
        .map(
          (a) =>
            `<circle cy="-11" r="11" fill="${c}" transform="rotate(${a})"/>`,
        )
        .join("") +
      `<circle r="12" fill="${d}"/><path d="M-6 1C-6 -8 8 -8 7 1C6 8 -3 7 -2 1C-1 -3 4 -2 3 1" stroke="#fbf3e2" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`,
    line = (d, n) =>
      `<path d="${d}" stroke="#7a6048" stroke-width="${n}" fill="none" stroke-linecap="round"/>`;
  return (
    line("M-5 8C50 4 70 42 118 34S178 14 205 30", 4) +
    line("M8 0C2 60 52 82 30 135S8 198 34 232", 3.5) +
    line("M62 28C74 62 56 82 76 112", 2) +
    line(
      "M205 30q18 12 6 24t-14 2M34 232q14 14 -2 22t-12 -6M76 112q10 12 -2 18",
      1.5,
    ) +
    [
      [30, 10, -45],
      [72, 28, 75],
      [92, 37, -61],
      [140, 29, 49],
      [164, 21, -33],
      [13, 46, 161],
      [30, 72, 11],
      [42, 103, 155],
      [32, 134, 7],
      [18, 164, 139],
      [16, 195, 21],
      [26, 220, 121],
      [65, 60, 147],
      [68, 93, 27],
    ]
      .map(([x, y, a]) => leaf(x, y, a, y > 180 ? 0.75 : 1))
      .join("") +
    rose(46, 26, 27, "#dc9a98", "#b5656b") +
    rose(118, 34, 19, "#fbf3e2", "#efc3b8") +
    rose(180, 22, 13, "#b5656b", "#8c4a50") +
    rose(36, 118, 20, "#b5656b", "#8c4a50") +
    rose(14, 182, 15, "#efc3b8", "#dc9a98") +
    rose(76, 112, 11, "#fbf3e2", "#efc3b8")
  );
}
function dressVines() {
  const wide = true;
  document.querySelectorAll(".vine").forEach((e) => {
    e.setAttribute("viewBox", wide ? "0 0 220 260" : "0 0 170 220");
    e.innerHTML = wide ? roseVine() : v;
  });
}
dressVines();
addEventListener("resize", dressVines);
// Profile flowers: each is drawn around (0,0)
const ring = (n, shape) =>
  Array.from(
    { length: n },
    (_, i) => `<g transform="rotate(${(i * 360) / n})">${shape}</g>`,
  ).join("");
const dot = (r, c) => `<circle r="${r}" fill="${c}"/>`;
const FLOWERS = {
  Rose:
    ring(5, '<circle cy="-11" r="11" fill="#dc9a98"/>') +
    dot(12, "#b5656b") +
    '<path d="M-6 1C-6-8 8-8 7 1C6 8-3 7-2 1C-1-3 4-2 3 1" stroke="#fbf3e2" stroke-width="2" fill="none"/>',
  Daisy:
    ring(
      12,
      '<ellipse cy="-13" rx="4.5" ry="10" fill="#fff" stroke="#dccfae"/>',
    ) + dot(8, "#f2c14e"),
  Sunflower:
    ring(14, '<path d="M0-23Q7-13 0-7Q-7-13 0-23Z" fill="#f2b632"/>') +
    dot(10, "#7a5238"),
  Tulip:
    '<path d="M0 8V23" stroke="#6f9468" stroke-width="4"/><path d="M-16-17L-7-8L0-21L7-8L16-17Q20 13 0 13Q-20 13-16-17Z" fill="#d9777f"/>',
  Bluebell:
    ring(6, '<ellipse cy="-12" rx="7" ry="11" fill="#9fb4d8"/>') +
    dot(6, "#fbf3e2"),
  Blossom:
    ring(
      5,
      '<path d="M0 0C-17-10-11-27 0-19C11-27 17-10 0 0Z" fill="#f4c2cf"/>',
    ) + dot(5, "#b5656b"),
};
Object.assign(FLOWERS, {
  Lily:
    ring(6, '<path d="M0 0Q-10-13 0-25Q10-13 0 0Z" fill="#fffaf0" stroke="#d98ca0" stroke-width="1.5"/><path d="M0-6V-17" stroke="#e8a3b5" stroke-width="1.5"/>') +
    ring(3, '<path d="M0 0L5-11" stroke="#8a9b5a" stroke-width="1.5"/><circle cx="5" cy="-11" r="2.2" fill="#c8702f"/>'),
  Lavender:
    '<path d="M0 25V-10M0 17Q-9 14-12 5M0 14Q9 11 12 2" stroke="#6f9468" stroke-width="2.5" fill="none"/>' +
    [-20, -13, -6, 1].map((y) => `<ellipse cx="-5" cy="${y + 2}" rx="4" ry="5.5" transform="rotate(-25 -5 ${y + 2})" fill="#9b86c4"/><ellipse cx="5" cy="${y + 2}" rx="4" ry="5.5" transform="rotate(25 5 ${y + 2})" fill="#8a72b8"/>`).join("") +
    '<ellipse cy="-23" rx="3.5" ry="5" fill="#b3a1d6"/>',
  Peony:
    ring(8, '<circle cy="-14" r="10" fill="#f2b8c6"/>') +
    ring(6, '<circle cy="-8" r="8" fill="#e890a8"/>') +
    dot(7, "#d46a88") + dot(3, "#f6d37a"),
  Poppy:
    ring(4, '<ellipse cy="-11" rx="13" ry="12" fill="#d9534a"/>') +
    dot(8, "#3b2b35") + ring(8, '<circle cy="-10" r="1.5" fill="#3b2b35"/>'),
  Lotus:
    [-75, 75, -50, 50, -25, 25, 0].map((r) => `<path transform="translate(0 12) rotate(${r})" d="M0 0Q-10-17 0-33Q10-17 0 0Z" fill="#f4a9c0" stroke="#fffaf0"/>`).join("") +
    '<path d="M-22 14Q0 26 22 14Z" fill="#8fae8b"/>',
  Marigold:
    ring(14, '<circle cy="-18" r="5.5" fill="#e98a2b"/>') +
    ring(10, '<circle cy="-11" r="6" fill="#f4a93a"/>') +
    dot(8, "#f8c455"),
  Hibiscus:
    ring(5, '<path d="M0 0C-20-8-16-27-3-22Q0-19 3-22C16-27 20-8 0 0Z" fill="#e2657a"/>') +
    dot(6, "#9e2f4a") +
    '<path d="M0 0L13-16" stroke="#f6d37a" stroke-width="2.5"/><circle cx="14" cy="-17" r="3.5" fill="#f6d37a"/>',
  "Forget-me-not":
    [[-10, -8], [11, -5], [-2, 12]].map(([x, y]) => `<g transform="translate(${x} ${y})">${ring(5, '<circle cy="-7" r="6" fill="#8fb8e8"/>')}${dot(3.5, "#f6d37a")}</g>`).join(""),
});
const myFlower = () => {
  const f = load("flower:" + user.id, "Rose");
  return FLOWERS[f] ? f : "Rose";
};
const at = (x, y, k, f) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${FLOWERS[f]}</g>`;
function paintFlower() {
  const mine = myFlower();
  $("avatar").innerHTML = `<svg viewBox="-28 -28 56 56">${FLOWERS[mine]}</svg>`;
  document.querySelectorAll(".bloom .on").forEach((e) => (e.innerHTML = FLOWERS[mine]));
  // banner: evening garden, pennant string and a bed of your flower
  let art =
    '<rect width="360" height="120" style="fill:var(--p-sky)"/><circle cx="300" cy="34" r="17" style="fill:var(--p-orb)"/><circle cx="308" cy="29" r="15" style="fill:var(--p-bite)"/>';
  [
    [30, 40],
    [92, 52],
    [140, 30],
    [228, 46],
    [262, 22],
    [338, 60],
  ].forEach(
    ([x, y]) => (art += `<circle cx="${x}" cy="${y}" r="1.8" fill="#f2c879" style="opacity:var(--p-stars)"/>`),
  );
  art += '<path d="M0 8Q180 38 360 8" stroke="#c9a45c" fill="none"/>';
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    art += `<path d="M${t * 360 - 9} ${8 + 60 * t * (1 - t)}h18l-9 17z" fill="${["#dc9a98", "#fbf3e2", "#a9bb93"][i % 3]}"/>`;
  }
  art +=
    '<path d="M0 90Q90 62 180 90T360 84V120H0Z" fill="#8FAE8B"/><path d="M0 104Q100 86 200 104T360 100V120H0Z" fill="#4F7A5A"/>';
  [20, 58, 96, 264, 304, 342].forEach((x, i) => {
    const y = 90 + (i % 3) * 7;
    art +=
      `<path d="M${x} 120V${y}" stroke="#35573f" stroke-width="2"/>` +
      at(x, y, i % 2 ? 0.42 : 0.55, mine);
  });
  $("banner").innerHTML = art;
  $("picker").replaceChildren(
    ...Object.keys(FLOWERS).map((name) => {
      const b = document.createElement("button");
      b.type = "button";
      b.title = name;
      b.setAttribute("aria-label", name);
      b.setAttribute("aria-pressed", name === mine);
      b.disabled = name !== mine && !isOpen(name);
      if (b.disabled) b.setAttribute("aria-label", `${name}, unlocks at ${unlocksAt(name)} poems`);
      b.innerHTML = `<svg viewBox="-28 -28 56 56">${FLOWERS[name]}</svg>`;
      b.onclick = () => {
        try {
          localStorage.setItem("flower:" + user.id, JSON.stringify(name));
        } catch (e) {}
        paintFlower();
        $("picker").querySelector(`[title="${name}"]`).focus();
      };
      return b;
    }),
  );
  paintMe(); // keep the menu icon in step with the chosen flower
}

// Corner close buttons reuse the existing Close actions
$("bx").onclick = () => $("book").close();

// comments: a side panel on wide screens, a bottom sheet on phones.
// The Comments button is the only toggle, so on phones it rides on the sheet.
const phone = matchMedia("(max-width: 560px)");
const talkHome = $("talkbtn").parentElement;
function showTalk(open) {
  const btn = $("talkbtn"),
    focused = document.activeElement === btn;
  $("book").classList.toggle("talking", open);
  btn.setAttribute("aria-expanded", open);
  (open && phone.matches ? $("talk") : talkHome)[open && phone.matches ? "prepend" : "append"](btn);
  if (focused) btn.focus({ preventScroll: true });
}
$("talkbtn").onclick = () => showTalk(!$("book").classList.contains("talking"));
phone.addEventListener("change", () => showTalk(false));
$("book").addEventListener("close", () => showTalk(false));
$("px").onclick = () => $("profile").close();

// Enter submits sign up and sign in
[
  ["signup", "sgo"],
  ["signin", "lgo"],
].forEach(([box, go]) =>
  $(box).addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing || e.target.tagName !== "INPUT")
      return;
    e.preventDefault();
    if (!e.repeat) $(go).click();
  }),
);

// Book look: colour, flower and background, with a live preview
let bcolor = "";
function paintLook() {
  const name = $("fp").value.trim();
  const picture = !!$("fc").files[0] || (!dropCover && hasCover());
  $("look").hidden = picture;
  $("nocover").hidden = !picture;
  $("preview").style.background = bcolor || colors[hash(name) % 6];
  document.querySelectorAll("#blooms button").forEach((b, i) => {
    b.value = $("bf").options[i].value;
    b.setAttribute("aria-pressed", b.value === $("bf").value);
    const name = b.querySelector("span").textContent;
    b.disabled =
      i > 0 && !isOpen(name) && b.value !== $("bf").value && name !== lookOf(editBook ? [editBook] : []).flower;
    b.dataset.lock = b.disabled ? `🔒 ${unlocksAt(name)} poems` : "";
  });
  $("preview").innerHTML = scene(hash(name), {
    flower: $("bf").value,
    sky: $("bs").value,
  });
  [...$("swatches").children].forEach((b) =>
    b.setAttribute(
      "aria-pressed",
      b.value
        ? b.value === bcolor
        : !!bcolor &&
            ![...$("swatches").children].some((x) => x.value === bcolor),
    ),
  );
}
[
  ["", "Mixed (random colour)"],
  ["#F2C879", "Honey"],
  ["#8FAE8B", "Sage"],
  ["#9CC5C0", "Sky"],
  ["#dc9a98", "Rose"],
  ["#c9bfe0", "Lilac"],
  ["#f6d5b8", "Peach"],
  ["#F8F0DC", "Cream"],
].forEach(([value, label]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.value = value;
  b.title = label;
  b.setAttribute("aria-label", "Book colour: " + label);
  b.style.background =
    value || "conic-gradient(#F2C879, #8FAE8B, #9CC5C0, #dc9a98, #F2C879)";
  b.onclick = () => {
    bcolor = value || randomPastel();
    paintLook();
  };
  $("swatches").append(b);
});
$("bf").append(
  ...Object.keys(FLOWERS).map((f) => new Option("Flower: " + f, f)),
);
$("bs").append(...SKIES.map((k) => new Option("Background: " + k, k)));
["bf", "bs", "fc"].forEach((id) => $(id).addEventListener("change", paintLook));
$("fp").addEventListener("input", paintLook);
$("add").addEventListener("click", paintLook);

// a new soft colour each time, light enough for dark lettering
function randomPastel() {
  const h = Math.random() * 360,
    l = 0.74 + Math.random() * 0.08,
    a = 0.5 * Math.min(l, 1 - l);
  const channel = (n) => {
    const k = (n + h / 30) % 12;
    const v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

async function failure(response) {
  const text = await response.text().catch(() => "");
  const e = new Error(`Error ${response.status} ${text.slice(0, 120)}`.trim());
  e.status = response.status;
  return e;
}
// live word count under the poem box
function countWords() {
  const n = $("fb").value.trim().split(/\s+/).filter(Boolean).length;
  $("words").textContent = `${n} ${n === 1 ? "word" : "words"}`;
}
$("fb").addEventListener("input", countWords);
new MutationObserver(countWords).observe($("write"), {
  attributeFilter: ["open"],
});

// Remove a picture cover and go back to the drawn one
let dropCover = false;
const hasCover = () => !!editBook?.cover;
$("nocover").onclick = () => {
  $("fc").value = "";
  if (hasCover()) dropCover = true;
  paintLook();
  $("msg").textContent = dropCover
    ? "The default cover will be used once you save."
    : "Picture removed.";
};
$("fc").addEventListener("change", () => {
  if ($("fc").files[0]) dropCover = false;
});
// the flower choices open from your medallion
function showPicker(open) {
  $("picker").hidden = !open;
  $("avatar").setAttribute("aria-expanded", open);
}
$("avatar").onclick = () => showPicker($("picker").hidden);

// Phone sheets: a flower crest and a corner close button (CSS hides both on desktop)
["mbox", "signup", "signin", "today"].forEach((id) => {
  const paper = $(id).querySelector(".paper");
  const crest = document.createElement("div");
  crest.className = "crest";
  crest.setAttribute("aria-hidden", "true");
  crest.innerHTML = `<svg viewBox="0 0 360 76" preserveAspectRatio="xMidYMax slice"><path d="M0 56Q90 30 180 54T360 48V76H0Z" fill="#8FAE8B"/><path d="M0 68Q100 52 200 68T360 62V76H0Z" fill="#4F7A5A"/>${[
    [34, 50, 0.6, "Daisy"],
    [76, 62, 0.45, "Blossom"],
    [142, 52, 0.55, "Blossom"],
    [180, 40, 0.85, "Rose"],
    [218, 52, 0.55, "Daisy"],
    [284, 62, 0.45, "Rose"],
    [326, 66, 0.4, "Daisy"],
  ]
    .map((f) => at(...f))
    .join("")}</svg>`;
  paper.prepend(crest);
  // added last, so the first field still gets focus when the sheet opens
  const close = document.createElement("button");
  close.type = "button";
  close.className = "x";
  close.setAttribute("aria-label", "Close");
  close.textContent = "✕";
  close.onclick = () => $(id).close();
  paper.append(close);
});

// Today's poem: the same letter all day, a new one tomorrow
let letter = null;
$("daily").onclick = () => {
  // today's poem is for signed-in readers
  if (!user) {
    $("login").onclick();
    $("lmsg").textContent = "Sign in to read today’s poem.";
    return;
  }
  const now = new Date(),
    day = now.toDateString();
  letter = group()
    .flatMap(([name, poems]) => poems.map((p, i) => ({ name, poems, p, i })))
    .map((x) => ({ ...x, rank: hash(keyOf(x.p) + day) }))
    .sort((x, y) => x.rank - y.rank)[0];
  const lines = letter.p.body.trim().split("\n");
  $("ddate").textContent = now.toLocaleDateString("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  $("dtitle").textContent = label(letter.p);
  $("dtitle").style.fontFamily = titleFontOf(letter.p);
  $("dpoet").textContent = "by " + letter.name;
  $("dlines").textContent =
    lines.slice(0, 4).join("\n") + (lines.length > 4 ? "\n…" : "");
  $("dlines").style.fontFamily = fontOf(letter.p);
  $("today").showModal();
};
$("dread").onclick = () => {
  $("today").close();
  openBook(letter.name, letter.poems, letter.i);
};

// Garden music: a slow, original music-box waltz made in the browser,
// so there are no audio files to load
let garden = null,
  master = null,
  echo = null,
  player = 0,
  nextBar = 0,
  bars = 0;
const BEAT = 0.82; // seconds; bigger is slower
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// four chords (C, A minor, F, G), one per bar, as MIDI note numbers
const CHORDS = [
  [48, 55, 64],
  [45, 52, 60],
  [41, 48, 57],
  [43, 50, 59],
];
// two melodies over those chords, three beats to a bar (0 is a rest)
const TUNES = [
  [
    [76, 0, 79],
    [81, 79, 76],
    [77, 0, 81],
    [79, 0, 74],
  ],
  [
    [72, 76, 79],
    [76, 0, 72],
    [69, 72, 77],
    [74, 0, 0],
  ],
];
// a soft tone that starts gently and rings away
function tone(midi, when, length, volume, attack) {
  const osc = garden.createOscillator(),
    gain = garden.createGain();
  osc.frequency.value = hz(midi);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(gain);
  gain.connect(master);
  gain.connect(echo);
  osc.start(when);
  osc.stop(when + length + 0.05);
}
function bar() {
  const step = bars % 4,
    tune = TUNES[Math.floor(bars / 4) % TUNES.length];
  CHORDS[step].forEach((m, i) =>
    tone(m, nextBar + i * 0.06, BEAT * 3.6, 0.035, 0.6),
  );
  tune[step].forEach((m, i) => {
    if (!m) return;
    tone(m, nextBar + i * BEAT, 2.6, 0.07, 0.015);
    tone(m + 12, nextBar + i * BEAT, 0.9, 0.012, 0.01); // music-box shimmer
  });
  nextBar += BEAT * 3;
  bars++;
}
let volume = 100,
  loudness = null;
try {
  const kept = localStorage.getItem("volume");
  if (kept !== null) volume = Math.min(100, Math.max(0, Number(kept) || 0));
} catch (e) {}
function startGarden() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return false;
  garden = new Audio();
  garden.resume();
  master = garden.createGain();
  master.gain.setValueAtTime(0.0001, garden.currentTime);
  master.gain.exponentialRampToValueAtTime(1, garden.currentTime + 1.5);
  loudness = garden.createGain();
  loudness.gain.value = volume / 100;
  master.connect(loudness).connect(garden.destination);
  echo = garden.createDelay();
  echo.delayTime.value = 0.41;
  const fade = garden.createGain();
  fade.gain.value = 0.3;
  echo.connect(fade).connect(echo);
  fade.connect(master);
  bars = 0;
  nextBar = garden.currentTime + 0.1;
  bar();
  // line up the next bar shortly before it is due (the clock stops when paused)
  player = setInterval(() => {
    if (nextBar < garden.currentTime + 1.5) bar();
  }, 300);
  return true;
}
function stopGarden() {
  clearInterval(player);
  const old = garden;
  master.gain.setTargetAtTime(0, old.currentTime, 0.25);
  setTimeout(() => old.close(), 1200);
  garden = null;
}
$("sound").onclick = () => {
  if (garden) stopGarden();
  else if (!startGarden()) return;
  $("sound").setAttribute("aria-pressed", !!garden);
  showVolume(!!garden);
};
// stay quiet while the reader is on another tab or app
document.addEventListener("visibilitychange", () => {
  if (garden) document.hidden ? garden.suspend() : garden.resume();
});

// the mailbox flag stays up until today's letter has been opened
const paintFlag = () =>
  $("daily").classList.toggle(
    "new",
    load("letterSeen", "") !== new Date().toDateString(),
  );
$("daily").addEventListener("click", () => {
  if (!user) return; // not opened, so the flag stays up
  try {
    localStorage.setItem("letterSeen", JSON.stringify(new Date().toDateString()));
  } catch (e) {}
  paintFlag();
});
paintFlag();

// Phones: books stay upright and glide with the finger. Background animations
// rest while the shelf is moving.
(() => {
  const phone = matchMedia("(hover: none), (max-width: 560px)");
  let idle = 0;
  $("shelves").addEventListener(
    "scroll",
    () => {
      if (!phone.matches) return;
      if (!idle) document.documentElement.classList.add("swiping");
      clearTimeout(idle);
      idle = setTimeout(() => {
        idle = 0;
        document.documentElement.classList.remove("swiping");
      }, 150);
    },
    { passive: true },
  );
})();

// Phones: tell each cover and label where the rod is, so they swing from it
(() => {
  const shelf = $("shelves");
  function hangFromRod() {
    const parts = [...shelf.querySelectorAll(".art, .tag")];
    parts
      .map((e) => [e, e.offsetTop])
      .forEach(([e, top]) => (e.style.transformOrigin = `50% ${-top}px`));
  }
  new MutationObserver(hangFromRod).observe(shelf, { childList: true });
  addEventListener("resize", hangFromRod);
  document.fonts?.ready.then(hangFromRod);
  hangFromRod();
})();

// Light and dark switch: follows the device until the reader chooses
const darkDevice = matchMedia("(prefers-color-scheme: dark)");
const isDark = () =>
  (document.documentElement.dataset.theme ||
    (darkDevice.matches ? "dark" : "light")) === "dark";
function paintTheme() {
  const dark = isDark();
  $("theme").setAttribute(
    "aria-label",
    dark ? "Switch to light mode" : "Switch to dark mode",
  );
}
$("theme").onclick = () => {
  const next = isDark() ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch (e) {}
  paintTheme();
};
darkDevice.addEventListener("change", paintTheme);
paintTheme();
// keep the floating buttons in the same layer as the menu, so its sheet opens over them
document
  .querySelector("main")
  .append($("theme"), $("daily"), $("sound"));
// your profile sits first in the menu
document.querySelector(".menu .toc-menu").prepend($("me"));

// Font pickers that open inside the form. The hidden selects still hold the values.
// the book title gets its own font, saved in the book's title-font slot
const bookFont = $("tf").cloneNode(true);
bookFont.id = "btf";
bookFont.setAttribute("aria-label", "Book title font");
const bookFontRow = document.createElement("div");
bookFontRow.className = "fonts";
bookFontRow.append(bookFont);
$("bt").after(bookFontRow);
const fontPickers = [
  ["btf", "Book title font"],
  ["tf", "Title font"],
  ["ff", "Poem font"],
].map(([id, name]) => {
  const select = $(id),
    box = document.createElement("details"),
    head = document.createElement("summary"),
    list = document.createElement("div");
  box.className = "fontpick";
  list.className = "fontlist";
  const short = (o) =>
    o.text.replace(/^\s*(Title font|Font):\s*/, "").replace(/\s*\(.*\)\s*$/, "").trim();
  const chips = [...select.options].map((o) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = short(o);
    if (o.value) b.style.fontFamily = fontCss(o.value);
    b.onclick = () => {
      select.value = o.value;
      select.onchange();
      box.open = false;
      head.focus();
    };
    list.append(b);
    return b;
  });
  box.append(head, list);
  select.after(box);
  select.hidden = true;
  box.addEventListener("toggle", () => {
    if (!box.open) return;
    fontPickers.forEach((p) => p.box !== box && (p.box.open = false));
    box.scrollIntoView({ block: "nearest" });
  });
  const paint = () => {
    const o = select.options[select.selectedIndex];
    head.textContent = `${name}: ${short(o)}`;
    chips.forEach((b, i) => b.setAttribute("aria-pressed", i === select.selectedIndex));
  };
  return { box, paint };
});
const applyFonts = $("ff").onchange;
$("ff").onchange = $("tf").onchange = $("btf").onchange = () => {
  applyFonts();
  $("bt").style.fontFamily = fontCss($("btf").value || $("ff").value);
  fontPickers.forEach((p) => p.paint());
};
$("ff").onchange();
$("write").addEventListener("close", () =>
  fontPickers.forEach((p) => (p.box.open = false)),
);

// Volume fence: five posts beside the birdhouse, each worth 20%
const fence = document.createElement("div");
fence.id = "volume";
fence.hidden = true;
fence.setAttribute("role", "group");
fence.setAttribute("aria-label", "Music volume");
document.querySelector("main").append(fence);
function paintVolume() {
  fence.dataset.level = volume + "%";
  [...fence.children].forEach((post, i) => {
    post.classList.toggle("on", i * 20 < volume);
    post.setAttribute("aria-pressed", Math.ceil(volume / 20) === i + 1);
  });
}
function setVolume(v) {
  volume = v;
  loudness?.gain.setTargetAtTime(volume / 100, garden?.currentTime || 0, 0.05);
  paintVolume();
  try {
    localStorage.setItem("volume", volume);
  } catch (e) {}
}
for (let i = 1; i <= 5; i++) {
  const post = document.createElement("button");
  post.type = "button";
  post.setAttribute("aria-label", `Volume ${i * 20}%`);
  // tapping the only lit post again turns the sound all the way down
  post.onclick = () => setVolume(i === 1 && volume === 20 ? 0 : i * 20);
  fence.append(post);
}
// goodnight: the notes fly home, then a few "z"s drift up from the birdhouse
let closing = [];
function stopGoodnight() {
  closing.forEach((a) => a.cancel());
  closing = [];
  fence.querySelectorAll("i").forEach((z) => z.remove());
  fence.classList.remove("closing");
}
function goodnight() {
  if (fence.hidden) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    fence.hidden = true;
    return;
  }
  fence.classList.add("closing");
  [...fence.querySelectorAll("button")].forEach((note, i) => {
    closing.push(
      note.animate(
        {
          transform: [
            "none",
            `translate(calc(var(--x) * -1), calc(var(--y) * -1)) scale(0.2) rotate(180deg)`,
          ],
          opacity: [1, 0],
        },
        { duration: 450, delay: (4 - i) * 60, easing: "ease-in", fill: "forwards" },
      ),
    );
  });
  let last;
  [0, 1, 2].forEach((i) => {
    const z = document.createElement("i");
    z.textContent = "z";
    z.setAttribute("aria-hidden", "true");
    fence.append(z);
    last = z.animate(
      {
        transform: ["translate(0, -20px) scale(0.6)", `translate(${-12 - i * 10}px, ${-60 - i * 14}px) scale(1.2)`],
        opacity: [0, 1, 0],
      },
      { duration: 1000, delay: 450 + i * 220, fill: "both" },
    );
    closing.push(last);
  });
  last.onfinish = () => {
    stopGoodnight();
    fence.hidden = true;
  };
}
function showVolume(on) {
  stopGoodnight();
  if (!on) return goodnight();
  fence.hidden = false;
  const house = getComputedStyle($("sound")),
    outer = $("sound").getBoundingClientRect(),
    art = $("sound").querySelector("svg").getBoundingClientRect(),
    radius = matchMedia("(max-width: 560px)").matches ? 62 : 80;
  fence.style.position = house.position;
  // a zero-size point in the middle of the birdhouse, which the notes circle
  fence.style.right = parseFloat(house.right) + outer.right - (art.left + art.width / 2) + "px";
  fence.style.bottom = parseFloat(house.bottom) + outer.bottom - (art.top + art.height / 2) + "px";
  [...fence.children].forEach((note, i) => {
    const angle = (i * Math.PI) / 8; // a quarter circle: left side up to the top
    note.style.setProperty("--x", -Math.cos(angle) * radius + "px");
    note.style.setProperty("--y", -Math.sin(angle) * radius + "px");
  });
}
addEventListener("resize", () => showVolume(!!garden && !fence.hidden));
paintVolume();

// Night extras: shooting stars, and a moon that rises when dark mode is switched on
(() => {
  const main = document.querySelector("main"),
    calm = matchMedia("(prefers-reduced-motion: reduce)"),
    sky = document.createElement("div");
  // a separate see-through layer: nothing in it can push the page around
  sky.style.cssText = "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:3";
  sky.setAttribute("aria-hidden", "true");
  document.body.append(sky);
  const SIZES = { moon: [54, 54], shooting: [70, 2] };
  function sprite(kind, text, frames, timing) {
    if (calm.matches || document.hidden) return;
    const e = document.createElement("span");
    e.textContent = text;
    const [w, h] = SIZES[Object.keys(SIZES).find((k) => kind.includes(k))];
    // size and position live here too, so an old stylesheet can't break them
    e.style.cssText = `position:absolute;left:0;top:0;display:block;width:${w}px;height:${h}px`;
    sky.append(e);
    e.animate(frames, { fill: "both", ...timing }).onfinish = () => e.remove();
  }
  const move = (x, y, more = "") => ({ transform: `translate(${x}vw, ${y}dvh) ${more}` });
  function visit() {
    const y = 15 + Math.random() * 45;
    if (isDark())
      sprite(
        "shooting",
        "",
        [
          { ...move(90, y / 3, "rotate(-25deg)"), opacity: 0 },
          { opacity: 1, offset: 0.3 },
          { ...move(30, y / 3 + 18, "rotate(-25deg)"), opacity: 0 },
        ],
        { duration: 1200 },
      );
  }
  setInterval(visit, 9000);
  setTimeout(visit, 1500);
  // the phone's browser bar matches the theme
  let bar = document.querySelector('meta[name="theme-color"]');
  if (!bar) {
    bar = document.createElement("meta");
    bar.name = "theme-color";
    document.head.append(bar);
  }
  const paintBar = () => (bar.content = isDark() ? "#17342f" : "#fbf3e2");
  paintBar();
  darkDevice.addEventListener("change", paintBar);
  $("theme").addEventListener("click", () => {
    paintBar();
    sky.querySelectorAll(".sky-extra").forEach((e) => e.remove());
    if (!isDark()) return;
    sprite(
      "rise moon-rise",
      "",
      [
        { ...move(10, 70), opacity: 0 },
        { ...move(42, 18), opacity: 1, offset: 0.5 },
        { ...move(80, 45), opacity: 0 },
      ],
      { duration: 1800, easing: "ease-in-out" },
    );
  });
})();

// profile button: your initial in a garden wreath, with a songbird that sleeps at night
function paintMe() {
  $("me").innerHTML = `<i><svg viewBox="0 0 60 62" aria-hidden="true">
<circle cx="30" cy="35" r="23" fill="none" stroke="#7a6048" stroke-width="3"/>
<ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(0 30 35) rotate(68 30 12)" fill="#6f9468"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(24 30 35) rotate(68 30 12)" fill="#8fae8b"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(48 30 35) rotate(68 30 12)" fill="#6f9468"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(72 30 35) rotate(68 30 12)" fill="#8fae8b"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(96 30 35) rotate(68 30 12)" fill="#6f9468"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(120 30 35) rotate(68 30 12)" fill="#8fae8b"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(144 30 35) rotate(68 30 12)" fill="#6f9468"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(168 30 35) rotate(68 30 12)" fill="#8fae8b"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(192 30 35) rotate(68 30 12)" fill="#6f9468"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(216 30 35) rotate(68 30 12)" fill="#8fae8b"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(240 30 35) rotate(68 30 12)" fill="#6f9468"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(264 30 35) rotate(68 30 12)" fill="#8fae8b"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(288 30 35) rotate(68 30 12)" fill="#6f9468"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(312 30 35) rotate(68 30 12)" fill="#8fae8b"/><ellipse cx="30" cy="12" rx="3.2" ry="6" transform="rotate(336 30 35) rotate(68 30 12)" fill="#6f9468"/>
<circle cx="30" cy="35" r="18" style="fill:var(--me-page);stroke:var(--me-edge)" stroke-width="2"/>
<circle cx="30" cy="35" r="14.5" fill="none" style="stroke:var(--me-edge)" stroke-width="0.8" stroke-dasharray="2 2.5"/>
<text x="30" y="42" text-anchor="middle" font-family="Gabriela,serif" font-size="21" style="fill:var(--me-ink)"></text>
<g transform="translate(12 50)"><circle cy="-4.2" r="3.4" transform="rotate(0)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-4.2" r="3.4" transform="rotate(72)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-4.2" r="3.4" transform="rotate(144)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-4.2" r="3.4" transform="rotate(216)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-4.2" r="3.4" transform="rotate(288)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle r="2.7" fill="#f2c879"/></g><g transform="translate(22 56)"><circle cy="-3" r="2.4" transform="rotate(0)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-3" r="2.4" transform="rotate(72)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-3" r="2.4" transform="rotate(144)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-3" r="2.4" transform="rotate(216)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-3" r="2.4" transform="rotate(288)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle r="2.0" fill="#f2c879"/></g><g transform="translate(50 47)"><circle cy="-3" r="2.4" transform="rotate(0)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-3" r="2.4" transform="rotate(72)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-3" r="2.4" transform="rotate(144)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-3" r="2.4" transform="rotate(216)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle cy="-3" r="2.4" transform="rotate(288)" style="fill:var(--me-bloom);stroke:var(--me-bloom-edge)" stroke-width="0.8"/><circle r="2.0" fill="#f2c879"/></g>
<path d="M46 12l10-5-3 10Z" style="fill:var(--me-bird-wing)"/>
<ellipse cx="42" cy="12" rx="9" ry="8" style="fill:var(--me-bird)"/>
<path d="M41 12q6-2 11 3q-6 5-11-3Z" style="fill:var(--me-bird-wing)"/>
<path d="M33.5 10l-5 2.5 5 2Z" fill="#e9a23b"/>
<path d="M40 19v4M45 19v4" stroke="#7a6048" stroke-width="1.4"/>
<circle class="me-sun" cx="37.5" cy="10" r="1.5" fill="#33261f"/>
<path class="me-moon" d="M35.5 10q2 2 4 0" fill="none" stroke="#33261f" stroke-width="1.2" stroke-linecap="round"/>
<g class="me-sun"><circle cx="8" cy="11" r="4.5" fill="#f6c65b"/><path d="M8 2.5v2M8 17.5v2M-.5 11h2M14.5 11h2M2 5l1.500 1.500M12.500 15.500 14 17M2 17l1.500-1.500M12.500 6.500 14 5" stroke="#e9a23b" stroke-width="1.3" stroke-linecap="round"/></g>
<g class="me-moon" fill="#f8e3a8"><path d="M10 3a8 8 0 1 0 5 13a7 7 0 0 1-5-13Z"/><circle cx="19" cy="6" r="1.1"/><circle cx="4" cy="24" r=".9"/></g></svg></i> Your profile`;
  // your chosen flower sits inside the wreath; the initial is only a fallback
  const initial = $("me").querySelector("text");
  initial.textContent = (user?.name || "?").charAt(0).toUpperCase();
  try {
    initial.insertAdjacentHTML(
      "afterend",
      `<svg x="14" y="19" width="32" height="32" viewBox="-28 -28 56 56">${FLOWERS[myFlower()]}</svg>`,
    );
    initial.remove();
  } catch (e) {} // flowers not loaded yet: keep the initial
}

// cover flower: a little garden of tiles in place of the dropdown
const blooms = document.createElement("div");
blooms.id = "blooms";
blooms.setAttribute("role", "group");
blooms.setAttribute("aria-label", "Cover flower");
blooms.append(
  ...[...$("bf").options].map((o) => {
    const b = document.createElement("button"),
      name = o.text.replace("Flower: ", "");
    b.type = "button";
    b.value = o.value;
    b.innerHTML = `<svg viewBox="-28 -28 56 56" aria-hidden="true">${FLOWERS[name] || ["Rose", "Daisy", "Tulip"].map((f, i) => `<g transform="translate(${[-10, 11, 0][i]} ${[-8, -6, 11][i]}) scale(.5)">${FLOWERS[f]}</g>`).join("")}</svg><span></span>`;
    b.querySelector("span").textContent = name;
    b.setAttribute("aria-pressed", o.value === $("bf").value);
    b.onclick = () => {
      if (o.index === 0) b.value = o.value = newMix(); // shuffle on every tap
      $("bf").value = o.value;
      $("bf").dispatchEvent(new Event("input", { bubbles: true }));
      $("bf").dispatchEvent(new Event("change", { bubbles: true }));
      blooms.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    };
    return b;
  }),
);
$("bf").after(blooms);

// phones: drag the comment sheet down to close it
{
  const sheet = $("talk");
  let from = null,
    pull = 0;
  sheet.addEventListener("touchstart", (e) => {
    const scrolled = [sheet, $("clist"), $("ct")].some((x) => x.contains(e.target) && x.scrollTop > 0);
    from = phone.matches && !scrolled && e.touches.length === 1 ? e.touches[0].clientY : null;
    pull = 0;
  }, { passive: true });
  sheet.addEventListener("touchmove", (e) => {
    if (from === null) return;
    pull = Math.max(0, e.touches[0].clientY - from);
    if (!pull) return;
    e.preventDefault();
    sheet.style.translate = `0 ${pull}px`;
  }, { passive: false });
  const drop = (e) => {
    if (from !== null && pull > 90 && e.type === "touchend") showTalk(false);
    sheet.style.translate = "";
    from = null;
  };
  sheet.addEventListener("touchend", drop);
  sheet.addEventListener("touchcancel", drop);
}

// icon buttons: show the comment count as a small badge
{
  const talkButton = $("talkbtn");
  const badgeCount = () => (talkButton.dataset.n = talkButton.textContent.match(/\d+/)?.[0] || "0");
  new MutationObserver(badgeCount).observe(talkButton, { childList: true, characterData: true, subtree: true });
  badgeCount();
}

// desktop: the theme button sits beside the menu, outside its hover area
{
  const wide = matchMedia("(min-width: 601px)");
  const home = document.createComment("theme");
  $("theme").before(home);
  const place = () =>
    wide.matches ? document.body.append($("theme")) : home.after($("theme"));
  wide.addEventListener("change", place);
  place();
  $("theme").title = "Light or dark";
  $("burger").title = "Menu";
}

// Sign in and sign up: tabs to switch, show password, live length hint
["signin", "signup"].forEach((id) => {
  const box = $(id),
    paper = box.querySelector(".paper"),
    pass = id === "signin" ? $("lp") : $("sp"),
    other = () => $(id === "signin" ? "tojoin" : "tologin").onclick();
  const tabs = document.createElement("div");
  tabs.className = "tabs";
  for (const [key, text] of [["signin", "Sign in"], ["signup", "Sign up"]]) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    if (key === id) b.setAttribute("aria-current", "page");
    else b.onclick = other;
    tabs.append(b);
  }
  paper.querySelector("h2").before(tabs);

  const wrap = document.createElement("span"),
    eye = document.createElement("button");
  wrap.className = "pw";
  eye.type = "button";
  eye.className = "eye";
  const reveal = (on) => {
    pass.type = on ? "text" : "password";
    eye.textContent = on ? "Hide" : "Show";
    eye.setAttribute("aria-label", on ? "Hide password" : "Show password");
  };
  eye.onclick = (e) => {
    e.preventDefault();
    reveal(pass.type === "password");
  };
  reveal(false);
  pass.before(wrap);
  wrap.append(pass, eye);
  box.addEventListener("close", () => reveal(false));

  if (id !== "signup") return;
  const hint = document.createElement("small");
  hint.className = "meter";
  const count = () => {
    const left = 8 - pass.value.length;
    hint.textContent = left > 0 ? `${left} more character${left > 1 ? "s" : ""} to go` : "✓ Long enough";
    hint.classList.toggle("ok", left <= 0);
  };
  pass.addEventListener("input", count);
  box.addEventListener("close", count);
  count();
  wrap.after(hint);
});
// the first field, not the tabs, gets the cursor when a form opens
$("le").autofocus = $("sn").autofocus = true;

// Bookmarks follow the account. Changes not yet saved online wait in "pending".
function keepMarks(list) {
  marks = list;
  try {
    localStorage.setItem("marks", JSON.stringify(marks));
  } catch (e) {}
  paintMark();
  if ($("mbox").open) listMarks();
}
function setMark(key, on) {
  const store = "pending:" + user.id;
  try {
    localStorage.setItem(store, JSON.stringify({ ...load(store, {}), [key]: on }));
  } catch (e) {}
  keepMarks(on ? [...new Set([...marks, key])] : marks.filter((k) => k !== key));
  sendMarks();
}
let sending = false,
  syncError = "";
async function sendMarks() {
  if (sending || !user || !apiReady) return;
  sending = true;
  const owner = user,
    store = "pending:" + owner.id;
  try {
    let next;
    await checkLikes(); // see what other devices saved before adding to it
    // one at a time, including anything tapped while an earlier one was saving
    while (user === owner && (next = Object.entries(load(store, {}))[0])) {
      const [poem, on] = next;
      // always later than the last change for this poem, even if another device's clock runs fast
      const last = comments.reduce(
        (t, c) => (c.name === owner.name && c.poem === poem && c.text.startsWith(MARK) ? Math.max(t, c.at) : t),
        0,
      );
      const row = { poem, name: owner.name, text: MARK + (on ? 1 : 0), at: Math.max(Date.now(), Number(last) + 1) };
      await saveRow("comments", row);
      comments.push(row);
      const left = load(store, {});
      if (left[poem] === on) delete left[poem];
      localStorage.setItem(store, JSON.stringify(left));
    }
    syncError = "";
  } catch (e) {
    // still pending: tried again at the next sync, and shown in Bookmarks
    syncError = e.message || "Could not save";
    if ($("mbox").open) listMarks();
  }
  sending = false;
}
function syncMarks() {
  if (!user || !apiReady) return;
  const newest = new Map();
  comments
    .filter((c) => c.name === user.name && c.text.startsWith(MARK))
    .sort((a, b) => a.at - b.at)
    .forEach((c) => newest.set(c.poem, c.text === MARK + 1));
  const pending = load("pending:" + user.id, {});
  // bookmarks made on this device before syncing existed are uploaded once
  if (!load("marksOwner", null)) {
    for (const k of marks) if (!newest.has(k) && !(k in pending)) pending[k] = true;
    try {
      localStorage.setItem("marksOwner", JSON.stringify(user.id));
      localStorage.setItem("pending:" + user.id, JSON.stringify(pending));
    } catch (e) {}
  }
  for (const [k, on] of Object.entries(pending)) newest.set(k, on);
  keepMarks([...newest].filter(([, on]) => on).map(([k]) => k));
  sendMarks();
}
document.addEventListener("visibilitychange", () => checkLikes());
addEventListener("focus", () => checkLikes());
addEventListener("pageshow", () => checkLikes());
$("burger").addEventListener("click", () => checkLikes());

// Browsers drop the saved sign-in name into the search bar, but they skip
// read-only fields, so it only becomes editable once the reader reaches for it
for (const type of ["pointerdown", "focus"])
  $("search").addEventListener(type, () => $("search").removeAttribute("readonly"));

// Desktop: shrink the shelf menu a little more on short screens so it stays above the rod
function fitMenu() {
  const menu = document.querySelector(".menu .toc-menu");
  menu.style.zoom = "";
  if (!$("menu").classList.contains("shown") || innerWidth <= 600) return;
  const stage = document.querySelector(".stage");
  const rod = stage.getBoundingClientRect().top + (parseFloat(getComputedStyle(stage, "::before").top) || 0);
  const room = rod - 8 - menu.getBoundingClientRect().top;
  // never below 80%, so the titles stay readable
  if (room < menu.offsetHeight) menu.style.zoom = Math.max(0.8, room / menu.offsetHeight);
}
$("burger").addEventListener("click", fitMenu);
addEventListener("resize", fitMenu);

// all the flowers exist by now, so repaint if someone is already signed in
if (user) paintMe();
