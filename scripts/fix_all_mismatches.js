const fs = require('fs');

const dataPath = 'c:/Users/pedro/.agent/famous_people_timeline/data_v7.js';
let content = fs.readFileSync(dataPath, 'utf8');

const mod = content
  .replace('const THEMES_DEF =', 'var THEMES_DEF =')
  .replace('const RAW_DATA =', 'var RAW_DATA =');

const fn = new Function(mod + '; return { THEMES_DEF, RAW_DATA };');
const { THEMES_DEF, RAW_DATA } = fn();

// 1. Nationality Updates Map
const natUpdates = {
  // Australian
  'Terence Tao': 'Australian',
  'Heath Ledger': 'Australian',
  'Nick Kyrgios': 'Australian',
  // Canadian
  'Justin Trudeau': 'Canadian',
  'Xavier Dolan': 'Canadian',
  'Vitalik Buterin': 'Canadian',
  'L. M. Montgomery': 'Canadian',
  // Taiwanese
  'Lâm Tâm Như': 'Taiwanese',
  // Iranian
  'Al-Ghazali': 'Iranian',
  // Austrian
  'Arnold Schwarzenegger': 'Austrian',
  // Dutch
  'Peter Debye': 'Dutch',
  'Hendrik Lorentz': 'Dutch',
  'Johan Cruyff': 'Dutch',
  // Belgian
  'Laurent Simons': 'Belgian',
  'Eugène Ysaÿe': 'Belgian',
  // Indian
  'Gukesh D': 'Indian',
  // Turkish
  'Orhan Pamuk': 'Turkish',
  // New Zealander
  'Edmund Hillary': 'New Zealander',
  'Ernest Rutherford': 'New Zealander',
  // Irish
  'Cillian Murphy': 'Irish',
  // Former European
  'Shota Rustaveli': 'Georgian',
  'Niko Pirosmani': 'Georgian',
  'Ignaz Semmelweis': 'Hungarian',
  'Wisława Szymborska': 'Polish',
  'Slavoj Žižek': 'Slovenian',
  'Cristian Mungiu': 'Romanian',
  'Pavel Nedved': 'Czech',
  // English -> British
  'Thomas More': 'British',
  'Anne Boleyn': 'British',
  'William Bateson': 'British',
  // South Korean -> Korean
  'Ban Ki-moon': 'Korean',
  'Lee Jae-myung': 'Korean',
  'Park Ji-sung': 'Korean',
  'G-Dragon': 'Korean',
  'Taeyeon': 'Korean',
  'Yoona': 'Korean',
  'Karina': 'Korean',
  'Jang Won-young': 'Korean',
  // Soviet -> Russian / specific
  'Leonid Ilyich Brezhnev': 'Russian',
  'Nikolai Myaskovsky': 'Russian',
  'Emil Gilels': 'Russian',
  'Mikhail Tal': 'Latvian',
  'Aram Khachaturian': 'Armenian',
  'Sergei Parajanov': 'Armenian',
  // Historical
  'Clovis I': 'French',
  'El Greco': 'Spanish',
  'Thánh Biển Đức': 'Greek/Roman'
};

let natCount = 0;
for (const [title, newNat] of Object.entries(natUpdates)) {
  const p = RAW_DATA.find(x => x.title === title);
  if (p) {
    if (p.nationality !== newNat) {
      console.log(`[NAT] ${title}: ${p.nationality} -> ${newNat}`);
      p.nationality = newNat;
      natCount++;
    }
  } else {
    console.warn(`[NOT FOUND] ${title}`);
  }
}

// 2. Clean nulls from themes arrays across all records
let themeFixCount = 0;
RAW_DATA.forEach(p => {
  if (p.themes && Array.isArray(p.themes)) {
    const originalLen = p.themes.length;
    p.themes = p.themes.filter(t => t !== null && t !== undefined);
    if (p.themes.length !== originalLen) {
      console.log(`[THEME CLEAN] ${p.title} themes cleaned ->`, p.themes);
      themeFixCount++;
    }
  }
});

const output = 'const THEMES_DEF = ' + JSON.stringify(THEMES_DEF, null, 2) + ';\n\nconst RAW_DATA = ' + JSON.stringify(RAW_DATA, null, 2) + ';\n';
fs.writeFileSync(dataPath, output, 'utf8');
console.log(`Summary: Updated ${natCount} nationalities, cleaned ${themeFixCount} theme arrays.`);
