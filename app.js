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
  let S = { items: {}, mem: {}, typing: false, range: null };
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
    learn: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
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
    .replace(/([a-z])\1+/g, "$1");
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
    app.replaceChildren(...kids.flat().filter(Boolean));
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

  /* ---------- memory: learn, then review at growing gaps ----------
     S.mem[cardId] is either { g } while being learned (g = steps passed)
     or { b, due } once learned (b = how many spaced reviews it has survived). */
  const HOUR = 36e5, DAY = 24 * HOUR;
  const GAPS = [4 * HOUR, 12 * HOUR, DAY, 6 * DAY, 12 * DAY, 48 * DAY, 96 * DAY, 180 * DAY];
  const STEPS = 4, LONG = 3, NEW_FACTS = 5, REVIEW_SIZE = 20;
  const stageOf = (id) => {
    const m = S.mem[id];
    return !m ? "fresh" : m.due == null ? "learning" : m.b >= LONG ? "long" : "short";
  };
  const isDue = (id) => { const m = S.mem[id]; return !!m && m.due != null && m.due <= Date.now(); };
  const cardsOf = (chs) => chs.flatMap((c) => itemsOf(c, "cards"));
  function memory(chs) {
    const r = { long: 0, short: 0, learning: 0, fresh: 0, due: 0, next: null, total: 0 };
    for (const it of cardsOf(chs)) {
      r.total++; r[stageOf(it.id)]++;
      const m = S.mem[it.id];
      if (!m || m.due == null) continue;
      if (isDue(it.id)) r.due++;
      else if (r.next == null || m.due < r.next) r.next = m.due;
    }
    return r;
  }
  function until(ts) {
    const min = Math.max(1, Math.ceil((ts - Date.now()) / 6e4));
    const say = (n, u) => `${n} ${u}${n === 1 ? "" : "s"}`;
    if (min < 60) return say(min, "minute");
    if (min < 48 * 60) return say(Math.round(min / 60), "hour");
    return say(Math.round(min / 1440), "day");
  }

  const words = (a) => String(a).replace(/\s*\((RA|AS)\)/g, "").replace(/\s+ﷺ/g, " ﷺ").split(/[ \n]+/)
    .map((w) => w.replace(/^[“”".,;:!?()]+|[“”".,;:!?()]+$/g, "")).filter(Boolean);
  const kindOf = (q) => {
    q = q.toLowerCase();
    if (/\bhow (many|much|long|old|far|big|tall)\b|\bwhat age\b/.test(q)) return "number";
    if (/\bwhen\b|\b(which|what) (year|month|day|date|time)\b/.test(q)) return "time";
    if (/\bwhere\b|\b(which|what) (place|city|town|valley|well|mountain)\b/.test(q)) return "place";
    if (/\bwhy\b/.test(q)) return "why";
    if (/\bwho(m|se)?\b/.test(q)) return "who";
    return "what";
  };
  // What an answer looks like, so wrong options can share its shape.
  function shape(a) {
    const t = plain(a);
    if (/^[“"‘]/.test(t) && /[”"’][.!]?$/.test(t)) return "quote";
    if (digits(t) && t.length < 28) return "number";
    if (/^(because|so that|out of|for fear)\b/i.test(t)) return "reason";
    if (/^(to|that|he|she|they|it|his|her|their|by|in|at|on|from)\b/i.test(t)) return t.split(" ")[0].toLowerCase();
    if (/\((RA|AS)\)|\b(bin|ibn|bint|abu|umm?e?)\b|^hadhrat/i.test(a) && t.length < 45) return "name";
    if (/^(the )?[A-Z‘’][^ ]*( [A-Z‘’][^ ]*)*\.?$/.test(t) && t.split(" ").length <= 4) return "name";
    return "phrase";
  }
  const DULL = new Set("what which who whom whose when where why how many much long did does was were is are the of to in on at for and with by from his her their him he she they that this rasulullah hadhrat allah ta ala after before".split(" "));
  const content = (q) => new Set(plain(q).toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !DULL.has(w)));
  let profiles = null;
  const profile = () => profiles || (profiles = cardsOf(DATA).map((o) => ({
    o, a: norm(o.a), kind: kindOf(o.q), shape: shape(o.a), num: parseInt(digits(o.a), 10), terms: content(o.q), unit: content(o.a),
  })));
  const overlap = (x, y) => { let n = 0; for (const w of x) if (y.has(w)) n++; return n; };
  // Wrong options that look like the right one: same sort of question and answer, similar length, near in the book.
  function lookalikes(it, n, key) {
    const all = profile(), me = all.find((x) => x.o.id === it.id), len = it[key].length;
    const seen = new Set([norm(it[key])]);
    return all.filter((x) => x !== me && x.a && !x.a.includes(me.a) && !me.a.includes(x.a)).map((x) => {
      let cost = (x.kind === me.kind ? 0 : 50) + (x.shape === me.shape ? 0 : 40) + Math.random() * 10 +
        Math.min(Math.abs(x.o.ch.id - it.ch.id), 6) * 2 + (Math.abs(x.o[key].length - len) / Math.max(len, 12)) * 25 -
        Math.min(overlap(x.terms, me.terms), 3) * 9;
      if (me.shape === "number" && x.shape === "number") {
        cost += Math.min(Math.abs(Math.log((x.num + 1) / (me.num + 1))), 5) * 8;
        cost += me.unit.size || x.unit.size ? (overlap(me.unit, x.unit) ? -10 : 12) : 0;
      }
      return [cost, x.o];
    }).sort((p, q) => p[0] - q[0]).map(([, o]) => o)
      .filter((o) => { const k = norm(o[key]); if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, n);
  }
  // The same fact as a hand-written multiple choice question, when the chapter has one.
  function writtenFor(it) {
    const mine = norm(it.a), terms = content(it.q), kind = kindOf(it.q);
    let best = null, top = 0.6;
    for (const m of it.ch.mcq) {
      const right = norm(m.choices[m.answer]);
      if (!right || !(right === mine || right.includes(mine) || mine.includes(right)) || kindOf(m.q) !== kind) continue;
      const t = content(m.q), score = (2 * overlap(t, terms)) / (t.size + terms.size || 1);
      if (score >= top) { top = score; best = m; }
    }
    return best;
  }

  // Number words and digits count as the same answer: "seventy" = "70".
  const UNITS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function digits(s) {
    const out = [];
    let cur = null, sum = 0;
    const flush = () => { if (cur != null) out.push(sum + cur); cur = null; sum = 0; };
    for (const t of plain(s).toLowerCase().replace(/(\d)[ ,](?=\d{3}\b)/g, "$1").split(/[^a-z0-9]+/)) {
      if (!t) continue;
      const u = UNITS.indexOf(t), d = TENS.indexOf(t);
      if (/^\d+(st|nd|rd|th)?$/.test(t)) { flush(); cur = parseInt(t, 10); }
      else if (u >= 0) cur = (cur || 0) + u;
      else if (d > 1) cur = (cur || 0) + d * 10;
      else if (t === "hundred") cur = (cur || 1) * 100;
      else if (t === "thousand") { sum += (cur || 1) * 1000; cur = 0; }
      else if (t === "and" && cur != null) continue;
      else flush();
    }
    flush();
    return out.join(",");
  }
  function typedRight(typed, it) {
    if (closeEnough(typed, it.a)) return true;
    const want = digits(it.a);
    return !!want && kindOf(it.q) === "number" && digits(typed) === want;
  }

  // Easy tests first, recall from nothing last.
  function testFor(it, level) {
    const n = words(it.a).length;
    if (level === 0) return "pick";
    if (level === 1) return n >= 5 ? "reverse" : "pick";
    if (level === 2) return n === 1 ? "type" : n <= 12 ? "build" : "reverse";
    return n <= 3 ? "type" : n <= 12 ? "build" : "pick";
  }
  const TESTS = {
    pick(it, stage, ctx) {
      const m = writtenFor(it);
      if (m) return choiceQuestion(stage, ctx, h("h1", { class: "q" }, rich(m.q)), shuffle(m.choices), m.choices[m.answer]);
      choiceQuestion(stage, ctx, h("h1", { class: "q" }, rich(it.q)),
        shuffle([it.a, ...lookalikes(it, 3, "a").map((o) => o.a)]), it.a);
    },
    reverse(it, stage, ctx) {
      choiceQuestion(stage, ctx, [h("p", { class: "kicker" }, "Which question does this answer"), h("h1", { class: "q" }, rich(it.a))],
        shuffle([it.q, ...lookalikes(it, 3, "q").map((o) => o.q)]), it.q);
    },
    build(it, stage, ctx) {
      const want = words(it.a), placed = [];
      const have = new Set(want.map(norm));
      const extra = [];
      for (const o of lookalikes(it, 12, "a")) for (const w of shuffle(words(o.a))) {
        if (extra.length < 3 && norm(w).length > 2 && !have.has(norm(w))) { have.add(norm(w)); extra.push(w); break; }
      }
      const line = h("div", { class: "line", "aria-label": "Your answer" });
      const pool = h("div", { class: "words" });
      const check = h("button", { class: "btn primary", disabled: true, onclick: () => submit() }, "Check");
      const body = h("div", {}, line, pool, h("div", { class: "actions" }, check));
      for (const w of shuffle([...want, ...extra])) {
        const b = h("button", { class: "word-tile" }, rich(w));
        b.addEventListener("click", () => {
          const at = placed.findIndex((x) => x.b === b);
          if (at >= 0) { placed.splice(at, 1); pool.append(b); } else { placed.push({ b, w }); line.append(b); }
          check.disabled = !placed.length;
        });
        pool.append(b);
      }
      function submit() {
        if (!placed.length) return;
        const got = placed.map((x) => norm(x.w)), need = want.map(norm);
        // A list like "Abu Bakr and Bilal" is right in either order.
        const list = /\band\b|[,;]/.test(it.a);
        const ok = got.join(" ") === need.join(" ") || (list && got.sort().join(" ") === need.sort().join(" "));
        ctx.answered(ok);
        body.replaceChildren(feedback(ok, ok ? "Correct" : "Not quite"), h("p", { class: "reveal" }, rich(it.a)));
        nextBtn(ctx, body);
      }
      onKey = (e) => { if (e.key === "Enter" && !e.target.closest(".word-tile, .btn")) submit(); };
      stage.append(h("p", { class: "kicker" }, "Tap the words to build the answer"), h("h1", { class: "q" }, rich(it.q)), body);
    },
    type(it, stage, ctx) {
      const input = h("input", { class: "input", type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", "aria-label": "Your answer" });
      const body = h("div", {});
      const submit = (skip) => {
        const given = input.value.trim();
        if (!given && !skip) return;
        const ok = !skip && typedRight(given, it);
        ctx.answered(ok);
        body.replaceChildren(feedback(ok, ok ? "Correct" : skip ? "Here it is" : `You answered “${given}”`), h("p", { class: "reveal" }, rich(it.a)));
        nextBtn(ctx, body);
        if (!ok && !skip) body.append(h("button", { class: "link", onclick: () => { ctx.answered(true); ctx.next(); } }, "I only spelled it differently"));
      };
      body.append(h("div", { class: "typed" }, input, h("button", { class: "btn primary", onclick: () => submit(false) }, "Check")),
        h("button", { class: "link", onclick: () => submit(true) }, "I don’t know"));
      onKey = (e) => { if (e.key === "Enter" && e.target === input) { e.preventDefault(); submit(false); } };
      stage.append(h("p", { class: "kicker" }, "Type the answer"), h("h1", { class: "q" }, rich(it.q)), body);
      input.focus({ preventScroll: true });
    },
  };
  const steps = (n) => h("span", { class: "steps", role: "img", "aria-label": `${n} of ${STEPS} steps` },
    Array.from({ length: STEPS }, (_, k) => h("i", { class: k < n ? "ok" : "" })));
  const note = (title, back, head, text) => page("run", topbar(back, title),
    h("div", { class: "empty" }, h("h1", {}, head), h("p", {}, text), h("div", { class: "actions" }, h("a", { class: "btn", href: back }, "Done"))));

  // Meet five new facts, then pass four harder and harder tests on each, mixed together.
  function learn(chs, back, title) {
    const open = cardsOf(chs).filter((it) => ["fresh", "learning"].includes(stageOf(it.id)));
    if (!open.length) return note(title, back, "Nothing new left here", "Every fact is learned. Come back when reviews are due");
    const batch = [...open.filter((it) => S.mem[it.id]), ...open.filter((it) => !S.mem[it.id])].slice(0, NEW_FACTS)
      .map((it) => ({ it, g: (S.mem[it.id] || {}).g || 0, met: !!S.mem[it.id], last: -1 }));
    let turn = 0;
    const left = () => batch.filter((x) => x.g < STEPS);
    function frame(x, kicker) {
      const stage = h("div", { class: "stage" });
      const got = batch.reduce((n, y) => n + y.g, 0);
      page("run",
        topbar(back, title, h("span", { class: "meta" }, `${batch.length - left().length} of ${batch.length} learned`)),
        h("div", { class: "dots" }, Array.from({ length: batch.length * STEPS }, (_, k) => h("i", { class: k < got ? "ok" : "" }))),
        h("p", { class: "from meta" }, kicker || steps(x.g), h("span", {}, `Chapter ${x.it.ch.id} · `, rich(x.it.ch.title))), stage);
      return stage;
    }
    function step() {
      const live = left();
      if (!live.length) return finish();
      const met = live.filter((x) => x.met);
      const unmet = live.find((x) => !x.met);
      // Never the same fact twice in a row while there is another to show.
      const rested = met.filter((x) => turn - x.last > 1).sort((a, b) => a.last - b.last);
      if (unmet && (met.length < 3 || !rested.length)) return meet(unmet);
      test(rested[0] || met[0]);
    }
    function meet(x) {
      const stage = frame(x, h("span", { class: "tagline" }, "New"));
      stage.append(h("div", { class: "flash flipped" },
        h("span", { class: "flash-side" }, "Learn this"),
        h("span", { class: "flash-q small" }, rich(x.it.q)),
        h("span", { class: "flash-a" }, rich(x.it.a))));
      nextBtn({ next: () => { x.met = true; x.last = turn++; S.mem[x.it.id] = { g: 0 }; save(); step(); } }, stage, "Test me");
    }
    function test(x) {
      let result = false;
      TESTS[testFor(x.it, x.g)](x.it, frame(x), {
        answered(ok) { result = ok; },
        next() {
          x.g = result ? x.g + 1 : Math.max(0, x.g - 1);
          x.last = turn++;
          if (x.g >= STEPS) { S.mem[x.it.id] = { b: 0, due: Date.now() + GAPS[0] }; mark(x.it.id, true); }
          else { S.mem[x.it.id] = { g: x.g }; save(); }
          step();
        },
      });
    }
    function finish() {
      keepStorage();
      page("run done", topbar(back, title),
        h("div", { class: "score" }, h("span", { class: "figure" }, `${batch.length} learned`),
          h("p", {}, `In short-term memory now. Review them in ${until(Date.now() + GAPS[0])} to make them stick`)),
        h("div", { class: "actions" },
          h("button", { class: "btn primary", onclick: () => learn(chs, back, title) }, "Learn more"),
          h("a", { class: "btn", href: back }, "Done")),
        factList("Learned this round", batch.map((x) => x.it)));
    }
    step();
  }
  const factList = (head, list) => list.length ? h("section", { class: "note" }, h("h2", {}, head),
    h("ul", { class: "missed" }, list.map((it) => h("li", {}, h("span", {}, rich(it.q)), h("strong", {}, rich(it.a)))))) : null;

  // Only facts whose gap has run out. Right: the gap grows. Wrong: back to the shortest gap, and retested now.
  function recall(chs, back, title) {
    const due = cardsOf(chs).filter((it) => isDue(it.id)).sort((a, b) => S.mem[a.id].due - S.mem[b.id].due);
    if (!due.length) {
      const m = memory(chs);
      return note(title, back, "Nothing due yet", m.next ? `Next review in ${until(m.next)}. Waiting is what moves facts into long-term memory` : "Learn some facts first, and they will come back here when it is time");
    }
    const items = due.slice(0, REVIEW_SIZE);
    const queue = items.map((it) => ({ it, retry: false }));
    const results = new Map(), up = [], slipped = [];
    let i = 0;
    function step() {
      if (i >= queue.length) return finish();
      const { it, retry } = queue[i];
      const m = S.mem[it.id], was = stageOf(it.id);
      let result = false;
      const stage = h("div", { class: "stage" });
      page("run", topbar(back, title, h("span", { class: "meta" }, `${Math.min(results.size + (retry ? 0 : 1), items.length)} / ${items.length}`)),
        h("div", { class: "dots" }, items.map((x) => h("i", { class: results.has(x.id) ? (results.get(x.id) ? "ok" : "no") : x === it ? "cur" : "" }))),
        h("p", { class: "from meta" }, h("span", { class: "tagline" }, retry ? "Once more" : was === "long" ? "Long-term" : "Short-term"),
          h("span", {}, `Chapter ${it.ch.id} · `, rich(it.ch.title))), stage);
      TESTS[testFor(it, retry ? 2 : 3)](it, stage, {
        answered(ok) { result = ok; },
        next() {
          if (!retry) {
            results.set(it.id, result);
            const b = result ? Math.min(m.b + 1, GAPS.length - 1) : 0;
            S.mem[it.id] = { b, due: Date.now() + GAPS[b] };
            mark(it.id, result);
            if (was !== "long" && stageOf(it.id) === "long") up.push(it);
            if (!result) slipped.push(it);
          }
          if (!result) queue.push({ it, retry: true });
          i++; step();
        },
      });
    }
    function finish() {
      const right = items.length - slipped.length, more = memory(chs).due;
      page("run done", topbar(back, title),
        h("div", { class: "score" }, h("span", { class: "figure" }, `${right} / ${items.length}`),
          h("p", {}, up.length ? `${up.length} moved into long-term memory` : slipped.length ? `${slipped.length} slipped and will come back in ${until(Date.now() + GAPS[0])}` : "All remembered. They will come back after a longer gap")),
        h("div", { class: "actions" },
          more ? h("button", { class: "btn primary", onclick: () => recall(chs, back, title) }, `Review ${more} more`) : null,
          h("a", { class: "btn", href: back }, "Done")),
        factList("Now in long-term memory", up), factList("Slipped", slipped));
    }
    step();
  }

  const STAGES = [["long", "Long-term"], ["short", "Short-term"], ["learning", "Learning"], ["fresh", "Not started"]];
  function memoryPanel(chs, base) {
    const m = memory(chs);
    const canLearn = m.fresh + m.learning > 0;
    const review = m.due ? h("a", { class: "btn primary", href: `${base}/recall` }, `Review ${fmt(m.due)} due`) : null;
    const fresh = canLearn ? h("a", { class: "btn" + (m.due ? "" : " primary"), href: `${base}/learn` }, m.learning ? "Keep learning" : "Learn new facts") : null;
    return h("section", { class: "memory" },
      h("div", { class: "mem-head" }, h("h2", {}, "Memory"),
        h("span", { class: "meta" }, m.due ? "Review first, then learn more" : m.next ? `Next review in ${until(m.next)}` : "Learn a few, then come back to review")),
      h("div", { class: "mem-bar", "aria-hidden": "true" }, STAGES.map(([k]) => m[k] ? h("i", { class: k, style: `flex:${m[k]} 0 ${k === "fresh" ? 0 : 4}px` }) : null)),
      h("dl", { class: "mem-key" }, STAGES.map(([k, name]) => h("div", {}, h("dt", {}, h("i", { class: k }), name), h("dd", {}, fmt(m[k]))))),
      h("div", { class: "actions" }, review, fresh));
  }

  /* ---------- people and places test ---------- */
  const NAMES_BANK = (window.SIRAH_NAMES || []).map((x) => ({ ...x, type: "name", ch: chapter(x.c) })).filter((x) => x.ch);
  const ABOUT = { p: "People", l: "Places", both: "Both" };
  const LENGTHS = [10, 20, 40, 0]; // 0 = every question that fits
  const ALL_IDS = DATA.map((c) => c.id);
  function testPrefs() {
    const t = S.test || {};
    return {
      about: ABOUT[t.about] ? t.about : "both",
      chs: Array.isArray(t.chs) ? t.chs.filter((id) => ALL_IDS.includes(id)) : ALL_IDS.slice(),
      n: LENGTHS.includes(t.n) ? t.n : 20,
      opts: t.opts === 3 ? 3 : 4,
      end: !!t.end,
    };
  }
  const testPool = (t) => NAMES_BANK.filter((x) => (t.about === "both" || x.t === t.about) && t.chs.includes(x.c));
  function testItems(t) {
    const pool = testPool(t), n = t.n || pool.length;
    let items;
    if (t.about === "both" && t.n) {
      // There are far more people than places, so hold a fair share for places.
      const l = pool.filter((x) => x.t === "l"), p = pool.filter((x) => x.t === "p");
      const places = Math.min(l.length, Math.max(Math.floor(n / 2), n - p.length));
      items = shuffle([...pick(l, places), ...pick(p, n - places)]);
    } else items = pick(pool, n);
    return items.map((x) => ({ ...x, options: shuffle([x.a, ...shuffle(x.d).slice(0, t.opts - 1)]) }));
  }
  function testPage() {
    const t = testPrefs();
    const set = (k, v) => { t[k] = v; S.test = t; save(); refresh(); };
    const redraw = [];
    const refresh = () => redraw.forEach((f) => f());
    const choose = (name, key, options) => {
      const btns = options.map(([v, label]) => [v, h("button", { class: "seg-btn", type: "button", onclick: () => set(key, v) }, label)]);
      redraw.push(() => btns.forEach(([v, b]) => b.setAttribute("aria-pressed", String(t[key] === v))));
      return h("div", { class: "set", role: "group", "aria-label": name }, h("h2", {}, name), h("div", { class: "seg" }, btns.map(([, b]) => b)));
    };
    const quick = (label, ids) => h("button", { class: "link", type: "button", onclick: () => set("chs", ids) }, label);
    const leg = (l) => ALL_IDS.filter((id) => id >= l.from && id <= l.to);
    const boxes = DATA.map((c) => {
      const b = h("button", { class: "tick", type: "button", role: "checkbox", onclick: () =>
        set("chs", t.chs.includes(c.id) ? t.chs.filter((id) => id !== c.id) : [...t.chs, c.id].sort((a, z) => a - z)) },
        h("span", { class: "tick-box" }, icon("check")), h("span", {}, `${c.id}. `, rich(c.title)));
      redraw.push(() => b.setAttribute("aria-checked", String(t.chs.includes(c.id))));
      return b;
    });
    const chosen = h("span", { class: "meta" }), start = h("button", { class: "btn primary", onclick: () => go("#/test/go") }), fits = h("span", { class: "meta", role: "status" });
    redraw.push(() => {
      const have = testPool(t).length, n = t.n ? Math.min(t.n, have) : have;
      chosen.textContent = t.chs.length === ALL_IDS.length ? "All 27" : `${t.chs.length} chosen`;
      start.disabled = !have;
      start.textContent = have ? `Start ${fmt(n)} ${n === 1 ? "question" : "questions"}` : "Start";
      fits.textContent = !t.chs.length ? "Pick at least one chapter" : !have ? "These chapters have no questions like that" : t.n > have ? `Only ${have} fit these choices` : `${fmt(have)} to draw from`;
    });
    page("read setup",
      topbar("#/", "All chapters"),
      h("h1", {}, "People and places test"),
      h("p", { class: "lede" }, "Multiple choice on who did what, and where it happened"),
      choose("Ask about", "about", Object.entries(ABOUT)),
      choose("Questions", "n", LENGTHS.map((n) => [n, n || "All"])),
      choose("Options for each question", "opts", [[3, "3"], [4, "4"]]),
      choose("Show answers", "end", [[false, "After each question"], [true, "At the end"]]),
      h("div", { class: "set", role: "group", "aria-label": "Chapters" },
        h("div", { class: "mem-head" }, h("h2", {}, "Chapters"), chosen),
        h("div", { class: "quick" }, quick("All", ALL_IDS.slice()), quick("Makkah", leg(LEGS[0])), quick("Hijrah", leg(LEGS[1])), quick("Madinah", leg(LEGS[2])), quick("Clear", [])),
        h("div", { class: "ticks" }, boxes)),
      h("div", { class: "startbar" }, start, fits));
    refresh();
  }
  function runTest() {
    const t = testPrefs(), items = testItems(t);
    if (!items.length) return testPage();
    if (t.end) return exam(items);
    session({ title: "People and places", back: "#/test", items, again: runTest });
  }
  const namePrompt = (it) => [h("p", { class: "kicker" }, it.k || (it.t === "p" ? "People" : "Places")), h("h1", { class: "q" }, rich(it.q))];

  // Answers stay hidden until he hands it in, and he can go back and change them.
  function exam(items) {
    const given = new Array(items.length).fill(null);
    let i = 0;
    const back = "#/test", title = "People and places";
    function draw() {
      const it = items[i], lastOne = i === items.length - 1;
      const btns = it.options.map((o, k) => h("button", { class: "choice", "aria-pressed": "false", onclick: () => { given[i] = o; paint(); } }, h("kbd", {}, k + 1), h("span", {}, rich(o))));
      const next = h("button", { class: "btn primary", onclick: () => (lastOne ? handIn() : move(1)) });
      const left = h("p", { class: "meta status", role: "status" });
      const dots = h("div", { class: "dots" + (items.length > 30 ? " bar" : "") });
      const paint = () => {
        btns.forEach((b, k) => { const on = it.options[k] === given[i]; b.classList.toggle("chosen", on); b.setAttribute("aria-pressed", String(on)); });
        next.textContent = lastOne ? "Hand in" : given[i] == null ? "Skip" : "Next";
        const blank = given.filter((g) => g == null).length;
        left.textContent = lastOne && blank ? `${blank} still blank` : "";
        dots.replaceChildren(...(items.length > 30 ? [h("b", { style: `transform:scaleX(${(items.length - blank) / items.length})` })]
          : given.map((g, k) => h("i", { class: k === i ? "cur" : g != null ? "ok" : "" }))));
      };
      page("run", topbar(back, title, h("span", { class: "meta" }, `${i + 1} / ${items.length}`)), dots,
        h("p", { class: "from meta" }, h("span", {}, `Chapter ${it.ch.id} · `, rich(it.ch.title))),
        h("div", { class: "stage" }, namePrompt(it), h("div", { class: "choices" }, btns),
          h("div", { class: "actions" }, i ? h("button", { class: "btn", onclick: () => move(-1) }, "Previous") : null, next), left));
      paint();
      onKey = (e) => {
        const k = +e.key - 1;
        if (k >= 0 && k < btns.length) btns[k].click();
        else if (e.key === "ArrowLeft" && i) move(-1);
        else if (e.key === "ArrowRight" && !lastOne) move(1);
        else if (e.key === "Enter" && !e.target.closest("button, a")) next.click();
      };
    }
    const move = (d) => { i += d; draw(); };
    function handIn() {
      const ok = items.map((it, k) => given[k] === it.a);
      items.forEach((it, k) => mark(it.id, ok[k]));
      const right = ok.filter(Boolean).length, missed = items.filter((_, k) => !ok[k]);
      const part = (k) => { const l = items.map((it, j) => [it, ok[j]]).filter(([it]) => it.t === k); return l.length ? `${ABOUT[k]} ${l.filter(([, g]) => g).length} / ${l.length}` : ""; };
      page("run done", topbar(back, title),
        h("div", { class: "score" }, h("span", { class: "figure" }, `${Math.round((right / items.length) * 100)}%`),
          h("p", {}, `${right} of ${items.length} right`),
          h("p", { class: "meta" }, [part("p"), part("l")].filter(Boolean).join(" · "))),
        h("div", { class: "actions" },
          missed.length ? h("button", { class: "btn primary", onclick: () => session({ title, back, items: shuffle(missed), again: runTest }) }, "Retry missed") : null,
          h("button", { class: "btn" + (missed.length ? "" : " primary"), onclick: runTest }, "New test"),
          h("a", { class: "btn", href: back }, "Change settings")),
        missed.length ? h("section", { class: "note" }, h("h2", {}, "Missed"),
          h("ul", { class: "missed" }, items.map((it, k) => ok[k] ? null : h("li", {}, h("span", {}, rich(it.q)), h("strong", {}, rich(it.a)),
            h("span", { class: "yours" }, given[k] == null ? "Left blank" : ["You chose ", rich(given[k])]))))) : null);
    }
    draw();
  }

  /* ---------- keeping progress safe ---------- */
  function keepStorage() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch {} }
  function backupPage() {
    const code = btoa(JSON.stringify({ items: S.items, mem: S.mem }));
    const out = h("textarea", { class: "input code", readonly: true, "aria-label": "Your progress code" });
    out.value = code;
    const inp = h("textarea", { class: "input code", "aria-label": "Progress code to restore", placeholder: "Paste a code" });
    const said = h("p", { class: "meta status", role: "status" });
    const copy = h("button", { class: "btn primary", onclick: async () => {
      try { await navigator.clipboard.writeText(code); } catch { out.select(); document.execCommand("copy"); }
      copy.textContent = "Copied";
    } }, "Copy code");
    const ID = /^\d+\.[a-z]\.\d+$/;
    const restore = () => {
      try {
        const d = JSON.parse(atob(inp.value.trim()));
        const items = {}, mem = {};
        for (const [k, v] of Object.entries(d.items)) if (ID.test(k) && (v === 0 || v === 1)) items[k] = v;
        for (const [k, v] of Object.entries(d.mem)) {
          if (!ID.test(k) || !v) continue;
          if (Number.isInteger(v.g) && v.g >= 0 && v.g < STEPS) mem[k] = { g: v.g };
          else if (Number.isInteger(v.b) && v.b >= 0 && v.b < GAPS.length && Number.isFinite(v.due)) mem[k] = { b: v.b, due: v.due };
        }
        S.items = items; S.mem = mem; save(); go("#/");
      } catch { said.textContent = "That code did not work. Copy the whole code and try again"; }
    };
    page("read", topbar("#/", "All chapters"), h("h1", {}, "Back up progress"),
      h("p", { class: "lede" }, "Progress lives in this browser only, and some phones clear it after a week away. Save this code somewhere, like a message to yourself"),
      out, h("div", { class: "actions" }, copy),
      h("section", { class: "note" }, h("h2", {}, "Restore or move to another device"),
        h("p", { class: "lede" }, "This replaces the progress on this device"), inp,
        h("div", { class: "actions" }, h("button", { class: "btn", onclick: restore }, "Restore")), said));
  }

  /* ---------- home ---------- */
  function home() {
    const all = progress(DATA);
    const totalQ = DATA.reduce((n, c) => n + c.mcq.length + c.fill.length, 0);
    const totalC = DATA.reduce((n, c) => n + c.cards.length, 0);
    const [rf, rt] = S.range || [1, DATA.length ? DATA[DATA.length - 1].id : 1];

    const route = h("div", { class: "route", role: "img", "aria-label": `${Math.round(all.frac * 100)} percent answered right` },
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
        row("learn", "Learn and remember", `${NEW_FACTS} at a time`, `#/r/${r}/learn`),
        row("mix", "Mixed quiz", `${ROUND.quiz} questions`, `#/r/${r}/quiz`),
        row("cards", "Flashcards", `${ROUND.cards} cards`, `#/r/${r}/cards`),
        row("order", "Dates in order", `${scope.reduce((n, c) => n + c.timeline.length, 0)} events`, `#/r/${r}/order`)),
      h("h2", {}, "Whole book"),
      h("div", { class: "rows" },
        row("review", "Go over missed", missed ? `${missed} to fix` : "None missed", missed ? "#/review" : null),
        row("dates", "All dates", "Timeline", "#/timeline"),
        row("clock", "Back up progress", "Code", "#/backup")));

    const trail = h("section", { class: "trail" }, LEGS.map((leg) => [
      h("div", { class: "leg" }, h("h2", {}, leg.name), h("p", {}, leg.note)),
      h("ol", { class: "stops" }, inRange(leg.from, leg.to).map((c) => {
        const p = progress([c]);
        return h("li", {}, h("a", { class: "chap", href: `#/c/${c.id}` },
          stop(p.frac, c.id),
          h("span", { class: "chap-title" }, rich(c.title)),
          h("span", { class: "meta" }, p.learned ? `${Math.round(p.frac * 100)}%` : `${p.total} items`),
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
            h("span", { class: "meta" }, `${fmt(all.learned)} of ${fmt(all.total)} answered right`)),
          route)),
      memoryPanel(DATA, "#"),
      h("div", { class: "modes feature" }, testLink("#/test", "Choose the chapters, length and options")),
      h("div", { class: "cols" }, trail, practice),
      h("footer", { class: "foot" },
        h("p", {}, "Questions are drawn from Seeratul Mujtabaa (Jamiatul Ulama KZN Ta’limi Board, 2021). If anything here differs from the book, the book is right."),
        h("p", {}, rich("ﷺ sallallahu alayhi wasallam · (RA) radhiyallahu anhu, anha or anhum · (AS) alayhis salaam"))));
  }
  const testLink = (href, desc) => h("a", { class: "mode", href }, icon("people"),
    h("span", { class: "mode-text" }, h("span", { class: "row-name" }, "People and places test"), h("span", { class: "mode-desc" }, desc)), icon("chevron"));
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
        h("div", {}, h("h1", {}, rich(c.title)), h("p", { class: "meta" }, `${p.learned} of ${p.total} answered right`))),
      memoryPanel([c], `#/c/${c.id}`),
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
        mode("cards", "cards", "Flashcards", "Quick flip through, no schedule"),
        mode("mcq", "mcq", "Multiple choice", "Four options, one right"),
        mode("fill", "fill", "Fill in the blank", "Word bank or typing"),
        mode("match", "match", "Matching", "Pair the two columns"),
        mode("order", "order", "Put in order", "Earliest to latest"),
        mode("who", "who", "Who is it", "Name the person from the description"),
        testLink(`#/test/${c.id}`, "Make a test from this chapter")),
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
        it.ch ? h("p", { class: "from meta" }, h("span", {}, `Chapter ${it.ch.id} · `, rich(it.ch.title))) : null,
        stage);
      RENDER[it.type](it, stage, ctx);
    }

    function finish() {
      const summary = (it) => {
        if (it.type === "card") return [it.q, it.a];
        if (it.type === "mcq") return [it.q, it.choices[it.answer]];
        if (it.type === "fill") return [it.text.replace("___", "_____"), it.answer];
        if (it.type === "who") return [it.who, it.name];
        if (it.type === "name") return [it.q, it.a];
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

    name(it, stage, ctx) {
      choiceQuestion(stage, ctx, namePrompt(it), it.options, it.a, it.why);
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
      if (m === "learn") return learn([c], `#/c/${c.id}`, "Learn");
      if (m === "recall") return recall([c], `#/c/${c.id}`, "Review");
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
      if (m === "learn") return learn(chs, "#/", label);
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
    if (parts[0] === "learn") return learn(DATA, "#/", "Learn");
    if (parts[0] === "recall") return recall(DATA, "#/", "Review");
    if (parts[0] === "backup") return backupPage();
    if (parts[0] === "test") {
      // The test has its own address, so Back and "Change settings" return to the builder.
      if (parts[1] === "go") return runTest();
      if (chapter(+parts[1])) { S.test = { ...testPrefs(), chs: [+parts[1]] }; save(); }
      return testPage();
    }
    if (parts[0] === "timeline") return timelinePage();
    home();
  }
  window.addEventListener("hashchange", route);
  // Reviews come due while the tab sleeps, so refresh the counts on return.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && (app.className === "home" || app.className === "chapter")) {
      const y = window.scrollY; route(); window.scrollTo(0, y);
    }
  });
  route();
})();
