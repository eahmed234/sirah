// Builds the people-and-places question list from the chapters, so wrong options are always
// real people (or real places) of the same sort. Used by build.mjs.
const plain = (s) => String(s).replace(/\((RA|AS)\)|ﷺ/g, "").replace(/\s+/g, " ").trim();
const norm = (s) => plain(s).toLowerCase().replace(/\bhadhrat\b/g, "").replace(/[^a-z0-9]/g, "").replace(/([a-z])\1+/g, "$1");
const DULL = new Set("what which who whom whose when where why how many much long did does was were the and for with from his her him that this they rasulullah hadhrat allah place called after before which went had has have not all one".split(" "));
const terms = (s) => new Set(plain(s).toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !DULL.has(w)));
const shared = (a, b) => [...a].filter((w) => b.has(w)).length;

/* ---------- people ---------- */
const GROUP = /^(only |both |neither |the |three |banu|bani|quraysh|muhaajireen|ansaar|aws$|khazraj|hypocrites|travellers|christian|traders|people|hawaazin|rulers|auliyaa|ulama|ghitfaan|.?aad and|.?adal and|buraaq|rasulullah|shaytaan|malakul|imaam)|,| and | or |tribe/i;
const FEMALE = /\bumme?\b|bint|aaminah|hindah|khadijah|faatimah|zain?ab|zaynab|sumayyah|\basma\b|a.?ishah|safiyyah|halimah|suwaybah|ruqayy|maymunah|shireen|maariyah|salaafah|barakah/i;
const parts = (n) => new Set(plain(n).toLowerCase().replace(/\(.*?\)/g, "").split(/[\s-]+/).map(norm)
  .filter((w) => w && !["bin", "ibn", "ibnul", "bint", "bintu", "al", "e"].includes(w)));
const within = (a, b) => [...a].every((w) => b.has(w));
const samePerson = (a, b) => { const x = parts(a), y = parts(b); return within(x, y) || within(y, x); };
// Looser still, for wrong options: Zubair and Zubayr, or Salmah and Salamah, are one person.
const bones = (n) => new Set([...parts(n)].map((w) => w.replace(/[aeiouyh]/g, "").replace(/(.)\1+/g, "$1") || w));
const mayBeSame = (a, b) => { const x = bones(a), y = bones(b); return within(x, y) || within(y, x); };
const status = (n) => (/\(RA\)/.test(n) ? "RA" : /\(AS\)/.test(n) ? "AS" : "");
const bare = (n) => n.replace(/^Hadhrat\s+/, "").replace(/\s*\((RA|AS)\)/g, "").replace(/\s*\([^)]*\)/g, "").replace(/[.“”"]/g, "").trim();
const full = (p) => (p.st ? `Hadhrat ${p.bare} (${p.st})` : p.bare);

/* ---------- places, grouped so options are the same sort of place ---------- */
const KINDS = {
  mountain: "Safa, Uhud, Saur, Sil‘a, Abu Qubais, Qayqa‘an, Muqanqas, Sinai, Marwah, Hira",
  land: "Yemen, Syria, Persia, Iraq, Rome, Abyssinia, Bahrain, Oman, Yamaamah, Najd, Shaam, Habshah",
  city: "Madinah Munawwarah, Makkah, Taa’if, Busra, Sanaa, Ghazzah, Hims, Nenwaa, Musil, Jeddah, Khaybar, Madyan, Baitul-Lahm, Yasrib, Tabuk, Taabah",
  spot: "Abwaa, Zahraan, Sahba, Safraa, Rawhaa, Barkul-Ghamaad, Shaykhayn, Sarif, Raj‘ee, Tan‘eem, Qanaat, Bi’r Ma’unah, Zaatur Riqaa, Ghadir Ashtaat, Ghameem, Zul-Hulayfah, Hudaybiyyah, Ma‘an, Balqa, Muta, Saniyatul-Wadaa, Raudah-e-Khaakh, Juhfah, Marruz-Zahraan, Nakhlah, Kuda’, Abtah, Harrah, Quba, Sunh, Qarn Al-Sa‘aalib, Ya’jaj, Autaas, ‘Aqabah",
  haj: "Mina, ‘Arafaat, Muzdalifah, ‘Aqabah",
  site: "Hateem, Daarun-Nadwah, Daar-e-Arqam, Shi‘b Abi Taalib, Masjidul-Aqsa, Masjid-e-Nabawi, Jannatul Baqi, K‘abah",
  battle: "Badr, Uhud, Khaybar, Hunayn, Muta, Tabuk, Khandaq",
  market: "Zul-Majaaz, Mina, Madinah, Makkah",
  fort: "Naeem, Qamus, Qullah, S‘ab bin Mu’aaz",
  valley: "Autaas, Hunayn, Ya’jaj, Mina, Seenaa, Abu Taalib",
  cave: "Hira, Saur",
  lake: "Sawah",
  hereafter: "Haud-e-Kauthar",
};
const GAZ = Object.entries(KINDS).flatMap(([kind, l]) => l.split(", ").map((name) => ({ kind, name, key: norm(name) })));
// Two names for one place, or one inside the other: never offered against each other.
const SAME = [["Shaam", "Syria", "Muta", "Balqa", "Ma‘an", "Busra", "Ghazzah"], ["Abyssinia", "Habshah"], ["Madinah Munawwarah", "Madinah", "Yasrib", "Taabah", "Quba", "Harrah", "Sunh"],
  ["Sinai", "Seenaa"], ["Hateem", "K‘abah"], ["Shi‘b Abi Taalib", "Abu Taalib"], ["Mina", "‘Aqabah"], ["Makkah", "Hateem", "Safa", "Abtah"]].map((g) => new Set(g.map(norm)));
const SYN = [["Shaam", "Syria"], ["Abyssinia", "Habshah"], ["Madinah Munawwarah", "Madinah", "Yasrib", "Taabah"], ["Sinai", "Seenaa"]].map((g) => g.map(norm));
const synonyms = (k) => SYN.find((g) => g.includes(k)) || [k];
const clash = (a, b) => a === b || SAME.some((g) => g.has(a) && g.has(b));
const stripPlace = (a) => a.replace(/^(in|at|on|near|to|from|towards)\s+/i, "").replace(/^(a place called|the (market|valley|cave|mountain|city|roof) of|valley of|port of|the|mount|mt\.?)\s+/i, "")
  .replace(/\s+(area|fort|mountain)\b/i, "").replace(/[.’']$/, "").trim();
const ALIAS = { safra: "safra", silas: "sila", medinah: "madinahmunawarah", madinah: "madinahmunawarah", makahmukaramah: "makah", tabuk: "tabuk" };
const findPlace = (a) => { let k = norm(stripPlace(a)); k = ALIAS[k] || k; return GAZ.find((g) => g.key === k); };
function kindFor(q, g) {
  const t = q.toLowerCase();
  const has = (k) => GAZ.some((x) => x.kind === k && x.key === g.key);
  if (/battles? of|shaheed of/.test(t) && has("battle")) return "battle";
  if (/market/.test(t) && has("market")) return "market";
  if (/\bfort\b/.test(t) && has("fort")) return "fort";
  if (/cave of/.test(t)) return "mountain";
  if (/mount(ain)?\b|\bmt\b/.test(t) && has("mountain")) return "mountain";
  if (/valley/.test(t) && has("valley")) return "valley";
  return g.kind;
}

export function buildNames(chapters) {
  const people = chapters.flatMap((c) => c.people.map((p, i) => ({ ...p, c: c.id, i })))
    .filter((p) => !GROUP.test(p.name))
    .map((p) => ({ ...p, bare: bare(p.name), st: status(p.name), fem: FEMALE.test(p.name), terms: terms(p.who) }));
  const known = (name) => people.find((p) => norm(bare(name)) === norm(p.bare)) ||
    people.find((p) => parts(bare(name)).size > 0 && norm(bare(name)).length > 3 && samePerson(bare(name), p.bare));
  const spread = (id, list, n, near) => {
    // Steady order from the question id, near chapters first, so builds do not churn.
    let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 2 ** 32);
    return list.map((x) => [near(x) + rnd() * 6, x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, x]) => x);
  };
  function others(p, c, id, clue, show) {
    const t = terms(clue), q = norm(clue), out = [];
    const pool = people.filter((o) => o.st === p.st && o.fem === p.fem && !mayBeSame(o.bare, p.bare) &&
      !(o.c === c && shared(o.terms, t) >= Math.max(2, t.size * 0.4)) && !q.includes(norm(o.bare)));
    for (const o of spread(id, pool, pool.length, (o) => Math.abs(o.c - c) * 1.5)) {
      if (out.some((x) => mayBeSame(x.bare, o.bare))) continue;
      out.push(o); if (out.length === 8) break;
    }
    return out.map(show);
  }
  const out = [];
  const add = (x) => { if (x.d.length >= 3) out.push(x); };
  const places = (g, q, id, show = (n) => n) => {
    const kind = kindFor(q, g), nq = norm(q);
    const pool = GAZ.filter((o) => !clash(o.key, g.key) && !synonyms(o.key).some((k) => nq.includes(k)));
    const same = pool.filter((o) => o.kind === kind);
    const list = same.length >= 3 ? same : [...same, ...pool.filter((o) => ["spot", "city"].includes(o.kind))];
    const seen = new Set();
    return spread(id, list.filter((o) => !seen.has(synonyms(o.key)[0]) && seen.add(synonyms(o.key)[0])), 8, () => 0).map((o) => show(o.name));
  };

  for (const c of chapters) {
    const id = (k, i) => `${c.id}.${k}.${i}`;
    c.mcq.forEach((m, i) => {
      const a = m.choices[m.answer], d = m.choices.filter((_, k) => k !== m.answer);
      const isPerson = (x) => !GROUP.test(x) && !!known(x);
      if (/\bwho(m|se)?\b|\bwhich (nabi|sahaabi|angel|king)\b|name of the (man|angel|king|slave|priest)/i.test(m.q) && isPerson(a) && d.every((x) => !GROUP.test(x) && /^(Hadhrat |[A-Z‘’])/.test(x) && x.split(" ").length < 7))
        add({ id: id("m", i), t: "p", c: c.id, q: m.q, a, d, why: m.why });
      else if (findPlace(a) && /\bwhere\b|\b(which|what) (place|city|town|valley|mountain|land|cave|market|fort)\b/i.test(m.q))
        add({ id: id("m", i), t: "l", c: c.id, q: m.q, a, d, why: m.why });
    });
    people.filter((p) => p.c === c.id).forEach((p) => {
      if (/^(also|one of)\b/i.test(p.who) || p.terms.size < 2) return;
      const clue = p.who.split(p.bare).join("this person");
      // A clue that still contains the name gives it away.
      if ([...parts(p.bare)].some((w) => w.length > 4 && [...plain(clue).split(/[\s.,;]+/)].some((x) => norm(x) === w))) return;
      add({ id: id("w", p.i), t: "p", c: c.id, k: "Who is this", q: clue, a: full(p), d: others(p, c.id, id("w", p.i), clue, full) });
    });
    c.fill.forEach((f, i) => {
      const q = f.text.replace("___", "_____");
      if (f.kind === "person" && !GROUP.test(f.answer)) {
        const p = known(f.answer);
        if (!p || /\b(bin|ibn|ibnul|bint|abi|abu|umme?|abdul)\s+___/i.test(f.text) || /___\s+(bin|ibn|ibnul|bint)\b/i.test(f.text)) return;
        const short = f.answer.split(" ").length === 1;
        add({ id: id("f", i), t: "p", c: c.id, k: "Who fits the blank", q, a: f.answer, d: [...new Set(others(p, c.id, id("f", i), f.text, (o) => short ? (/^(Abu|Abul|Umme?|Umm-e|Ibn)\b/.test(o.bare) ? o.bare.split(" ").slice(0, 2).join(" ") : o.bare.split(" ")[0]) : o.bare))].filter((x) => norm(x) !== norm(f.answer)) });
      } else if (f.kind === "place") {
        const g = findPlace(f.answer);
        if (g) add({ id: id("f", i), t: "l", c: c.id, k: "Which place fits the blank", q, a: f.answer, d: places(g, f.text, id("f", i)) });
      }
    });
    c.cards.forEach((x, i) => {
      const a = x.a.replace(/\.$/, "");
      if (/^(to |with |by |from |for |on )?who(m|se)?\b/i.test(x.q) && !GROUP.test(a)) {
        const p = people.find((o) => norm(o.bare) === norm(bare(a)));
        if (p) add({ id: id("c", i), t: "p", c: c.id, q: x.q, a: full(p), d: others(p, c.id, id("c", i), x.q, full) });
      } else if (/\bwhere\b|\b(which|what) (place|city|town|valley|mountain|land|cave|market|fort)\b/i.test(x.q) && !/ and /.test(x.q)) {
        const g = findPlace(a);
        if (g) add({ id: id("c", i), t: "l", c: c.id, q: x.q, a: g.name, d: places(g, x.q, id("c", i)) });
      }
    });
    c.match.forEach((m, s) => {
      if (!/^(places?\b|events and places)/i.test(m.title)) return;
      m.pairs.forEach(([place, what], j) => {
        const g = findPlace(place);
        if (g) add({ id: id("l", s * 20 + j), t: "l", c: c.id, k: "Which place is this", q: what, a: g.name, d: places(g, what, id("l", s * 20 + j)) });
      });
    });
  }
  // The same fact often appears as a card, a fill-in and a question: keep the first of each.
  const kept = [];
  for (const x of out) {
    x.n = terms(x.q);
    const twin = kept.some((y) => y.c === x.c && y.t === x.t && (norm(y.a) === norm(x.a) || (x.t === "p" ? samePerson(y.a, x.a) : norm(stripPlace(y.a)) === norm(stripPlace(x.a)))) &&
      shared(x.n, y.n) >= Math.max(1, Math.min(x.n.size, y.n.size) * 0.5));
    if (!twin) kept.push(x);
  }
  for (const x of kept) delete x.n;
  return kept;
}
