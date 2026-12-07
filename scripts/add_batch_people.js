const fs = require('fs');

const dataPath = 'c:/Users/pedro/.agent/famous_people_timeline/data_v7.js';
let content = fs.readFileSync(dataPath, 'utf8');

const mod = content
  .replace('const THEMES_DEF =', 'var THEMES_DEF =')
  .replace('const RAW_DATA =', 'var RAW_DATA =');

const fn = new Function(mod + '; return { THEMES_DEF, RAW_DATA };');
const { THEMES_DEF, RAW_DATA } = fn();

const newPeople = [
  {
    "born": 1960,
    "died": null,
    "title": "Dư Hoa",
    "fullName": "Dư Hoa (余华 - Yu Hua)",
    "desc": "Nhà văn đương đại lỗi lạc của văn học Trung Quốc, gương mặt tiêu biểu của trào lưu văn học tiên phong (avant-garde) thập niên 1980–1990. Ông nổi tiếng khắp thế giới qua những kiệt tác hiện thực sâu sắc và lay động như \"Sống\" (To Live - được đạo diễn Trương Nghệ Mưu chuyển thể thành phim đoạt giải tại LHP Cannes), \"Hứa Tam Quan bán máu\", \"Huynh đệ\", \"Ghi chép của một kẻ bán máu\", \"Thành phố thứ bảy\". Tác phẩm của Dư Hoa được dịch ra hơn 40 ngôn ngữ, khắc họa chân thực và bi tráng nỗi đau thương cùng sức sống phi thường của con người nhỏ bé qua những thăng trầm lịch sử Trung Quốc hiện đại.",
    "color": "#4a7c5a",
    "position": "bottom",
    "primary_tag": "Literature",
    "tags": [
      "Literature"
    ],
    "nationality": "Chinese",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a7/Yu_hua.jpg",
    "relations": [
      "Mạc Ngôn",
      "Trương Nghệ Mưu",
      "Diêm Liên Khoa"
    ],
    "themes": []
  },
  {
    "born": 1989,
    "died": null,
    "title": "PewDiePie",
    "fullName": "Felix Arvid Ulf Kjellberg (PewDiePie)",
    "desc": "YouTuber, streamer và nhà sáng tạo nội dung người Thụy Điển, một trong những nhân vật có tầm ảnh hưởng lớn nhất trong lịch sử YouTube và văn hóa Internet toàn cầu. Kênh YouTube cá nhân của anh từng giữ vững vị trí kênh có lượng người đăng ký nhiều nhất thế giới từ năm 2013 đến năm 2019. Bắt đầu bằng những video chơi game kinh dị và hành động (Let's Play), anh đã định hình văn hóa meme, bình luận giải trí và tiên phong thúc đẩy sự bùng nổ của ngành công nghiệp sáng tạo nội dung kỹ thuật số.",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": [
      "Entertainment"
    ],
    "nationality": "Swedish",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Pewdiepie_head_shot.jpg/500px-Pewdiepie_head_shot.jpg",
    "relations": [
      "KSI",
      "IShowSpeed",
      "Phùng Thanh Độ"
    ],
    "themes": []
  },
  {
    "born": 1993,
    "died": null,
    "title": "KSI",
    "fullName": "Olajide Olayinka Williams Olatunji (JJ Olatunji, KSI)",
    "desc": "YouTuber, rapper, doanh nhân và võ sĩ quyền Anh người Anh, thành viên trụ cột của nhóm sáng tạo nội dung đình đám Sidemen. Khởi nghiệp từ những video chơi game FIFA hài hước, anh đã phát triển thành công sự nghiệp đa năng sang âm nhạc với nhiều bản hit và album đứng đầu bảng xếp hạng Anh Quốc, đồng thời tiên phong phong trào boxing người nổi tiếng (crossover boxing) và đồng sáng lập thương hiệu nước uống thể thao toàn cầu Prime Hydration.",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": [
      "Entertainment"
    ],
    "nationality": "British",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/KSI_in_2024_%282%29.png/500px-KSI_in_2024_%282%29.png",
    "relations": [
      "PewDiePie",
      "IShowSpeed",
      "Justin Bieber"
    ],
    "themes": []
  },
  {
    "born": 2002,
    "died": null,
    "title": "Sadie Sink",
    "fullName": "Sadie Elizabeth Sink",
    "desc": "Nữ diễn viên người Mỹ, vụt sáng thành ngôi sao toàn cầu qua vai diễn Max Mayfield trong loạt phim khoa học viễn tưởng - kinh dị đình đám \"Stranger Things\" của Netflix và vai nữ chính trong phim ngắn \"All Too Well: The Short Film\" của Taylor Swift. Bắt đầu sự nghiệp diễn xuất từ sân khấu kịch Broadway khi còn nhỏ với các vở kịch như \"Annie\" và \"The Audience\", cô khẳng định năng lực nghệ thuật vượt trội với vai Ellie trong bộ phim điện ảnh tâm lý đoạt giải Oscar \"The Whale\" (2022) của đạo diễn Darren Aronofsky, trở thành một trong những gương mặt trẻ tài năng nhất của điện ảnh Hollywood đương đại.",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": [
      "Entertainment"
    ],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Sadie_Sink_%2843914734441%29.jpg/500px-Sadie_Sink_%2843914734441%29.jpg",
    "relations": [
      "Sydney Sweeney",
      "Anya Taylor-Joy",
      "Emma Watson"
    ],
    "themes": []
  }
];

// Add each new person if not already present
for (const person of newPeople) {
  const existingIdx = RAW_DATA.findIndex(p => p.title === person.title);
  if (existingIdx !== -1) {
    console.log(`Person ${person.title} already exists at index ${existingIdx}, updating...`);
    RAW_DATA[existingIdx] = person;
  } else {
    // Insert sorted by born
    const insertIdx = RAW_DATA.findIndex(p => p.born > person.born);
    if (insertIdx === -1) {
      RAW_DATA.push(person);
    } else {
      RAW_DATA.splice(insertIdx, 0, person);
    }
    console.log(`Added ${person.title} (born ${person.born}) to RAW_DATA.`);
  }
}

// Ensure Michel Houellebecq is up to date
const michel = RAW_DATA.find(p => p.title === 'Michel Houellebecq');
if (michel) {
  michel.desc = "Nhà văn, nhà thơ và nhà biên kịch đương đại người Pháp, người đoạt giải thưởng văn học danh giá Prix Goncourt năm 2010. Văn phong của ông mang tính khiêu khích, sắc lạnh và châm biếm sâu cay, phản ánh nỗi cô đơn, sự suy tàn đạo đức và khủng hoảng hiện sinh của con người phương Tây thời hậu hiện đại qua các kiệt tác gây chấn động văn đàn quốc tế như 'Mở rộng phạm vi đấu tranh', 'Các hạt cơ bản', 'Bản đồ và lãnh thổ', 'Hàng phục' (Soumission).";
  console.log('Refined Michel Houellebecq desc');
}

const output = 'const THEMES_DEF = ' + JSON.stringify(THEMES_DEF, null, 2) + ';\n\nconst RAW_DATA = ' + JSON.stringify(RAW_DATA, null, 2) + ';\n';
fs.writeFileSync(dataPath, output, 'utf8');
console.log(`Total people in data_v7.js now: ${RAW_DATA.length}`);
