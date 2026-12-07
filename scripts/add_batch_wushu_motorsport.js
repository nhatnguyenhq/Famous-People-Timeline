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
    "born": 1890,
    "died": 1976,
    "title": "Cao Văn Lầu",
    "fullName": "Cao Văn Lầu (Sáu Lầu, Tác giả Dạ cổ hoài lang)",
    "desc": "Nhạc sĩ, nghệ nhân đờn ca tài tử Nam Bộ và sân khấu Cải lương lừng danh của Việt Nam, thường được gọi thân mật là nhạc sĩ Sáu Lầu. Ông là tác giả của kiệt tác bất hủ \"Dạ cổ hoài lang\" (Đêm khuya nghe tiếng trống nhớ chồng) sáng tác vào năm 1919 tại Bạc Liêu, khởi nguồn trực tiếp cho bản \"Vọng cổ\" – linh hồn và trụ cột của nghệ thuật Cải lương Nam Bộ suốt hơn một thế kỷ. Tác phẩm của ông mang giai điệu nức nở, trữ tình sâu lắng về nỗi niềm người phụ nữ trong xã hội cũ, đưa tên tuổi ông trở thành một trong những bậc tiền bối khai sáng vĩ đại nhất của nền âm nhạc cổ truyền dân tộc Việt Nam.",
    "color": "#e46a6a",
    "position": "top",
    "primary_tag": "Art",
    "tags": [
      "Art"
    ],
    "nationality": "Vietnamese",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/T%C6%B0%E1%BB%A3ng_Cao_V%C4%83n_L%E1%BA%A7u.jpg/500px-T%C6%B0%E1%BB%A3ng_Cao_V%C4%83n_L%E1%BA%A7u.jpg",
    "relations": [
      "Út Trà Ôn",
      "Văn Cao",
      "Phạm Duy"
    ],
    "themes": []
  },
  {
    "born": 1967,
    "died": 1996,
    "title": "Lê Công Tuấn Anh",
    "fullName": "Lê Công Tuấn Anh (Lê Công, Quang Đông-ki-sốt)",
    "desc": "Nam tài tử điện ảnh và nghệ sĩ kịch nghệ tài hoa bạc mệnh bậc nhất của nền điện ảnh Việt Nam thập niên 1990. Với vẻ ngoài thư sinh, đôi mắt đượm buồn và nét diễn xuất chân thật, đầy nội tâm, anh vụt sáng thành thần tượng của hàng triệu khán giả qua vai diễn chàng sinh viên y khoa Quang \"Đông ki sốt\" trong bộ phim kinh điển \"Vị đắng tình yêu\" (1990 - giải Nam diễn viên chính xuất sắc nhất tại LHP Việt Nam lần thứ 10). Anh liên tiếp gặt hái 3 giải Mai Vàng và ghi dấu ấn sâu đậm qua các phim nổi tiếng như \"Em còn nhớ hay em đã quên\", \"Vòng vây tội lỗi\", \"Anh chỉ có mình em\", trước khi qua đời bi kịch ở tuổi 29 để lại niềm tiếc thương vô hạn trong lòng công chúng.",
    "color": "#ff006e",
    "position": "top",
    "primary_tag": "Entertainment",
    "tags": [
      "Entertainment",
      "Art"
    ],
    "nationality": "Vietnamese",
    "image": "",
    "relations": [
      "Trần Anh Hùng",
      "Lương Triều Vỹ",
      "Xuân Bắc"
    ],
    "themes": []
  },
  {
    "born": 1979,
    "died": null,
    "title": "Nguyễn Thúy Hiền",
    "fullName": "Nguyễn Thúy Hiền (Cô gái vàng Wushu Việt Nam)",
    "desc": "Cựu vận động viên Wushu huyền thoại của thể thao Việt Nam, được mệnh danh là \"Cô gái vàng của thể thao Việt Nam\". Ở tuổi 14 (năm 1993), cô làm nên lịch sử khi trở thành vận động viên Việt Nam đầu tiên đoạt Huy chương Vàng tại Giải vô địch Wushu thế giới (World Wushu Championships) ở nội dung Đao thuật. Trong suốt sự nghiệp lẫy lừng, cô đã giành 7 Huy chương Vàng thế giới, 2 Huy chương Vàng châu Á, 8 Huy chương Vàng SEA Games và 2 Huy chương Vàng Đại hội Thể thao toàn quốc, là biểu tượng kiệt xuất đặt nền móng đưa Wushu và thể thao Việt Nam vươn tầm đỉnh cao quốc tế.",
    "color": "#55a630",
    "position": "top",
    "primary_tag": "Sport",
    "tags": [
      "Sport"
    ],
    "nationality": "Vietnamese",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/NGUY%E1%BB%84N_TH%C3%9AY_HI%E1%BB%80N.jpg/500px-NGUY%E1%BB%84N_TH%C3%9AY_HI%E1%BB%80N.jpg",
    "relations": [
      "Dương Thúy Vi",
      "Nguyễn Trần Duy Nhất",
      "Nguyễn Thị Ánh Viên"
    ],
    "themes": []
  },
  {
    "born": 1981,
    "died": null,
    "title": "Ali Al-Habsi",
    "fullName": "Ali Al-Habsi (Ali Abdullah Harib Al-Habsi, Thủ môn Oman)",
    "desc": "Cựu thủ môn bóng đá chuyên nghiệp huyền thoại người Oman, một trong những cầu thủ xuất sắc nhất lịch sử bóng đá Tây Á và vịnh Ba Tư. Anh là cầu thủ người Ả Rập vùng Vịnh đầu tiên thi đấu tại giải Ngoại hạng Anh (Premier League) trong màu áo Bolton Wanderers và Wigan Athletic, góp công lớn giúp Wigan Athletic làm nên cơn địa chấn khi đánh bại Manchester City để vô địch Cúp FA (FA Cup) năm 2013. Là thủ quân lâu năm của đội tuyển quốc gia Oman với 136 lần khoác áo, anh từng 4 lần liên tiếp được bầu chọn là Thủ môn xuất sắc nhất Cúp bóng đá vịnh Ả Rập (Gulf Cup of Nations).",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": [
      "Sport"
    ],
    "nationality": "Arab",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Ali_Al-Habsi_27-02-2016_1.jpg/500px-Ali_Al-Habsi_27-02-2016_1.jpg",
    "relations": [
      "Tim Cahill",
      "Park Ji-sung",
      "Son Heung-min"
    ],
    "themes": [
      "Football"
    ]
  },
  {
    "born": 1987,
    "died": null,
    "title": "Sebastian Vettel",
    "fullName": "Sebastian Vettel (Tay đua F1 4 lần Vô địch Thế giới)",
    "desc": "Cựu tay đua xe Công thức 1 (Formula One) huyền thoại người Đức, một trong những tay đua vĩ đại và thành công nhất trong lịch sử môn thể thao tốc độ. Anh đã thống trị F1 khi giành 4 chức Vô địch Thế giới liên tiếp (2010, 2011, 2012, 2013) cùng đội đua Red Bull Racing, đồng thời giữ kỷ lục là Nhà vô địch Thế giới trẻ tuổi nhất trong lịch sử F1 (23 tuổi 134 ngày vào năm 2010). Với 53 chiến thắng chặng Grand Prix và 122 lần bước lên bục podium trong sự nghiệp thi đấu cho BMW Sauber, Toro Rosso, Red Bull, Ferrari và Aston Martin, anh là tượng đài thể thao kiệt xuất của nước Đức thế kỷ 21.",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": [
      "Sport"
    ],
    "nationality": "German",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Sebastian_Vettel_at_the_2026_Italian_Grand_Prix.jpg/500px-Sebastian_Vettel_at_the_2026_Italian_Grand_Prix.jpg",
    "relations": [
      "Lewis Hamilton",
      "Max Verstappen",
      "Marc Márquez"
    ],
    "themes": []
  },
  {
    "born": 1991,
    "died": null,
    "title": "Zohran Mamdani",
    "fullName": "Zohran Kwame Mamdani (Nghị sĩ bang New York, DSA)",
    "desc": "Chính trị gia, nhà hoạt động xã hội và nhà tổ chức cộng đồng người Mỹ (thuộc Đảng Dân chủ và cánh Xã hội Dân chủ Hoa Kỳ - DSA), thành viên Viện Dân biểu bang New York (New York State Assembly) đại diện cho khu vực Astoria, Queens từ năm 2021. Là con trai của học giả danh tiếng Mahmood Mamdani và nữ đạo diễn điện ảnh lừng danh Mira Nair, ông nổi tiếng với các chính sách tiến bộ quyết liệt về nhà ở xã hội cho người thu nhập thấp, cải cách tiền thuê nhà, phát triển hệ thống xe buýt công cộng miễn phí (\"Fix The MTA\") và bảo vệ quyền lợi người lao động nhập cư tại thành phố New York.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": [
      "Political"
    ],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Zohran_Mamdani_05.25.25_%28b%29_%28cropped%29.jpg/500px-Zohran_Mamdani_05.25.25_%28b%29_%28cropped%29.jpg",
    "relations": [
      "Barack Obama",
      "Bo Burnham",
      "Joshua Wong"
    ],
    "themes": []
  },
  {
    "born": 1993,
    "died": null,
    "title": "Marc Márquez",
    "fullName": "Marc Márquez (Marc Márquez Alentà, 8 lần Vô địch Thế giới MotoGP)",
    "desc": "Tay đua xe mô tô phân khối lớn chuyên nghiệp huyền thoại người Tây Ban Nha, một trong những tay đua vĩ đại và liều lĩnh nhất lịch sử giải đua MotoGP. Anh đã giành tổng cộng 8 chức Vô địch Thế giới Grand Prix xe mô tô, trong đó có 6 chức vô địch hạng đua cao nhất MotoGP (2013, 2014, 2016, 2017, 2018, 2019) cùng đội Repsol Honda. Nổi tiếng với phong cách thi đấu cống hiến, kỹ thuật ôm cua góc nghiêng cực đại cùng những pha \"cứu xe\" không tưởng, Márquez là biểu tượng thống trị của làng đua xe hai bánh thế giới hiện đại.",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": [
      "Sport"
    ],
    "nationality": "Spanish",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Marc_Marquez_at_the_2026_Spanish_Grand_Prix_%28cropped%29.jpg/500px-Marc_Marquez_at_the_2026_Spanish_Grand_Prix_%28cropped%29.jpg",
    "relations": [
      "Rafael Nadal",
      "Max Verstappen",
      "Sebastian Vettel"
    ],
    "themes": []
  },
  {
    "born": 1993,
    "died": null,
    "title": "Dương Thúy Vi",
    "fullName": "Dương Thúy Vi (Nữ hoàng Wushu Việt Nam)",
    "desc": "Nữ vận động viên Wushu xuất sắc hàng đầu của thể thao Việt Nam, người kế tục xứng đáng thế hệ vàng của Nguyễn Thúy Hiền. Cô là vận động viên duy nhất trong lịch sử thể thao Việt Nam đoạt trọn bộ Huy chương Vàng ở cả 4 đấu trường danh giá: SEA Games (6 HCV), ASIAD (Huy chương Vàng Kiếm thuật & Thương thuật tại ASIAD Incheon 2014), Giải vô địch Wushu thế giới và Đại hội Thể thao Thế giới (World Games 2022). Với phong thái thi đấu đĩnh đạc, kỹ thuật điêu luyện và sự bền bỉ hiếm có, cô được tôn vinh là \"Nữ hoàng Wushu\" của thể thao nước nhà.",
    "color": "#55a630",
    "position": "top",
    "primary_tag": "Sport",
    "tags": [
      "Sport"
    ],
    "nationality": "Vietnamese",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/D%C6%B0%C6%A1ng_Th%C3%BAy_Vi.jpg/500px-D%C6%B0%C6%A1ng_Th%C3%BAy_Vi.jpg",
    "relations": [
      "Nguyễn Thúy Hiền",
      "Nguyễn Thị Ánh Viên",
      "Hoàng Xuân Vinh"
    ],
    "themes": []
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
