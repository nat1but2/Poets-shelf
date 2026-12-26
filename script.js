const $ = (id) => document.getElementById(id);
const samples = [
  {
    poet: "Mira Fern (sample)",
    title: "Ribbon",
    font: "Caveat",
    body: "I tied the morning with a ribbon\nso you would have to slow down,\npull one end,\nand let the light fall open.",
  },
  {
    poet: "Mira Fern (sample)",
    title: "Marigold",
    body: "Small orange sun on a stem,\nnobody asked you to be brave.\nYou came up anyway\nbeside the broken step.",
  },
  {
    poet: "Tomas Reed (sample)",
    font: "Special Elite",
    title: "Rain Letter",
    body: "The roof reads your letter aloud,\none drop for every word.\nI leave the window open\nso I can hear the ending.",
  },
  {
    poet: "June Sol (sample)",
    font: "Dancing Script",
    title: "Pocket Garden",
    body: "In my coat: a bus ticket,\ntwo seeds, a button,\nthe whole spring\nwaiting to be found.",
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
  "Lora",
  "Caveat",
  "Dancing Script",
  "Special Elite",
  "Quicksand",
];
const fontOf = (p) => `"${FONTS.includes(p.font) ? p.font : "Lora"}",serif`;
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
function scene(h) {
  const k = h % 4,
    sky = ["#9CC5C0", "#17342F", "#F2C879", "#f6d5b8"][k];
  let o = `<rect width="200" height="300" fill="${sky}"/><circle cx="${50 + (h % 100)}" cy="85" r="30" fill="#F8F0DC"/>`;
  if (k === 1) {
    o += `<circle cx="${64 + (h % 100)}" cy="76" r="27" fill="${sky}"/>`;
    for (let i = 1; i < 16; i++)
      o += `<circle cx="${((h % 97) + i * 53) % 200}" cy="${(i * 37) % 170}" r="${i % 3 ? 1.3 : 2.4}" fill="#F8F0DC"/>`;
  }
  o += `<path d="M0 205Q60 160 120 200T200 190V300H0Z" fill="#8FAE8B"/><path d="M0 250Q80 205 200 245V300H0Z" fill="#4F7A5A"/>`;
  for (let i = 0; i < 6; i++) {
    const x = 18 + i * 33,
      y = 215 + (((h % 13) + i * 29) % 50);
    o +=
      stem(x, y, 300) +
      flower(
        x,
        y,
        7 + ((i + h) % 4),
        ["#F8F0DC", "#F2C879", "#A23E48"][(i + h) % 3],
      );
  }
  return `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
}
let comments = [];
const keyOf = (p) => `${p.poet}|${p.title}|${p.at || 0}`;
function paintComments() {
  if (!cur) return;
  const list = comments.filter((c) => c.poem === keyOf(cur.poems[n]));
  $("tsum").textContent = `Comments (${list.length})`;
  $("clist").replaceChildren(
    ...list.map((c) => {
      const d = document.createElement("p"),
        b = document.createElement("b");
      b.textContent = c.name + ": ";
      d.append(b, c.text);
      return d;
    }),
  );
  if (!list.length) $("clist").textContent = "No comments yet. Be the first.";
}
let marks = [];
try {
  const m = JSON.parse(localStorage.getItem("marks"));
  if (Array.isArray(m)) marks = m;
} catch (e) {}
function paintMark() {
  $("mn").textContent = marks.length ? `(${marks.length})` : "";
  if (!cur) return;
  const on = marks.includes(keyOf(cur.poems[n]));
  $("mark").textContent = on ? "Bookmarked" : "Bookmark";
  $("mark").setAttribute("aria-pressed", on);
  $("leaf").classList.toggle("marked", on);
}
let db = null,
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
function openBook(name, poems, i) {
  cur = { name, poems };
  n = i;
  $("cover").style.setProperty("--c", colors[hash(name) % 6]);
  show();
  $("book").showModal();
}
function group() {
  const map = new Map();
  [...samples, ...saved].forEach((p) => {
    if (!map.has(p.poet)) map.set(p.poet, []);
    map.get(p.poet).push(p);
  });
  return [...map];
}
function render() {
  $("fn").textContent = favs.length ? "(" + favs.length + ")" : "";
  const q = $("search").value.trim().toLowerCase();
  books = group().filter(
    ([k, v]) =>
      (!onlyFavs || favs.includes(k)) &&
      (k + v.map((p) => p.title).join(" ")).toLowerCase().includes(q),
  );
  $("shelves").replaceChildren(
    ...books.map(([name, poems]) => {
      const b = document.createElement("button"),
        art = document.createElement("span"),
        tag = document.createElement("span");
      b.type = "button";
      b.className = "hang";
      art.className = "art";
      tag.className = "tag";
      b.style.setProperty("--c", colors[hash(name) % 6]);
      const c = poems
        .map((p) => p.cover)
        .filter(okCover)
        .pop();
      if (c) {
        const img = new Image();
        img.src = c;
        img.alt = "";
        art.append(img);
      } else art.innerHTML = scene(hash(name));
      const t = document.createElement("b"),
        a = document.createElement("small");
      t.textContent = poems[poems.length - 1].title;
      t.style.fontFamily = fontOf(poems[poems.length - 1]);
      a.textContent = "by " + name;
      tag.append(t, a);
      b.append(art, tag);
      b.onclick = () => openBook(name, poems, 0);
      return b;
    }),
  );
  $("status").textContent = books.length
    ? db
      ? "Scroll the gallery and pick a book."
      : "Pick a book. Adding poems is unavailable in this view."
    : onlyFavs
      ? "No favorites here yet. Open a book and tap the heart."
      : "No books match. Try another word.";
}
function paintHeart() {
  const on = favs.includes(cur.name);
  $("heart").textContent = on ? "♥" : "♡";
  $("heart").setAttribute("aria-pressed", on);
  $("heart").setAttribute(
    "aria-label",
    on ? "Remove favorite" : "Add to favorites",
  );
}
function show(dir) {
  const p = cur.poems[n];
  paintHeart();
  paintMark();
  paintComments();
  $("ct").value = $("cmsg").textContent = "";
  $("body").style.fontFamily = $("title").style.fontFamily = fontOf(p);
  $("poet").textContent = cur.name;
  $("count").textContent = `Poem ${n + 1} of ${cur.poems.length}`;
  $("title").textContent = p.title;
  $("body").replaceChildren(
    ...p.body.split("\n").map((text) => {
      const line = document.createElement("div");
      line.textContent = text || "\u00a0";
      return line;
    }),
  );
  $("body").scrollTop = 0;
  document.querySelector(".open").scrollTop = 0; // phones scroll the whole book
  $("prev").disabled = !n;
  $("next").disabled = n === cur.poems.length - 1;
  bloom(dir || 0);
}
// Each new poem surfaces line by line, with a few petals drifting past
function bloom(dir) {
  document.querySelectorAll(".drift").forEach((e) => e.remove());
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  [$("title"), ...$("body").children].forEach((el, i) =>
    el.animate(
      [
        { opacity: 0, transform: `translate(${dir * 14}px, 8px)` },
        { opacity: 1, transform: "none" },
      ],
      {
        duration: 900,
        delay: Math.min(i * 110, 1300),
        easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",
        fill: "backwards",
      },
    ),
  );
  if (!dir) return;
  for (let i = 0; i < 6; i++) {
    const petal = document.createElement("span");
    petal.className = "drift";
    petal.setAttribute("aria-hidden", "true");
    petal.style.cssText = `left:${dir > 0 ? 70 - i * 9 : 20 + i * 9}%;top:${8 + ((i * 37) % 55)}%`;
    $("leaf").append(petal);
    petal.animate(
      [
        { opacity: 0, transform: "none" },
        { opacity: 0.8, offset: 0.3 },
        { opacity: 0, transform: `translate(${-dir * 70}px, 90px) rotate(${dir * -200}deg)` },
      ],
      { duration: 1600, delay: i * 90, easing: "ease-in-out", fill: "both" },
    ).onfinish = () => petal.remove();
  }
}
$("post").onclick = async () => {
  const name = $("cn").value.trim(),
    text = $("ct").value.trim(),
    poem = keyOf(cur.poems[n]);
  if (!name || !text) {
    $("cmsg").textContent = "Add your name and a comment.";
    return;
  }
  if (!db) {
    $("cmsg").textContent = "Comments can’t be saved in this view.";
    return;
  }
  $("post").disabled = true;
  try {
    await db
      .doc(
        "comments/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
      )
      .set({ poem, name, text, at: Date.now() });
    $("ct").value = $("cmsg").textContent = "";
  } catch (e) {
    $("cmsg").textContent =
      "Your comment wasn’t posted. You may only have view access.";
  }
  $("post").disabled = false;
};
$("mark").onclick = () => {
  const k = keyOf(cur.poems[n]);
  marks = marks.includes(k) ? marks.filter((x) => x !== k) : [...marks, k];
  try {
    localStorage.setItem("marks", JSON.stringify(marks));
  } catch (e) {}
  paintMark();
};
$("marks").onclick = () => {
  const found = group()
    .flatMap(([name, poems]) => poems.map((p, i) => ({ name, poems, p, i })))
    .filter((x) => marks.includes(keyOf(x.p)));
  $("mlist").replaceChildren(
    ...found.map((x) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "saved";
      b.textContent = `${x.p.title}, by ${x.name}`;
      b.onclick = () => {
        $("mbox").close();
        openBook(x.name, x.poems, x.i);
      };
      return b;
    }),
  );
  if (!found.length)
    $("mlist").textContent = "No bookmarks yet. Open a poem and tap Bookmark.";
  $("mbox").showModal();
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
$("close").onclick = () => $("book").close();
$("add").onclick = () => $("write").showModal();
$("cancel").onclick = () => $("write").close();
$("search").oninput = render;
$("heart").onclick = () => {
  favs = favs.includes(cur.name)
    ? favs.filter((x) => x !== cur.name)
    : [...favs, cur.name];
  try {
    localStorage.setItem("favs", JSON.stringify(favs));
  } catch (e) {}
  paintHeart();
  render();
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
  $("shelves").scrollBy({ left: -$("shelves").clientWidth * 0.6, behavior: "smooth" });
$("right").onclick = () =>
  $("shelves").scrollBy({ left: $("shelves").clientWidth * 0.6, behavior: "smooth" });
function shrink(file) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onerror = no;
    r.onload = () => {
      const i = new Image();
      i.onerror = no;
      i.onload = () => {
        const c = document.createElement("canvas");
        c.width = 240;
        c.height = 360;
        const k = Math.max(240 / i.width, 360 / i.height),
          w = i.width * k,
          h = i.height * k,
          x = c.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, 240, 360);
        x.drawImage(i, (240 - w) / 2, (360 - h) / 2, w, h);
        ok(c.toDataURL("image/jpeg", 0.7));
      };
      i.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
$("save").onclick = async () => {
  const poet = $("fp").value.trim(),
    title = $("ft").value.trim(),
    body = $("fb").value.trimEnd();
  if (!poet || !title || !body.trim()) {
    $("msg").textContent = "Fill in your pen name, title and poem.";
    return;
  }
  if (!db) {
    $("msg").textContent =
      "Poems can’t be saved in this view. Sign in and open the published page.";
    return;
  }
  $("save").disabled = true;
  let cover = "";
  try {
    if ($("fc").files[0]) cover = await shrink($("fc").files[0]);
  } catch (e) {
    $("msg").textContent = "That image couldn’t be read. Try a JPG or PNG.";
    $("save").disabled = false;
    return;
  }
  try {
    await db
      .doc("poems/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8))
      .set({ poet, title, body, cover, font: $("ff").value, at: Date.now() });
      $("ft").value = $("fb").value = $("fc").value = "";
    $("write").close();
  } catch (e) {
    $("msg").textContent =
      "Your poem wasn’t saved. It may be too long to store in one piece, or you only have view access.";
  }
  $("save").disabled = false;
};
$("ff").onchange = () =>
  ($("fb").style.fontFamily = fontOf({ font: $("ff").value }));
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
  document.body.append(e);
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
render();
(async () => {
  try {
    db = window.claude ? await window.claude.use("db") : null;
  } catch (e) {}
  render();
  if (db)
    db.collection("comments").onSnapshot(
      (s) => {
        comments = s.docs
          .map((d) => d.data())
          .filter(
            (c) =>
              typeof c.poem === "string" &&
              typeof c.name === "string" &&
              typeof c.text === "string",
          )
          .sort((a, b) => a.at - b.at);
        paintComments();
      },
      () => {
        $("cmsg").textContent = "Comments couldn’t load. Refresh to try again.";
      },
    );
  if (db)
    db.collection("poems").onSnapshot(
      (s) => {
        saved = s.docs
          .map((d) => d.data())
          .filter(
            (p) =>
              typeof p.poet === "string" &&
              typeof p.title === "string" &&
              typeof p.body === "string",
          )
          .sort((a, b) => a.at - b.at);
        render();
      },
      () => {
        $("status").textContent =
          "Saved poems couldn’t load. Refresh to try again.";
      },
    );
})();

// Escape closes the menu
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !$("menu").classList.contains("shown")) return;
  $("menu").classList.remove("shown");
  $("burger").setAttribute("aria-expanded", "false");
  document.activeElement.blur();
});

// Accounts kept in this browser only; this is not real server security
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch (e) {
    return fallback;
  }
}
const accounts = load("accounts", {});
let user = accounts[load("session", "")] || null;
function keep() {
  const email = Object.keys(accounts).find((k) => accounts[k] === user);
  try {
    localStorage.setItem("accounts", JSON.stringify(accounts));
    localStorage.setItem("session", JSON.stringify(email || ""));
  } catch (e) {}
}
function paintUser() {
  $("me").hidden = !user;
  $("join").hidden = $("login").hidden = !!user;
  if (user) $("fp").value = user.name;
}
async function scramble(password, salt) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 },
    key,
    256,
  );
  return [...new Uint8Array(bits)].join(".");
}
const invalid = (ids) => ids.map($).find((f) => !f.checkValidity());
$("join").onclick = () => {
  $("smsg").textContent = "This account stays in this browser only. Please don’t reuse an important password.";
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
  const bad = invalid(["sn", "se", "sp"]);
  if (bad) return bad.reportValidity();
  const name = $("sn").value.trim(),
    email = $("se").value.trim().toLowerCase();
  if (!name) return ($("smsg").textContent = "Please enter a pen name.");
  if (accounts[email]) return ($("smsg").textContent = "That email already has an account here. Sign in instead.");
  try {
    const salt = String(Math.random());
    user = accounts[email] = { name, salt, hash: await scramble($("sp").value, salt) };
  } catch (e) {
    return ($("smsg").textContent = "Accounts can’t be created in this view.");
  }
  keep();
  paintUser();
  $("signup").close();
};
$("lgo").onclick = async () => {
  const bad = invalid(["le", "lp"]);
  if (bad) return bad.reportValidity();
  const account = accounts[$("le").value.trim().toLowerCase()];
  let ok = false;
  try {
    ok = !!account && (await scramble($("lp").value, account.salt)) === account.hash;
  } catch (e) {}
  if (!ok) return ($("lmsg").textContent = "That email and password don’t match an account in this browser.");
  user = account;
  keep();
  paintUser();
  $("signin").close();
};
$("out").onclick = () => {
  user = null;
  keep();
  $("fp").value = "";
  paintUser();
  $("profile").close();
};
paintUser();

// Profile: the poems shelved under your pen name
function works() {
  const name = $("pn").value.trim().toLowerCase();
  const mine = group().flatMap(([poet, poems]) =>
    poet.toLowerCase() === name
      ? poems.map((p, i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "saved";
          b.textContent = p.title;
          b.onclick = () => {
            $("profile").close();
            openBook(poet, poems, i);
          };
          return b;
        })
      : [],
  );
  const note = document.createElement("p");
  note.textContent = mine.length
      ? `Poems on the shelf: ${mine.length}`
      : "No poems yet. Add one from the menu.";
  $("plist").replaceChildren(note, ...mine);
}
$("me").onclick = () => {
  $("pn").value = user.name;
  works();
  $("profile").showModal();
};
$("pclose").onclick = () => $("profile").close();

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
    at = (i, k) => (((i * 37 + k * 19) % 101) / 101), // steady "random"
    leaf = (x, y, a, c) =>
      `<path d="M0 0Q10 -9 26 0Q10 7 0 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(${a})"/>`,
    stalk = (x, t) =>
      `<path d="M${x} 150Q${x - 8} ${(t + 150) / 2} ${x} ${t}" stroke="#6f9468" stroke-width="2.5" fill="none"/>` +
      leaf(x - 3, 126, -145, "#8FAE8B") + leaf(x - 2, 112, -35, "#7c9d78");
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
  el.innerHTML = g + `<path d="M0 140Q${w / 4} 130 ${w / 2} 140T${w} 140V230H0Z" fill="#4F7A5A"/>`;
}

// Desktop vines: a climbing rose draped from each top corner
function roseVine() {
  const leaf = (x, y, a, k = 1) =>
      `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0Q12 -14 32 0Q12 14 0 0Z" fill="${a % 2 ? "#8FAE8B" : "#6f9468"}"/><path d="M2 0H25" stroke="#dfeccd" stroke-width="1" opacity=".5"/></g>`,
    rose = (x, y, r, c, d) =>
      `<g transform="translate(${x} ${y}) scale(${r / 20})">` +
      [0, 72, 144, 216, 288]
        .map((a) => `<circle cy="-11" r="11" fill="${c}" transform="rotate(${a})"/>`)
        .join("") +
      `<circle r="12" fill="${d}"/><path d="M-6 1C-6 -8 8 -8 7 1C6 8 -3 7 -2 1C-1 -3 4 -2 3 1" stroke="#fbf3e2" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`,
    line = (d, n) =>
      `<path d="${d}" stroke="#7a6048" stroke-width="${n}" fill="none" stroke-linecap="round"/>`;
  return (
    line("M-5 8C50 4 70 42 118 34S178 14 205 30", 4) +
    line("M8 0C2 60 52 82 30 135S8 198 34 232", 3.5) +
    line("M62 28C74 62 56 82 76 112", 2) +
    line("M205 30q18 12 6 24t-14 2M34 232q14 14 -2 22t-12 -6M76 112q10 12 -2 18", 1.5) +
    [[30, 10, -45], [72, 28, 75], [92, 37, -61], [140, 29, 49], [164, 21, -33],
     [13, 46, 161], [30, 72, 11], [42, 103, 155], [32, 134, 7], [18, 164, 139],
     [16, 195, 21], [26, 220, 121], [65, 60, 147], [68, 93, 27]]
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