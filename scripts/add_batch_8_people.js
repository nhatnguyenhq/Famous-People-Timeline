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
    "born": 1936,
    "died": null,
    "title": "Frank Caprio",
    "fullName": "Frank Caprio (Francesco Caprio, Judge Caprio, Caught in Providence)",
    "desc": "Cựu thẩm phán trưởng Tòa án thành phố Providence, bang Rhode Island, Hoa Kỳ. Ông trở thành biểu tượng nhân văn và hiện tượng truyền thông toàn cầu qua chương trình truyền hình thực tế \"Caught in Providence\" (từng nhận đề cử giải Daytime Emmy). Với phong cách xét xử ấm áp, giàu lòng thấu cảm, luôn lắng nghe hoàn cảnh khó khăn của người dân lao động nghèo trước khi đưa ra phán quyết thấu tình đạt lý, ông được công chúng khắp thế giới yêu mến gọi là \"Vị thẩm phán nhân hậu nhất thế giới\".",
    "color": "#888888",
    "position": "bottom",
    "primary_tag": "Others",
    "tags": [
      "Others"
    ],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Judge_Frank_Caprio_in_2018.jpg/500px-Judge_Frank_Caprio_in_2018.jpg",
    "relations": [
      "Woody Allen",
      "Diane Keaton",
      "Bo Burnham"
    ],
    "themes": []
  },
  {
    "born": 1958,
    "died": null,
    "title": "Vương Gia Vệ",
    "fullName": "Vương Gia Vệ (Wong Kar-wai, 王家衛)",
    "desc": "Đạo diễn, biên kịch và nhà sản xuất điện ảnh lừng danh người Hồng Kông, một trong những tác giả điện ảnh (auteur) kiệt xuất và có tầm ảnh hưởng thị giác sâu rộng nhất của điện ảnh đương đại thế giới. Nổi tiếng với ngôn ngữ hình ảnh duy mỹ, nhịp phim chậm rãi hoài niệm cùng phong cách phi tuyến tính, ông đã tạo nên những kiệt tác bất hủ như \"Trùng Khánh Sâm Lâm\" (1994), \"Đông Tà Tây Độc\" (1994), \"Tâm trạng khi yêu\" (In the Mood for Love, 2000), \"Xuân quang xạ tiết\" (Happy Together - giải Đạo diễn xuất sắc nhất tại Cannes 1997), \"2046\" và \"Nhất đại tông sư\" (2013).",
    "color": "#e46a6a",
    "position": "bottom",
    "primary_tag": "Art",
    "tags": [
      "Art"
    ],
    "nationality": "Chinese",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Wong_Kar-wai_Berlin_cropped.jpg/500px-Wong_Kar-wai_Berlin_cropped.jpg",
    "relations": [
      "Lương Triều Vỹ",
      "Trương Nghệ Mưu",
      "Trần Anh Hùng"
    ],
    "themes": []
  },
  {
    "born": 1959,
    "died": null,
    "title": "Ajay Banga",
    "fullName": "Ajay Banga (Ajaypal Singh Banga, Chủ tịch World Bank)",
    "desc": "Doanh nhân và nhà lãnh đạo tài chính quốc tế người Mỹ gốc Ấn Độ, hiện giữ cương vị Chủ tịch thứ 14 của Ngân hàng Thế giới (World Bank) từ năm 2023. Trước đó, ông từng là Chủ tịch kiêm Tổng giám đốc điều hành (CEO) của tập đoàn thanh toán toàn cầu Mastercard (2010–2020), có công lao lớn trong việc mở rộng hòa nhập tài chính số toàn diện. Ông là một trong những nhân vật có tầm ảnh hưởng lớn nhất hiện nay trong việc thúc đẩy tài chính khí hậu và phát triển kinh tế bền vững toàn cầu.",
    "color": "#ff9f1c",
    "position": "bottom",
    "primary_tag": "Business",
    "tags": [
      "Business"
    ],
    "nationality": "Indian",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Ajay_Banga_portrait.jpg/500px-Ajay_Banga_portrait.jpg",
    "relations": [
      "Sundar Pichai",
      "Satya Nadella",
      "Elon Musk"
    ],
    "themes": []
  },
  {
    "born": 1983,
    "died": null,
    "title": "Andrew Garfield",
    "fullName": "Andrew Garfield (Andrew Russell Garfield, Spider-Man)",
    "desc": "Nam diễn viên tài năng người Anh - Mỹ, từng nhận giải Tony, Quả cầu vàng cùng hai đề cử giải Oscar. Anh ghi dấu ấn sâu đậm toàn cầu qua vai diễn Peter Parker / Spider-Man trong loạt phim \"The Amazing Spider-Man\" (2012, 2014) và bom tấn \"Spider-Man: No Way Home\" (2021). Ngoài ra, Garfield khẳng định năng lực diễn xuất đỉnh cao qua các tác phẩm chính kịch và nghệ thuật như \"The Social Network\" (2010), \"Hacksaw Ridge\" (2016), \"Silence\" (2016) của Martin Scorsese và phim nhạc kịch \"Tick, Tick... Boom!\" (2021).",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": [
      "Entertainment"
    ],
    "nationality": "British",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Andrew_Garfield_After_The_Hunt-22_%28cropped%29.jpg/500px-Andrew_Garfield_After_The_Hunt-22_%28cropped%29.jpg",
    "relations": [
      "Emma Stone",
      "Daniel Radcliffe",
      "Anya Taylor-Joy"
    ],
    "themes": []
  },
  {
    "born": 1988,
    "died": null,
    "title": "Juan Martín del Potro",
    "fullName": "Juan Martín del Potro (Del Potro, Tháp Tandil)",
    "desc": "Cựu vận động viên quần vợt chuyên nghiệp huyền thoại người Argentina, nổi tiếng với biệt danh \"Tòa tháp Tandil\" nhờ chiều cao 1m98 và cú đánh thuận tay sấm sét uy lực bậc nhất lịch sử tennis. Anh đã lập nên kỳ tích lịch sử khi đánh bại cả Rafael Nadal và Roger Federer để vô địch đơn nam US Open 2009 ở tuổi 20. Ngoài ra, anh từng giành Huy chương Bạc Olympic Rio 2016, Huy chương Đồng Olympic London 2012 và dẫn dắt đội tuyển Argentina đoạt chức vô địch Davis Cup 2016.",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": [
      "Sport"
    ],
    "nationality": "Argentine",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Del_Potro_en_Indian_Wells_2018.jpg/500px-Del_Potro_en_Indian_Wells_2018.jpg",
    "relations": [
      "Roger Federer",
      "Rafael Nadal",
      "Novak Djokovic"
    ],
    "themes": [
      "Tennis"
    ]
  },
  {
    "born": 1988,
    "died": null,
    "title": "Monokate",
    "fullName": "Monokate (Kateryna Pavlenko, Go_A)",
    "desc": "Ca sĩ, nhạc sĩ, nhà soạn nhạc và nhà nghiên cứu văn hóa dân gian người Ukraine, giọng ca chính kiêm thủ lĩnh của ban nhạc electro-folk Go_A. Cô tạo nên cơn sốt âm nhạc quốc tế sau khi đại diện Ukraine tham gia Eurovision Song Contest 2021 với bản hit \"Shum\", kết hợp độc đáo giữa kỹ thuật hát cổ truyền \"bila holos\" (white voice) và nhạc điện tử hiện đại. Ngoài Go_A, cô còn hoạt động solo dưới nghệ danh Monokate và tích cực quảng bá di sản âm nhạc dân gian Ukraine ra thế giới.",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": [
      "Entertainment",
      "Art"
    ],
    "nationality": "Ukrainian",
    "image": "https://upload.wikimedia.org/wikipedia/commons/e/e1/Kateryna_Pavlenko%2C_UNICEF_Youth_Awards_Ceremony_%28cropped%29.jpg",
    "relations": [
      "Taeyeon",
      "G-Dragon",
      "Vinh Khuất"
    ],
    "themes": []
  },
  {
    "born": 1997,
    "died": null,
    "title": "Alexander Zverev",
    "fullName": "Alexander Zverev (Sascha Zverev)",
    "desc": "Vận động viên quần vợt chuyên nghiệp hàng đầu người Đức, từng vươn lên vị trí số 2 thế giới trên bảng xếp hạng ATP. Anh sở hữu huy chương vàng đơn nam tại Thế vận hội Olympic Tokyo 2020, 2 lần vô địch ATP Finals (2018, 2021) cùng nhiều danh hiệu ATP Masters 1000. Zverev cũng từng lọt vào trận chung kết đơn nam tại các giải Grand Slam danh giá như US Open 2020 và Roland Garros 2024.",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": [
      "Sport"
    ],
    "nationality": "German",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Alexander_Zverev_%28cropped%29.jpg/500px-Alexander_Zverev_%28cropped%29.jpg",
    "relations": [
      "Carlos Alcaraz",
      "Jannik Sinner",
      "Novak Djokovic"
    ],
    "themes": [
      "Tennis"
    ]
  },
  {
    "born": 2005,
    "died": null,
    "title": "Alex Eala",
    "fullName": "Alex Eala (Alexandra Maniego Eala)",
    "desc": "Nữ vận động viên quần vợt chuyên nghiệp tài năng người Philippines, cựu học viên xuất sắc của Học viện Quần vợt Rafa Nadal (Tây Ban Nha). Cô là tay vợt Philippines đầu tiên trong lịch sử giành chức vô địch đơn nữ trẻ Grand Slam tại US Open thiếu nữ 2022, đồng thời đoạt 2 chức vô địch đôi nữ trẻ Grand Slam tại Australian Open 2020 và Roland Garros 2021. Eala được xem là niềm tự hào và ngôi sao thế hệ mới tiêu biểu của thể thao Đông Nam Á trên đấu trường quần vợt quốc tế.",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": [
      "Sport"
    ],
    "nationality": "Filipino",
    "image": "https://upload.wikimedia.org/wikipedia/commons/4/4c/Alex_Eala_%28cropped%29.jpg",
    "relations": [
      "Rafael Nadal",
      "Carlos Alcaraz",
      "Serena Williams"
    ],
    "themes": [
      "Tennis"
    ]
  }
];

for (const person of newPeople) {
  const existingIdx = RAW_DATA.findIndex(p => p.title === person.title);
  if (existingIdx !== -1) {
    console.log(`Person ${person.title} already exists at index ${existingIdx}, updating...`);
    RAW_DATA[existingIdx] = person;
  } else {
    const insertIdx = RAW_DATA.findIndex(p => p.born > person.born);
    if (insertIdx === -1) {
      RAW_DATA.push(person);
    } else {
      RAW_DATA.splice(insertIdx, 0, person);
    }
    console.log(`Added ${person.title} (born ${person.born}) to RAW_DATA.`);
  }
}

const output = 'const THEMES_DEF = ' + JSON.stringify(THEMES_DEF, null, 2) + ';\n\nconst RAW_DATA = ' + JSON.stringify(RAW_DATA, null, 2) + ';\n';
fs.writeFileSync(dataPath, output, 'utf8');
console.log(`Total people in data_v7.js now: ${RAW_DATA.length}`);
