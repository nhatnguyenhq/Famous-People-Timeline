const fs = require('fs');

const dataPath = 'c:/Users/pedro/.agent/famous_people_timeline/data_v7.js';
let content = fs.readFileSync(dataPath, 'utf8');

const mod = content
  .replace('const THEMES_DEF =', 'var THEMES_DEF =')
  .replace('const RAW_DATA =', 'var RAW_DATA =');

const fn = new Function(mod + '; return { THEMES_DEF, RAW_DATA };');
const { THEMES_DEF, RAW_DATA } = fn();

const batch18 = [
  // 1. Sĩ Nhiếp
  {
    "born": 137,
    "died": 226,
    "title": "Sĩ Nhiếp",
    "fullName": "Sĩ Nhiếp (Shi Xie, Sĩ Vương, Nam Giao học tổ, 士燮)",
    "desc": "Thái thú quận Giao Chỉ thời Đông Hán và thời Tam Quốc, nhân vật cai trị có tầm ảnh hưởng sâu rộng bậc nhất lịch sử phương Nam, được sử gia và dân gian Việt Nam tôn xưng là \"Sĩ Vương\" hay \"Nam Giao học tổ\". Là người quận Thương Ngô gốc nước Lỗ, ông cai quản Giao Châu hơn 40 năm trong giai đoạn Trung nguyên loạn lạc thời Tam Quốc, giữ cho cõi Nam được thái bình, yên ổn và thịnh vượng kinh tế. Ông tích cực truyền bá Nho học, chữ Hán, văn hóa lễ nhạc và tạo điều kiện cho Phật giáo sơ kỳ nở rộ tại trung tâm Luy Lâu (Bắc Ninh). Trong thời Tam Quốc, ông quy phục Tôn Quyền và được Đông Ngô gia phong tước Long Biên hầu, An Viễn tướng quân.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "Chinese",
    "image": "",
    "relations": ["Tôn Quyền", "Tào Tháo", "Lưu Bị"],
    "themes": ["Tam Quoc"]
  },
  // 2. Lý Anh Tông
  {
    "born": 1136,
    "died": 1175,
    "title": "Lý Anh Tông",
    "fullName": "Lý Anh Tông (Lý Thiên Tộ, Hoàng đế thứ 6 triều Lý)",
    "desc": "Vị hoàng đế thứ 6 của triều đại nhà Lý, trị vì đất nước suốt 37 năm (1138–1175). Lên ngôi khi mới 2 tuổi, ông được các đại thần tài năng và trung liệt như Thái sư Đỗ Anh Vũ và đặc biệt là Thái phó Tô Hiến Thành hết lòng phụ chính, giữ vững kỷ cương triều chính và củng cố vững chắc quốc phòng. Dưới triều đại của ông, Đại Việt liên tiếp đánh lui các cuộc quấy nhiễu của Chân Lạp, Ngưu Hống, dẹp yên loạn Thân Lợi và quy hoạch thương cảng Vân Đồn thành trung tâm mậu dịch hàng hải quốc tế sầm uất. Năm 1164, triều Nam Tống đã chính thức ban chiếu sắc phong ông là \"An Nam quốc vương\", lần đầu tiên thừa nhận vị thế độc lập chủ quyền trọn vẹn của quốc gia Đại Việt trên bình diện bang giao quốc tế.",
    "color": "#5b1a99",
    "position": "top",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "Vietnamese",
    "image": "",
    "relations": ["Tô Hiến Thành", "Lý Thường Kiệt", "Lý Huệ Tông"],
    "themes": []
  },
  // 3. Lý Long Tường
  {
    "born": 1174,
    "died": 1255,
    "title": "Lý Long Tường",
    "fullName": "Lý Long Tường (Lee Yong-sang, Hoa Sơn Tướng quân, 花山將軍)",
    "desc": "Hoàng tử triều Lý Việt Nam và là vị tướng quân anh hùng đánh giặc lừng danh trong lịch sử Cao Ly (Hàn Quốc), thủy tổ của dòng họ Lý Hoa Sơn. Là con thứ 7 của vua Lý Anh Tông, sau khi nhà Trần thay thế nhà Lý năm 1226, ông cùng tôn thất vượt ngàn trùng hải trình sang tị nạn tại vương quốc Cao Ly và được vua Cao Ly Gojong (Cao Tông) tiếp đón trọng hậu, ban thực ấp tại phủ Hoa Sơn (Hwasan). Năm 1253, khi quân Mông Cổ xâm lược Cao Ly lần thứ 5, dù tuổi đã gần 80, Lý Long Tường vẫn quật cường cưỡi ngựa trắng chỉ huy quân dân huyện Ung Tân (Ongjin) đắp thành lũy kiên cường chống trả suốt 5 tháng, đánh bại hoàn toàn đại quân Mông Cổ. Chiến công hiển hách được vua Cao Ly ngợi khen, lập bia ghi công và phong tặng danh hiệu \"Hoa Sơn Tướng quân\".",
    "color": "#780606",
    "position": "top",
    "primary_tag": "Military",
    "tags": ["Military"],
    "nationality": "Vietnamese",
    "image": "",
    "relations": ["Lý Anh Tông", "Tô Hiến Thành", "Trần Thủ Độ"],
    "themes": []
  },
  // 4. Nguyễn Thiếp
  {
    "born": 1723,
    "died": 1804,
    "title": "Nguyễn Thiếp",
    "fullName": "Nguyễn Thiếp (La Sơn Phu Tử, Khải Xuyên, Hạnh Am)",
    "desc": "Danh sĩ, xử sĩ và nhà giáo dục lỗi lạc thời Lê mạt – Tây Sơn, được người đời và hậu thế kính cẩn tôn xưng là La Sơn Phu Tử. Nổi tiếng học vấn uyên thâm, khí tiết thanh cao và thấu triệt thời thế, ông từng ẩn cư dạy học tại núi Bùi Phong và Thiên Nhẫn trước khi được Hoàng đế Quang Trung Nguyễn Huệ ba lần gửi chiếu thư cầu hiền chân thành mời ra giúp nước. Nhận lời phò tá Tây Sơn, ông giữ chức Viện trưởng Viện Sùng chính, chủ trì việc dịch các bộ sách Tứ thư, Ngũ kinh từ chữ Hán sang chữ Nôm để phổ biến nền giáo dục thực học, đồng thời hiến nhiều mưu kế chiến lược quý báu giúp vua Quang Trung hành quân thần tốc đánh tan 29 vạn quân Mãn Thanh năm 1789.",
    "color": "#5e239d",
    "position": "top",
    "primary_tag": "Philosophy",
    "tags": ["Philosophy", "Literature"],
    "nationality": "Vietnamese",
    "image": "",
    "relations": ["Lê Quý Đôn", "Nguyễn Nhạc", "Lê Ngọc Hân"],
    "themes": []
  },
  // 5. Harriet Tubman
  {
    "born": 1822,
    "died": 1913,
    "title": "Harriet Tubman",
    "fullName": "Harriet Tubman (Araminta Ross, Moses của người da màu)",
    "desc": "Nhà hoạt động bãi nô, nhà giải phóng nhân đạo và nhà đấu tranh vì quyền phụ nữ vĩ đại người Mỹ gốc Phi, biểu tượng bất diệt cho lòng quả cảm và khát vọng tự do của nhân loại. Sinh ra trong thân phận nô lệ, sau khi tự giải thoát cho bản thân, bà đã dũng cảm mạo hiểm tính mạng thực hiện khoảng 13 chuyến hành trình bí mật trên \"Đường sắt Ngầm\" (Underground Railroad) để giải cứu khoảng 70 người nô lệ mà chưa từng để mất một ai. Trong Nội chiến Hoa Kỳ, bà phục vụ quân đội Liên bang miền Bắc với tư cách trinh sát và gián điệp, trở thành người phụ nữ đầu tiên chỉ huy một chiến dịch quân sự giải phóng hơn 700 nô lệ tại cuộc đột kích sông Combahee, đồng thời tích cực cống hiến cho phong trào đòi quyền bầu cử cho phụ nữ lúc cuối đời.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political"],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Carte-de-visite_portrait_of_Harriet_Tubman_%28cropped%29.jpg/500px-Carte-de-visite_portrait_of_Harriet_Tubman_%28cropped%29.jpg",
    "relations": ["Abraham Lincoln", "Rosa Parks", "Martin Luther King Jr."],
    "themes": ["Feminism Movement"]
  },
  // 6. Lương Khải Siêu
  {
    "born": 1873,
    "died": 1929,
    "title": "Lương Khải Siêu",
    "fullName": "Lương Khải Siêu (Liang Qichao, 梁啓超, Ẩm Băng Thất chủ nhân)",
    "desc": "Nhà tư tưởng, nhà báo, học giả và nhà cải cách chính trị kiệt xuất của Trung Quốc thời cận đại, một trong những ngọn cờ đầu của phong trào Biến pháp Mậu Tuất (Bách nhật duy tân, 1898) cùng thầy là Khang Hữu Vi nhằm canh tân đất nước theo thể chế quân chủ lập hiến. Sau khi biến pháp thất bại, ông lưu vong sang Nhật Bản, sáng lập các tờ báo Thanh Nghị báo, Tân Dân tùng báo và cho ra đời những áng văn chính luận sắc sảo, cổ vũ tinh thần duy tân tự cường và khái niệm \"tân dân\", có sức cổ vũ chấn động tư tưởng trí thức Đông Á và trực tiếp truyền cảm hứng cho phong trào Đông Du của Phan Bội Châu cùng phong trào Duy Tân của Phan Châu Trinh tại Việt Nam.",
    "color": "#5b1a99",
    "position": "bottom",
    "primary_tag": "Political",
    "tags": ["Political", "Literature"],
    "nationality": "Chinese",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Liang_Qichao_portrait.jpg/500px-Liang_Qichao_portrait.jpg",
    "relations": ["Tôn Trung Sơn", "Phan Bội Châu", "Phan Châu Trinh"],
    "themes": []
  },
  // 7. Đa Minh Lương Kim Định
  {
    "born": 1915,
    "died": 1997,
    "title": "Kim Định",
    "fullName": "Đa Minh Lương Kim Định (Triết gia Kim Định, Thuyết Việt triết, An vi)",
    "desc": "Linh mục Công giáo, triết gia và giáo sư đại học lỗi lạc người Việt Nam, người sáng lập và phát triển hệ thống \"Việt triết\" cùng \"Triết lý An vi\" nhằm phục hồi và tôn vinh nền minh triết ngàn đời của văn hóa Việt tộc. Tốt nghiệp triết học và thần học tại Pháp, ông từng giảng dạy tại các trường đại học lớn như Đại học Văn khoa Sài Gòn, Đại học Vạn Hạnh và Viện Đại học Đà Lạt. Qua hơn 30 tác phẩm khảo cứu đồ sộ như Cửa khổng, Việt lý tố nguyên, Triết lý chữ Thời, Kinh Hùng Khải Triết, ông đã vận dụng Kinh Dịch, khảo cổ học, ngôn ngữ học và huyền sử Lạc Long Quân – Âu Cơ để chứng minh người Việt cổ là chủ nhân sáng tạo nên nền văn minh nông nghiệp lúa nước rực rỡ và triết lý nhân bản tâm linh độc đáo của Đông Á.",
    "color": "#5e239d",
    "position": "top",
    "primary_tag": "Philosophy",
    "tags": ["Philosophy"],
    "nationality": "Vietnamese",
    "image": "",
    "relations": ["Trần Trọng Kim", "Phan Khôi", "Bùi Văn Nam Sơn"],
    "themes": []
  },
  // 8. Anne Carson
  {
    "born": 1950,
    "died": null,
    "title": "Anne Carson",
    "fullName": "Anne Carson (Nhà thơ, Học giả cổ điển Canada)",
    "desc": "Nữ thi sĩ, nhà tiểu luận, dịch giả và học giả văn học cổ điển lừng danh người Canada. Bà được xem là một trong những tiếng nói độc đáo, uyên bác và giàu tính thể nghiệm nhất của thơ ca đương đại thế giới bằng việc hòa trộn xuất sắc giữa thi ca hiện đại, phê bình tiểu luận và thần thoại Hy Lạp cổ đại. Tác phẩm của bà nhận được nhiều giải thưởng danh giá như Giải thưởng MacArthur \"Genius Fellowship\", Giải thơ T. S. Eliot, Giải thưởng PEN và Giải thưởng Princesa de Asturias, tiêu biểu qua các thi phẩm như Autobiography of Red (1998), The Beauty of the Husband (2001), Nox (2010) cùng các bản dịch kiệt xuất về thơ Sappho và kịch Hy Lạp cổ đại.",
    "color": "#4a7c5a",
    "position": "bottom",
    "primary_tag": "Literature",
    "tags": ["Literature"],
    "nationality": "Canadian",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Anne_Carson%2C_poet%2C_at_the_2024_National_Book_Awards.jpg/500px-Anne_Carson%2C_poet%2C_at_the_2024_National_Book_Awards.jpg",
    "relations": ["Margaret Atwood", "Homer", "Wisława Szymborska"],
    "themes": []
  },
  // 9. Jon Fosse
  {
    "born": 1959,
    "died": null,
    "title": "Jon Fosse",
    "fullName": "Jon Fosse (Jon Olav Fosse, Giải Nobel Văn học 2023)",
    "desc": "Nhà viết kịch, nhà văn và nhà thơ kiệt xuất người Na Uy, chủ nhân Giải Nobel Văn học năm 2023 \"vì những vở kịch và áng văn xuôi đầy sáng tạo đã lên tiếng cho những điều không thể nói thành lời\". Viết bằng tiếng Nynorsk (tiếng Na Uy mới), các tác phẩm của ông mang phong cách tối giản giàu nhạc tính, đào sâu vào sự cô đơn, tĩnh lặng hiện sinh và bí ẩn của thân phận con người, khiến ông được mệnh danh là \"Samuel Beckett của thế kỷ 21\" và là nhà viết kịch Na Uy được dàn dựng nhiều nhất kể từ thời Henrik Ibsen. Các tác phẩm tiêu biểu gồm bộ tiểu thuyết vĩ đại Septology (Bảy phần), tiểu thuyết Melancholia và kịch phẩm Nokon kjem til å komme (Ai đó sẽ đến).",
    "color": "#4a7c5a",
    "position": "bottom",
    "primary_tag": "Literature",
    "tags": ["Literature"],
    "nationality": "Scandinavian",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Writer_Jon_Fosse_%28cropped%29.jpg/500px-Writer_Jon_Fosse_%28cropped%29.jpg",
    "relations": ["Henrik Ibsen", "Knut Hamsun", "Milan Kundera"],
    "themes": ["Giai Nobel"]
  },
  // 10. Karl Deisseroth
  {
    "born": 1971,
    "died": null,
    "title": "Karl Deisseroth",
    "fullName": "Karl Deisseroth (Nhà thần kinh học, Cha đẻ Quang di truyền học Optogenetics)",
    "desc": "Nhà thần kinh học, kỹ sư sinh học và bác sĩ tâm thần học xuất chúng người Mỹ, giáo sư tại Đại học Stanford và Viện Y khoa Howard Hughes (HHMI). Ông nổi tiếng toàn cầu là người tiên phong phát minh và phát triển phương pháp Quang di truyền học (Optogenetics) – công nghệ mang tính cách mạng sử dụng ánh sáng để kiểm soát có chọn lọc hoạt động của từng nơ-ron thần kinh sống trong não bộ. Ông cũng phát minh kỹ thuật hóa mô CLARITY giúp làm trong suốt não bộ để giải mã mạng lưới thần kinh 3D nguyên vẹn, nhận nhiều giải thưởng khoa học cao quý như Giải Đột phá (Breakthrough Prize in Life Sciences), Giải Kyoto và Giải Lasker.",
    "color": "#247ba0",
    "position": "bottom",
    "primary_tag": "Science",
    "tags": ["Science", "Medical"],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Karl_Deisseroth_in_2025_Updated.jpg/500px-Karl_Deisseroth_in_2025_Updated.jpg",
    "relations": ["Katalin Karikó", "Terence Tao", "Sigmund Freud"],
    "themes": []
  },
  // 11. Chloé Zhao
  {
    "born": 1982,
    "died": null,
    "title": "Chloé Zhao",
    "fullName": "Chloé Zhao (Triệu Đình, 趙婷, Đạo diễn Nomadland)",
    "desc": "Nữ đạo diễn, biên kịch và nhà sản xuất điện ảnh kiệt xuất người Mỹ gốc Hoa, người phụ nữ châu Á đầu tiên trong lịch sử đoạt giải Oscar cho Đạo diễn xuất sắc nhất. Sinh ra tại Bắc Kinh và tu nghiệp điện ảnh tại New York, bà khẳng định ngôn ngữ điện ảnh độc đáo qua các tác phẩm độc lập đậm chất hiện thực thơ mộng, sử dụng diễn viên không chuyên và gắn liền với cảnh quan thiên nhiên hoang dã nước Mỹ. Kiệt tác Nomadland (2020) đã đưa tên tuổi bà lên đỉnh cao danh vọng khi càn quét giải Sư tử vàng tại LHP Venice cùng 3 giải Oscar danh giá (Phim hay nhất, Đạo diễn xuất sắc nhất và Nữ diễn viên chính xuất sắc nhất). Bà cũng là đạo diễn của bom tấn siêu anh hùng Eternals (2021) thuộc Vũ trụ Điện ảnh Marvel.",
    "color": "#e46a6a",
    "position": "bottom",
    "primary_tag": "Art",
    "tags": ["Art"],
    "nationality": "Chinese",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Chlo%C3%A9_Zhao_at_the_2026_Berlin_International_Film_Festival-68507.jpg/500px-Chlo%C3%A9_Zhao_at_the_2026_Berlin_International_Film_Festival-68507.jpg",
    "relations": ["Bong Joon-ho", "Christopher Nolan", "Vương Gia Vệ"],
    "themes": []
  },
  // 12. Landon Donovan
  {
    "born": 1982,
    "died": null,
    "title": "Landon Donovan",
    "fullName": "Landon Donovan (Landon Timothy Donovan, Huyền thoại bóng đá Mỹ)",
    "desc": "Cựu tiền đạo và tiền vệ bóng đá chuyên nghiệp huyền thoại người Mỹ, được công nhận rộng rãi là cầu thủ vĩ đại nhất trong lịch sử bóng đá Hoa Kỳ. Anh là chân sút vĩ đại nhất lịch sử đội tuyển quốc gia Mỹ với 57 bàn thắng và 58 đường kiến tạo sau 157 lần khoác áo, ghi dấu ấn sâu đậm qua 3 kỳ FIFA World Cup (2002, 2006, 2010) với 5 bàn thắng tại ngày hội bóng đá lớn nhất hành tinh. Ở cấp câu lạc bộ, anh là biểu tượng thống trị giải bóng đá nhà nghề Mỹ (MLS) với kỷ lục 6 lần vô địch MLS Cup trong màu áo San Jose Earthquakes và LA Galaxy (nơi anh sát cánh cùng David Beckham). Giải thưởng Cầu thủ xuất sắc nhất năm của MLS hiện nay được vinh dự mang tên \"Landon Donovan MVP Award\".",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": ["Sport"],
    "nationality": "American",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/NC_Courage_vs_SD_Wave_%28Oct_2024%29_045.jpg/500px-NC_Courage_vs_SD_Wave_%28Oct_2024%29_045.jpg",
    "relations": ["David Beckham", "Tim Cahill", "Thierry Henry"],
    "themes": ["Football"]
  },
  // 13. KuroKy
  {
    "born": 1992,
    "died": null,
    "title": "KuroKy",
    "fullName": "KuroKy (Kuro Salehi Takhasomi, Đội trưởng vô địch TI7 Dota 2)",
    "desc": "Vận động viên thể thao điện tử chuyên nghiệp huyền thoại người Đức gốc Iran, một trong những người đội trưởng vĩ đại và có tầm ảnh hưởng lớn nhất lịch sử bộ môn Dota 2. Khởi đầu từ DotA Allstars, anh đã tham gia mọi kỳ The International thời kỳ đầu và đưa Team Liquid bước lên đỉnh cao vinh quang với chức vô địch thế giới The International 2017 (TI7), tiếp tục giành ngôi Á quân tại TI9 năm 2019. Với nhãn quan chiến thuật bậc thầy, khả năng lãnh đạo mẫu mực và bể tướng rộng bậc nhất, KuroKy là tuyển thủ chuyên nghiệp đầu tiên trong lịch sử Dota 2 cán mốc 1.000 trận thắng tại các giải đấu chính thức.",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": ["Sport"],
    "nationality": "German",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/KuroKy_2014_interview.jpg/500px-KuroKy_2014_interview.jpg",
    "relations": ["ana", "Faker", "s1mple"],
    "themes": []
  },
  // 14. Bernadette Banner
  {
    "born": 1994,
    "died": null,
    "title": "Bernadette Banner",
    "fullName": "Bernadette Banner (Nhà sử học phục trang, YouTuber may mặc lịch sử)",
    "desc": "Nhà nghiên cứu lịch sử phục trang, tác giả sách và nhà sáng tạo nội dung YouTube nổi tiếng người Mỹ gốc Anh. Tốt nghiệp ngành thiết kế phục trang tại Đại học New York (NYU) và từng làm việc tại sân khấu kịch Broadway cũng như xưởng phục trang School of Historical Dress ở London, cô là người tiên phong đưa trào lưu phục dựng trang phục lịch sử (\"dress history\" / \"historical costuming\") tiếp cận đại chúng qua Internet. Kênh YouTube của cô thu hút hàng triệu người theo dõi với những video kỳ công tái hiện kỹ thuật may tay chuẩn xác thời Edward, thời Victoria và thế kỷ 19, kết hợp phân tích chuyên sâu về đạo đức may mặc nhanh (fast fashion), lịch sử lao động dệt may và thẩm mỹ trang phục truyền thống.",
    "color": "#e46a6a",
    "position": "bottom",
    "primary_tag": "Art",
    "tags": ["Art", "Entertainment"],
    "nationality": "American",
    "image": "",
    "relations": ["Bo Burnham", "PewDiePie", "Emma Stone"],
    "themes": []
  },
  // 15. XANTARES
  {
    "born": 1995,
    "died": null,
    "title": "XANTARES",
    "fullName": "XANTARES (Can Dörtkardeş, Huyền thoại CS:GO/CS2 Thổ Nhĩ Kỳ)",
    "desc": "Vận động viên thể thao điện tử (Esports) chuyên nghiệp người Thổ Nhĩ Kỳ, một trong những tay súng (rifler) có kỹ năng cá nhân ngắm bắn cơ học xuất sắc và ổn định bậc nhất lịch sử tựa game Counter-Strike: Global Offensive và Counter-Strike 2. Anh nổi danh toàn cầu với phong cách kê tâm cực kỳ chuẩn xác và kỹ thuật phản xạ trứ danh mang tên \"XANTARES peek\" đã trở thành biểu tượng của cộng đồng FPS thế giới. Từng thi đấu cho Space Soldiers, BIG (đoạt vị trí số 1 bảng xếp hạng thế giới HLTV năm 2020) và hiện là đội trưởng kiêm linh hồn của Eternal Fire, anh là niềm tự hào lớn nhất của thể thao điện tử Thổ Nhĩ Kỳ.",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": ["Sport"],
    "nationality": "Turkish",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Xantares_in_2020.jpg/500px-Xantares_in_2020.jpg",
    "relations": ["dev1ce", "s1mple", "Faker"],
    "themes": []
  },
  // 16. dev1ce
  {
    "born": 1995,
    "died": null,
    "title": "dev1ce",
    "fullName": "dev1ce (Nicolai Reedtz, Kỷ lục gia 4 lần vô địch Major CS:GO)",
    "desc": "Vận động viên thể thao điện tử chuyên nghiệp huyền thoại người Đan Mạch, tay bắn tỉa (AWPer) vĩ đại bậc nhất trong lịch sử bộ môn Counter-Strike. Là trụ cột trong kỷ nguyên thống trị hoàng kim của đội tuyển Astralis, anh đã thiết lập kỷ lục lịch sử khi giành 4 chức vô địch CS:GO Major (trong đó có 3 lần liên tiếp), 2 danh hiệu Cầu thủ xuất sắc nhất Major (Major MVP) cùng kỷ lục 19 danh hiệu HLTV MVP trong sự nghiệp. Nổi tiếng với lối chơi thông minh, điềm tĩnh, di chuyển vị trí hoàn hảo và phong độ ổn định xuyên suốt nhiều năm, dev1ce là một trong những tượng đài lớn nhất của thể thao điện tử thế giới.",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": ["Sport"],
    "nationality": "Scandinavian",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Astralis_dev1ce_2020_interview_%28cropped%29.jpg/500px-Astralis_dev1ce_2020_interview_%28cropped%29.jpg",
    "relations": ["s1mple", "XANTARES", "Faker"],
    "themes": []
  },
  // 17. ana
  {
    "born": 1999,
    "died": null,
    "title": "ana",
    "fullName": "ana (Anathan Pham, Phạm Ngọc Ân, 2 lần vô địch TI8 & TI9 Dota 2)",
    "desc": "Thần đồng thể thao điện tử huyền thoại người Úc gốc Việt, một trong những tay chơi chủ lực (hard carry) vĩ đại nhất lịch sử tựa game Dota 2. Anh làm nên trang sử chói lọi cùng đội tuyển OG khi trở thành tập thể đầu tiên trong lịch sử bảo vệ thành công chiếc khiên Aegis với hai chức vô địch thế giới liên tiếp tại The International 2018 (TI8) và The International 2019 (TI9). Nổi danh với tốc độ tích lũy tài nguyên phi thường, bản lĩnh thi đấu thép ở các trận chung kết và những màn trình diễn không tưởng với các tướng Spectre, Phantom Lancer cùng chiến thuật Io Carry tại TI9, ana được công nhận là một trong những tài năng thiên bẩm kiệt xuất nhất lịch sử esports.",
    "color": "#55a630",
    "position": "bottom",
    "primary_tag": "Sport",
    "tags": ["Sport"],
    "nationality": "Australian",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Ana_The_International_2018.jpg/500px-Ana_The_International_2018.jpg",
    "relations": ["KuroKy", "Faker", "s1mple"],
    "themes": []
  },
  // 18. Chloe Chua
  {
    "born": 2007,
    "died": null,
    "title": "Chloe Chua",
    "fullName": "Chloe Chua (Sái Kha Nguyệt, 蔡珂宜, Thần đồng vĩ cầm Singapore)",
    "desc": "Thần đồng vĩ cầm cổ điển người Singapore, một trong những tài năng violin trẻ tuổi xuất chúng nhất thế giới thế hệ Gen Z. Cô gây chấn động làng âm nhạc cổ điển quốc tế khi đồng đoạt Giải Nhất bảng Thiếu nhi tại Cuộc thi vĩ cầm quốc tế danh giá Menuhin (Menuhin Competition 2018) tại Geneva khi mới 11 tuổi. Với kỹ thuật điêu luyện, tiếng đàn truyền cảm và khả năng biểu cảm âm nhạc chín muồi hiếm có, cô được mời làm Nghệ sĩ lưu trú (Artist-in-Residence) trẻ tuổi nhất lịch sử Dàn nhạc Giao hưởng Singapore (SSO), thường xuyên biểu diễn cùng các dàn nhạc giao hưởng hàng đầu thế giới và hợp tác thu âm độc quyền cùng hãng đĩa danh tiếng Pentatone.",
    "color": "#e46a6a",
    "position": "bottom",
    "primary_tag": "Art",
    "tags": ["Art"],
    "nationality": "Singaporean",
    "image": "https://upload.wikimedia.org/wikipedia/commons/a/a4/Chloechuaviolin.png",
    "relations": ["Vinh Khuất", "Monokate", "Owen Cooper"],
    "themes": ["Classical Music"]
  }
];

let addedCount = 0;
for (const person of batch18) {
  const existingIdx = RAW_DATA.findIndex(p => p.title === person.title);
  if (existingIdx !== -1) {
    console.log(`[UPDATE] ${person.title} exists, updating...`);
    RAW_DATA[existingIdx] = person;
  } else {
    const insertIdx = RAW_DATA.findIndex(p => p.born > person.born);
    if (insertIdx === -1) {
      RAW_DATA.push(person);
    } else {
      RAW_DATA.splice(insertIdx, 0, person);
    }
    console.log(`[ADD] ${person.title} (born ${person.born}) added.`);
    addedCount++;
  }
}

const output = 'const THEMES_DEF = ' + JSON.stringify(THEMES_DEF, null, 2) + ';\n\nconst RAW_DATA = ' + JSON.stringify(RAW_DATA, null, 2) + ';\n';
fs.writeFileSync(dataPath, output, 'utf8');
console.log(`Added ${addedCount} people. Total in data_v7.js: ${RAW_DATA.length}`);
