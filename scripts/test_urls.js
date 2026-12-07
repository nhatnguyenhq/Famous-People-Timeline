const { execSync } = require('child_process');

const urls = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Xantares_in_2020.jpg/500px-Xantares_in_2020.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Astralis_dev1ce_2020_interview_%28cropped%29.jpg/500px-Astralis_dev1ce_2020_interview_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/KuroKy_2014_interview.jpg/500px-KuroKy_2014_interview.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Ana_The_International_2018.jpg/500px-Ana_The_International_2018.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Writer_Jon_Fosse_%28cropped%29.jpg/500px-Writer_Jon_Fosse_%28cropped%29.jpg'
];

async function main() {
  for (let i = 0; i < urls.length; i++) {
    const u = urls[i];
    const cmd = `curl.exe -s -I -A "AntigravityApp/1.0" "${u}"`;
    const out = execSync(cmd, { encoding: 'utf8' });
    console.log(i + 1, out.split('\n')[0].trim());
    await new Promise(res => setTimeout(res, 2000));
  }
}
main();
