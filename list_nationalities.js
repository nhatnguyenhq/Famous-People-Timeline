const fs = require('fs');
const p = 'c:/Users/pedro/.agent/data_v6_4.js';
let content = fs.readFileSync(p, 'utf8');

const start = content.indexOf('const RAW_DATA = [');
const end = content.lastIndexOf('];');
const jsonStr = content.substring(start + 17, end + 1);
let data = eval(jsonStr);

const matchesNat = (nat) => {
  const n = (nat || '').toLowerCase();
  return n.includes('german') || n.includes('italian') || n.includes('spanish') || n.includes('japanese');
};

const figures = data.filter(p => matchesNat(p.nationality));
console.log(`Total matching figures: ${figures.length}`);
figures.forEach(f => {
  console.log(`${f.title} (${f.nationality}) - ${f.primary_tag}`);
});
