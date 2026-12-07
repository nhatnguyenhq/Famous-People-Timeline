const fs = require('fs');

const dataPath = 'c:/Users/pedro/.agent/famous_people_timeline/data_v7.js';
let content = fs.readFileSync(dataPath, 'utf8');

const mod = content
  .replace('const THEMES_DEF =', 'var THEMES_DEF =')
  .replace('const RAW_DATA =', 'var RAW_DATA =');

const fn = new Function(mod + '; return { THEMES_DEF, RAW_DATA };');
const { THEMES_DEF, RAW_DATA } = fn();

const fixes = {
  'Shohei Ohtani': 'Japanese',
  'Tưởng Giới Thạch': 'Chinese',
  'Thái Minh Lượng': 'Taiwanese',
  'Lou Andreas-Salomé': 'German',
  'Novak Djokovic': 'Serbian',
  'Simona Halep': 'Romanian',
  'Petra Kvitova': 'Czech',
  'Kim Clijsters': 'Belgian',
  'Luka Doncic': 'Slovenian',
  's1mple': 'Ukrainian',
  'Margaret Atwood': 'Canadian',
  'Werner Israel': 'Canadian',
  'Nikola Tesla': 'American',
  'Alexius Meinong': 'Austrian',
  'Judit Polgár': 'Hungarian',
  'Ion Antonescu': 'Romanian',
  'Nicolae Ceaușescu': 'Romanian',
  'Mircea Cărtărescu': 'Romanian',
  'Marina Abramovic': 'Serbian',
  'Kazimierz Twardowski': 'Polish',
  'Jan Łukasiewicz': 'Polish',
  'Akiba Rubinstein': 'Polish',
  'Stanisław Leśniewski': 'Polish',
  'Tadeusz Kotarbiński': 'Polish',
  'Arthur Rubinstein': 'Polish',
  'Alfred Tarski': 'Polish',
  'Izydora Dąmbska': 'Polish',
  'Mother Teresa': 'Indian',
  'Balendra Shah': 'Nepalese',
  'Khvicha Kvaratskhelia': 'Georgian',
  'Baldwin IV': 'Others'
};

let count = 0;
for (const [title, nat] of Object.entries(fixes)) {
  const p = RAW_DATA.find(x => x.title === title);
  if (p) {
    console.log(`Updated ${title}: ${p.nationality} -> ${nat}`);
    p.nationality = nat;
    count++;
  } else {
    console.warn(`Not found: ${title}`);
  }
}

// Any remaining 'Other' change to 'Others'
RAW_DATA.forEach(p => {
  if (p.nationality === 'Other') {
    p.nationality = 'Others';
    console.log(`Changed 'Other' to 'Others' for: ${p.title}`);
    count++;
  }
});

const output = 'const THEMES_DEF = ' + JSON.stringify(THEMES_DEF, null, 2) + ';\n\nconst RAW_DATA = ' + JSON.stringify(RAW_DATA, null, 2) + ';\n';
fs.writeFileSync(dataPath, output, 'utf8');
console.log(`standardize_nationalities: Total ${count} records updated.`);
