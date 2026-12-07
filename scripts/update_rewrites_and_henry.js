const fs = require('fs');

const dataPath = 'c:/Users/pedro/.agent/famous_people_timeline/data_v7.js';
let content = fs.readFileSync(dataPath, 'utf8');

const mod = content
  .replace('const THEMES_DEF =', 'var THEMES_DEF =')
  .replace('const RAW_DATA =', 'var RAW_DATA =');

const fn = new Function(mod + '; return { THEMES_DEF, RAW_DATA };');
const { THEMES_DEF, RAW_DATA } = fn();

// 1. Fix Thierry Henry image
const henry = RAW_DATA.find(p => p.title === 'Thierry Henry');
if (henry) {
  henry.image = 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Thierry_Henry_%2851649035951%29_%28cropped%29.jpg/500px-Thierry_Henry_%2851649035951%29_%28cropped%29.jpg';
  console.log('Fixed Thierry Henry image URL');
}

// 2. Rewrite Trần Hưng Đạo
const thd = RAW_DATA.find(p => p.title === 'Trần Hưng Đạo');
if (thd) {
  thd.desc = 'Tiết chế Quốc công, Quốc công Tiết chế Hưng Đạo Đại vương Trần Quốc Tuấn, thiên tài quân sự kiệt xuất và vị anh hùng dân tộc vĩ đại bậc nhất lịch sử Việt Nam. Ông là tổng chỉ huy quân đội Đại Việt, người 3 lần lãnh đạo quân dân thời Trần đánh tan các cuộc xâm lược của đế chế Mông – Nguyên hùng mạnh bậc nhất thế giới thế kỷ 13, vang dội với các chiến thắng lịch sử tại Vạn Kiếp, Hàm Tử, Chương Dương và đại thắng Bạch Đằng giang năm 1288. Ông là tác giả của áng thiên cổ hùng văn "Hịch tướng sĩ" rực lửa lòng yêu nước cùng các bộ binh thư kinh điển "Binh thư yếu lược", "Vạn Kiếp tông bí truyền thư", đồng thời để lại tư tưởng trị quốc và quốc phòng muôn đời: "khoan thư sức dân để làm kế sâu rễ bền gốc, đó là thượng sách giữ nước". Dân gian tôn kính phụng thờ ông là Đức Thánh Trần.';
  console.log('Rewrote Trần Hưng Đạo description');
}

// 3. Rewrite Muammar Gaddafi
const gaddafi = RAW_DATA.find(p => p.title === 'Muammar Gaddafi');
if (gaddafi) {
  gaddafi.desc = 'Nhà lãnh đạo chính trị và quân sự Libya, người nắm quyền cai trị đất nước suốt hơn 4 thập kỷ (1969–2011) với danh xưng "Lãnh đạo Anh em và Người hướng dẫn Cách mạng". Lên nắm quyền sau cuộc đảo chính quân sự lật đổ chế độ quân chủ năm 1969, ông thiết lập thể chế Cộng hòa Ả Rập Libya Jamahiriya dựa trên "Học thuyết Thế giới thứ ba" trong tác phẩm "Sách Xanh" (The Green Book). Ông theo đuổi chủ nghĩa dân tộc Ả Rập và chủ nghĩa liên minh châu Phi (đóng vai trò đồng sáng lập Liên minh châu Phi AU), quốc hữu hóa ngành dầu mỏ mang lại mức sống và phúc lợi cao cho người dân thời kỳ đầu, nhưng đồng thời bị phương Tây cấm vận gay gắt do cáo buộc tài trợ các phong trào vũ trang quốc tế. Chế độ của ông sụp đổ đầy bạo lực trong làn sóng Mùa xuân Ả Rập và cuộc nội chiến Libya năm 2011 được NATO can thiệp, khi ông bị lực lượng nổi dậy bắt giữ và sát hại tại quê nhà Sirte.';
  console.log('Rewrote Muammar Gaddafi description');
}

// 4. Rewrite Martin Luther
const luther = RAW_DATA.find(p => p.title === 'Martin Luther');
if (luther) {
  luther.desc = 'Nhà thần học, linh mục Dòng Augustinô và giáo sư người Đức, người châm ngòi và là nhân vật trung tâm khai sáng phong trào Cải cách Kháng Cách (Protestant Reformation) làm biến đổi sâu sắc diện mạo tôn giáo, văn hóa và chính trị của châu Âu thế kỷ 16. Ngày 31 tháng 10 năm 1517, ông công bố bản "Chín mươi lăm luận đề" (95 Theses) đóng lên cửa nhà thờ Wittenberg để phản đối việc buôn bán bùa xá tội và sự lạm quyền của Giáo hội Công giáo La Mã. Ông khởi xướng các nguyên lý thần học nền tảng như "duy Đức tin" (Sola Fide) và "duy Kinh Thánh" (Sola Scriptura), đồng thời dịch trọn bộ Kinh Thánh sang tiếng Đức phổ thông, không chỉ đặt nền móng chuẩn hóa ngôn ngữ Đức hiện đại mà còn dân chủ hóa việc tiếp cận văn bản tôn giáo cho toàn thể công chúng.';
  console.log('Rewrote Martin Luther description');
}

const output = 'const THEMES_DEF = ' + JSON.stringify(THEMES_DEF, null, 2) + ';\n\nconst RAW_DATA = ' + JSON.stringify(RAW_DATA, null, 2) + ';\n';
fs.writeFileSync(dataPath, output, 'utf8');
console.log('Updated data_v7.js successfully.');
