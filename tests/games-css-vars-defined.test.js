// Every CSS colour a game page uses is defined on that page.
// 2026-12-08: Math Dojo bar graphs drew no bars. The bars were coloured with
// var(--cyan-600), which the page never defined, and an undefined variable
// voids the whole gradient, so the bars were there at the right height but
// invisible. Thirteen more were missing. var(--x, fallback) is fine.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const dir = path.join(__dirname, '..', 'games');
const problems = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html'))) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  const used = new Set([...s.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map(m => m[1]));
  const defined = new Set([...s.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
  const missing = [...used].filter(v => !defined.has(v));
  if (missing.length) problems.push(`${f}: ${missing.join(', ')}`);
}
assert.deepStrictEqual(problems, [], 'CSS variables used but never defined:\n  ' + problems.join('\n  '));
console.log('Game pages: every CSS variable used is defined - passed.');
