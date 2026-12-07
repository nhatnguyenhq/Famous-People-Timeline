const { execSync } = require('child_process');

const urls = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Photo_zhaolei.jpg/500px-Photo_zhaolei.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Tom_Cruise_at_53rd_Saturn_Awards_2026-01.jpg/500px-Tom_Cruise_at_53rd_Saturn_Awards_2026-01.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/John_Malkovich%2C_Berlinale_2023_%28cropped%29.jpg/500px-John_Malkovich%2C_Berlinale_2023_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Brad_Pitt-69858.jpg/500px-Brad_Pitt-69858.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Cameron_Diaz_at_WWD_Style_Awards_2026-1998.jpg/500px-Cameron_Diaz_at_WWD_Style_Awards_2026-1998.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Meryl_Streep-_Press_conference_for_the_film_%22The_Devil_Wears_Prada_2%22_-_55194765350_%28cropped1%29.jpg/500px-Meryl_Streep-_Press_conference_for_the_film_%22The_Devil_Wears_Prada_2%22_-_55194765350_%28cropped1%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Yamand%C3%BA_Orsi_2025.jpg/500px-Yamand%C3%BA_Orsi_2025.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Pedro_S%C3%A1nchez_2026_Portrait_%283x4_cropped%29.jpg/500px-Pedro_S%C3%A1nchez_2026_Portrait_%283x4_cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Bernie_Sanders_February_2026_%28cropped%29.jpg/500px-Bernie_Sanders_February_2026_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/b/bc/Olof_Palme_1974_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Foto_Oficial_Presidente_Gustavo_Petro_%283x4_cropped%29.jpg/500px-Foto_Oficial_Presidente_Gustavo_Petro_%283x4_cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Presidente_Nayib_Bukele_%28cropped%29.jpg/500px-Presidente_Nayib_Bukele_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Pdta._Keiko_Fujimori_%283x4_cropped%29.jpg/500px-Pdta._Keiko_Fujimori_%283x4_cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Javier_Milei_in_pull-aside_meeting_at_the_United_Nations_Headquarters_%283x4_cropped%29.jpg/500px-Javier_Milei_in_pull-aside_meeting_at_the_United_Nations_Headquarters_%283x4_cropped%29.jpg'
];

async function run() {
  for (let i = 0; i < urls.length; i++) {
    const u = urls[i];
    const cmd = `curl.exe -s -I -A "TimelineChecker/1.0" "${u}"`;
    const out = execSync(cmd, { encoding: 'utf8' });
    console.log(i + 1, out.split('\n')[0].trim());
    await new Promise(r => setTimeout(r, 600));
  }
}
run();
