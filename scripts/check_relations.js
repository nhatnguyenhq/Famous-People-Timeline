const fs = require('fs');
const content = fs.readFileSync('data_v7.js', 'utf8');
const mod = content.replace('const THEMES_DEF =', 'var THEMES_DEF=').replace('const RAW_DATA =', 'var RAW_DATA=');
const fn = new Function(mod + '; return { RAW_DATA };');
const { RAW_DATA } = fn();

const checkList = [
  'Milan Kundera', 'Albert Camus', 'Jean-Paul Sartre', 'Haruki Murakami', 'Salman Rushdie', 'Umberto Eco', 'Patrick Modiano', 'Louis-Ferdinand Céline', 'Michel Foucault', 'Jacques Derrida',
  'Millie Bobby Brown', 'Zendaya', 'Timothée Chalamet', 'Taylor Swift', 'Winona Ryder', 'Brendan Fraser', 'Jenna Ortega', 'Billie Eilish', 'Olivia Rodrigo',
  'MrBeast', 'Elon Musk', 's1mple', 'Faker', 'Markiplier', 'Ninja',
  'Logan Paul', 'Jake Paul', 'Anthony Joshua', 'Conor McGregor', 'Floyd Mayweather', 'Tyson Fury',
  'Mạc Ngôn', 'Lỗ Tấn', 'Trương Nghệ Mưu', 'Kim Dung', 'Giả Bình Oa', 'Vương Mông', 'Tào Tuyết Cần', 'Ba Kim', 'Lão Xá'
];

console.log('--- FOUND CANDIDATES IN DB ---');
checkList.forEach(name => {
  const p = RAW_DATA.find(x => x.title === name);
  if (p) console.log('  -', p.title, `(${p.born}-${p.died || 'nay'}, ${p.primary_tag}, ${p.nationality})`);
});

console.log('\n--- ALL CHINESE AUTHORS IN DB ---');
RAW_DATA.filter(x => x.nationality === 'Chinese' && x.primary_tag === 'Literature').forEach(p => {
  console.log('  -', p.title, `(${p.born}-${p.died || 'nay'})`);
});

console.log('\n--- ALL CONTEMPORARY ENTERTAINMENT (born >= 1985) ---');
RAW_DATA.filter(x => (x.primary_tag === 'Entertainment' || x.tags.includes('Entertainment')) && x.born >= 1985).forEach(p => {
  console.log('  -', p.title, `(${p.born}-${p.died || 'nay'}, ${p.nationality})`);
});
