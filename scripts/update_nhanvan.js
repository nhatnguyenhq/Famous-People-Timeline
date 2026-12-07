const fs = require('fs');

const dataPath = 'c:/Users/pedro/.agent/famous_people_timeline/data_v7.js';
let content = fs.readFileSync(dataPath, 'utf8');

const mod = content
  .replace('const THEMES_DEF =', 'var THEMES_DEF =')
  .replace('const RAW_DATA =', 'var RAW_DATA =');

const fn = new Function(mod + '; return { THEMES_DEF, RAW_DATA };');
const { THEMES_DEF, RAW_DATA } = fn();

const tranDan = RAW_DATA.find(p => p.title === 'Trần Dần');
if (tranDan) {
  tranDan.desc = 'Nhà thơ, nhà văn cách tân kiệt xuất của văn học hiện đại Việt Nam, nhân vật trung tâm và là linh hồn của phong trào Nhân Văn – Giai Phẩm (1955–1958). Xuất thân là nhà thơ quân đội trong kháng chiến chống Pháp (tác giả bài thơ "Người người lớp lớp", "Em bé Triều Tiên"), ông dũng cảm đấu tranh đòi tự do tư tưởng và dân chủ trong sáng tác nghệ thuật với bài thơ chấn động "Nhất định thắng" (1956). Sau biến cố chính trị, ông bị đình chỉ xuất bản suốt 30 năm nhưng vẫn âm thầm lao động nghệ thuật phi thường, kiên trì dấn thân vào những cuộc cách tân ngôn ngữ đi trước thời đại, tiên phong thể nghiệm tiểu thuyết cấu trúc và "thơ bậc thang" qua các tác phẩm độc đáo như "Cổng tỉnh", "Jờ Joạcx", "Bài thơ Việt Bắc", "Mùa sạch". Ông được Nhà nước truy tặng Giải thưởng Nhà nước về Văn học - Nghệ thuật năm 2007.';
  console.log('Updated Trần Dần desc');
} else {
  console.error('Trần Dần not found!');
}

const leDat = RAW_DATA.find(p => p.title === 'Lê Đạt');
if (leDat) {
  leDat.image = '';
  console.log('Cleared Lê Đạt image');
} else {
  console.error('Lê Đạt not found!');
}

const phungQuan = RAW_DATA.find(p => p.title === 'Phùng Quán');
if (phungQuan) {
  phungQuan.image = '';
  console.log('Set Phùng Quán image to empty (no free portrait on Commons/Wikipedia)');
} else {
  console.error('Phùng Quán not found!');
}

const output = 'const THEMES_DEF = ' + JSON.stringify(THEMES_DEF, null, 2) + ';\n\nconst RAW_DATA = ' + JSON.stringify(RAW_DATA, null, 2) + ';\n';
fs.writeFileSync(dataPath, output, 'utf8');
console.log('Saved data_v7.js successfully.');
