// Bundles data/chNN.json into data.js and checks every item is well formed.
// Run: node build.mjs
import { buildNames } from "./names.mjs";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const dir = new URL("./data/", import.meta.url);
const files = readdirSync(dir).filter((f) => /^ch\d\d\.json$/.test(f)).sort();
const problems = [];
const chapters = [];

for (const f of files) {
  let c;
  try {
    c = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
  } catch (e) {
    problems.push(`${f}: invalid JSON (${e.message})`);
    continue;
  }
  const bad = (msg) => problems.push(`${f}: ${msg}`);
  for (const k of ["notes", "cards", "mcq", "fill", "match", "timeline", "people"]) {
    if (!Array.isArray(c[k])) { bad(`missing ${k}`); c[k] = []; }
  }
  c.cards = c.cards.filter((x, i) => (x.q && x.a) || bad(`card ${i} incomplete`));
  c.mcq = c.mcq.filter((x, i) => {
    if (!x.q || !Array.isArray(x.choices) || x.choices.length !== 4) return bad(`mcq ${i} needs 4 choices`);
    if (!(x.answer >= 0 && x.answer < 4)) return bad(`mcq ${i} answer out of range`);
    if (new Set(x.choices.map((s) => String(s).trim().toLowerCase())).size !== 4) return bad(`mcq ${i} duplicate choices`);
    return true;
  });
  c.fill = c.fill.filter((x, i) => {
    if (!x.text || !x.answer || x.text.split("___").length !== 2) return bad(`fill ${i} needs exactly one blank`);
    return true;
  });
  c.match = c.match.filter((m, i) => {
    if (!Array.isArray(m.pairs) || m.pairs.length < 3) return bad(`match ${i} too few pairs`);
    const l = new Set(m.pairs.map((p) => p[0])), r = new Set(m.pairs.map((p) => p[1]));
    if (l.size !== m.pairs.length || r.size !== m.pairs.length) return bad(`match ${i} has duplicate items`);
    return true;
  });
  c.timeline = c.timeline.filter((t, i) => t.what || bad(`timeline ${i} empty`));
  c.people = c.people.filter((p, i) => (p.name && p.who) || bad(`person ${i} incomplete`));
  chapters.push(c);
}

chapters.sort((a, b) => a.id - b.id);
const names = buildNames(chapters);
writeFileSync(new URL("./data.js", import.meta.url), "window.SIRAH_DATA = " + JSON.stringify(chapters) + ";\nwindow.SIRAH_NAMES = " + JSON.stringify(names) + ";\n");

const sum = (k) => chapters.reduce((n, c) => n + c[k].length, 0);
console.log(`${chapters.length} chapters: ${sum("cards")} cards, ${sum("mcq")} mcq, ${sum("fill")} fill, ${sum("match")} match sets, ${sum("timeline")} timeline, ${sum("people")} people`);
for (const c of chapters) console.log(`  ${String(c.id).padStart(2)} ${c.title}: ${c.cards.length}/${c.mcq.length}/${c.fill.length}/${c.match.length}/${c.timeline.length}/${c.people.length}`);
console.log(`People and places test: ${names.filter((n) => n.t === "p").length} people, ${names.filter((n) => n.t === "l").length} places`);
if (problems.length) { console.log("\nProblems (items dropped):\n" + problems.join("\n")); }
