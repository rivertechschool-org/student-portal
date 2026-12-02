// Counting pictures: every symbol must draw ONE of the thing counted.
// 🍃 draws two leaves and 👣 two feet, so a child counting what they see
// got marked wrong (reported 2026-12-02: "How many leaves?").
const fs = require('fs');
const assert = require('assert');
const s = fs.readFileSync(require('path').join(__dirname, '..', 'games', 'math-dojo.html'), 'utf8');

// Emoji that picture more than one object.
const MULTI = ['🍃', '🍂', '🌿', '🍒', '👣', '🍇', '🍌', '👥', '🧦', '👟', '👯', '🎎', '👫', '👬', '👭', '🫐', '🌾'];

const pool = s.slice(s.indexOf('"Picture Graphs": () => {'));
const itemPool = pool.slice(pool.indexOf('const itemPool = ['), pool.indexOf('];', pool.indexOf('const itemPool = [')));
const icons = (s.match(/const icons = \{ cubes:[^}]*\}/) || [''])[0];
assert(itemPool.length > 50 && icons.length > 20, 'found both symbol lists');
for (const e of MULTI) {
  assert(!itemPool.includes(e), `Picture Graphs uses ${e}, which pictures more than one`);
  assert(!icons.includes(e), `units measure uses ${e}, which pictures more than one`);
}
console.log('Dojo counting symbols: one thing per emoji - passed.');
