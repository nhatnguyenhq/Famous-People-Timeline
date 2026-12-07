/**
 * process_all_relations.js — OPTIMIZED v2
 *
 * Optimizations vs v1:
 *  1. Pre-compute word sets & dynasty once per person → O(N) instead of O(N²) tokenization
 *  2. Pre-compile title RegExp patterns once per person → no repeated new RegExp() in inner loop
 *  3. Incremental mode via --only flag: only recalculate specified people
 *
 * Usage:
 *   node process_all_relations.js                  → recalculate ALL people
 *   node process_all_relations.js --only "Person A,Person B"  → incremental: only those people
 */

const fs = require('fs');

// ─── Config ──────────────────────────────────────────────────────────────────
const DATA_PATH = 'c:/Users/pedro/.agent/famous_people_timeline/data_v7.js';
const MAX_RELATIONS = 3;

// ─── CLI args ─────────────────────────────────────────────────────────────────
const onlyArg = process.argv.indexOf('--only');
const incrementalTitles = onlyArg !== -1
  ? process.argv[onlyArg + 1].split(',').map(s => s.trim())
  : null;

// ─── Load data ────────────────────────────────────────────────────────────────
let content = fs.readFileSync(DATA_PATH, 'utf8');
const mod = content
  .replace('const THEMES_DEF =', 'var THEMES_DEF =')
  .replace('const RAW_DATA =', 'var RAW_DATA =');
const fn = new Function(mod + '; return { THEMES_DEF, RAW_DATA };');
const { THEMES_DEF, RAW_DATA: data } = fn();

console.log(`Loaded ${data.length} people from data_v7.js`);
if (incrementalTitles) {
  console.log(`Incremental mode: updating only [${incrementalTitles.join(', ')}]`);
}

// ─── Manual Overrides ────────────────────────────────────────────────────────
const OVERRIDES = {
  'Hans Bethe': ['J. Robert Oppenheimer'],
  'J. Robert Oppenheimer': ['Hans Bethe', 'Albert Einstein', 'Richard Feynman'],
  'Albert Einstein': ['J. Robert Oppenheimer', 'Max Planck', 'Niels Bohr'],
  'Karl Marx': ['Friedrich Engels', 'Mikhail Bakunin', 'Pierre-Joseph Proudhon'],
  'Friedrich Engels': ['Karl Marx'],
  'Mikhail Bakunin': ['Karl Marx', 'Pierre-Joseph Proudhon'],
  'Pierre-Joseph Proudhon': ['Karl Marx', 'Mikhail Bakunin'],
  'Vladimir Lenin': ['Joseph Stalin', 'Leon Trotsky'],
  'Leon Trotsky': ['Vladimir Lenin', 'Joseph Stalin'],
  'Joseph Stalin': ['Vladimir Lenin', 'Leon Trotsky', 'Adolf Hitler'],
  'Adolf Hitler': ['Heinrich Himmler', 'Benito Mussolini', 'Hermann Göring'],
  'Heinrich Himmler': ['Adolf Hitler', 'Hermann Göring', 'Joseph Goebbels'],
  'Julius Rosenberg': ['Ethel Rosenberg'],
  'Ethel Rosenberg': ['Julius Rosenberg'],
  'Augustus': ['Julius Caesar', 'Mark Antony'],
  'Julius Caesar': ['Augustus', 'Mark Antony', 'Cleopatra'],
  'Socrates': ['Plato', 'Aristotle'],
  'Plato': ['Socrates', 'Aristotle'],
  'Aristotle': ['Plato', 'Alexander the Great'],
  'Alexander the Great': ['Aristotle', 'Julius Caesar'],
  'Hồ Chí Minh': ['Võ Nguyên Giáp', 'Phan Bội Châu', 'Nguyễn Sinh Sắc'],
  'Võ Nguyên Giáp': ['Hồ Chí Minh', 'Trần Hưng Đạo', 'Napoleon Bonaparte'],
  'Tô Lâm': ['Phan Văn Giang'],
  'Phan Văn Giang': ['Tô Lâm'],
  'Tào Tháo': ['Lưu Bị', 'Quách Gia', 'Tư Mã Ý', 'Điển Vi', 'Hứa Chử', 'Trương Liêu', 'Viên Thiệu', 'Tào Xung', 'Hạ Hầu Bá'],
  'Điển Vi': ['Tào Tháo'],
  'Hứa Chử': ['Tào Tháo'],
  'Viên Thiệu': ['Tào Tháo'],
  'Mã Đằng': ['Mã Siêu', 'Tào Tháo'],
  'Mã Siêu': ['Lưu Bị', 'Mã Đằng'],
  'Tôn Quyền': ['Tào Tháo', 'Lưu Bị', 'Chu Du', 'Tôn Sách'],
  'Trương Liêu': ['Tào Tháo', 'Quan Vũ'],
  'Trương Sĩ Thành': ['Chu Nguyên Chương'],
  'Chu Nguyên Chương': ['Thiếp Mộc Nhi', 'Hồ Quý Ly', 'Trần Dụ Tông', 'Trương Sĩ Thành'],
  'Bàng Thống': ['Lưu Bị', 'Gia Cát Lượng'],
  'Hạ Hầu Bá': ['Tư Mã Ý', 'Tào Tháo'],
  'Tào Xung': ['Tào Tháo'],
  'Tôn Sách': ['Tôn Quyền', 'Chu Du'],
  'Hồ Quý Ly': ['Hồ Nguyên Trừng', 'Trần Dụ Tông', 'Chu Nguyên Chương'],
  'Hồ Nguyên Trừng': ['Hồ Quý Ly'],
  'Arthur Rubinstein': ['Frédéric Chopin'],
  'Phạm Công Tắc': ['Huỳnh Phú Sổ', 'Bảo Đại', 'Ngô Đình Diệm'],
  'Jürgen Habermas': ['Karl Marx', 'Martin Heidegger'],
  'Hans-Georg Gadamer': ['Martin Heidegger'],
  'Henri Bergson': ['Albert Einstein', 'Martin Heidegger'],
  'Chris Marker': ['Alain Resnais', 'Agnès Varda', 'Jean-Luc Godard'],
  'Alain Resnais': ['Chris Marker', 'Agnès Varda', 'François Truffaut'],
  'Nguyễn Văn Cừ': ['Hồ Chí Minh', 'Phan Bội Châu', 'Võ Nguyên Giáp'],
  'Tilda Swinton': ['Sally Potter', 'Luca Guadagnino'],
  'Sally Potter': ['Tilda Swinton'],
  'Luca Guadagnino': ['Tilda Swinton'],
  'Spike Jonze': ['Sofia Coppola'],
  'David Cronenberg': ['Spike Jonze', 'Luca Guadagnino'],
  'Pedro Almodóvar': ['Agnès Varda', 'Jean-Luc Godard'],
  'Tự Long': ['Xuân Bắc'],
  'Hồ Cẩm Đào': ['Ôn Gia Bảo', 'Tập Cận Bình'],
  'Ôn Gia Bảo': ['Hồ Cẩm Đào'],
  'Joshua Wong': ['Lee Jae-myung'],
  'Jomo Kenyatta': ['Uhuru Kenyatta', 'Daniel arap Moi'],
  'Uhuru Kenyatta': ['Jomo Kenyatta', 'William Ruto', 'Daniel arap Moi'],
  'Daniel arap Moi': ['Jomo Kenyatta', 'Uhuru Kenyatta', 'William Ruto'],
  'William Ruto': ['Uhuru Kenyatta', 'Daniel arap Moi'],
  'Leopoldo Galtieri': ['Margaret Thatcher'],
  'Margaret Thatcher': ['Leopoldo Galtieri'],
  'Desmond Tutu': ['Nelson Mandela'],
  'Nelson Mandela': ['Desmond Tutu'],
  'Dương Vân Nga': ['Đinh Tiên Hoàng', 'Lê Đại Hành'],
  'Đinh Tiên Hoàng': ['Dương Vân Nga', 'Nguyễn Bặc'],
  'Lê Đại Hành': ['Dương Vân Nga', 'Lý Thái Tổ'],
  'Trần Thủ Độ': ['Trần Hưng Đạo', 'Lý Huệ Tông', 'Trần Quang Khải'],
  'Lý Huệ Tông': ['Trần Thủ Độ', 'Lý Thái Tổ', 'Lý Nhân Tông'],
  'Lê Văn Lan': ['Dương Trung Quốc', 'Lê Mạnh Thát', 'Trần Trọng Kim'],
  'Dương Trung Quốc': ['Lê Văn Lan', 'Lê Mạnh Thát'],
  'Bùi Văn Nam Sơn': ['Immanuel Kant', 'Georg W. F. Hegel', 'Jürgen Habermas', 'Lê Chu Cầu'],
  'Lê Chu Cầu': ['Franz Kafka', 'Bùi Văn Nam Sơn', 'Cao Xuân Hạo'],
  'Nguyên Ngọc': ['Đinh Núp', 'Nguyễn Huy Thiệp', 'Chu Hảo'],
  'Đinh Núp': ['Nguyên Ngọc', 'Hồ Chí Minh', 'Vương Thừa Vũ'],
  'Chu Hảo': ['Nguyên Ngọc', 'Bùi Văn Nam Sơn', 'Hoàng Tụy'],
  'Hoàng Tụy': ['Ngô Bảo Châu', 'Tạ Quang Bửu', 'Chu Hảo'],
  'Trần Đăng Ninh': ['Võ Nguyên Giáp', 'Hoàng Văn Thái', 'Vương Thừa Vũ'],
  'Trần Quốc Hoàn': ['Lê Giản', 'Lê Duẩn', 'Phạm Hùng'],
  'Lê Giản': ['Trần Quốc Hoàn', 'Võ Nguyên Giáp', 'Phạm Văn Đồng'],
  'Sigmund Freud': ['Carl Jung', 'Alfred Adler', 'Sándor Ferenczi'],
  'Carl Jung': ['Sigmund Freud', 'Alfred Adler', 'Wolfgang Pauli'],
  'Erwin Schrödinger': ['Albert Einstein', 'Niels Bohr', 'Paul Dirac'],
  'Hernán Cortés': ['La Malinche', 'Cuauhtemoc', 'Cuitlahuac'],
  'La Malinche': ['Hernán Cortés', 'Cuauhtemoc', 'Cuitlahuac'],
  'Cuauhtemoc': ['Cuitlahuac', 'Hernán Cortés', 'La Malinche'],
  'Cuitlahuac': ['Cuauhtemoc', 'Hernán Cortés', 'La Malinche'],
  'Sùng Trinh': ['Ngô Tam Quế', 'Lý Tự Thành', 'Hoàng Thái Cực'],
  'Ngô Tam Quế': ['Sùng Trinh', 'Lý Tự Thành', 'Khang Hi'],
  'Lý Tự Thành': ['Sùng Trinh', 'Ngô Tam Quế', 'Đa Nhĩ Cổn'],
  'Hoàng Thái Cực': ['Sùng Trinh', 'Đa Nhĩ Cổn', 'Khang Hi'],
  'Khang Hi': ['Ngô Tam Quế', 'Càn Long', 'Ung Chính'],
  'Đoàn Thị Điểm': ['Lê Quý Đôn', 'Hồ Xuân Hương', 'Trịnh Doanh'],
  'Trịnh Bồng': ['Nguyễn Hữu Chỉnh', 'Lê Chiêu Thống', 'Trịnh Sâm'],
  'Lê Chiêu Thống': ['Nguyễn Hữu Chỉnh', 'Trịnh Bồng', 'Trần Quang Diệu'],
  'Nguyễn Hữu Chỉnh': ['Lê Chiêu Thống', 'Trịnh Bồng', 'Trần Quang Diệu'],
  'Lê Chất': ['Lê Văn Duyệt', 'Gia Long', 'Trần Quang Diệu'],
  'Lê Văn Duyệt': ['Lê Chất', 'Gia Long', 'Võ Tánh'],
  'Đỗ Quang': ['Trương Định', 'Nguyễn Tri Phương', 'Phan Thanh Giản'],
  'Trương Định': ['Đỗ Quang', 'Nguyễn Tri Phương', 'Hoàng Diệu'],
  'Doãn Kế Thiện': ['Nguyễn Văn Tố', 'Trần Trọng Kim', 'Tô Hoài'],
  'Phan Huy Quát': ['Bảo Đại', 'Trần Văn Hương', 'Nguyễn Văn Thiệu'],
  'Trần Văn Hương': ['Phan Huy Quát', 'Nguyễn Văn Thiệu', 'Dương Văn Minh'],
  'Vũ Hoàng Chương': ['Xuân Diệu', 'Chế Lan Viên', 'Hàn Mặc Tử'],
  'Trần Dần': ['Lê Đạt', 'Phùng Quán', 'Phan Khôi'],
  'Lê Đạt': ['Trần Dần', 'Phùng Quán', 'Phùng Cung'],
  'Phùng Quán': ['Trần Dần', 'Lê Đạt', 'Nguyên Ngọc'],
  'Phan Khôi': ['Trần Dần', 'Nguyễn Hữu Đang', 'Thụy An'],
  'Nguyễn Hữu Đang': ['Phan Khôi', 'Trần Dần', 'Thụy An'],
  'Thụy An': ['Phan Khôi', 'Nguyễn Hữu Đang', 'Trần Dần'],
  'Phùng Cung': ['Lê Đạt', 'Trần Dần', 'Thụy An'],
  'PewDiePie': ['KSI', 'IShowSpeed', 'Phùng Thanh Độ'],
  'KSI': ['PewDiePie', 'IShowSpeed', 'Justin Bieber'],
  'IShowSpeed': ['PewDiePie', 'KSI', 'Justin Bieber'],
  'Sadie Sink': ['Sydney Sweeney', 'Anya Taylor-Joy', 'Emma Watson'],
  'Dư Hoa': ['Mạc Ngôn', 'Trương Nghệ Mưu', 'Diêm Liên Khoa'],
  'Michel Houellebecq': ['Diêm Liên Khoa', 'Milan Kundera', 'Salman Rushdie'],
  'Vương Gia Vệ': ['Lương Triều Vỹ', 'Trương Nghệ Mưu', 'Trần Anh Hùng'],
  'Lương Triều Vỹ': ['Vương Gia Vệ', 'Trần Anh Hùng', 'Diane Keaton'],
  'Andrew Garfield': ['Emma Stone', 'Daniel Radcliffe', 'Anya Taylor-Joy'],
  'Emma Stone': ['Andrew Garfield', 'Sadie Sink', 'Sydney Sweeney'],
  'Alexander Zverev': ['Carlos Alcaraz', 'Jannik Sinner', 'Novak Djokovic'],
  'Juan Martín del Potro': ['Roger Federer', 'Rafael Nadal', 'Novak Djokovic'],
  'Alex Eala': ['Rafael Nadal', 'Carlos Alcaraz', 'Serena Williams'],
  'Monokate': ['Taeyeon', 'G-Dragon', 'Vinh Khuất'],
  'Frank Caprio': ['Woody Allen', 'Diane Keaton', 'Bo Burnham'],
  'Ajay Banga': ['Sundar Pichai', 'Satya Nadella', 'Elon Musk'],
  'Cao Văn Lầu': ['Út Trà Ôn', 'Văn Cao', 'Phạm Duy'],
  'Út Trà Ôn': ['Cao Văn Lầu', 'Trịnh Công Sơn', 'Phạm Duy'],
  'Lê Công Tuấn Anh': ['Trần Anh Hùng', 'Lương Triều Vỹ', 'Xuân Bắc'],
  'Nguyễn Thúy Hiền': ['Dương Thúy Vi', 'Nguyễn Trần Duy Nhất', 'Nguyễn Thị Ánh Viên'],
  'Dương Thúy Vi': ['Nguyễn Thúy Hiền', 'Nguyễn Thị Ánh Viên', 'Hoàng Xuân Vinh'],
  'Sebastian Vettel': ['Lewis Hamilton', 'Max Verstappen', 'Marc Márquez'],
  'Marc Márquez': ['Rafael Nadal', 'Max Verstappen', 'Sebastian Vettel'],
  'Max Verstappen': ['Lewis Hamilton', 'Sebastian Vettel', 'Marc Márquez'],
  'Lewis Hamilton': ['Max Verstappen', 'Sebastian Vettel', 'Marc Márquez'],
  'Ali Al-Habsi': ['Tim Cahill', 'Park Ji-sung', 'Son Heung-min'],
  'Zohran Mamdani': ['Barack Obama', 'Bo Burnham', 'Joshua Wong'],
  'Jannik Sinner': ['Carlos Alcaraz', 'Novak Djokovic', 'Rafael Nadal'],
  'Carlos Alcaraz': ['Jannik Sinner', 'Rafael Nadal', 'Novak Djokovic'],
  'Andy Murray': ['Novak Djokovic', 'Roger Federer', 'Rafael Nadal'],
  'Roger Federer': ['Rafael Nadal', 'Novak Djokovic', 'Andy Murray'],
  'Novak Djokovic': ['Rafael Nadal', 'Roger Federer', 'Andy Murray'],
  'Rafael Nadal': ['Roger Federer', 'Novak Djokovic', 'Andy Murray'],
  'Serena Williams': ['Venus Williams', 'Steffi Graf', 'Maria Sharapova'],
  'Venus Williams': ['Serena Williams', 'Steffi Graf', 'Maria Sharapova'],
  'John McEnroe': ['Boris Becker', 'Pete Sampras', 'Steffi Graf'],
  'Boris Becker': ['Steffi Graf', 'Pete Sampras', 'John McEnroe'],
  'Steffi Graf': ['Boris Becker', 'Serena Williams', 'Pete Sampras'],
  'Pete Sampras': ['Boris Becker', 'Roger Federer', 'John McEnroe'],
  'Maria Sharapova': ['Serena Williams', 'Simona Halep', 'Victoria Azarenka'],
  'Simona Halep': ['Maria Sharapova', 'Serena Williams', 'Victoria Azarenka'],
  'Victoria Azarenka': ['Maria Sharapova', 'Serena Williams', 'Simona Halep'],
  'Stephen Curry': ['LeBron James', 'Kobe Bryant', 'Michael Jordan'],
  'LeBron James': ['Stephen Curry', 'Kobe Bryant', 'Michael Jordan'],
  'Max Verstappen': ['Lewis Hamilton', 'Michael Schumacher', 'Ayrton Senna'],
  'Lewis Hamilton': ['Max Verstappen', 'Michael Schumacher', 'Ayrton Senna'],
  's1mple': ['dev1ce', 'XANTARES', 'Faker'],
  'Faker': ['s1mple', 'dev1ce', 'KuroKy'],
  'dev1ce': ['s1mple', 'XANTARES', 'Faker'],
  'XANTARES': ['dev1ce', 's1mple', 'Faker'],
  'KuroKy': ['ana', 's1mple', 'Faker'],
  'ana': ['KuroKy', 's1mple', 'Faker'],
  'Sĩ Nhiếp': ['Tôn Quyền', 'Tào Tháo', 'Lưu Bị'],
  'Lý Anh Tông': ['Tô Hiến Thành', 'Lý Long Tường', 'Lý Huệ Tông'],
  'Lý Long Tường': ['Lý Anh Tông', 'Tô Hiến Thành', 'Trần Thủ Độ'],
  'Nguyễn Thiếp': ['Lê Quý Đôn', 'Nguyễn Nhạc', 'Lê Ngọc Hân'],
  'Harriet Tubman': ['Abraham Lincoln', 'Rosa Parks', 'Martin Luther King Jr.'],
  'Lương Khải Siêu': ['Tôn Trung Sơn', 'Phan Bội Châu', 'Phan Châu Trinh'],
  'Phan Bội Châu': ['Lương Khải Siêu', 'Phan Châu Trinh', 'Hồ Chí Minh'],
  'Kim Định': ['Trần Trọng Kim', 'Phan Khôi', 'Bùi Văn Nam Sơn'],
  'Anne Carson': ['Margaret Atwood', 'Homer', 'Wisława Szymborska'],
  'Jon Fosse': ['Henrik Ibsen', 'Knut Hamsun', 'Milan Kundera'],
  'Karl Deisseroth': ['Katalin Karikó', 'Terence Tao', 'Sigmund Freud'],
  'Chloé Zhao': ['Bong Joon-ho', 'Christopher Nolan', 'Vương Gia Vệ'],
  'Landon Donovan': ['David Beckham', 'Tim Cahill', 'Thierry Henry'],
  'Bernadette Banner': ['Bo Burnham', 'PewDiePie', 'Emma Stone'],
  'Chloe Chua': ['Vinh Khuất', 'Monokate', 'Owen Cooper'],
  'Tom Cruise': ['Brad Pitt', 'Cameron Diaz', 'Leonardo DiCaprio'],
  'Brad Pitt': ['Tom Cruise', 'John Malkovich', 'Leonardo DiCaprio'],
  'John Malkovich': ['Cameron Diaz', 'Brad Pitt', 'Woody Allen'],
  'Cameron Diaz': ['Tom Cruise', 'John Malkovich', 'Leonardo DiCaprio'],
  'Meryl Streep': ['Leonardo DiCaprio', 'Woody Allen', 'Brad Pitt'],
  'Triệu Lôi': ['Châu Kiệt Luân', 'Trịnh Trung Kiên', 'Vinh Khuất'],
  'Bernie Sanders': ['Barack Obama', 'Joe Biden', 'Zohran Mamdani'],
  'Olof Palme': ['Fidel Castro', 'Nelson Mandela', 'Pedro Sánchez'],
  'Pedro Sánchez': ['Emmanuel Macron', 'Justin Trudeau', 'Olof Palme'],
  'Yamandú Orsi': ['José Mujica', 'Gustavo Petro', 'Javier Milei'],
  'Gustavo Petro': ['Gabriel García Márquez', 'Hugo Chávez', 'Javier Milei'],
  'Nayib Bukele': ['Javier Milei', 'Gustavo Petro', 'Elon Musk'],
  'Keiko Fujimori': ['Gustavo Petro', 'Javier Milei', 'Yamandú Orsi'],
  'Javier Milei': ['Nayib Bukele', 'Gustavo Petro', 'Elon Musk'],
  'Kylian Mbappé': ['Erling Haaland', 'Lionel Messi', 'Cristiano Ronaldo'],
  'Erling Haaland': ['Kylian Mbappé', 'Lionel Messi', 'Cristiano Ronaldo'],
  'Tim Cahill': ['Landon Donovan', 'Son Heung-min', 'Cristiano Ronaldo'],
  'Alysa Liu': ['Anna Shcherbakova', 'Alexandra Trusova', 'Hanyu Yuzuru'],
  'Anna Shcherbakova': ['Alysa Liu', 'Alexandra Trusova', 'Hanyu Yuzuru'],
  'Alexandra Trusova': ['Alysa Liu', 'Anna Shcherbakova', 'Hanyu Yuzuru'],
  'Văn Cao': ['Phạm Duy', 'Trịnh Công Sơn', 'Bùi Xuân Phái'],
  'Phạm Duy': ['Văn Cao', 'Trịnh Công Sơn', 'Bùi Xuân Phái'],
  'Trịnh Công Sơn': ['Văn Cao', 'Phạm Duy', 'Joan Baez'],
  'Du Tử Lê': ['Thanh Tâm Tuyền', 'Dương Nghiễm Mậu', 'Bùi Giáng'],
  'Thanh Tâm Tuyền': ['Du Tử Lê', 'Dương Nghiễm Mậu', 'Bùi Giáng'],
  'Dương Nghiễm Mậu': ['Du Tử Lê', 'Thanh Tâm Tuyền', 'Bùi Giáng'],
  'Junichiro Tanizaki': ['Akutagawa Ryūnosuke', 'Kawabata Yasunari', 'Dazai Osamu'],
  'Akutagawa Ryūnosuke': ['Junichiro Tanizaki', 'Kawabata Yasunari', 'Dazai Osamu'],
  'Kawabata Yasunari': ['Junichiro Tanizaki', 'Yukio Mishima', 'Akutagawa Ryūnosuke'],
  'Akihito': ['Hirohito', 'Naruhito', 'Shinzo Abe'],
  'Naruhito': ['Akihito', 'Hirohito', 'Shinzo Abe'],
  'Hirohito': ['Akihito', 'Naruhito', 'Hideki Tojo'],
  'Shinzo Abe': ['Aso Taro', 'Takaichi Sanae', 'Naruhito'],
  'Aso Taro': ['Shinzo Abe', 'Takaichi Sanae', 'Akihito'],
  'Takaichi Sanae': ['Shinzo Abe', 'Aso Taro', 'Naruhito'],
  'Woody Allen': ['Diane Keaton', 'Charlie Chaplin', 'Clint Eastwood'],
  'Diane Keaton': ['Woody Allen', 'Clint Eastwood', 'Charlie Chaplin'],
  'Mykhailo Drapatyi': ['Mykhailo Fedorov', 'Viktor Yanukovych', 'Stepan Bandera'],
  'Mykhailo Fedorov': ['Elon Musk', 'Mykhailo Drapatyi', 'Viktor Yanukovych'],
  'Che Guevara': ['Fidel Castro', 'Raul Castro', 'Camilo Cienfuegos'],
  'Fidel Castro': ['Che Guevara', 'Raul Castro', 'Camilo Cienfuegos'],
  'Raul Castro': ['Fidel Castro', 'Che Guevara', 'Camilo Cienfuegos'],
  'Camilo Cienfuegos': ['Che Guevara', 'Fidel Castro', 'Raul Castro'],
  'Charles de Gaulle': ['Winston Churchill', 'Dwight D. Eisenhower', 'Franklin D. Roosevelt'],
  'Bernard Montgomery': ['Dwight D. Eisenhower', 'George S. Patton', 'Erwin Rommel'],
  'George S. Patton': ['Bernard Montgomery', 'Dwight D. Eisenhower', 'Erwin Rommel'],
  'Günther von Kluge': ['Gerd von Rundstedt', 'Wilhelm Keitel', 'Erwin Rommel'],
  'Ion Antonescu': ['Adolf Hitler', 'Carl Gustaf Emil Mannerheim', 'Bernard Montgomery'],
  'Stepan Bandera': ['Mykhailo Drapatyi', 'Viktor Yanukovych', 'Joseph Stalin'],
  'Trần Thiện Khiêm': ['Cao Văn Viên', 'Nguyễn Văn Thiệu', 'Dương Văn Minh'],
  'Cao Văn Viên': ['Trần Thiện Khiêm', 'Nguyễn Văn Thiệu', 'Dương Văn Minh'],
  'Dương Văn Minh': ['Trần Văn Hương', 'Ngô Đình Diệm', 'Trần Thiện Khiêm'],
  'Nguyễn Hữu Có': ['Nguyễn Chánh Thi', 'Trần Thiện Khiêm', 'Cao Văn Viên'],
  'Lê Trọng Tấn': ['Võ Nguyên Giáp', 'Văn Tiến Dũng', 'Hoàng Văn Thái'],
  'Hoàng Văn Thái': ['Võ Nguyên Giáp', 'Lê Trọng Tấn', 'Trần Đăng Ninh'],
  'Thái Văn Lung': ['Huỳnh Tấn Phát', 'Lê Duẩn', 'Võ Nguyên Giáp'],
  'Đoàn Trần Nghiệp': ['Nguyễn Thái Học', 'Nguyễn Đức Cảnh', 'Phan Bội Châu'],
  'Cù Chính Lan': ['Phan Đình Giót', 'Tô Vĩnh Diện', 'Bế Văn Đàn'],
  'Dion xứ Syracuse': ['Plato', 'Timoléon', 'Aristotle'],
  'Timoléon': ['Dion xứ Syracuse', 'Plato', 'Alexander Đại Đế'],
  'Thomas Hobbes': ['John Locke', 'Francis Bacon', 'René Descartes'],
  'Kim Nhật Thành': ['Joseph Stalin', 'Mao Trạch Đông', 'Hồ Chí Minh'],
  'John Rawls': ['Immanuel Kant', 'John Locke', 'Jürgen Habermas'],
  'Robert Mugabe': ['Nelson Mandela', 'Desmond Tutu', 'Muammar Gaddafi'],
  'Leonard Peikoff': ['Ayn Rand', 'Thomas Hobbes', 'John Rawls'],
  'Serge Latouche': ['Michel Foucault', 'Jacques Derrida', 'Jean-Paul Sartre'],
  'Quentin Skinner': ['Thomas Hobbes', 'Niccolò Machiavelli', 'John Locke'],
  'Silvia Federici': ['Simone de Beauvoir', 'Karl Marx', 'Virginia Woolf'],
  'Tony Blair': ['Bill Clinton', 'Margaret Thatcher', 'Keir Starmer'],
  'Kwame Anthony Appiah': ['Edward Said', 'John Rawls', 'Slavoj Žižek'],
  'Lê Thanh Vân': ['Năm Cam', 'Bảy Viễn', 'Dung Hà'],
  'Maurice Glasman': ['Keir Starmer', 'Tony Blair', 'John Maynard Keynes'],
  'Keir Starmer': ['Tony Blair', 'Maurice Glasman', 'Winston Churchill'],
  'Johns Hopkins': ['Abraham Lincoln', 'Alexis de Tocqueville', 'John D. Rockefeller'],
  'B. R. Ambedkar': ['Mahatma Gandhi', 'Rabindranath Tagore', 'Indira Gandhi'],
  'Sylvanus Olympio': ['Gnassingbé Eyadéma', 'Léopold Sédar Senghor', 'Nelson Mandela'],
  'Raymond Aron': ['Jean-Paul Sartre', 'Albert Camus', 'Michel Foucault'],
  'Betty Friedan': ['Simone de Beauvoir', 'Silvia Federici', 'John Rawls'],
  'Miloš Forman': ['Woody Allen', 'Clint Eastwood', 'Wim Wenders'],
  'Gnassingbé Eyadéma': ['Sylvanus Olympio', 'Léopold Sédar Senghor', 'Robert Mugabe'],
  'Đoàn Nhữ Hài': ['Trần Anh Tông', 'Trần Nhân Tông', 'Trần Hưng Đạo'],
  'Tùy Văn Đế': ['Tần Thủy Hoàng', 'Lý Thế Dân', 'Tào Tháo'],
  'Nguyễn Hiến Lê': ['Phan Khôi', 'Kim Định', 'Vũ Trọng Phụng'],
  'Robert Bly': ['Carl Jung', 'Betty Friedan', 'Leonard Peikoff'],
  'Robert Trivers': ['Gregor Mendel', 'Thomas Hunt Morgan', 'Karl Deisseroth'],
  'Lula da Silva': ['Gustavo Petro', 'Fidel Castro', 'Javier Milei'],
  'Sawano Hiroyuki': ['Kenshi Yonezu', 'Châu Kiệt Luân', 'Vinh Khuất'],
  'Chu Uy Liệt Vương': ['Tần Thủy Hoàng', 'Khổng Tử', 'Thương Ưởng'],
  'Elizabeth Cady Stanton': ['Betty Friedan', 'Mary Wollstonecraft', 'Simone de Beauvoir'],
  'Clara Zetkin': ['Karl Marx', 'Friedrich Engels', 'Silvia Federici'],
  'Chester W. Nimitz': ['Douglas MacArthur', 'Dwight D. Eisenhower', 'Franklin D. Roosevelt'],
  'Jawaharlal Nehru': ['Mahatma Gandhi', 'B. R. Ambedkar', 'Indira Gandhi'],
  'Ian Smith': ['Robert Mugabe', 'Nelson Mandela', 'Margaret Thatcher'],
  'Julius Nyerere': ['Nelson Mandela', 'Robert Mugabe', 'Samora Machel'],
  'Marcelino dos Santos': ['Samora Machel', 'Julius Nyerere', 'Nelson Mandela'],
  'Samora Machel': ['Marcelino dos Santos', 'Julius Nyerere', 'Nelson Mandela'],
  'Steve Biko': ['Nelson Mandela', 'Desmond Tutu', 'Robert Mugabe'],
  'Julian Casablancas': ['Kurt Cobain', 'Thom Yorke', 'Noel Gallagher'],
  'Rishi Sunak': ['Keir Starmer', 'Tony Blair', 'Margaret Thatcher'],
  'Aaron Swartz': ['Tim Berners-Lee', 'Edward Snowden', 'Julian Assange'],
  'Thạch Kính Đường': ['Lý Thế Dân', 'Tùy Văn Đế', 'Ngô Quyền'],
  'Louis Althusser': ['Karl Marx', 'Michel Foucault', 'Jacques Derrida'],
  'Federico Fellini': ['Roberto Benigni', 'Akira Kurosawa', 'Miloš Forman'],
  'Raoul Ruiz': ['Agnès Varda', 'Wim Wenders', 'Alejandro González Iñárritu'],
  'Roy Andersson': ['Wim Wenders', 'Miloš Forman', 'Bong Joon-ho'],
  'Lav Diaz': ['Bong Joon-ho', 'Apichatpong Weerasethakul', 'Ryusuke Hamaguchi'],
  'Hung Cao': ['Donald Trump', 'Barack Obama', 'Chester W. Nimitz'],
  'Diane Morgan': ['Ricky Gervais', 'Bo Burnham', 'Emma Stone'],
  'Eugen von Böhm-Bawerk': ['Karl Marx', 'Adam Smith', 'John Maynard Keynes'],
  'Vladimir Bekhterev': ['Ivan Pavlov', 'Sigmund Freud', 'Wilhelm Wundt'],
  'Émile Benveniste': ['Claude Lévi-Strauss', 'Michel Foucault', 'Jacques Derrida'],
  'Amílcar Cabral': ['Samora Machel', 'Marcelino dos Santos', 'Patrice Lumumba'],
  'Jaromil Jireš': ['Miloš Forman', 'Milan Kundera', 'Agnès Varda'],
  'Jean Eustache': ['François Truffaut', 'Jean-Luc Godard', 'Agnès Varda'],
  'Howard Webb': ['Pierluigi Collina', 'David Beckham', 'Cristiano Ronaldo'],
  'Pierluigi Collina': ['Howard Webb', 'Diego Maradona', 'Cristiano Ronaldo'],
  'Tưởng Vạn An': ['Tưởng Giới Thạch', 'Thái Anh Văn', 'Mã Anh Cửu'],
  'Elizabeth Holmes': ['Elon Musk', 'Ross Ulbricht', 'Jeffrey Epstein'],
  'Đặng Tất': ['Đặng Dung', 'Trần Khát Chân', 'Nguyễn Trãi'],
  'Đặng Dung': ['Đặng Tất', 'Trần Khát Chân', 'Nguyễn Xí'],
  'Horatio Nelson': ['Napoleon Bonaparte', 'Louis-Nicolas Davout', 'Jean-de-Dieu Soult'],
  'Jean-de-Dieu Soult': ['Napoleon Bonaparte', 'Louis-Nicolas Davout', 'Horatio Nelson'],
  'Louis-Nicolas Davout': ['Napoleon Bonaparte', 'Jean-de-Dieu Soult', 'Horatio Nelson'],
  'Raymond Poincaré': ['Georges Clemenceau', 'Henri Poincaré', 'Woodrow Wilson'],
  'Maurice Merleau-Ponty': ['Jean-Paul Sartre', 'Simone de Beauvoir', 'Trần Đức Thảo'],
  'Lưu Trọng Lư': ['Xuân Diệu', 'Hàn Mặc Tử', 'Thế Lữ'],
  'Paul Celan': ['Franz Kafka', 'Anne Carson', 'Martin Heidegger'],
  'Sakata Eio': ['Kawabata Yasunari', 'Magnus Carlsen'],
  "Amadou-Mahtar M'Bow": ['Léopold Sédar Senghor', 'Julius Nyerere', 'Nelson Mandela'],
  'Trần Đình Hượu': ['Nguyễn Hiến Lê', 'Kim Định', 'Phan Khôi'],
  'Phạm Tuyên': ['Văn Cao', 'Trịnh Công Sơn', 'Phạm Duy'],
  'Pierre Bourdieu': ['Michel Foucault', 'Émile Durkheim', 'Louis Althusser'],
  'Khaled Hosseini': ['Milan Kundera', 'Margaret Atwood', 'Haruki Murakami'],
  'Jorge Mendes': ['Cristiano Ronaldo', 'José Mourinho', 'Neymar Jr.'],
  'Neymar Jr.': ['Lionel Messi', 'Cristiano Ronaldo', 'Kylian Mbappé'],
  'Oh Hyuk': ['G-Dragon', 'Taeyeon', 'Kenshi Yonezu'],
  'Hà Thị Cầu': ['Văn Cao', 'Phạm Tuyên', 'Ca nương Kiều Anh'],
  'Michael Caine': ['Meryl Streep', 'John Malkovich', 'Heath Ledger'],
  'Alfred Riedl': ['Henrique Calisto', 'Park Hang-seo', 'Lê Công Vinh'],
  'Aki Kaurismäki': ['Roy Andersson', 'Ruben Östlund', 'Wim Wenders'],
  'Ruben Östlund': ['Roy Andersson', 'Aki Kaurismäki', 'Bong Joon-ho'],
  'Trang Pháp': ['Sơn Tùng M-TP', 'Ca nương Kiều Anh', 'Tùng Dương'],
  'Ca nương Kiều Anh': ['Hà Thị Cầu', 'Trang Pháp', 'Tùng Dương'],
  'Lance Oppenheim': ['Chloé Zhao', 'Bo Burnham', 'Ruben Östlund'],
  'Eiji Yoshikawa': ['Miyamoto Musashi', 'Kawabata Yasunari', 'Akira Kurosawa'],
  'Fadwa Tuqan': ['Edward Said', 'Simone de Beauvoir', 'Anne Carson'],
  'Moacir Barbosa': ['Pelé', 'Garrincha', 'Rivaldo'],
  'Sławomir Mrożek': ['Milan Kundera', 'Franz Kafka', 'Henrik Ibsen'],
  'Dương Thu Hương': ['Bảo Ninh', 'Nguyễn Huy Thiệp', 'Milan Kundera'],
  'Joe Hisaishi': ['Sawano Hiroyuki', 'Hans Zimmer', 'Akira Kurosawa'],
  'Hans Zimmer': ['Christopher Nolan', 'Ludwig Göransson', 'Clint Mansell'],
  'Mihály Víg': ['Béla Tarr', 'László Krasznahorkai', 'Clint Mansell'],
  'Marie Desplechin': ['Marguerite Duras', 'Simone de Beauvoir', 'Hélène Cixous'],
  'Clint Mansell': ['Hans Zimmer', 'Ludwig Göransson', 'Mihály Víg'],
  'Nguyễn Thanh Long': ['Trịnh Xuân Thanh', 'Tô Lâm', 'Năm Cam'],
  'George Weah': ['Didier Drogba', 'Ronaldo de Lima', 'Nelson Mandela'],
  'Lâm Thị Phương Thanh': ['Tô Lâm', 'Phan Văn Giang', 'Nguyễn Phú Trọng'],
  'Yoo Jae-suk': ['Lee Kwang-soo', 'Song Ji-hyo', 'G-Dragon'],
  'Rivaldo': ['Ronaldo de Lima', 'Ronaldinho', 'Pelé'],
  'Shakira': ['Gabriel García Márquez', 'Gustavo Petro', 'Lionel Messi'],
  'Didier Drogba': ['George Weah', 'José Mourinho', 'Cristiano Ronaldo'],
  'Song Ji-hyo': ['Yoo Jae-suk', 'Lee Kwang-soo', 'Taeyeon'],
  'Ludwig Göransson': ['Christopher Nolan', 'Hans Zimmer', 'Clint Mansell'],
  'Lee Kwang-soo': ['Yoo Jae-suk', 'Song Ji-hyo', 'G-Dragon'],
  'Thành Luke': ['Vũ Đinh Trọng Thắng', 'Sơn Tùng M-TP', 'Oh Hyuk'],
  'Asa': ['G-Dragon', 'Taeyeon', 'milet'],
  'Donatello': ['Michelangelo', 'Leonardo da Vinci', 'Raphael'],
  "Lorenzo de' Medici": ['Leonardo da Vinci', 'Michelangelo', 'Sandro Botticelli'],
  'Erasmus': ['Thomas More', 'Martin Luther', 'Niccolò Machiavelli'],
  'Albrecht Dürer': ['Leonardo da Vinci', 'Raphael', 'Erasmus'],
  'Charles Maurice de Talleyrand': ['Napoleon Bonaparte', 'Klemens von Metternich', 'Louis XVI'],
  'Marie Antoinette': ['Louis XVI', 'Maximilien Robespierre', 'Napoleon Bonaparte'],
  'Arthur Wellesley': ['Napoleon Bonaparte', 'Horatio Nelson', 'Louis-Nicolas Davout'],
  'Haile Selassie': ['Kwame Nkrumah', 'Nelson Mandela', 'Bob Marley'],
  'Kwame Nkrumah': ['Patrice Lumumba', 'Julius Nyerere', 'Haile Selassie'],
  'Gamal Abdel Nasser': ['Muammar Gaddafi', 'Jawaharlal Nehru', 'Kwame Nkrumah'],
  'Frantz Fanon': ['Jean-Paul Sartre', 'Amílcar Cabral', 'Steve Biko'],
};

// ─── Dynasties ────────────────────────────────────────────────────────────────
const DYNASTIES = [
  { name: 'nhà Hồ',      keywords: ['nhà Hồ', 'triều Hồ', 'Hồ Quý Ly', 'Hồ Nguyên Trừng'] },
  { name: 'nhà Trần',    keywords: ['nhà Trần', 'triều Trần', 'Trần Hưng Đạo', 'vua Trần', 'Trần Nhân Tông', 'Trần Thái Tông', 'Trần Dụ Tông'] },
  { name: 'nhà Lý',      keywords: ['nhà Lý', 'triều Lý', 'Lý Thái Tổ', 'Lý Thường Kiệt', 'Lý Chiêu Hoàng'] },
  { name: 'nhà Lê',      keywords: ['nhà Lê', 'triều Lê', 'nhà Hậu Lê', 'Lê Lợi', 'Lê Thánh Tông', 'Lê Thái Tổ', 'Lê Nhân Tông', 'Lê Kính Tông'] },
  { name: 'nhà Nguyễn',  keywords: ['nhà Nguyễn', 'triều Nguyễn', 'vua Nguyễn', 'Gia Long', 'Minh Mạng', 'Tự Đức', 'Bảo Đại'] },
  { name: 'Tây Sơn',     keywords: ['Tây Sơn', 'triều Tây Sơn', 'Nguyễn Huệ', 'Quang Trung'] },
  { name: 'nhà Mạc',     keywords: ['nhà Mạc', 'triều Mạc', 'Mạc Đăng Dung'] },
  { name: 'nhà Đinh',    keywords: ['nhà Đinh', 'Đinh Bộ Lĩnh', 'Đinh Tiên Hoàng'] },
  { name: 'nhà Tiền Lê', keywords: ['nhà Tiền Lê', 'Lê Hoàn', 'Lê Đại Hành'] },
  { name: 'nhà Ngô',     keywords: ['nhà Ngô', 'Ngô Quyền'] },
  { name: 'nhà Thục',    keywords: ['An Dương Vương', 'nhà Thục', 'Thục Phán'] },
  { name: 'Hồng Bàng',  keywords: ['Hùng Vương', 'Kinh Dương Vương', 'Lạc Long Quân', 'Hồng Bàng'] },
];

// ─── OPTIMIZATION 1: Stop words Set ──────────────────────────────────────────
const STOP_WORDS = new Set([
  'nhà', 'người', 'và', 'được', 'cho', 'trong', 'của', 'là', 'với', 'từng', 'gốc', 'ở', 'vị', 'trí',
  'the', 'and', 'of', 'in', 'to', 'a', 'was', 'were', 'for', 'by', 'on', 'with', 'as', 'at', 'from',
  'đoạt', 'giải', 'nghiên', 'cứu', 'công', 'trình', 'đóng', 'góp', 'những', 'cuối', 'cùng', 'nổi', 'tiếng',
  'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'qua', 'các', 'nhưng', 'khi', 'nhiều',
]);

function tokenize(text) {
  if (!text) return new Set();
  return new Set(
    text.toLowerCase()
      .replace(/[^a-z0-9\s\u00C0-\u1EF9]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 4 && !STOP_WORDS.has(w))
  );
}

function computeWordOverlap(setA, setB) {
  let count = 0;
  // Iterate the smaller set for efficiency
  const [smaller, larger] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
  smaller.forEach(w => { if (larger.has(w)) count++; });
  return count;
}

function getDynasty(person) {
  const text = `${person.title} ${person.fullName || ''} ${person.desc || ''}`.toLowerCase();
  for (const dynasty of DYNASTIES) {
    for (const kw of dynasty.keywords) {
      if (text.includes(kw.toLowerCase())) return dynasty.name;
    }
  }
  return null;
}

// ─── OPTIMIZATION 2: Pre-compute everything once ──────────────────────────────
console.time('precompute');
const precomp = new Map();
data.forEach(p => {
  const escaped = p.title.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  precomp.set(p.title, {
    wordSet:    tokenize(p.desc),
    dynasty:    getDynasty(p),
    titleRegex: new RegExp('(^|[^\\p{L}\\d])' + escaped + '([^\\p{L}\\d]|$)', 'iu'),
  });
});
console.timeEnd('precompute');

// ─── Scoring ──────────────────────────────────────────────────────────────────
function scoreRelation(person, other) {
  const personTitle = person.title.trim();
  const otherTitle  = other.title.trim();

  const pPre = precomp.get(personTitle);
  const oPre = precomp.get(otherTitle);

  let score = 0;

  // Manual overrides
  const personOverrides = OVERRIDES[personTitle] || [];
  const otherOverrides  = OVERRIDES[otherTitle]  || [];
  if (personOverrides.includes(otherTitle)) score += 5000;
  if (otherOverrides.includes(personTitle))  score += 3000;

  // Name appears in each other's description (pre-compiled regex)
  const pDesc = person.desc || '';
  const oDesc = other.desc  || '';
  if (pPre.titleRegex.test(oDesc)) score += 500;
  if (oPre.titleRegex.test(pDesc)) score += 500;

  // Themes overlap
  if (person.themes?.length && other.themes?.length) {
    person.themes.forEach(t => { if (other.themes.includes(t)) score += 500; });
  }

  // Same primary tag + era bonuses
  if (person.primary_tag === other.primary_tag) {
    const ageDiff = Math.abs(person.born - other.born);
    score += Math.max(0, 150 - ageDiff / 2);
    if (ageDiff <= 15) score += 300;
  }

  // Word overlap (pre-computed sets)
  score += computeWordOverlap(pPre.wordSet, oPre.wordSet) * 120;

  // Same nationality
  if (person.nationality && person.nationality === other.nationality) score += 20;

  // Vietnamese feudal dynasty match
  if (
    person.nationality === 'Vietnamese' && other.nationality === 'Vietnamese' &&
    person.born < 1900 && other.born < 1900
  ) {
    const d1 = pPre.dynasty;
    const d2 = oPre.dynasty;
    if (d1 && d1 === d2) score += 2000;
  }

  // Time penalty
  score -= Math.abs(person.born - other.born) / 50;

  return score;
}

// ─── Main: compute relations ──────────────────────────────────────────────────
const targetPeople = incrementalTitles
  ? data.filter(p => incrementalTitles.includes(p.title))
  : data;

if (incrementalTitles) {
  const missing = incrementalTitles.filter(t => !data.some(p => p.title === t));
  if (missing.length) console.warn('⚠ Not found in DB:', missing.join(', '));
}

console.time('scoring');
let updatedCount = 0;

targetPeople.forEach(person => {
  const scores = [];
  for (const other of data) {
    if (other.title === person.title) continue;
    scores.push({ title: other.title, score: scoreRelation(person, other) });
  }
  scores.sort((a, b) => b.score - a.score);
  person.relations = scores.slice(0, MAX_RELATIONS).map(x => x.title);
  updatedCount++;
});

console.timeEnd('scoring');

// ─── Write back ───────────────────────────────────────────────────────────────
const headerEnd = content.indexOf('const RAW_DATA = [');
const header = content.substring(0, headerEnd);
const newContent = header + 'const RAW_DATA = ' + JSON.stringify(data, null, 2) + ';\n';
fs.writeFileSync(DATA_PATH, newContent, 'utf8');

console.log(`✓ Updated relations for ${updatedCount} / ${data.length} people → data_v7.js`);
