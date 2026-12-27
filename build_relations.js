/**
 * build_relations.js — v3 Tiered + MMR + Anti-Hub Relations Builder
 *
 * Usage:
 *   node build_relations.js                -> dry-run (prints diff & metrics, does NOT write data_v7.js)
 *   node build_relations.js --write        -> writes data_v7.js & relations_worklist.md
 *   node build_relations.js --only "A,B"   -> incremental dry-run (add --write to save)
 */
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, 'data_v7.js');
const MANUAL_PATH = path.join(__dirname, 'relations_manual.js');
const WORKLIST_PATH = path.join(__dirname, 'relations_worklist.md');
const MAX_RELATIONS = 3;

const WRITE_MODE = process.argv.includes('--write');
const onlyIdx = process.argv.indexOf('--only');
const INCREMENTAL_TITLES = onlyIdx !== -1 && process.argv[onlyIdx + 1]
  ? process.argv[onlyIdx + 1].split(',').map(s => s.trim()).filter(Boolean)
  : null;

// ─── Load data & manual pins/bans ─────────────────────────────────────────────
const src = fs.readFileSync(DATA_PATH, 'utf8');
const fn = new Function(
  src.replace('const THEMES_DEF =', 'var THEMES_DEF =').replace('const RAW_DATA =', 'var RAW_DATA =') +
  '; return { THEMES_DEF, RAW_DATA };'
);
const { RAW_DATA: data } = fn();
const manual = fs.existsSync(MANUAL_PATH) ? require(MANUAL_PATH) : {};
const byTitle = new Map(data.map(p => [p.title, p]));

// ─── Dynasties ────────────────────────────────────────────────────────────────
const DYNASTIES = [
  { name: 'nhà Hồ',      keywords: ['nhà hồ', 'triều hồ', 'hồ quý ly', 'hồ nguyên trừng'] },
  { name: 'nhà Trần',    keywords: ['nhà trần', 'triều trần', 'trần hưng đạo', 'vua trần', 'trần nhân tông', 'trần thái tông', 'trần dụ tông'] },
  { name: 'nhà Lý',      keywords: ['nhà lý', 'triều lý', 'lý thái tổ', 'lý thường kiệt', 'lý chiêu hoàng'] },
  { name: 'nhà Lê',      keywords: ['nhà lê', 'triều lê', 'nhà hậu lê', 'lê lợi', 'lê thánh tông', 'lê thái tổ', 'lê nhân tông', 'lê kính tông', 'lê trung hưng'] },
  { name: 'nhà Nguyễn',  keywords: ['nhà nguyễn', 'triều nguyễn', 'vua nguyễn', 'gia long', 'minh mạng', 'tự đức', 'bảo đại', 'đàng trong'] },
  { name: 'Tây Sơn',     keywords: ['tây sơn', 'triều tây sơn', 'nguyễn huệ', 'quang trung'] },
  { name: 'nhà Mạc',     keywords: ['nhà mạc', 'triều mạc', 'mạc đăng dung'] },
  { name: 'nhà Đinh',    keywords: ['nhà đinh', 'đinh bộ lĩnh', 'đinh tiên hoàng'] },
  { name: 'nhà Tiền Lê', keywords: ['nhà tiền lê', 'lê hoàn', 'lê đại hành'] },
  { name: 'nhà Ngô',     keywords: ['nhà ngô', 'ngô quyền'] },
  { name: 'nhà Thục',    keywords: ['an dương vương', 'nhà thục', 'thục phán'] },
  { name: 'Hồng Bàng',   keywords: ['hùng vương', 'kinh dương vương', 'lạc long quân', 'hồng bàng'] },
];

// ─── Tag-specific profiles ────────────────────────────────────────────────────
const TAG_PROFILES = {
  Sport:         { eraWindow: 15, allowCrossCenturyMention: false, allowCrossTagT3: false },
  Entertainment: { eraWindow: 15, allowCrossCenturyMention: false, allowCrossTagT3: false },
  Political:     { eraWindow: 30, allowCrossCenturyMention: false, allowCrossTagT3: false },
  Military:      { eraWindow: 40, allowCrossCenturyMention: false, allowCrossTagT3: false },
  Science:       { eraWindow: 40, allowCrossCenturyMention: true,  allowCrossTagT3: false },
  Philosophy:    { eraWindow: 40, allowCrossCenturyMention: true,  allowCrossTagT3: false },
  Literature:    { eraWindow: 30, allowCrossCenturyMention: false, allowCrossTagT3: false },
  Art:           { eraWindow: 30, allowCrossCenturyMention: false, allowCrossTagT3: false },
  Business:      { eraWindow: 30, allowCrossCenturyMention: false, allowCrossTagT3: true },
  Medical:       { eraWindow: 30, allowCrossCenturyMention: false, allowCrossTagT3: true },
  Criminal:      { eraWindow: 30, allowCrossCenturyMention: false, allowCrossTagT3: true },
  Religious:     { eraWindow: 40, allowCrossCenturyMention: true,  allowCrossTagT3: true },
  Others:        { eraWindow: 30, allowCrossCenturyMention: false, allowCrossTagT3: true },
};

const STOP_WORDS = new Set([
  'nhà', 'người', 'và', 'được', 'cho', 'trong', 'của', 'là', 'với', 'từng', 'gốc', 'ở', 'vị', 'trí',
  'the', 'and', 'of', 'in', 'to', 'a', 'was', 'were', 'for', 'by', 'on', 'with', 'as', 'at', 'from',
  'đoạt', 'giải', 'nghiên', 'cứu', 'công', 'trình', 'đóng', 'góp', 'những', 'cuối', 'cùng', 'nổi', 'tiếng',
  'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'qua', 'các', 'nhưng', 'khi', 'nhiều',
  'ông', 'bà', 'này', 'đó', 'sau', 'trước', 'tại', 'vào', 'đến', 'từ', 'về', 'như', 'cũng', 'đã', 'đang'
]);

function extractTokens(text) {
  if (!text) return [];
  const words = text.toLowerCase()
    .replace(/[^a-z0-9\s\u00C0-\u1EF9]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
  const tokens = new Set();
  for (let i = 0; i < words.length; i++) {
    if (words[i].length >= 4) tokens.add(words[i]);
    if (i + 1 < words.length) {
      tokens.add(words[i] + '_' + words[i + 1]);
    }
  }
  return [...tokens];
}

const GENERIC_ALIAS_RE = /^(nhà|người|vua|tướng|chúa|hoàng|đế|bác|ông|bà|thầy|cụ|tổng|thủ|đại|nguyên|cựu|giáo sư|tiến sĩ|luật gia|thứ trưởng|chủ tịch|bộ trưởng|học giả|tác giả|ca sĩ|diễn viên|đạo diễn|họa sĩ|nhạc sĩ|thi sĩ|triết gia|danh|anh hùng|lãnh|nhân vật|nobel|oscar|grammy|pulitzer|the |sir |lord |king |emperor |chính trị|quân sự|văn học|nghệ thuật|khoa học)/i;
const GENERIC_SINGLE_WORDS = new Set(['Nobel', 'Oscar', 'Grammy', 'Pulitzer', 'Pharaoh', 'Kaiser', 'Sultan', 'Tsar', 'Caesar', 'King', 'Queen', 'Prince', 'Princess', 'Saint', 'Pope', 'General', 'Doctor', 'Professor']);

function isProperNameAlias(str) {
  if (!str || str.length < 4) return false;
  if (GENERIC_ALIAS_RE.test(str)) return false;
  if (GENERIC_SINGLE_WORDS.has(str)) return false;
  // Non-Latin scripts (Chinese, Japanese, Greek, Cyrillic, Arabic) are valid aliases
  if (/[^\u0000-\u024F\u1E00-\u1EFF\s\-.'’]/.test(str)) return str.length >= 2;
  const words = str.split(/\s+/).filter(Boolean);
  if (words.length === 1 && str.length < 5) return false;
  if (words.length > 4) return false;
  // Every significant word must start with an uppercase letter (allows connectors like de, von, van, al, bin, xứ)
  const connectors = new Set(['de', 'du', 'des', 'da', 'di', 'del', 'della', 'la', 'le', 'von', 'van', 'der', 'den', 'al', 'bin', 'ibn', 'of', 'the', 'xứ', 'thị', 'văn', 'hữu', 'đình', 'quốc', 'công']);
  let capCount = 0;
  for (const w of words) {
    if (connectors.has(w.toLowerCase())) continue;
    if (/^\p{Lu}/u.test(w)) {
      capCount++;
    } else {
      return false;
    }
  }
  return capCount >= 1;
}

function extractAliases(person) {
  const aliases = new Set([person.title.trim()]);
  if (person.fullName) {
    const m = person.fullName.match(/\(([^)]+)\)/);
    if (m) {
      m[1].split(/[,;/]/).map(s => s.trim()).filter(isProperNameAlias).forEach(a => aliases.add(a));
    }
    const base = person.fullName.replace(/\([^)]*\)/g, '').trim();
    if (base !== person.title && isProperNameAlias(base)) aliases.add(base);
  }
  return [...aliases];
}

function getDynasty(person) {
  const text = `${person.title} ${person.fullName || ''} ${person.desc || ''}`.toLowerCase();
  for (const d of DYNASTIES) {
    for (const kw of d.keywords) {
      if (text.includes(kw)) return d.name;
    }
  }
  return null;
}

// ─── Precompute TF-IDF, aliases, regexes ──────────────────────────────────────
const docFreq = new Map();
const precomp = new Map();

for (const p of data) {
  const tokens = extractTokens(p.desc);
  for (const t of tokens) docFreq.set(t, (docFreq.get(t) || 0) + 1);

  const aliases = extractAliases(p);
  const aliasRegexes = aliases.map(a => {
    const esc = a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|[^\\p{L}\\d])' + esc + '([^\\p{L}\\d]|$)', 'u');
  });

  precomp.set(p.title, {
    tokens: new Set(tokens),
    dynasty: getDynasty(p),
    aliasRegexes,
    descLower: (p.desc || '').toLowerCase(),
  });
}

const N = data.length;
const idf = new Map();
for (const [t, df] of docFreq.entries()) {
  if (df >= 2 && df < N * 0.4) {
    idf.set(t, Math.log(N / df));
  }
}

function tfidfOverlap(setA, setB) {
  let score = 0;
  const [smaller, larger] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
  for (const t of smaller) {
    if (larger.has(t)) score += (idf.get(t) || 0.5);
  }
  return score;
}

// ─── Evaluate candidate tier & base score ─────────────────────────────────────
function evaluateCandidate(person, other) {
  const pTitle = person.title;
  const oTitle = other.title;
  const pManual = manual[pTitle] || { pin: [], ban: [] };
  const oManual = manual[oTitle] || { pin: [], ban: [] };

  if ((pManual.ban || []).includes(oTitle)) return null;

  const pPre = precomp.get(pTitle);
  const oPre = precomp.get(oTitle);
  const profile = TAG_PROFILES[person.primary_tag] || TAG_PROFILES.Others;
  const ageDiff = Math.abs(person.born - other.born);

  const pPinIdx = (pManual.pin || []).indexOf(oTitle);
  const oPinIdx = (oManual.pin || []).indexOf(pTitle);
  const isDirectPin = pPinIdx !== -1 && pPinIdx < MAX_RELATIONS;
  const isOverflowPin = pPinIdx >= MAX_RELATIONS;
  const isReversePin = oPinIdx !== -1;

  const pMentionsO = oPre.aliasRegexes.some(rx => rx.test(person.desc || ''));
  const oMentionsP = pPre.aliasRegexes.some(rx => rx.test(other.desc || ''));

  const sharedThemes = (person.themes || []).filter(t => (other.themes || []).includes(t));
  const sameDynasty = person.nationality === 'Vietnamese' && other.nationality === 'Vietnamese'
    && person.born < 1900 && other.born < 1900
    && pPre.dynasty && pPre.dynasty === oPre.dynasty;

  const sameTag = person.primary_tag === other.primary_tag;
  const sameNat = Boolean(person.nationality && person.nationality === other.nationality);

  // Determine Tier
  let tier = 0;
  let reason = '';

  if (isDirectPin) {
    tier = 1;
    reason = 'ghim ưu tiên';
  } else if (isOverflowPin || isReversePin || pMentionsO || oMentionsP) {
    if (ageDiff <= 100 || profile.allowCrossCenturyMention || isOverflowPin || isReversePin) {
      tier = 1;
      reason = (pMentionsO || oMentionsP) ? 'được nhắc trong tiểu sử' : 'quan hệ trực tiếp';
    }
  }

  if (tier === 0 && (sharedThemes.length > 0 || sameDynasty)) {
    tier = 2;
    reason = sharedThemes.length > 0 ? `cùng chủ đề (${sharedThemes[0]})` : `cùng triều đại (${pPre.dynasty})`;
  }

  if (tier === 0) {
    if (sameNat && sameTag && ageDiff <= profile.eraWindow) {
      tier = 3;
      reason = 'đồng thời · cùng nước · cùng lĩnh vực';
    } else if (sameTag && ageDiff <= profile.eraWindow) {
      tier = 3;
      reason = 'đồng thời · cùng lĩnh vực';
    } else if (profile.allowCrossTagT3 && sameNat && ageDiff <= profile.eraWindow) {
      tier = 3;
      reason = 'đồng thời · cùng nước';
    } else if (sameNat && ageDiff <= 40) {
      tier = 3;
      reason = 'đồng thời · cùng nước';
    } else if (sameTag) {
      tier = 4;
      reason = 'cùng lĩnh vực';
    } else {
      tier = 4;
      reason = 'bối cảnh lân cận';
    }
  }

  // Base score within tier
  let score = 0;
  if (isDirectPin) score += 10000 - pPinIdx * 10;
  if (isOverflowPin) score += 4000;
  if (isReversePin) score += 3000;
  if (pMentionsO) score += 600;
  if (oMentionsP) score += 600;
  if (sharedThemes.length > 0) score += sharedThemes.length * 500;
  if (sameDynasty) score += 1500;
  if (sameTag) score += 200;
  if (sameNat) score += 80;

  score += tfidfOverlap(pPre.tokens, oPre.tokens) * 35;
  score += Math.max(0, 120 - ageDiff * 1.5);
  score -= tier === 4 ? ageDiff * 0.8 : ageDiff / 20;

  return { title: oTitle, other, tier, score, reason, isDirectPin };
}

// ─── Compute adaptive T2/T3 cap from T1/pin natural in-degree ────────────────
const t1Counts = new Map();
for (const p of data) {
  const m = manual[p.title];
  if (m && m.pin) {
    m.pin.slice(0, MAX_RELATIONS).forEach(t => t1Counts.set(t, (t1Counts.get(t) || 0) + 1));
  }
}
const t1Vals = [...t1Counts.values()].sort((a, b) => a - b);
const p90T1 = t1Vals.length ? t1Vals[Math.floor(t1Vals.length * 0.9)] : 4;
const ADAPTIVE_CAP = Math.max(8, p90T1 + 4);

// ─── Deterministic ordering: fewest T1/T2 candidates first, then title ─────────
const candidatesByPerson = new Map();
for (const p of data) {
  const cands = [];
  for (const o of data) {
    if (o.title === p.title) continue;
    const ev = evaluateCandidate(p, o);
    if (ev) cands.push(ev);
  }
  candidatesByPerson.set(p.title, cands);
}

const orderedPeople = [...data].sort((a, b) => {
  const aStrong = candidatesByPerson.get(a.title).filter(c => c.tier <= 2).length;
  const bStrong = candidatesByPerson.get(b.title).filter(c => c.tier <= 2).length;
  return (aStrong - bStrong) || a.title.localeCompare(b.title);
});

const inDegree = new Map();
const newRelations = new Map();
const newReasons = new Map();
const worklist = [];

for (const person of orderedPeople) {
  const cands = candidatesByPerson.get(person.title);
  const chosen = [];

  for (let slot = 0; slot < MAX_RELATIONS; slot++) {
    let best = null;
    let bestAdj = -Infinity;

    for (const c of cands) {
      if (chosen.some(x => x.title === c.title)) continue;

      const deg = inDegree.get(c.title) || 0;
      const capped = c.tier >= 2 && !c.isDirectPin && deg >= ADAPTIVE_CAP;

      // Tier priority: T1 > T2 > T3 > T4; capped candidates pushed behind uncapped
      let adj = (5 - c.tier) * 100000 + c.score;
      if (capped) adj -= 500000;

      // Soft hub penalty (skip for direct pins)
      if (!c.isDirectPin) {
        adj -= Math.log(1 + deg) * 85;
      }

      // MMR diversity penalty vs already chosen
      for (const prev of chosen) {
        if (
          prev.other.primary_tag === c.other.primary_tag &&
          prev.other.nationality === c.other.nationality &&
          Math.abs(prev.other.born - c.other.born) < 10
        ) {
          adj -= 180;
        }
      }

      if (adj > bestAdj) {
        bestAdj = adj;
        best = c;
      }
    }

    if (best) {
      chosen.push(best);
      inDegree.set(best.title, (inDegree.get(best.title) || 0) + 1);
    }
  }

  newRelations.set(person.title, chosen.map(c => c.title));
  newReasons.set(person.title, chosen.map(c => c.reason));

  if (chosen.some((c, idx) => idx >= 1 && c.tier === 3)) {
    worklist.push({
      title: person.title,
      tag: person.primary_tag,
      slots: chosen.map(c => `${c.title} [T${c.tier}: ${c.reason}]`)
    });
  }
}

// ─── Compare Before vs After ──────────────────────────────────────────────────
const targetSet = INCREMENTAL_TITLES ? new Set(INCREMENTAL_TITLES) : null;
let changedCount = 0;
const diffs = [];

for (const p of data) {
  if (targetSet && !targetSet.has(p.title)) continue;
  const oldR = p.relations || [];
  const newR = newRelations.get(p.title);
  if (JSON.stringify(oldR) !== JSON.stringify(newR)) {
    changedCount++;
    if (diffs.length < 25) {
      diffs.push(`  - ${p.title}: [${oldR.join(', ')}] -> [${newR.join(', ')}]`);
    }
  }
}

let newMutual = 0, newEdges = 0, newCross = 0, newFar = 0;
for (const p of data) {
  const rels = targetSet && !targetSet.has(p.title) ? (p.relations || []) : newRelations.get(p.title);
  for (const r of rels) {
    newEdges++;
    const o = byTitle.get(r);
    if (!o) continue;
    const oRels = targetSet && !targetSet.has(o.title) ? (o.relations || []) : newRelations.get(o.title);
    if (oRels.includes(p.title)) newMutual++;
    if (o.primary_tag !== p.primary_tag) newCross++;
    if (Math.abs(o.born - p.born) > 100) {
      const pDesc = (p.desc || '').toLowerCase();
      const oDesc = (o.desc || '').toLowerCase();
      if (!pDesc.includes(o.title.toLowerCase()) && !oDesc.includes(p.title.toLowerCase())) newFar++;
    }
  }
}

const newOrphans = data.filter(p => !inDegree.has(p.title)).length;
const newTopHubs = [...inDegree.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

console.log(`=== BUILD RELATIONS v3 (${WRITE_MODE ? 'WRITE' : 'DRY-RUN'}) ===`);
console.log(`Adaptive T2/T3 cap: ${ADAPTIVE_CAP} | Changed people: ${changedCount}/${targetSet ? targetSet.size : N}`);
console.log(`Mutual: ${newMutual}/${newEdges} (${(100 * newMutual / newEdges).toFixed(1)}%)`);
console.log(`Orphans: ${newOrphans} (${(100 * newOrphans / N).toFixed(1)}%)`);
console.log(`Cross primary_tag: ${newCross}/${newEdges} (${(100 * newCross / newEdges).toFixed(1)}%)`);
console.log(`Era gap >100y (no mention): ${newFar}/${newEdges} (${(100 * newFar / newEdges).toFixed(1)}%)`);
console.log(`Top 10 hubs: ${newTopHubs.map(([t, c]) => `${t}(${c})`).join(', ')}`);
console.log(`Worklist (people with T3 in slot 2/3): ${worklist.length}`);
console.log('\nSample diffs:');
diffs.slice(0, 15).forEach(d => console.log(d));

if (WRITE_MODE) {
  for (const p of data) {
    if (targetSet && !targetSet.has(p.title)) continue;
    p.relations = newRelations.get(p.title);
    p.relationReasons = newReasons.get(p.title);
  }
  const headerEnd = src.indexOf('const RAW_DATA = [');
  const header = src.substring(0, headerEnd);
  fs.writeFileSync(DATA_PATH, header + 'const RAW_DATA = ' + JSON.stringify(data, null, 2) + ';\n', 'utf8');

  const wlLines = [
    '# Relations Worklist (Slot 2/3 ở tầng T3)',
    `Tổng số người cần rà thêm pin tay: **${worklist.length}** / ${N}`,
    '',
    ...worklist.slice(0, 200).map(w => `- **${w.title}** (${w.tag}): ${w.slots.join(' | ')}`)
  ];
  fs.writeFileSync(WORKLIST_PATH, wlLines.join('\n') + '\n', 'utf8');
  console.log(`\nWrote ${DATA_PATH} and ${WORKLIST_PATH}`);
}
