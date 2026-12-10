(() => {
  "use strict";
  const DATA = window.SIRAH_DATA || [];
  const app = document.getElementById("app");
  const LEGS = [
    { name: "Makkah Mukarramah", note: "Before Nubuwat to the pledges at Aqabah", from: 1, to: 11 },
    { name: "The Hijrah", note: "Leaving Makkah for Madinah", from: 12, to: 12 },
    { name: "Madinah Munawwarah", note: "Badr to the journey to the Aakhirat", from: 13, to: 27 },
  ];
  const ROUND = { quiz: 15, cards: 20, order: 5 };

  /* ---------- storage ---------- */
  const KEY = "sirah.v1";
  let S = { items: {}, typing: false, range: null };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const mark = (id, ok) => { S.items[id] = ok ? 1 : 0; save(); };
  const state = (id) => S.items[id]; // 1 learned, 0 missed, undefined unseen

  /* ---------- helpers ---------- */
  const ICONS = {
    back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    notes: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    cards: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    mcq: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    fill: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    match: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    order: '<path d="M10 12h11"/><path d="M10 18h11"/><path d="M10 6h11"/><path d="M4 10h2"/><path d="M4 6h1v4"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
    who: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    dates: '<path d="M8 2v4"/><path d="M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/>',
    review: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    mix: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
  };
  const icon = (name) => {
    const s = document.createElement("span");
    s.className = "ico";
    s.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
    return s;
  };

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "style") e.style.cssText = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false) continue;
      e.append(k.nodeType ? k : document.createTextNode(String(k)));
    }
    return e;
  }

  const HON = { RA: "radhiyallahu anhu", AS: "alayhis salaam" };
  // Text with the book's honorific markers turned into quiet marks.
  function rich(str) {
    const f = document.createDocumentFragment();
    for (const part of String(str).split(/(\((?:RA|AS)\)|ﷺ)/)) {
      if (!part) continue;
      if (part === "ﷺ") f.append(h("span", { class: "saw", title: "sallallahu alayhi wasallam" }, "ﷺ"));
      else if (/^\((RA|AS)\)$/.test(part)) f.append(h("abbr", { class: "hon", title: HON[part.slice(1, 3)] }, part.slice(1, 3)));
      else f.append(part);
    }
    return f;
  }

  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const plain = (s) => String(s).replace(/\((RA|AS)\)|ﷺ/g, "").replace(/\s+/g, " ").trim();
  const norm = (s) => plain(s).toLowerCase()
    .replace(/\bhadhrat\b|\bsayyiduna\b/g, "")
    .replace(/(\d)(st|nd|rd|th)\b/g, "$1")
    .replace(/[^a-z0-9]/g, "")
    .replace(/(.)\1+/g, "$1");
  function lev(a, b) {
    const d = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const t = d[j];
        d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = t;
      }
    }
    return d[b.length];
  }
  function closeEnough(typed, answer) {
    const a = norm(typed), b = norm(answer);
    if (!a) return false;
    if (a === b) return true;
    if (/\d/.test(b)) return false; // numbers and dates must be exact
    return lev(a, b) <= (b.length >= 9 ? 2 : b.length >= 5 ? 1 : 0);
  }
  const fmt = (n) => n.toLocaleString("en-US");

  /* ---------- items ---------- */
  const chapter = (id) => DATA.find((c) => c.id === id);
  const inRange = (from, to) => DATA.filter((c) => c.id >= from && c.id <= to);

  function itemsOf(c, type) {
    if (type === "cards") return c.cards.map((x, i) => ({ id: `${c.id}.c.${i}`, type: "card", ch: c, ...x }));
    if (type === "mcq") return c.mcq.map((x, i) => ({ id: `${c.id}.m.${i}`, type: "mcq", ch: c, ...x }));
    if (type === "fill") return c.fill.map((x, i) => ({ id: `${c.id}.f.${i}`, type: "fill", ch: c, ...x }));
    if (type === "who") return c.people.length < 4 ? [] : c.people.map((x, i) => ({ id: `${c.id}.w.${i}`, type: "who", ch: c, ...x }));
    if (type === "match") return c.match.map((x, i) => ({ id: `${c.id}.x.${i}`, type: "match", ch: c, ...x }));
    if (type === "order") return orderRounds(c);
    return [];
  }
  function orderRounds(c) {
    const t = c.timeline;
    if (t.length < 3) return [];
    const n = Math.ceil(t.length / 6), size = Math.ceil(t.length / n), out = [];
    for (let i = 0; i < n; i++) {
      const events = t.slice(i * size, (i + 1) * size);
      if (events.length >= 3) out.push({ id: `${c.id}.o.${i}`, type: "order", ch: c, events, part: n > 1 ? `part ${i + 1} of ${n}` : "" });
    }
    return out;
  }
  const CORE = ["cards", "mcq", "fill"];
  function progress(chs) {
    let total = 0, learned = 0, missed = 0;
    for (const c of chs) for (const t of CORE) for (const it of itemsOf(c, t)) {
      total++;
      if (state(it.id) === 1) learned++;
      else if (state(it.id) === 0) missed++;
    }
    return { total, learned, missed, frac: total ? learned / total : 0 };
  }
  const count = (list) => list.filter((it) => state(it.id) === 1).length;
  // Missed first, then unseen, then learned.
  function pick(list, n) {
    const rank = (it) => (state(it.id) === 0 ? 0 : state(it.id) === undefined ? 1 : 2);
    const sorted = shuffle(list).sort((a, b) => rank(a) - rank(b));
    return shuffle(sorted.slice(0, n));
  }

  /* ---------- shell ---------- */
  let onKey = null;
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (onKey) onKey(e);
  });
  const go = (hash) => { location.hash = hash; };

  function page(cls, ...kids) {
    onKey = null;
    app.className = cls;
    app.replaceChildren(...kids.flat());
    window.scrollTo(0, 0);
  }
  function topbar(backHash, label, right) {
    return h("header", { class: "top" },
      h("a", { class: "back", href: backHash }, icon("back"), h("span", {}, label)),
      right || null);
  }
  function stop(frac, n) {
    const done = frac >= 1;
    return h("span", { class: "stop" + (done ? " done" : frac > 0 ? " part" : ""), style: `--f:${Math.round(frac * 360)}deg` },
      done ? icon("check") : n != null ? h("span", { class: "stop-n" }, n) : null);
  }

  /* ---------- home ---------- */
  function home() {
    const all = progress(DATA);
    const totalQ = DATA.reduce((n, c) => n + c.mcq.length + c.fill.length, 0);
    const totalC = DATA.reduce((n, c) => n + c.cards.length, 0);
    const [rf, rt] = S.range || [1, DATA.length ? DATA[DATA.length - 1].id : 1];

    const route = h("div", { class: "route", role: "img", "aria-label": `${Math.round(all.frac * 100)} percent learned` },
      h("div", { class: "route-line" },
        DATA.map((c) => {
          const p = progress([c]);
          return h("a", { class: "route-stop", href: `#/c/${c.id}`, title: `${c.id}. ${c.title}` }, stop(p.frac));
        })),
      h("div", { class: "route-legs" }, LEGS.map((l) =>
        h("span", { style: `flex:${l.to - l.from + 1} 0 auto` }, l.from === l.to ? "Hijrah" : l.name.split(" ")[0]))));

    const sel = (val, onchange) => h("select", { onchange: (e) => onchange(+e.target.value) },
      DATA.map((c) => h("option", { value: c.id, selected: c.id === val }, `${c.id}. ${c.title}`)));
    const setRange = (a, b) => { S.range = a <= b ? [a, b] : [b, a]; save(); home(); };
    const r = `${rf}-${rt}`;
    const scope = inRange(rf, rt);
    const missed = progress(DATA).missed;

    const practice = h("aside", { class: "panel" },
      h("h2", {}, "Practise several chapters"),
      h("div", { class: "range" },
        h("label", {}, h("span", {}, "From"), sel(rf, (v) => setRange(v, rt))),
        h("label", {}, h("span", {}, "To"), sel(rt, (v) => setRange(rf, v)))),
      h("div", { class: "rows" },
        row("mix", "Mixed quiz", `${ROUND.quiz} questions`, `#/r/${r}/quiz`),
        row("cards", "Flashcards", `${ROUND.cards} cards`, `#/r/${r}/cards`),
        row("order", "Dates in order", `${scope.reduce((n, c) => n + c.timeline.length, 0)} events`, `#/r/${r}/order`)),
      h("h2", {}, "Whole book"),
      h("div", { class: "rows" },
        row("review", "Go over missed", missed ? `${missed} to fix` : "None missed", missed ? "#/review" : null),
        row("dates", "All dates", "Timeline", "#/timeline")));

    const trail = h("section", { class: "trail" }, LEGS.map((leg) => [
      h("div", { class: "leg" }, h("h2", {}, leg.name), h("p", {}, leg.note)),
      h("ol", { class: "stops" }, inRange(leg.from, leg.to).map((c) => {
        const p = progress([c]);
        return h("li", {}, h("a", { class: "chap", href: `#/c/${c.id}` },
          stop(p.frac, c.id),
          h("span", { class: "chap-title" }, rich(c.title)),
          h("span", { class: "meta" }, p.learned ? `${Math.round(p.frac * 100)}%` : `${p.total} facts`),
          icon("chevron")));
      })),
    ]));

    page("home",
      h("header", { class: "brand" }, h("span", { class: "word" }, "Seeratul Mujtabaa"), h("span", { class: "meta" }, "Study guide")),
      h("section", { class: "hero" },
        h("div", { class: "hero-text" },
          h("h1", {}, "Every date, name and event in Seeratul Mujtabaa"),
          h("p", {}, `${DATA.length} chapters, ${fmt(totalC)} flashcards and ${fmt(totalQ)} questions. Pick a chapter on the route, or practise several at once`)),
        h("div", { class: "learned" },
          h("div", { class: "learned-head" },
            h("span", { class: "figure" }, `${Math.round(all.frac * 100)}%`),
            h("span", { class: "meta" }, `${fmt(all.learned)} of ${fmt(all.total)} facts learned`)),
          route)),
      h("div", { class: "cols" }, trail, practice),
      h("footer", { class: "foot" },
        h("p", {}, "Questions are drawn from Seeratul Mujtabaa (Jamiatul Ulama KZN Ta’limi Board, 2021). If anything here differs from the book, the book is right."),
        h("p", {}, rich("ﷺ sallallahu alayhi wasallam · (RA) radhiyallahu anhu, anha or anhum · (AS) alayhis salaam"))));
  }
  function row(ic, name, meta, href) {
    return h(href ? "a" : "div", { class: "row" + (href ? "" : " off"), href },
      icon(ic), h("span", { class: "row-name" }, name), h("span", { class: "meta" }, meta), href ? icon("chevron") : null);
  }

  /* ---------- chapter ---------- */
  function chapterPage(c) {
    const p = progress([c]);
    const mode = (ic, key, name, desc) => {
      const list = itemsOf(c, key);
      if (!list.length) return null;
      return h("a", { class: "mode", href: `#/c/${c.id}/${key}` },
        icon(ic),
        h("span", { class: "mode-text" }, h("span", { class: "row-name" }, name), h("span", { class: "mode-desc" }, desc)),
        h("span", { class: "meta" }, `${count(list)} / ${list.length}`),
        icon("chevron"));
    };
    const nPoints = c.notes.reduce((n, s) => n + s.points.length, 0);
    page("chapter",
      topbar("#/", "All chapters"),
      h("div", { class: "chap-head" },
        stop(p.frac, c.id),
        h("div", {}, h("h1", {}, rich(c.title)), h("p", { class: "meta" }, `${p.learned} of ${p.total} facts learned`))),
      h("h2", { class: "label" }, "Read"),
      h("div", { class: "modes" },
        h("a", { class: "mode", href: `#/c/${c.id}/notes` }, icon("notes"),
          h("span", { class: "mode-text" }, h("span", { class: "row-name" }, "Study notes"), h("span", { class: "mode-desc" }, "The chapter boiled down to its facts")),
          h("span", { class: "meta" }, `${nPoints} points`), icon("chevron")),
        c.people.length ? h("a", { class: "mode", href: `#/c/${c.id}/people` }, icon("people"),
          h("span", { class: "mode-text" }, h("span", { class: "row-name" }, "People"), h("span", { class: "mode-desc" }, "Everyone named in the chapter")),
          h("span", { class: "meta" }, `${c.people.length}`), icon("chevron")) : null),
      h("h2", { class: "label" }, "Practise"),
      h("div", { class: "modes" },
        mode("cards", "cards", "Flashcards", "Flip, then mark yourself"),
        mode("mcq", "mcq", "Multiple choice", "Four options, one right"),
        mode("fill", "fill", "Fill in the blank", "Word bank or typing"),
        mode("match", "match", "Matching", "Pair the two columns"),
        mode("order", "order", "Put in order", "Earliest to latest"),
        mode("who", "who", "Who is it", "Name the person from the description")),
      nextPrev(c));
  }
  function nextPrev(c) {
    const prev = chapter(c.id - 1), next = chapter(c.id + 1);
    return h("nav", { class: "nextprev" },
      prev ? h("a", { href: `#/c/${prev.id}` }, icon("back"), h("span", {}, `${prev.id}. `, rich(prev.title))) : h("span"),
      next ? h("a", { class: "nx", href: `#/c/${next.id}` }, h("span", {}, `${next.id}. `, rich(next.title)), icon("chevron")) : null);
  }

  function notesPage(c) {
    page("read",
      topbar(`#/c/${c.id}`, `Chapter ${c.id}`),
      h("h1", {}, rich(c.title)),
      c.notes.map((s) => h("section", { class: "note" },
        h("h2", {}, rich(s.heading)),
        h("ul", {}, s.points.map((pt) => h("li", {}, rich(pt)))))),
      c.timeline.length ? h("section", { class: "note" },
        h("h2", {}, "In order"),
        timelineList(c.timeline)) : null,
      h("div", { class: "actions" }, h("a", { class: "btn primary", href: `#/c/${c.id}/cards` }, "Start flashcards")));
  }
  const timelineList = (t) => h("ol", { class: "tl" }, t.map((e) =>
    h("li", {}, h("span", { class: "tl-when" }, e.when || ""), h("span", { class: "tl-what" }, rich(e.what)))));

  function peoplePage(c) {
    const list = h("div", { class: "plist" });
    const draw = (q) => {
      const k = q.toLowerCase();
      const found = c.people.filter((p) => (p.name + " " + p.who).toLowerCase().includes(k));
      list.replaceChildren(...(found.length ? found.map((p) =>
        h("div", { class: "person" }, h("h3", {}, rich(p.name)), h("p", {}, rich(p.who)))) : [h("p", { class: "meta" }, "No one by that name in this chapter")]));
    };
    draw("");
    page("read",
      topbar(`#/c/${c.id}`, `Chapter ${c.id}`),
      h("h1", {}, "People in ", rich(c.title)),
      h("input", { class: "input", type: "search", placeholder: "Search", "aria-label": "Search people", oninput: (e) => draw(e.target.value) }),
      list);
  }

  function timelinePage() {
    page("read",
      topbar("#/", "All chapters"),
      h("h1", {}, "All dates"),
      h("p", { class: "lede" }, "Every dated event the book gives, in chapter order"),
      DATA.map((c) => {
        const dated = c.timeline.filter((e) => e.when);
        return dated.length ? h("section", { class: "note" },
          h("h2", {}, h("a", { href: `#/c/${c.id}` }, `${c.id}. `, rich(c.title))),
          timelineList(dated)) : null;
      }));
  }

  /* ---------- sessions ---------- */
  function session({ title, back, items, again }) {
    if (!items.length) {
      return page("run", topbar(back, "Back"), h("div", { class: "empty" }, h("h1", {}, "Nothing here yet"), h("p", {}, "There is nothing to practise in this mode")));
    }
    let queue = items.slice(), i = 0, right = 0;
    const total = items.length, missed = [], results = new Array(total).fill(null);
    const firstTry = new Set();

    function draw() {
      const it = queue[i];
      const isFirst = !firstTry.has(it.id);
      let answered = false;
      const stage = h("div", { class: "stage" });
      const ctx = {
        answered(ok) {
          if (answered) return;
          answered = true;
          if (isFirst) {
            firstTry.add(it.id);
            mark(it.id, ok);
            results[items.indexOf(it)] = ok;
            if (ok) right++; else missed.push(it);
            drawDots();
          }
          if (!ok && it.type === "card") queue.push(it); // missed cards come round again
        },
        next() { i++; i < queue.length ? draw() : finish(); },
      };
      const dots = h("div", { class: "dots" });
      function drawDots() {
        const cur = items.indexOf(it);
        dots.replaceChildren(...(total <= 30
          ? results.map((r, k) => h("i", { class: r === true ? "ok" : r === false ? "no" : k === cur ? "cur" : "" }))
          : [h("b", { style: `transform:scaleX(${firstTry.size / total})` })]));
        dots.classList.toggle("bar", total > 30);
      }
      drawDots();
      page("run",
        topbar(back, title, h("span", { class: "meta" }, `${Math.min(firstTry.size + (isFirst ? 1 : 0), total)} / ${total}`)),
        dots,
        it.ch ? h("p", { class: "from meta" }, `Chapter ${it.ch.id} · `, rich(it.ch.title)) : null,
        stage);
      RENDER[it.type](it, stage, ctx);
    }

    function finish() {
      const summary = (it) => {
        if (it.type === "card") return [it.q, it.a];
        if (it.type === "mcq") return [it.q, it.choices[it.answer]];
        if (it.type === "fill") return [it.text.replace("___", "_____"), it.answer];
        if (it.type === "who") return [it.who, it.name];
        if (it.type === "match") return [it.title, "Try this set again"];
        return ["Put in order" + (it.part ? `, ${it.part}` : ""), "Try this one again"];
      };
      page("run done",
        topbar(back, title),
        h("div", { class: "score" },
          h("span", { class: "figure" }, `${right} / ${total}`),
          h("p", {}, right === total ? "All correct on the first try" : `${total - right} to go over again`)),
        h("div", { class: "actions" },
          missed.length ? h("button", { class: "btn primary", onclick: () => session({ title, back, items: shuffle(missed), again }) }, "Retry missed") : null,
          again ? h("button", { class: "btn" + (missed.length ? "" : " primary"), onclick: again }, "Next round") : null,
          h("a", { class: "btn", href: back }, "Done")),
        missed.length ? h("section", { class: "note" }, h("h2", {}, "Missed"),
          h("ul", { class: "missed" }, missed.map((it) => {
            const [q, a] = summary(it);
            return h("li", {}, h("span", {}, rich(q)), h("strong", {}, rich(a)));
          }))) : null);
    }
    draw();
  }

  const nextBtn = (ctx, stage, label) => {
    const b = h("button", { class: "btn primary next", onclick: ctx.next }, label || "Next");
    stage.append(h("div", { class: "actions" }, b));
    onKey = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ctx.next(); } };
    b.focus({ preventScroll: true });
  };
  const feedback = (ok, text) => h("p", { class: "fb " + (ok ? "ok" : "no") }, icon(ok ? "check" : "x"), h("span", {}, text));

  function choiceQuestion(stage, ctx, prompt, options, correct, why) {
    const btns = options.map((o, k) => h("button", { class: "choice", onclick: () => choose(k) },
      h("kbd", {}, k + 1), h("span", {}, rich(o))));
    const out = h("div", { class: "after" });
    stage.append(...[].concat(prompt), h("div", { class: "choices" }, btns), out);
    function choose(k) {
      if (btns[0].disabled) return;
      const ok = options[k] === correct;
      btns.forEach((b, j) => {
        b.disabled = true;
        if (options[j] === correct) b.classList.add("ok");
        else if (j === k) b.classList.add("no");
      });
      ctx.answered(ok);
      out.append(feedback(ok, ok ? "Correct" : "Not quite"), why ? h("p", { class: "why" }, rich(why)) : null);
      nextBtn(ctx, stage);
    }
    onKey = (e) => { const k = +e.key - 1; if (k >= 0 && k < btns.length) choose(k); };
  }

  const RENDER = {
    card(it, stage, ctx) {
      const card = h("button", { class: "flash", "aria-label": "Flip card" },
        h("span", { class: "flash-side" }, "Question"),
        h("span", { class: "flash-q" }, rich(it.q)),
        h("span", { class: "flash-hint" }, "Tap to see the answer"));
      const acts = h("div", { class: "actions" });
      const flip = () => {
        if (card.classList.contains("flipped")) return;
        card.classList.add("flipped");
        card.replaceChildren(
          h("span", { class: "flash-side" }, "Answer"),
          h("span", { class: "flash-q small" }, rich(it.q)),
          h("span", { class: "flash-a" }, rich(it.a)));
        const grade = (ok) => { ctx.answered(ok); ctx.next(); };
        acts.replaceChildren(
          h("button", { class: "btn", onclick: () => grade(false) }, h("kbd", {}, "1"), "Again"),
          h("button", { class: "btn primary", onclick: () => grade(true) }, h("kbd", {}, "2"), "Got it"));
        onKey = (e) => {
          if (e.key === "1" || e.key === "ArrowLeft") grade(false);
          if (e.key === "2" || e.key === "ArrowRight" || e.key === "Enter") grade(true);
        };
      };
      card.addEventListener("click", flip);
      stage.append(card, acts);
      onKey = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } };
    },

    mcq(it, stage, ctx) {
      const correct = it.choices[it.answer];
      choiceQuestion(stage, ctx, h("h1", { class: "q" }, rich(it.q)), shuffle(it.choices), correct, it.why);
    },

    who(it, stage, ctx) {
      const bare = plain(it.name).replace(/^Hadhrat\s+/, "");
      const clue = it.who.split(bare).join("this person");
      const others = shuffle(it.ch.people.filter((p) => p.name !== it.name)).slice(0, 3).map((p) => p.name);
      choiceQuestion(stage, ctx,
        [h("p", { class: "kicker" }, "Who is it"), h("h1", { class: "q" }, rich(clue))],
        shuffle([it.name, ...others]), it.name);
    },

    fill(it, stage, ctx) {
      const [before, after] = it.text.split("___");
      const blank = h("span", { class: "blank" }, " ");
      const body = h("div", {});
      stage.append(
        h("p", { class: "kicker" }, "Fill in the blank"),
        h("h1", { class: "q" }, rich(before), blank, rich(after)), body);
      const done = (ok, given) => {
        blank.textContent = "";
        blank.append(rich(it.answer));
        blank.classList.add(ok ? "ok" : "no");
        ctx.answered(ok);
        body.replaceChildren(feedback(ok, ok ? "Correct" : given ? `You answered “${given}”` : "Not quite"));
        nextBtn(ctx, stage);
      };
      const toggle = h("button", { class: "link", onclick: () => { S.typing = !S.typing; save(); build(); } });
      function build() {
        toggle.textContent = S.typing ? "Use the word bank" : "Type the answer instead";
        if (S.typing) {
          const input = h("input", { class: "input", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Your answer" });
          const check = () => { if (input.value.trim()) done(closeEnough(input.value, it.answer), input.value.trim()); };
          body.replaceChildren(h("div", { class: "typed" }, input, h("button", { class: "btn primary", onclick: check }, "Check")), toggle);
          onKey = (e) => { if (e.key === "Enter") check(); };
          input.focus({ preventScroll: true });
        } else {
          const opts = bank(it);
          const btns = opts.map((o, k) => h("button", { class: "chip", onclick: () => done(norm(o) === norm(it.answer), norm(o) === norm(it.answer) ? "" : plain(o)) }, h("kbd", {}, k + 1), h("span", {}, rich(o))));
          body.replaceChildren(h("div", { class: "bank" }, btns), toggle);
          onKey = (e) => { const k = +e.key - 1; if (k >= 0 && k < btns.length) btns[k].click(); };
        }
      }
      build();
    },

    match(it, stage, ctx) {
      let pickL = null, pickR = null, mistakes = 0, left = it.pairs.length;
      const mk = (text, side, idx) => {
        const b = h("button", { class: "tile" }, h("span", {}, rich(text)));
        b.addEventListener("click", () => {
          if (b.classList.contains("done")) return;
          const cur = side === "L" ? pickL : pickR;
          if (cur) cur.b.classList.remove("sel");
          const me = cur && cur.b === b ? null : { b, idx };
          if (me) b.classList.add("sel");
          if (side === "L") pickL = me; else pickR = me;
          if (pickL && pickR) settle();
        });
        return b;
      };
      const status = h("p", { class: "meta status" }, `${left} pairs left`);
      function settle() {
        const a = pickL, b = pickR;
        pickL = pickR = null;
        a.b.classList.remove("sel"); b.b.classList.remove("sel");
        if (a.idx === b.idx) {
          a.b.classList.add("done"); b.b.classList.add("done");
          left--;
          status.textContent = left ? `${left} pairs left` : mistakes ? `Done, with ${mistakes} wrong ${mistakes === 1 ? "try" : "tries"}` : "Done, no mistakes";
          if (!left) { ctx.answered(mistakes === 0); nextBtn(ctx, stage); }
        } else {
          mistakes++;
          for (const t of [a.b, b.b]) { t.classList.add("bad"); setTimeout(() => t.classList.remove("bad"), 400); }
        }
      }
      const L = shuffle(it.pairs.map((p, idx) => mk(p[0], "L", idx)));
      const R = shuffle(it.pairs.map((p, idx) => mk(p[1], "R", idx)));
      stage.append(
        h("p", { class: "kicker" }, "Match the pairs"),
        h("h1", { class: "q" }, rich(it.title)),
        h("div", { class: "board" }, h("div", { class: "col" }, L), h("div", { class: "col" }, R)),
        status);
    },

    order(it, stage, ctx) {
      let nextIdx = 0, mistakes = 0;
      const placed = h("ol", { class: "tl placed" });
      const pool = h("div", { class: "pool" });
      const status = h("p", { class: "meta status" }, "Tap what happened first");
      shuffle(it.events.map((e, idx) => ({ e, idx }))).forEach(({ e, idx }) => {
        const b = h("button", { class: "tile" }, h("span", {}, rich(e.what)));
        b.addEventListener("click", () => {
          if (idx !== nextIdx) {
            mistakes++;
            b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 400);
            return;
          }
          b.remove();
          placed.append(h("li", {}, h("span", { class: "tl-when" }, e.when || ""), h("span", { class: "tl-what" }, rich(e.what))));
          nextIdx++;
          if (nextIdx === it.events.length) {
            status.textContent = mistakes ? `Done, with ${mistakes} wrong ${mistakes === 1 ? "tap" : "taps"}` : "Done, no mistakes";
            ctx.answered(mistakes === 0);
            nextBtn(ctx, stage);
          } else status.textContent = "Tap what happened next";
        });
        pool.append(b);
      });
      stage.append(
        h("p", { class: "kicker" }, "Put in order", it.part ? `, ${it.part}` : ""),
        h("h1", { class: "q" }, "Earliest to latest"),
        placed, pool, status);
    },
  };

  // Word bank: the answer plus five answers of the same kind from elsewhere in the book.
  function bank(it) {
    const seen = new Set([norm(it.answer)]), out = [];
    const take = (list) => {
      for (const f of shuffle(list)) {
        if (out.length >= 5) return;
        const k = norm(f.answer);
        if (!k || seen.has(k)) continue;
        seen.add(k); out.push(f.answer);
      }
    };
    const same = (f) => f.kind === it.kind;
    take(it.ch.fill.filter(same));
    take(DATA.flatMap((c) => c.fill).filter(same));
    take(DATA.flatMap((c) => c.fill));
    return shuffle([it.answer, ...out]);
  }

  /* ---------- routes ---------- */
  const NAMES = { cards: "Flashcards", mcq: "Multiple choice", fill: "Fill in the blank", match: "Matching", order: "Put in order", who: "Who is it" };
  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (!DATA.length) return page("run", h("div", { class: "empty" }, h("h1", {}, "No chapters loaded")));
    if (parts[0] === "c") {
      const c = chapter(+parts[1]);
      if (!c) return go("#/");
      const m = parts[2];
      if (!m) return chapterPage(c);
      if (m === "notes") return notesPage(c);
      if (m === "people") return peoplePage(c);
      if (NAMES[m]) {
        const all = itemsOf(c, m);
        const size = m === "cards" ? ROUND.cards : m === "match" || m === "order" ? all.length : ROUND.quiz;
        const start = () => session({
          title: NAMES[m], back: `#/c/${c.id}`, items: pick(all, size),
          again: all.length > size || m === "cards" ? start : null,
        });
        return start();
      }
    }
    if (parts[0] === "r") {
      const [a, b] = (parts[1] || "").split("-").map(Number);
      const chs = inRange(a || 1, b || 99), m = parts[2];
      const label = a === b ? `Chapter ${a}` : `Chapters ${a} to ${b}`;
      const pools = {
        quiz: () => pick(chs.flatMap((c) => [...itemsOf(c, "mcq"), ...itemsOf(c, "fill"), ...itemsOf(c, "who")]), ROUND.quiz),
        cards: () => pick(chs.flatMap((c) => itemsOf(c, "cards")), ROUND.cards),
        order: () => pick(chs.flatMap((c) => itemsOf(c, "order")), ROUND.order),
      };
      if (pools[m]) {
        const start = () => session({ title: label, back: "#/", items: pools[m](), again: start });
        return start();
      }
    }
    if (parts[0] === "review") {
      const pool = DATA.flatMap((c) => [...CORE, "who"].flatMap((t) => itemsOf(c, t))).filter((it) => state(it.id) === 0);
      const start = () => {
        const left = pool.filter((it) => state(it.id) === 0);
        session({ title: "Missed", back: "#/", items: shuffle(left).slice(0, ROUND.cards), again: left.length > ROUND.cards ? start : null });
      };
      return start();
    }
    if (parts[0] === "timeline") return timelinePage();
    home();
  }
  window.addEventListener("hashchange", route);
  route();
})();
