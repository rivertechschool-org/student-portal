#!/usr/bin/env node
// Are the Math Dojo skills unique, and do lessons and practice line up?
//
// The lesson and question-generator tables are object literals keyed by skill
// name. A duplicate key is not an error in JavaScript: the LAST one silently
// wins and every earlier definition becomes dead code that still reads as live.
// A fix applied to the wrong copy changes nothing, and the only symptom is
// "I fixed that and it is still wrong".
//
// Deliberately line-based. The first version of this tool tracked brace depth
// to work out which table a key belonged to, and the braces inside template
// literals threw the count off - it reported 103 skills where there are 302,
// and 0 duplicates from a search that was barely looking. Skill keys sit at a
// known indentation and tiers open at a known indentation; that is enough, and
// it cannot be fooled by a `${}` in a lesson's HTML.
//
//   node tools/dojo-skill-audit.js

const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'games', 'math-dojo.html');
const lines = fs.readFileSync(FILE, 'utf8').split('\n');

const lessonsAt = lines.findIndex((l) => /^const lessons\s*=\s*\{/.test(l));
if (lessonsAt === -1) throw new Error('could not find the lessons table');

const defs = new Map();       // "table\0name" -> [{tier, line}]
const subSkills = new Map();  // "tier\0lesson" -> [{name, line}]
let table = null;
let tier = null;
let lesson = null;

for (let i = 0; i < lines.length; i++) {
  const l = lines[i];

  const openTier = l.match(/^ {4}(\d+):\s*\{/);
  if (openTier) {
    tier = Number(openTier[1]);
    table = i > lessonsAt ? 'lessons' : 'generators';
    lesson = null;
    continue;
  }

  const key = l.match(/^ {8}"([^"]+)":\s*(?:\(|async|function)/);
  if (key && tier !== null) {
    lesson = key[1];
    const k = `${table}\u0000${lesson}`;
    if (!defs.has(k)) defs.set(k, []);
    defs.get(k).push({ tier, line: i + 1 });
    continue;
  }

  // Sub-skill names inside a lesson.
  const sub = l.match(/^\s+name:\s*"([^"]+)"/);
  if (sub && lesson && table === 'lessons') {
    const k = `${tier}\u0000${lesson}`;
    if (!subSkills.has(k)) subSkills.set(k, []);
    subSkills.get(k).push({ name: sub[1], line: i + 1 });
  }
}

let problems = 0;
const say = (s) => console.log(s);

say('\nMath Dojo skill audit — games/math-dojo.html\n');

// --- 1. the same key twice in one table+tier: the silent-override case ----
const sameTier = [];
for (const [k, at] of defs) {
  const [tbl, name] = k.split('\u0000');
  const byTier = new Map();
  for (const d of at) {
    if (!byTier.has(d.tier)) byTier.set(d.tier, []);
    byTier.get(d.tier).push(d.line);
  }
  for (const [t, ln] of byTier) {
    if (ln.length > 1) sameTier.push({ tbl, name, tier: t, lines: ln });
  }
}
say(`  Defined twice in the same table and tier (later silently wins): ${sameTier.length}`);
for (const d of sameTier) {
  problems++;
  say(`      [${d.tbl} tier ${d.tier}] ${d.name}`);
  d.lines.forEach((ln, i) =>
    say(`          line ${String(ln).padStart(6)}  ${i === d.lines.length - 1 ? 'WINS' : 'dead code'}`));
}

// --- 2. the same skill in more than one tier of a table -------------------
const crossTier = [];
for (const [k, at] of defs) {
  const [tbl, name] = k.split('\u0000');
  const tiers = [...new Set(at.map((d) => d.tier))];
  if (tiers.length > 1) crossTier.push({ tbl, name, at });
}
say(`\n  Same skill in more than one tier of a table: ${crossTier.length}`);
for (const d of crossTier) {
  problems++;
  say(`      [${d.tbl}] ${d.name}: ` + d.at.map((x) => `tier ${x.tier} (line ${x.line})`).join(', '));
}

// --- 3. a sub-skill name repeated inside one lesson -----------------------
const dupSub = [];
for (const [k, subs] of subSkills) {
  const [t, lessonName] = k.split('\u0000');
  const counts = new Map();
  for (const s of subs) {
    if (!counts.has(s.name)) counts.set(s.name, []);
    counts.get(s.name).push(s.line);
  }
  for (const [n, at] of counts) {
    if (at.length > 1) dupSub.push({ tier: t, lesson: lessonName, name: n, at });
  }
}
say(`\n  Sub-skill name repeated inside one lesson: ${dupSub.length}`);
for (const d of dupSub) {
  problems++;
  say(`      [tier ${d.tier}] ${d.lesson} -> "${d.name}" at ${d.at.join(', ')}`);
}

// --- 4. lesson and practice out of step ----------------------------------
// Not a duplicate, but the same class of problem: a skill that exists in one
// table and not the other is taught with nothing to practice, or practiced
// with nothing teaching it.
const lessonNames = new Set([...defs.keys()].filter((k) => k.startsWith('lessons\u0000')).map((k) => k.split('\u0000')[1]));
const genNames = new Set([...defs.keys()].filter((k) => k.startsWith('generators\u0000')).map((k) => k.split('\u0000')[1]));
const noGen = [...lessonNames].filter((n) => !genNames.has(n)).sort();
const noLesson = [...genNames].filter((n) => !lessonNames.has(n)).sort();

say(`\n  Taught but never practiced (lesson, no generator): ${noGen.length}`);
for (const n of noGen) say(`      ${n}`);
say(`  Practiced but never taught (generator, no lesson): ${noLesson.length}`);
for (const n of noLesson) say(`      ${n}`);

say(`\n  ${defs.size} distinct skills, ${[...defs.values()].reduce((a, b) => a + b.length, 0)} definitions`);
say(`  ${problems} duplication problems\n`);

process.exit(problems === 0 ? 0 : 1);
