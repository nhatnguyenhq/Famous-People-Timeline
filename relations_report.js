/**
 * relations_report.js — Baseline & quality report for data_v7.js relations
 *
 * Usage:
 *   node relations_report.js
 */
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, 'data_v7.js');
const MANUAL_PATH = path.join(__dirname, 'relations_manual.js');

const src = fs.readFileSync(DATA_PATH, 'utf8');
const fn = new Function(
  src.replace('const THEMES_DEF =', 'var THEMES_DEF =').replace('const RAW_DATA =', 'var RAW_DATA =') +
  '; return { RAW_DATA };'
);
const { RAW_DATA: data } = fn();
const manual = fs.existsSync(MANUAL_PATH) ? require(MANUAL_PATH) : {};

const byTitle = new Map(data.map(p => [p.title, p]));
const N = data.length;

let totalEdges = 0;
let mutual = 0;
let crossTag = 0;
let farEraNoMention = 0;
let dangling = 0;
let selfRel = 0;
let dup = 0;
const lenHist = {};
const inDeg = new Map();
const perTag = {};

for (const p of data) {
  const rels = p.relations || [];
  lenHist[rels.length] = (lenHist[rels.length] || 0) + 1;
  if (new Set(rels).size !== rels.length) dup++;

  const t = p.primary_tag;
  perTag[t] = perTag[t] || { n: 0, edges: 0, mutual: 0, cross: 0 };
  perTag[t].n++;

  for (const r of rels) {
    totalEdges++;
    perTag[t].edges++;
    if (r === p.title) selfRel++;
    const o = byTitle.get(r);
    if (!o) { dangling++; continue; }

    inDeg.set(r, (inDeg.get(r) || 0) + 1);
    if ((o.relations || []).includes(p.title)) { mutual++; perTag[t].mutual++; }
    if (o.primary_tag !== p.primary_tag) { crossTag++; perTag[t].cross++; }

    if (Math.abs(o.born - p.born) > 100) {
      const pDesc = (p.desc || '').toLowerCase();
      const oDesc = (o.desc || '').toLowerCase();
      const mentioned = pDesc.includes(o.title.toLowerCase()) || oDesc.includes(p.title.toLowerCase());
      if (!mentioned) farEraNoMention++;
    }
  }
}

const orphans = data.filter(p => !inDeg.has(p.title)).length;
const topHubs = [...inDeg.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);

const goldenPairs = [
  ['Karl Marx', 'Friedrich Engels'],
  ['Socrates', 'Plato'],
  ['Lý Bạch', 'Đỗ Phủ'],
  ['Vladimir Lenin', 'Joseph Stalin'],
  ['Évariste Galois', 'Joseph-Louis Lagrange'],
  ['Nguyễn Cơ Thạch', 'Phạm Bình Minh'],
  ['Hồ Chí Minh', 'Võ Nguyên Giáp'],
  ['Albert Einstein', 'Niels Bohr']
];

const goldenResults = goldenPairs.map(([a, b]) => {
  const pa = byTitle.get(a);
  const pb = byTitle.get(b);
  const aHasB = pa ? (pa.relations || []).includes(b) : false;
  const bHasA = pb ? (pb.relations || []).includes(a) : false;
  return { pair: `${a} <-> ${b}`, aHasB, bHasA, pass: aHasB || bHasA };
});

console.log('=== RELATIONS REPORT ===');
console.log(`People: ${N} | Manual entries: ${Object.keys(manual).length} | Total edges: ${totalEdges}`);
console.log(`Length histogram: ${JSON.stringify(lenHist)}`);
console.log(`Integrity: dangling=${dangling}, self=${selfRel}, dup=${dup}`);
console.log(`Mutual: ${mutual}/${totalEdges} (${(100 * mutual / totalEdges).toFixed(1)}%)`);
console.log(`Orphans (in-degree=0): ${orphans} (${(100 * orphans / N).toFixed(1)}%)`);
console.log(`Cross primary_tag: ${crossTag}/${totalEdges} (${(100 * crossTag / totalEdges).toFixed(1)}%)`);
console.log(`Era gap >100y (no mention): ${farEraNoMention}/${totalEdges} (${(100 * farEraNoMention / totalEdges).toFixed(1)}%)`);
console.log(`Top 15 hubs: ${topHubs.map(([t, c]) => `${t}(${c})`).join(', ')}`);
console.log('\nGolden Pairs:');
goldenResults.forEach(g => console.log(`  [${g.pass ? 'PASS' : 'FAIL'}] ${g.pair} (A->B: ${g.aHasB}, B->A: ${g.bHasA})`));
