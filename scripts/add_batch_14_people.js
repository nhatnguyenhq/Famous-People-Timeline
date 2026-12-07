const fs = require('fs');

const dataPath = 'c:/Users/pedro/.agent/famous_people_timeline/data_v7.js';
let content = fs.readFileSync(dataPath, 'utf8');

const mod = content
  .replace('const THEMES_DEF =', 'var THEMES_DEF =')
  .replace('const RAW_DATA =', 'var RAW_DATA =');

const fn = new Function(mod + '; return { THEMES_DEF, RAW_DATA };');
const { THEMES_DEF, RAW_DATA } = fn();

const batch14 = [
  // 1. Olof Palme (1927)
  {
    "born": 1927,
    "died": 1986,
    "title": "Olof Palme",
    "fullName": "Olof Palme (Sven Olof Joachim Palme, Thủ tướng Thụy Điển)",
    "desc": "Nhà chính trị và nhà lãnh đạo lỗi lạc người Thụy Điển, Thủ tướng Thụy Điển hai nhiệm kỳ (1969–1976 và 1982–1986) kiêm lãnh tụ Đảng Dân chủ Xã hội (SAP). Ông là kiến trúc sư đưa mô hình nhà nước phúc lợi Bắc Âu lên đỉnh cao, đồng thời là chính khách phương Tây có tiếng nói độc lập và dũng cảm hàng đầu: mạnh mẽ phản đối Chiến tranh Việt Nam của Mỹ và lên án chế độ Apartheid ở Nam Phi. Ngày 28 tháng 2 năm 1986, ông bị ám sát bằng súng ngay trên đường phố Stockholm khi đang đi bộ về nhà từ rạp chiếu phim cùng vợ, để lại một trong những vụ án chấn động nhất lịch sử hiện đại.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "Scandinavian",
    "image": "https://upload.wikimedia.org/wikipedia/commons/b/bc/Olof_Palme_1974_%28cropped%29.jpg",
    "relations": ["Fidel Castro", "Nelson Mandela", "Pedro Sánchez"],
    "themes": []
  },
  // 2. Bernie Sanders (1941)
  {
    "born": 1941,
    "died": null,
    "title": "Bernie Sanders",
    "fullName": "Bernie Sanders (Bernard Sanders, Thượng nghị sĩ Hoa Kỳ)",
    "desc": "Chính trị gia và nhà hoạt động xã hội người Mỹ, Thượng nghị sĩ độc lập đại diện cho bang Vermont từ năm 2007 và là chính khách độc lập phục vụ lâu năm nhất trong lịch sử Quốc hội Hoa Kỳ. Tự nhận theo chủ nghĩa xã hội dân chủ, ông từng tạo nên \"cơn địa chấn chính trị\" trong các kỳ bầu cử sơ bộ Tổng thống của Đảng Dân chủ năm 2016 và 2020, là ngọn cờ đầu thúc đẩy các cải cách tiến bộ sâu rộng: y tế toàn dân miễn phí (Medicare for All), miễn học phí đại học công và chống bất bình đẳng thu nhập.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Bernie_Sanders_February_2026_%28cropped%29.jpg/500px-Bernie_Sanders_February_2026_%28cropped%29.jpg",
    "relations": ["Barack Obama", "Joe Biden", "Zohran Mamdani"],
    "themes": []
  },
  // 3. Meryl Streep (1949)
  {
    "born": 1949,
    "died": null,
    "title": "Meryl Streep",
    "fullName": "Meryl Streep (Mary Louise Streep, Kỷ lục 21 đề cử Oscar)",
    "desc": "Nữ diễn viên vĩ đại bậc nhất trong lịch sử điện ảnh thế giới, được giới phê bình tôn xưng là \"đệ nhất minh tinh của thế hệ mình\". Bà giữ kỷ lục vô tiền khoáng hậu với 21 lần nhận đề cử giải Oscar (giành 3 tượng vàng qua các phim Kramer vs. Kramer, Sophie's Choice, The Iron Lady) cùng kỷ lục 32 đề cử Quả cầu vàng (giành 9 giải). Nổi danh với khả năng biến hóa ngữ điệu siêu phàm và chiều sâu nội tâm kinh ngạc qua các kiệt tác The Deer Hunter, The Bridges of Madison County, The Devil Wears Prada, Doubt.",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": ["Entertainment", "Art"],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Meryl_Streep-_Press_conference_for_the_film_%22The_Devil_Wears_Prada_2%22_-_55194765350_%28cropped1%29.jpg/500px-Meryl_Streep-_Press_conference_for_the_film_%22The_Devil_Wears_Prada_2%22_-_55194765350_%28cropped1%29.jpg",
    "relations": ["Leonardo DiCaprio", "Woody Allen", "Brad Pitt"],
    "themes": []
  },
  // 4. John Malkovich (1953)
  {
    "born": 1953,
    "died": null,
    "title": "John Malkovich",
    "fullName": "John Malkovich (John Gavin Malkovich, Being John Malkovich)",
    "desc": "Nam diễn viên, đạo diễn và nhà sản xuất phim gạo cội người Mỹ, nổi tiếng với phong thái biểu cảm đặc trưng, giọng nói cuốn hút và khả năng hóa thân xuất thần vào những nhân vật lập dị, thâm trầm, phản diện trí tuệ. Từng 2 lần nhận đề cử giải Oscar cho Nam diễn viên phụ xuất sắc nhất qua Places in the Heart và In the Line of Fire, đồng thời ghi dấu ấn kinh điển trong bộ phim siêu thực mang tên chính mình Being John Malkovich (1999), Dangerous Liaisons, Con Air, The Sheltering Sky.",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": ["Entertainment", "Art"],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/John_Malkovich%2C_Berlinale_2023_%28cropped%29.jpg/500px-John_Malkovich%2C_Berlinale_2023_%28cropped%29.jpg",
    "relations": ["Cameron Diaz", "Brad Pitt", "Woody Allen"],
    "themes": []
  },
  // 5. Gustavo Petro (1960)
  {
    "born": 1960,
    "died": null,
    "title": "Gustavo Petro",
    "fullName": "Gustavo Petro (Gustavo Francisco Petro Urrego, Tổng thống Colombia)",
    "desc": "Nhà kinh tế học và chính trị gia người Colombia, Tổng thống thứ 34 của Colombia từ năm 2022 và là nhà lãnh đạo cánh tả đầu tiên trong lịch sử hiện đại của quốc gia Nam Mỹ này. Thời trẻ từng tham gia phong trào du kích đô thị M-19 trước khi giải giáp hòa nhập chính trị dân chủ, ông từng giữ chức Thượng nghị sĩ và Thị trưởng Bogotá. Trên cương vị Tổng thống, ông theo đuổi chính sách \"Hòa bình toàn diện\", bảo vệ rừng Amazon, chuyển đổi năng lượng xanh và đấu tranh chống bất bình đẳng xã hội sâu sắc.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "Latin American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Foto_Oficial_Presidente_Gustavo_Petro_%283x4_cropped%29.jpg/500px-Foto_Oficial_Presidente_Gustavo_Petro_%283x4_cropped%29.jpg",
    "relations": ["Gabriel García Márquez", "Hugo Chávez", "Javier Milei"],
    "themes": []
  },
  // 6. Tom Cruise (1962)
  {
    "born": 1962,
    "died": null,
    "title": "Tom Cruise",
    "fullName": "Tom Cruise (Thomas Cruise Mapother IV, Ethan Hunt, Top Gun)",
    "desc": "Siêu sao điện ảnh và nhà sản xuất phim hàng đầu người Mỹ, một trong những nam diễn viên có sức hút phòng vé bền bỉ nhất lịch sử Hollywood. Nổi tiếng với việc tự mình thực hiện các pha hành động mạo hiểm nguy hiểm bậc nhất mà không cần đóng thế, ông là linh hồn của loạt bom tấn huyền thoại Mission: Impossible (vai Ethan Hunt), Top Gun & Top Gun: Maverick, Rain Man, Jerry Maguire, The Last Samurai, Minority Report, Edge of Tomorrow.",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": ["Entertainment"],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Tom_Cruise_at_53rd_Saturn_Awards_2026-01.jpg/500px-Tom_Cruise_at_53rd_Saturn_Awards_2026-01.jpg",
    "relations": ["Brad Pitt", "Cameron Diaz", "Leonardo DiCaprio"],
    "themes": []
  },
  // 7. Brad Pitt (1963)
  {
    "born": 1963,
    "died": null,
    "title": "Brad Pitt",
    "fullName": "Brad Pitt (William Bradley Pitt, Đoạt 2 giải Oscar)",
    "desc": "Nam tài tử điện ảnh và nhà sản xuất phim quyền lực bậc nhất người Mỹ, biểu tượng văn hóa đại chúng toàn cầu từ thập niên 1990 đến nay. Từng đoạt 2 giải Oscar (Nam diễn viên phụ xuất sắc nhất trong Once Upon a Time in Hollywood năm 2019 và Phim hay nhất với tư cách nhà sản xuất phim 12 Years a Slave năm 2013). Sự nghiệp của ông ghi dấu qua hàng loạt kiệt tác điện ảnh như Fight Club, Seven, Inglourious Basterds, The Curious Case of Benjamin Button, Moneyball, Ocean's Eleven.",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": ["Entertainment"],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Brad_Pitt-69858.jpg/500px-Brad_Pitt-69858.jpg",
    "relations": ["Tom Cruise", "John Malkovich", "Leonardo DiCaprio"],
    "themes": []
  },
  // 8. Yamandú Orsi (1967)
  {
    "born": 1967,
    "died": null,
    "title": "Yamandú Orsi",
    "fullName": "Yamandú Orsi (Yamandú Ramón Antonio Orsi Martínez, Tổng thống Uruguay)",
    "desc": "Chính trị gia và cựu giáo viên lịch sử người Uruguay, Tổng thống đắc cử của Uruguay (nhiệm kỳ 2025–2030) đại diện cho liên minh cánh tả Mặt trận Rộng rãi (Frente Amplio). Ông từng có hai nhiệm kỳ làm Thị trưởng tỉnh Canelones (2015–2024), nổi tiếng với đường lối lãnh đạo thực tế, cởi mở, ôn hòa, là học trò và người kế tục phong cách bình dân, gần gũi của cựu Tổng thống huyền thoại José Mujica.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "Latin American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Yamand%C3%BA_Orsi_2025.jpg/500px-Yamand%C3%BA_Orsi_2025.jpg",
    "relations": ["José Mujica", "Gustavo Petro", "Javier Milei"],
    "themes": []
  },
  // 9. Javier Milei (1970)
  {
    "born": 1970,
    "died": null,
    "title": "Javier Milei",
    "fullName": "Javier Milei (Javier Gerardo Milei, Tổng thống Argentina)",
    "desc": "Nhà kinh tế học và chính trị gia người Argentina, Tổng thống Argentina từ tháng 12 năm 2023. Tự nhận là một \"nhà tư bản vô chính phủ\" (anarcho-capitalist) và người theo chủ nghĩa tự do cá nhân triệt để, ông nổi lên như một hiện tượng truyền thông với biểu tượng \"chiếc cưa máy\" đại diện cho quyết tâm cắt giảm chi tiêu công. Sau khi đắc cử, ông đã thực thi liệu pháp sốc kinh tế quyết liệt: đóng cửa nhiều bộ ngành, bãi bỏ kiểm soát giá, cắt giảm thâm hụt tài khóa để khống chế lạm phát, đồng thời duy trì liên minh chiến lược chặt chẽ với phương Tây.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "Latin American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Javier_Milei_in_pull-aside_meeting_at_the_United_Nations_Headquarters_%283x4_cropped%29.jpg/500px-Javier_Milei_in_pull-aside_meeting_at_the_United_Nations_Headquarters_%283x4_cropped%29.jpg",
    "relations": ["Nayib Bukele", "Gustavo Petro", "Elon Musk"],
    "themes": []
  },
  // 10. Cameron Diaz (1972)
  {
    "born": 1972,
    "died": null,
    "title": "Cameron Diaz",
    "fullName": "Cameron Diaz (Cameron Michelle Diaz, The Mask, Charlie's Angels)",
    "desc": "Nữ diễn viên và người mẫu nổi tiếng người Mỹ, một trong những \"nữ hoàng phòng vé\" có thù lao cao nhất Hollywood thập niên 1990–2000. Vụt sáng thành ngôi sao toàn cầu ngay từ vai diễn đầu tay trong The Mask (1994) đóng cùng Jim Carrey, cô khẳng định sức hút qua các phim kinh điển thể loại hài - lãng mạn và hành động như There's Something About Mary, Charlie's Angels, lồng tiếng cho Công chúa Fiona trong loạt phim hoạt hình bom tấn Shrek, cùng các vai diễn tâm lý nhận 4 đề cử Quả cầu vàng như Being John Malkovich, Vanilla Sky, Gangs of New York.",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": ["Entertainment"],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Cameron_Diaz_at_WWD_Style_Awards_2026-1998.jpg/500px-Cameron_Diaz_at_WWD_Style_Awards_2026-1998.jpg",
    "relations": ["Tom Cruise", "John Malkovich", "Leonardo DiCaprio"],
    "themes": []
  },
  // 11. Pedro Sánchez (1972)
  {
    "born": 1972,
    "died": null,
    "title": "Pedro Sánchez",
    "fullName": "Pedro Sánchez (Pedro Sánchez Pérez-Castejón, Thủ tướng Tây Ban Nha)",
    "desc": "Nhà kinh tế học và chính trị gia người Tây Ban Nha, Thủ tướng Chính phủ Tây Ban Nha từ năm 2018 và là Tổng Bí thư Đảng Công nhân Xã hội Tây Ban Nha (PSOE). Lên nắm quyền sau cuộc bỏ phiếu bất tín nhiệm lịch sử năm 2018, ông lãnh đạo đất nước qua các cuộc bầu cử phức tạp và thiết lập chính phủ liên minh cánh tả đầu tiên của Tây Ban Nha thời hiện đại, nổi bật với các chính sách tiến bộ về an sinh xã hội, năng lượng tái tạo, bình đẳng giới và tăng lương tối thiểu.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "Spanish",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Pedro_S%C3%A1nchez_2026_Portrait_%283x4_cropped%29.jpg/500px-Pedro_S%C3%A1nchez_2026_Portrait_%283x4_cropped%29.jpg",
    "relations": ["Emmanuel Macron", "Justin Trudeau", "Olof Palme"],
    "themes": []
  },
  // 12. Keiko Fujimori (1975)
  {
    "born": 1975,
    "died": null,
    "title": "Keiko Fujimori",
    "fullName": "Keiko Fujimori (Keiko Sofía Fujimori Higuchi, Lãnh đạo Fuerza Popular)",
    "desc": "Nữ chính trị gia và doanh nhân người Peru gốc Nhật, lãnh đạo đảng Lực lượng Nhân dân (Fuerza Popular) và là người kế tục phong trào chính trị của cha mình - cựu Tổng thống Alberto Fujimori. Từng đảm nhận vai trò Đệ nhất phu nhân Peru khi mới 19 tuổi (1994–2000) và là nghị sĩ Quốc hội, bà là gương mặt trung tâm của phe bảo thủ cánh hữu Peru, từng ba lần liên tiếp lọt vào vòng hai của các cuộc bầu cử Tổng thống Peru (2011, 2016, 2021) với kết quả sít sao.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "Latin American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Pdta._Keiko_Fujimori_%283x4_cropped%29.jpg/500px-Pdta._Keiko_Fujimori_%283x4_cropped%29.jpg",
    "relations": ["Gustavo Petro", "Javier Milei", "Yamandú Orsi"],
    "themes": []
  },
  // 13. Nayib Bukele (1981)
  {
    "born": 1981,
    "died": null,
    "title": "Nayib Bukele",
    "fullName": "Nayib Bukele (Nayib Armando Bukele Ortez, Tổng thống El Salvador)",
    "desc": "Doanh nhân và chính trị gia người El Salvador gốc Palestine, Tổng thống El Salvador từ năm 2019 (tái đắc cử vang dội năm 2024). Ông nổi tiếng toàn cầu với chiến dịch bàn tay sắt trấn áp tội phạm quy mô lớn chưa từng có, bắt giữ hơn 70.000 thành viên các băng đảng khét tiếng (MS-13, Barrio 18), biến El Salvador từ quốc gia có tỷ lệ giết người cao nhất thế giới thành nước an toàn hàng đầu châu Mỹ Latinh. Ông cũng đưa El Salvador thành nước đầu tiên trên thế giới công nhận Bitcoin là tiền tệ pháp định hợp pháp.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "Latin American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Presidente_Nayib_Bukele_%28cropped%29.jpg/500px-Presidente_Nayib_Bukele_%28cropped%29.jpg",
    "relations": ["Javier Milei", "Gustavo Petro", "Elon Musk"],
    "themes": []
  },
  // 14. Triệu Lôi (1986)
  {
    "born": 1986,
    "died": null,
    "title": "Triệu Lôi",
    "fullName": "Triệu Lôi (Zhao Lei, 赵雷, Nhạc sĩ Thành Đô)",
    "desc": "Nhạc sĩ, ca sĩ kiêm nghệ sĩ guitar nhạc dân gian (indie folk / folk rock) đương đại tiêu biểu hàng đầu Trung Quốc. Nổi tiếng với chất giọng mộc mạc, hoài niệm, ca từ đậm chất thơ và phản ánh tâm sự người trẻ qua các bản hit kinh điển như \"Thành Đô\" (Chengdu - ca khúc tạo nên cơn sốt văn hóa du lịch toàn quốc), \"Họa\", \"Người thiếu niên phương Nam\", \"Mười tám tuổi\".",
    "color": "#ff006e",
    "position": "bottom",
    "primary_tag": "Entertainment",
    "tags": ["Entertainment"],
    "nationality": "Chinese",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Photo_zhaolei.jpg/500px-Photo_zhaolei.jpg",
    "relations": ["Châu Kiệt Luân", "Trịnh Trung Kiên", "Vinh Khuất"],
    "themes": []
  }
];

let added = 0;
for (const person of batch14) {
  const existingIdx = RAW_DATA.findIndex(p => p.title === person.title);
  if (existingIdx !== -1) {
    console.log(`[UPDATE] ${person.title} already exists, updating...`);
    RAW_DATA[existingIdx] = person;
  } else {
    const insertIdx = RAW_DATA.findIndex(p => p.born > person.born);
    if (insertIdx === -1) {
      RAW_DATA.push(person);
    } else {
      RAW_DATA.splice(insertIdx, 0, person);
    }
    console.log(`[ADD] ${person.title} (born ${person.born}) added.`);
    added++;
  }
}

const output = 'const THEMES_DEF = ' + JSON.stringify(THEMES_DEF, null, 2) + ';\n\nconst RAW_DATA = ' + JSON.stringify(RAW_DATA, null, 2) + ';\n';
fs.writeFileSync(dataPath, output, 'utf8');
console.log(`Added ${added} people. Total in data_v7.js now: ${RAW_DATA.length}`);
