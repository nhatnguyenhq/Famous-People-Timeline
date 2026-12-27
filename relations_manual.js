/**
 * relations_manual.js — Protected manual pins & bans for Famous People Timeline
 *
 * Each key is a person's exact `title`:
 *   pin: string[] — always included in relations (first 3 take priority)
 *   ban: string[] — never selected as a relation
 */
const RELATIONS_MANUAL = {
  "Hans Bethe": {
    "pin": [
      "J. Robert Oppenheimer"
    ],
    "ban": []
  },
  "J. Robert Oppenheimer": {
    "pin": [
      "Hans Bethe",
      "Albert Einstein",
      "Richard Feynman"
    ],
    "ban": []
  },
  "Albert Einstein": {
    "pin": [
      "J. Robert Oppenheimer",
      "Max Planck",
      "Niels Bohr"
    ],
    "ban": []
  },
  "Karl Marx": {
    "pin": [
      "Friedrich Engels",
      "Mikhail Bakunin",
      "Pierre-Joseph Proudhon"
    ],
    "ban": []
  },
  "Friedrich Engels": {
    "pin": [
      "Karl Marx",
      "Ludwig Feuerbach",
      "Vladimir Lenin"
    ],
    "ban": []
  },
  "Mikhail Bakunin": {
    "pin": [
      "Karl Marx",
      "Pierre-Joseph Proudhon"
    ],
    "ban": []
  },
  "Pierre-Joseph Proudhon": {
    "pin": [
      "Karl Marx",
      "Mikhail Bakunin"
    ],
    "ban": []
  },
  "Vladimir Lenin": {
    "pin": [
      "Joseph Stalin",
      "Leon Trotsky"
    ],
    "ban": []
  },
  "Leon Trotsky": {
    "pin": [
      "Vladimir Lenin",
      "Joseph Stalin"
    ],
    "ban": []
  },
  "Joseph Stalin": {
    "pin": [
      "Vladimir Lenin",
      "Leon Trotsky",
      "Adolf Hitler"
    ],
    "ban": []
  },
  "Adolf Hitler": {
    "pin": [
      "Heinrich Himmler",
      "Benito Mussolini",
      "Hermann Göring"
    ],
    "ban": []
  },
  "Heinrich Himmler": {
    "pin": [
      "Adolf Hitler",
      "Hermann Göring",
      "Joseph Goebbels"
    ],
    "ban": []
  },
  "Julius Rosenberg": {
    "pin": [
      "Ethel Rosenberg"
    ],
    "ban": []
  },
  "Ethel Rosenberg": {
    "pin": [
      "Julius Rosenberg"
    ],
    "ban": []
  },
  "Augustus": {
    "pin": [
      "Julius Caesar",
      "Mark Antony"
    ],
    "ban": []
  },
  "Julius Caesar": {
    "pin": [
      "Augustus",
      "Mark Antony",
      "Cleopatra"
    ],
    "ban": []
  },
  "Socrates": {
    "pin": [
      "Plato",
      "Aristotle"
    ],
    "ban": []
  },
  "Plato": {
    "pin": [
      "Socrates",
      "Aristotle"
    ],
    "ban": []
  },
  "Aristotle": {
    "pin": [
      "Plato",
      "Alexander the Great"
    ],
    "ban": []
  },
  "Alexander the Great": {
    "pin": [
      "Aristotle",
      "Julius Caesar"
    ],
    "ban": []
  },
  "Hồ Chí Minh": {
    "pin": [
      "Võ Nguyên Giáp",
      "Phan Bội Châu",
      "Nguyễn Sinh Sắc"
    ],
    "ban": []
  },
  "Võ Nguyên Giáp": {
    "pin": [
      "Hồ Chí Minh",
      "Trần Hưng Đạo",
      "Napoleon Bonaparte"
    ],
    "ban": []
  },
  "Tô Lâm": {
    "pin": [
      "Phan Văn Giang"
    ],
    "ban": []
  },
  "Phan Văn Giang": {
    "pin": [
      "Tô Lâm"
    ],
    "ban": []
  },
  "Tào Tháo": {
    "pin": [
      "Lưu Bị",
      "Quách Gia",
      "Tư Mã Ý",
      "Điển Vi",
      "Hứa Chử",
      "Trương Liêu",
      "Viên Thiệu",
      "Tào Xung",
      "Hạ Hầu Bá"
    ],
    "ban": []
  },
  "Điển Vi": {
    "pin": [
      "Tào Tháo"
    ],
    "ban": []
  },
  "Hứa Chử": {
    "pin": [
      "Tào Tháo"
    ],
    "ban": []
  },
  "Viên Thiệu": {
    "pin": [
      "Tào Tháo"
    ],
    "ban": []
  },
  "Mã Đằng": {
    "pin": [
      "Mã Siêu",
      "Tào Tháo"
    ],
    "ban": []
  },
  "Mã Siêu": {
    "pin": [
      "Lưu Bị",
      "Mã Đằng"
    ],
    "ban": []
  },
  "Tôn Quyền": {
    "pin": [
      "Tào Tháo",
      "Lưu Bị",
      "Chu Du",
      "Tôn Sách"
    ],
    "ban": []
  },
  "Trương Liêu": {
    "pin": [
      "Tào Tháo",
      "Quan Vũ"
    ],
    "ban": []
  },
  "Trương Sĩ Thành": {
    "pin": [
      "Chu Nguyên Chương"
    ],
    "ban": []
  },
  "Chu Nguyên Chương": {
    "pin": [
      "Thiếp Mộc Nhi",
      "Hồ Quý Ly",
      "Trần Dụ Tông",
      "Trương Sĩ Thành"
    ],
    "ban": []
  },
  "Bàng Thống": {
    "pin": [
      "Lưu Bị",
      "Gia Cát Lượng"
    ],
    "ban": []
  },
  "Hạ Hầu Bá": {
    "pin": [
      "Tư Mã Ý",
      "Tào Tháo"
    ],
    "ban": []
  },
  "Tào Xung": {
    "pin": [
      "Tào Tháo"
    ],
    "ban": []
  },
  "Tôn Sách": {
    "pin": [
      "Tôn Quyền",
      "Chu Du"
    ],
    "ban": []
  },
  "Hồ Quý Ly": {
    "pin": [
      "Hồ Nguyên Trừng",
      "Trần Dụ Tông",
      "Chu Nguyên Chương"
    ],
    "ban": []
  },
  "Hồ Nguyên Trừng": {
    "pin": [
      "Hồ Quý Ly"
    ],
    "ban": []
  },
  "Arthur Rubinstein": {
    "pin": [
      "Frédéric Chopin"
    ],
    "ban": []
  },
  "Phạm Công Tắc": {
    "pin": [
      "Huỳnh Phú Sổ",
      "Bảo Đại",
      "Ngô Đình Diệm"
    ],
    "ban": []
  },
  "Jürgen Habermas": {
    "pin": [
      "Karl Marx",
      "Martin Heidegger"
    ],
    "ban": []
  },
  "Hans-Georg Gadamer": {
    "pin": [
      "Martin Heidegger"
    ],
    "ban": []
  },
  "Henri Bergson": {
    "pin": [
      "Albert Einstein",
      "Martin Heidegger"
    ],
    "ban": []
  },
  "Chris Marker": {
    "pin": [
      "Alain Resnais",
      "Agnès Varda",
      "Jean-Luc Godard"
    ],
    "ban": []
  },
  "Alain Resnais": {
    "pin": [
      "Chris Marker",
      "Agnès Varda",
      "François Truffaut"
    ],
    "ban": []
  },
  "Nguyễn Văn Cừ": {
    "pin": [
      "Hồ Chí Minh",
      "Phan Bội Châu",
      "Võ Nguyên Giáp"
    ],
    "ban": []
  },
  "Tilda Swinton": {
    "pin": [
      "Sally Potter",
      "Luca Guadagnino"
    ],
    "ban": []
  },
  "Sally Potter": {
    "pin": [
      "Tilda Swinton"
    ],
    "ban": []
  },
  "Luca Guadagnino": {
    "pin": [
      "Tilda Swinton"
    ],
    "ban": []
  },
  "Spike Jonze": {
    "pin": [
      "Sofia Coppola"
    ],
    "ban": []
  },
  "David Cronenberg": {
    "pin": [
      "Spike Jonze",
      "Luca Guadagnino"
    ],
    "ban": []
  },
  "Pedro Almodóvar": {
    "pin": [
      "Agnès Varda",
      "Jean-Luc Godard"
    ],
    "ban": []
  },
  "Tự Long": {
    "pin": [
      "Xuân Bắc"
    ],
    "ban": []
  },
  "Hồ Cẩm Đào": {
    "pin": [
      "Ôn Gia Bảo",
      "Tập Cận Bình"
    ],
    "ban": []
  },
  "Ôn Gia Bảo": {
    "pin": [
      "Hồ Cẩm Đào"
    ],
    "ban": []
  },
  "Joshua Wong": {
    "pin": [
      "Lee Jae-myung"
    ],
    "ban": []
  },
  "Jomo Kenyatta": {
    "pin": [
      "Uhuru Kenyatta",
      "Daniel arap Moi"
    ],
    "ban": []
  },
  "Uhuru Kenyatta": {
    "pin": [
      "Jomo Kenyatta",
      "William Ruto",
      "Daniel arap Moi"
    ],
    "ban": []
  },
  "Daniel arap Moi": {
    "pin": [
      "Jomo Kenyatta",
      "Uhuru Kenyatta",
      "William Ruto"
    ],
    "ban": []
  },
  "William Ruto": {
    "pin": [
      "Uhuru Kenyatta",
      "Daniel arap Moi"
    ],
    "ban": []
  },
  "Leopoldo Galtieri": {
    "pin": [
      "Margaret Thatcher"
    ],
    "ban": []
  },
  "Margaret Thatcher": {
    "pin": [
      "Leopoldo Galtieri"
    ],
    "ban": []
  },
  "Desmond Tutu": {
    "pin": [
      "Nelson Mandela"
    ],
    "ban": []
  },
  "Nelson Mandela": {
    "pin": [
      "Desmond Tutu"
    ],
    "ban": []
  },
  "Dương Vân Nga": {
    "pin": [
      "Đinh Tiên Hoàng",
      "Lê Đại Hành"
    ],
    "ban": []
  },
  "Đinh Tiên Hoàng": {
    "pin": [
      "Dương Vân Nga",
      "Nguyễn Bặc"
    ],
    "ban": []
  },
  "Lê Đại Hành": {
    "pin": [
      "Dương Vân Nga",
      "Lý Thái Tổ"
    ],
    "ban": []
  },
  "Trần Thủ Độ": {
    "pin": [
      "Trần Hưng Đạo",
      "Lý Huệ Tông",
      "Trần Quang Khải"
    ],
    "ban": []
  },
  "Lý Huệ Tông": {
    "pin": [
      "Trần Thủ Độ",
      "Lý Thái Tổ",
      "Lý Nhân Tông"
    ],
    "ban": []
  },
  "Lê Văn Lan": {
    "pin": [
      "Dương Trung Quốc",
      "Lê Mạnh Thát",
      "Trần Trọng Kim"
    ],
    "ban": []
  },
  "Dương Trung Quốc": {
    "pin": [
      "Lê Văn Lan",
      "Lê Mạnh Thát"
    ],
    "ban": []
  },
  "Bùi Văn Nam Sơn": {
    "pin": [
      "Immanuel Kant",
      "Georg W. F. Hegel",
      "Jürgen Habermas",
      "Lê Chu Cầu"
    ],
    "ban": []
  },
  "Lê Chu Cầu": {
    "pin": [
      "Franz Kafka",
      "Bùi Văn Nam Sơn",
      "Cao Xuân Hạo"
    ],
    "ban": []
  },
  "Nguyên Ngọc": {
    "pin": [
      "Đinh Núp",
      "Nguyễn Huy Thiệp",
      "Chu Hảo"
    ],
    "ban": []
  },
  "Đinh Núp": {
    "pin": [
      "Nguyên Ngọc",
      "Hồ Chí Minh",
      "Vương Thừa Vũ"
    ],
    "ban": []
  },
  "Chu Hảo": {
    "pin": [
      "Nguyên Ngọc",
      "Bùi Văn Nam Sơn",
      "Hoàng Tụy"
    ],
    "ban": []
  },
  "Hoàng Tụy": {
    "pin": [
      "Ngô Bảo Châu",
      "Tạ Quang Bửu",
      "Chu Hảo"
    ],
    "ban": []
  },
  "Trần Đăng Ninh": {
    "pin": [
      "Võ Nguyên Giáp",
      "Hoàng Văn Thái",
      "Vương Thừa Vũ"
    ],
    "ban": []
  },
  "Trần Quốc Hoàn": {
    "pin": [
      "Lê Giản",
      "Lê Duẩn",
      "Phạm Hùng"
    ],
    "ban": []
  },
  "Lê Giản": {
    "pin": [
      "Trần Quốc Hoàn",
      "Võ Nguyên Giáp",
      "Phạm Văn Đồng"
    ],
    "ban": []
  },
  "Sigmund Freud": {
    "pin": [
      "Carl Jung",
      "Alfred Adler",
      "Sándor Ferenczi"
    ],
    "ban": []
  },
  "Carl Jung": {
    "pin": [
      "Sigmund Freud",
      "Alfred Adler",
      "Wolfgang Pauli"
    ],
    "ban": []
  },
  "Erwin Schrödinger": {
    "pin": [
      "Albert Einstein",
      "Niels Bohr",
      "Paul Dirac"
    ],
    "ban": []
  },
  "Hernán Cortés": {
    "pin": [
      "La Malinche",
      "Cuauhtemoc",
      "Cuitlahuac"
    ],
    "ban": []
  },
  "La Malinche": {
    "pin": [
      "Hernán Cortés",
      "Cuauhtemoc",
      "Cuitlahuac"
    ],
    "ban": []
  },
  "Cuauhtemoc": {
    "pin": [
      "Cuitlahuac",
      "Hernán Cortés",
      "La Malinche"
    ],
    "ban": []
  },
  "Cuitlahuac": {
    "pin": [
      "Cuauhtemoc",
      "Hernán Cortés",
      "La Malinche"
    ],
    "ban": []
  },
  "Sùng Trinh": {
    "pin": [
      "Ngô Tam Quế",
      "Lý Tự Thành",
      "Hoàng Thái Cực"
    ],
    "ban": []
  },
  "Ngô Tam Quế": {
    "pin": [
      "Sùng Trinh",
      "Lý Tự Thành",
      "Khang Hi"
    ],
    "ban": []
  },
  "Lý Tự Thành": {
    "pin": [
      "Sùng Trinh",
      "Ngô Tam Quế",
      "Đa Nhĩ Cổn"
    ],
    "ban": []
  },
  "Hoàng Thái Cực": {
    "pin": [
      "Sùng Trinh",
      "Đa Nhĩ Cổn",
      "Khang Hi"
    ],
    "ban": []
  },
  "Khang Hi": {
    "pin": [
      "Ngô Tam Quế",
      "Càn Long",
      "Ung Chính"
    ],
    "ban": []
  },
  "Đoàn Thị Điểm": {
    "pin": [
      "Lê Quý Đôn",
      "Hồ Xuân Hương",
      "Trịnh Doanh"
    ],
    "ban": []
  },
  "Trịnh Bồng": {
    "pin": [
      "Nguyễn Hữu Chỉnh",
      "Lê Chiêu Thống",
      "Trịnh Sâm"
    ],
    "ban": []
  },
  "Lê Chiêu Thống": {
    "pin": [
      "Nguyễn Hữu Chỉnh",
      "Trịnh Bồng",
      "Trần Quang Diệu"
    ],
    "ban": []
  },
  "Nguyễn Hữu Chỉnh": {
    "pin": [
      "Lê Chiêu Thống",
      "Trịnh Bồng",
      "Trần Quang Diệu"
    ],
    "ban": []
  },
  "Lê Chất": {
    "pin": [
      "Lê Văn Duyệt",
      "Gia Long",
      "Trần Quang Diệu"
    ],
    "ban": []
  },
  "Lê Văn Duyệt": {
    "pin": [
      "Lê Chất",
      "Gia Long",
      "Võ Tánh"
    ],
    "ban": []
  },
  "Đỗ Quang": {
    "pin": [
      "Trương Định",
      "Nguyễn Tri Phương",
      "Phan Thanh Giản"
    ],
    "ban": []
  },
  "Trương Định": {
    "pin": [
      "Đỗ Quang",
      "Nguyễn Tri Phương",
      "Hoàng Diệu"
    ],
    "ban": []
  },
  "Doãn Kế Thiện": {
    "pin": [
      "Nguyễn Văn Tố",
      "Trần Trọng Kim",
      "Tô Hoài"
    ],
    "ban": []
  },
  "Phan Huy Quát": {
    "pin": [
      "Bảo Đại",
      "Trần Văn Hương",
      "Nguyễn Văn Thiệu"
    ],
    "ban": []
  },
  "Trần Văn Hương": {
    "pin": [
      "Phan Huy Quát",
      "Nguyễn Văn Thiệu",
      "Dương Văn Minh"
    ],
    "ban": []
  },
  "Vũ Hoàng Chương": {
    "pin": [
      "Xuân Diệu",
      "Chế Lan Viên",
      "Hàn Mặc Tử"
    ],
    "ban": []
  },
  "Trần Dần": {
    "pin": [
      "Lê Đạt",
      "Phùng Quán",
      "Phan Khôi"
    ],
    "ban": []
  },
  "Lê Đạt": {
    "pin": [
      "Trần Dần",
      "Phùng Quán",
      "Phùng Cung"
    ],
    "ban": []
  },
  "Phùng Quán": {
    "pin": [
      "Trần Dần",
      "Lê Đạt",
      "Nguyên Ngọc"
    ],
    "ban": []
  },
  "Phan Khôi": {
    "pin": [
      "Trần Dần",
      "Nguyễn Hữu Đang",
      "Thụy An"
    ],
    "ban": []
  },
  "Nguyễn Hữu Đang": {
    "pin": [
      "Phan Khôi",
      "Trần Dần",
      "Thụy An"
    ],
    "ban": []
  },
  "Thụy An": {
    "pin": [
      "Phan Khôi",
      "Nguyễn Hữu Đang",
      "Trần Dần"
    ],
    "ban": []
  },
  "Phùng Cung": {
    "pin": [
      "Lê Đạt",
      "Trần Dần",
      "Thụy An"
    ],
    "ban": []
  },
  "PewDiePie": {
    "pin": [
      "KSI",
      "IShowSpeed",
      "Phùng Thanh Độ"
    ],
    "ban": []
  },
  "KSI": {
    "pin": [
      "PewDiePie",
      "IShowSpeed",
      "Justin Bieber"
    ],
    "ban": []
  },
  "IShowSpeed": {
    "pin": [
      "PewDiePie",
      "KSI",
      "Justin Bieber"
    ],
    "ban": []
  },
  "Sadie Sink": {
    "pin": [
      "Sydney Sweeney",
      "Anya Taylor-Joy",
      "Emma Watson"
    ],
    "ban": []
  },
  "Dư Hoa": {
    "pin": [
      "Mạc Ngôn",
      "Trương Nghệ Mưu",
      "Diêm Liên Khoa"
    ],
    "ban": []
  },
  "Michel Houellebecq": {
    "pin": [
      "Diêm Liên Khoa",
      "Milan Kundera",
      "Salman Rushdie"
    ],
    "ban": []
  },
  "Vương Gia Vệ": {
    "pin": [
      "Lương Triều Vỹ",
      "Trương Nghệ Mưu",
      "Trần Anh Hùng"
    ],
    "ban": []
  },
  "Lương Triều Vỹ": {
    "pin": [
      "Vương Gia Vệ",
      "Trần Anh Hùng",
      "Diane Keaton"
    ],
    "ban": []
  },
  "Andrew Garfield": {
    "pin": [
      "Emma Stone",
      "Daniel Radcliffe",
      "Anya Taylor-Joy"
    ],
    "ban": []
  },
  "Emma Stone": {
    "pin": [
      "Andrew Garfield",
      "Sadie Sink",
      "Sydney Sweeney"
    ],
    "ban": []
  },
  "Alexander Zverev": {
    "pin": [
      "Carlos Alcaraz",
      "Jannik Sinner",
      "Novak Djokovic"
    ],
    "ban": []
  },
  "Juan Martín del Potro": {
    "pin": [
      "Roger Federer",
      "Rafael Nadal",
      "Novak Djokovic"
    ],
    "ban": []
  },
  "Alex Eala": {
    "pin": [
      "Rafael Nadal",
      "Carlos Alcaraz",
      "Serena Williams"
    ],
    "ban": []
  },
  "Monokate": {
    "pin": [
      "Taeyeon",
      "G-Dragon",
      "Vinh Khuất"
    ],
    "ban": []
  },
  "Frank Caprio": {
    "pin": [
      "Woody Allen",
      "Diane Keaton",
      "Bo Burnham"
    ],
    "ban": []
  },
  "Ajay Banga": {
    "pin": [
      "Sundar Pichai",
      "Satya Nadella",
      "Elon Musk"
    ],
    "ban": []
  },
  "Cao Văn Lầu": {
    "pin": [
      "Út Trà Ôn",
      "Văn Cao",
      "Phạm Duy"
    ],
    "ban": []
  },
  "Út Trà Ôn": {
    "pin": [
      "Cao Văn Lầu",
      "Trịnh Công Sơn",
      "Phạm Duy"
    ],
    "ban": []
  },
  "Lê Công Tuấn Anh": {
    "pin": [
      "Trần Anh Hùng",
      "Lương Triều Vỹ",
      "Xuân Bắc"
    ],
    "ban": []
  },
  "Nguyễn Thúy Hiền": {
    "pin": [
      "Dương Thúy Vi",
      "Nguyễn Trần Duy Nhất",
      "Nguyễn Thị Ánh Viên"
    ],
    "ban": []
  },
  "Dương Thúy Vi": {
    "pin": [
      "Nguyễn Thúy Hiền",
      "Nguyễn Thị Ánh Viên",
      "Hoàng Xuân Vinh"
    ],
    "ban": []
  },
  "Sebastian Vettel": {
    "pin": [
      "Lewis Hamilton",
      "Max Verstappen",
      "Marc Márquez"
    ],
    "ban": []
  },
  "Marc Márquez": {
    "pin": [
      "Rafael Nadal",
      "Max Verstappen",
      "Sebastian Vettel"
    ],
    "ban": []
  },
  "Max Verstappen": {
    "pin": [
      "Lewis Hamilton",
      "Michael Schumacher",
      "Ayrton Senna"
    ],
    "ban": []
  },
  "Lewis Hamilton": {
    "pin": [
      "Max Verstappen",
      "Michael Schumacher",
      "Ayrton Senna"
    ],
    "ban": []
  },
  "Ali Al-Habsi": {
    "pin": [
      "Tim Cahill",
      "Park Ji-sung",
      "Son Heung-min"
    ],
    "ban": []
  },
  "Zohran Mamdani": {
    "pin": [
      "Barack Obama",
      "Bo Burnham",
      "Joshua Wong"
    ],
    "ban": []
  },
  "Jannik Sinner": {
    "pin": [
      "Carlos Alcaraz",
      "Novak Djokovic",
      "Rafael Nadal"
    ],
    "ban": []
  },
  "Carlos Alcaraz": {
    "pin": [
      "Jannik Sinner",
      "Rafael Nadal",
      "Novak Djokovic"
    ],
    "ban": []
  },
  "Andy Murray": {
    "pin": [
      "Novak Djokovic",
      "Roger Federer",
      "Rafael Nadal"
    ],
    "ban": []
  },
  "Roger Federer": {
    "pin": [
      "Rafael Nadal",
      "Novak Djokovic",
      "Andy Murray"
    ],
    "ban": []
  },
  "Novak Djokovic": {
    "pin": [
      "Rafael Nadal",
      "Roger Federer",
      "Andy Murray"
    ],
    "ban": []
  },
  "Rafael Nadal": {
    "pin": [
      "Roger Federer",
      "Novak Djokovic",
      "Andy Murray"
    ],
    "ban": []
  },
  "Serena Williams": {
    "pin": [
      "Venus Williams",
      "Steffi Graf",
      "Maria Sharapova"
    ],
    "ban": []
  },
  "Venus Williams": {
    "pin": [
      "Serena Williams",
      "Steffi Graf",
      "Maria Sharapova"
    ],
    "ban": []
  },
  "John McEnroe": {
    "pin": [
      "Boris Becker",
      "Pete Sampras",
      "Steffi Graf"
    ],
    "ban": []
  },
  "Boris Becker": {
    "pin": [
      "Steffi Graf",
      "Pete Sampras",
      "John McEnroe"
    ],
    "ban": []
  },
  "Steffi Graf": {
    "pin": [
      "Boris Becker",
      "Serena Williams",
      "Pete Sampras"
    ],
    "ban": []
  },
  "Pete Sampras": {
    "pin": [
      "Boris Becker",
      "Roger Federer",
      "John McEnroe"
    ],
    "ban": []
  },
  "Maria Sharapova": {
    "pin": [
      "Serena Williams",
      "Simona Halep",
      "Victoria Azarenka"
    ],
    "ban": []
  },
  "Simona Halep": {
    "pin": [
      "Maria Sharapova",
      "Serena Williams",
      "Victoria Azarenka"
    ],
    "ban": []
  },
  "Victoria Azarenka": {
    "pin": [
      "Maria Sharapova",
      "Serena Williams",
      "Simona Halep"
    ],
    "ban": []
  },
  "Stephen Curry": {
    "pin": [
      "LeBron James",
      "Kobe Bryant",
      "Michael Jordan"
    ],
    "ban": []
  },
  "LeBron James": {
    "pin": [
      "Stephen Curry",
      "Kobe Bryant",
      "Michael Jordan"
    ],
    "ban": []
  },
  "s1mple": {
    "pin": [
      "dev1ce",
      "XANTARES",
      "Faker"
    ],
    "ban": []
  },
  "Faker": {
    "pin": [
      "s1mple",
      "dev1ce",
      "KuroKy"
    ],
    "ban": []
  },
  "dev1ce": {
    "pin": [
      "s1mple",
      "XANTARES",
      "Faker"
    ],
    "ban": []
  },
  "XANTARES": {
    "pin": [
      "dev1ce",
      "s1mple",
      "Faker"
    ],
    "ban": []
  },
  "KuroKy": {
    "pin": [
      "ana",
      "s1mple",
      "Faker"
    ],
    "ban": []
  },
  "ana": {
    "pin": [
      "KuroKy",
      "s1mple",
      "Faker"
    ],
    "ban": []
  },
  "Sĩ Nhiếp": {
    "pin": [
      "Tôn Quyền",
      "Tào Tháo",
      "Lưu Bị"
    ],
    "ban": []
  },
  "Lý Anh Tông": {
    "pin": [
      "Tô Hiến Thành",
      "Lý Long Tường",
      "Lý Huệ Tông"
    ],
    "ban": []
  },
  "Lý Long Tường": {
    "pin": [
      "Lý Anh Tông",
      "Tô Hiến Thành",
      "Trần Thủ Độ"
    ],
    "ban": []
  },
  "Nguyễn Thiếp": {
    "pin": [
      "Lê Quý Đôn",
      "Nguyễn Nhạc",
      "Lê Ngọc Hân"
    ],
    "ban": []
  },
  "Harriet Tubman": {
    "pin": [
      "Abraham Lincoln",
      "Rosa Parks",
      "Martin Luther King Jr."
    ],
    "ban": []
  },
  "Lương Khải Siêu": {
    "pin": [
      "Tôn Trung Sơn",
      "Phan Bội Châu",
      "Phan Châu Trinh"
    ],
    "ban": []
  },
  "Phan Bội Châu": {
    "pin": [
      "Lương Khải Siêu",
      "Phan Châu Trinh",
      "Hồ Chí Minh"
    ],
    "ban": []
  },
  "Kim Định": {
    "pin": [
      "Trần Trọng Kim",
      "Phan Khôi",
      "Bùi Văn Nam Sơn"
    ],
    "ban": []
  },
  "Anne Carson": {
    "pin": [
      "Margaret Atwood",
      "Homer",
      "Wisława Szymborska"
    ],
    "ban": []
  },
  "Jon Fosse": {
    "pin": [
      "Henrik Ibsen",
      "Knut Hamsun",
      "Milan Kundera"
    ],
    "ban": []
  },
  "Karl Deisseroth": {
    "pin": [
      "Katalin Karikó",
      "Terence Tao",
      "Sigmund Freud"
    ],
    "ban": []
  },
  "Chloé Zhao": {
    "pin": [
      "Bong Joon-ho",
      "Christopher Nolan",
      "Vương Gia Vệ"
    ],
    "ban": []
  },
  "Landon Donovan": {
    "pin": [
      "David Beckham",
      "Tim Cahill",
      "Thierry Henry"
    ],
    "ban": []
  },
  "Bernadette Banner": {
    "pin": [
      "Bo Burnham",
      "PewDiePie",
      "Emma Stone"
    ],
    "ban": []
  },
  "Chloe Chua": {
    "pin": [
      "Vinh Khuất",
      "Monokate",
      "Owen Cooper"
    ],
    "ban": []
  },
  "Tom Cruise": {
    "pin": [
      "Brad Pitt",
      "Cameron Diaz",
      "Leonardo DiCaprio"
    ],
    "ban": []
  },
  "Brad Pitt": {
    "pin": [
      "Tom Cruise",
      "John Malkovich",
      "Leonardo DiCaprio"
    ],
    "ban": []
  },
  "John Malkovich": {
    "pin": [
      "Cameron Diaz",
      "Brad Pitt",
      "Woody Allen"
    ],
    "ban": []
  },
  "Cameron Diaz": {
    "pin": [
      "Tom Cruise",
      "John Malkovich",
      "Leonardo DiCaprio"
    ],
    "ban": []
  },
  "Meryl Streep": {
    "pin": [
      "Leonardo DiCaprio",
      "Woody Allen",
      "Brad Pitt"
    ],
    "ban": []
  },
  "Triệu Lôi": {
    "pin": [
      "Châu Kiệt Luân",
      "Trịnh Trung Kiên",
      "Vinh Khuất"
    ],
    "ban": []
  },
  "Bernie Sanders": {
    "pin": [
      "Barack Obama",
      "Joe Biden",
      "Zohran Mamdani"
    ],
    "ban": []
  },
  "Olof Palme": {
    "pin": [
      "Fidel Castro",
      "Nelson Mandela",
      "Pedro Sánchez"
    ],
    "ban": []
  },
  "Pedro Sánchez": {
    "pin": [
      "Emmanuel Macron",
      "Justin Trudeau",
      "Olof Palme"
    ],
    "ban": []
  },
  "Yamandú Orsi": {
    "pin": [
      "José Mujica",
      "Gustavo Petro",
      "Javier Milei"
    ],
    "ban": []
  },
  "Gustavo Petro": {
    "pin": [
      "Gabriel García Márquez",
      "Hugo Chávez",
      "Javier Milei"
    ],
    "ban": []
  },
  "Nayib Bukele": {
    "pin": [
      "Javier Milei",
      "Gustavo Petro",
      "Elon Musk"
    ],
    "ban": []
  },
  "Keiko Fujimori": {
    "pin": [
      "Gustavo Petro",
      "Javier Milei",
      "Yamandú Orsi"
    ],
    "ban": []
  },
  "Javier Milei": {
    "pin": [
      "Nayib Bukele",
      "Gustavo Petro",
      "Elon Musk"
    ],
    "ban": []
  },
  "Kylian Mbappé": {
    "pin": [
      "Erling Haaland",
      "Lionel Messi",
      "Cristiano Ronaldo"
    ],
    "ban": []
  },
  "Erling Haaland": {
    "pin": [
      "Kylian Mbappé",
      "Lionel Messi",
      "Cristiano Ronaldo"
    ],
    "ban": []
  },
  "Tim Cahill": {
    "pin": [
      "Landon Donovan",
      "Son Heung-min",
      "Cristiano Ronaldo"
    ],
    "ban": []
  },
  "Alysa Liu": {
    "pin": [
      "Anna Shcherbakova",
      "Alexandra Trusova",
      "Hanyu Yuzuru"
    ],
    "ban": []
  },
  "Anna Shcherbakova": {
    "pin": [
      "Alysa Liu",
      "Alexandra Trusova",
      "Hanyu Yuzuru"
    ],
    "ban": []
  },
  "Alexandra Trusova": {
    "pin": [
      "Alysa Liu",
      "Anna Shcherbakova",
      "Hanyu Yuzuru"
    ],
    "ban": []
  },
  "Văn Cao": {
    "pin": [
      "Phạm Duy",
      "Trịnh Công Sơn",
      "Bùi Xuân Phái"
    ],
    "ban": []
  },
  "Phạm Duy": {
    "pin": [
      "Văn Cao",
      "Trịnh Công Sơn",
      "Bùi Xuân Phái"
    ],
    "ban": []
  },
  "Trịnh Công Sơn": {
    "pin": [
      "Văn Cao",
      "Phạm Duy",
      "Joan Baez"
    ],
    "ban": []
  },
  "Du Tử Lê": {
    "pin": [
      "Thanh Tâm Tuyền",
      "Dương Nghiễm Mậu",
      "Bùi Giáng"
    ],
    "ban": []
  },
  "Thanh Tâm Tuyền": {
    "pin": [
      "Du Tử Lê",
      "Dương Nghiễm Mậu",
      "Bùi Giáng"
    ],
    "ban": []
  },
  "Dương Nghiễm Mậu": {
    "pin": [
      "Du Tử Lê",
      "Thanh Tâm Tuyền",
      "Bùi Giáng"
    ],
    "ban": []
  },
  "Junichiro Tanizaki": {
    "pin": [
      "Akutagawa Ryūnosuke",
      "Kawabata Yasunari",
      "Dazai Osamu"
    ],
    "ban": []
  },
  "Akutagawa Ryūnosuke": {
    "pin": [
      "Junichiro Tanizaki",
      "Kawabata Yasunari",
      "Dazai Osamu"
    ],
    "ban": []
  },
  "Kawabata Yasunari": {
    "pin": [
      "Junichiro Tanizaki",
      "Yukio Mishima",
      "Akutagawa Ryūnosuke"
    ],
    "ban": []
  },
  "Akihito": {
    "pin": [
      "Hirohito",
      "Naruhito",
      "Shinzo Abe"
    ],
    "ban": []
  },
  "Naruhito": {
    "pin": [
      "Akihito",
      "Hirohito",
      "Shinzo Abe"
    ],
    "ban": []
  },
  "Hirohito": {
    "pin": [
      "Akihito",
      "Naruhito",
      "Hideki Tojo"
    ],
    "ban": []
  },
  "Shinzo Abe": {
    "pin": [
      "Aso Taro",
      "Takaichi Sanae",
      "Naruhito"
    ],
    "ban": []
  },
  "Aso Taro": {
    "pin": [
      "Shinzo Abe",
      "Takaichi Sanae",
      "Akihito"
    ],
    "ban": []
  },
  "Takaichi Sanae": {
    "pin": [
      "Shinzo Abe",
      "Aso Taro",
      "Naruhito"
    ],
    "ban": []
  },
  "Woody Allen": {
    "pin": [
      "Diane Keaton",
      "Charlie Chaplin",
      "Clint Eastwood"
    ],
    "ban": []
  },
  "Diane Keaton": {
    "pin": [
      "Woody Allen",
      "Clint Eastwood",
      "Charlie Chaplin"
    ],
    "ban": []
  },
  "Mykhailo Drapatyi": {
    "pin": [
      "Mykhailo Fedorov",
      "Viktor Yanukovych",
      "Stepan Bandera"
    ],
    "ban": []
  },
  "Mykhailo Fedorov": {
    "pin": [
      "Elon Musk",
      "Mykhailo Drapatyi",
      "Viktor Yanukovych"
    ],
    "ban": []
  },
  "Che Guevara": {
    "pin": [
      "Fidel Castro",
      "Raul Castro",
      "Camilo Cienfuegos"
    ],
    "ban": []
  },
  "Fidel Castro": {
    "pin": [
      "Che Guevara",
      "Raul Castro",
      "Camilo Cienfuegos"
    ],
    "ban": []
  },
  "Raul Castro": {
    "pin": [
      "Fidel Castro",
      "Che Guevara",
      "Camilo Cienfuegos"
    ],
    "ban": []
  },
  "Camilo Cienfuegos": {
    "pin": [
      "Che Guevara",
      "Fidel Castro",
      "Raul Castro"
    ],
    "ban": []
  },
  "Charles de Gaulle": {
    "pin": [
      "Winston Churchill",
      "Dwight D. Eisenhower",
      "Franklin D. Roosevelt"
    ],
    "ban": []
  },
  "Bernard Montgomery": {
    "pin": [
      "Dwight D. Eisenhower",
      "George S. Patton",
      "Erwin Rommel"
    ],
    "ban": []
  },
  "George S. Patton": {
    "pin": [
      "Bernard Montgomery",
      "Dwight D. Eisenhower",
      "Erwin Rommel"
    ],
    "ban": []
  },
  "Günther von Kluge": {
    "pin": [
      "Gerd von Rundstedt",
      "Wilhelm Keitel",
      "Erwin Rommel"
    ],
    "ban": []
  },
  "Ion Antonescu": {
    "pin": [
      "Adolf Hitler",
      "Carl Gustaf Emil Mannerheim",
      "Bernard Montgomery"
    ],
    "ban": []
  },
  "Stepan Bandera": {
    "pin": [
      "Mykhailo Drapatyi",
      "Viktor Yanukovych",
      "Joseph Stalin"
    ],
    "ban": []
  },
  "Trần Thiện Khiêm": {
    "pin": [
      "Cao Văn Viên",
      "Nguyễn Văn Thiệu",
      "Dương Văn Minh"
    ],
    "ban": []
  },
  "Cao Văn Viên": {
    "pin": [
      "Trần Thiện Khiêm",
      "Nguyễn Văn Thiệu",
      "Dương Văn Minh"
    ],
    "ban": []
  },
  "Dương Văn Minh": {
    "pin": [
      "Trần Văn Hương",
      "Ngô Đình Diệm",
      "Trần Thiện Khiêm"
    ],
    "ban": []
  },
  "Nguyễn Hữu Có": {
    "pin": [
      "Nguyễn Chánh Thi",
      "Trần Thiện Khiêm",
      "Cao Văn Viên"
    ],
    "ban": []
  },
  "Lê Trọng Tấn": {
    "pin": [
      "Võ Nguyên Giáp",
      "Văn Tiến Dũng",
      "Hoàng Văn Thái"
    ],
    "ban": []
  },
  "Hoàng Văn Thái": {
    "pin": [
      "Võ Nguyên Giáp",
      "Lê Trọng Tấn",
      "Trần Đăng Ninh"
    ],
    "ban": []
  },
  "Thái Văn Lung": {
    "pin": [
      "Huỳnh Tấn Phát",
      "Lê Duẩn",
      "Võ Nguyên Giáp"
    ],
    "ban": []
  },
  "Đoàn Trần Nghiệp": {
    "pin": [
      "Nguyễn Thái Học",
      "Nguyễn Đức Cảnh",
      "Phan Bội Châu"
    ],
    "ban": []
  },
  "Cù Chính Lan": {
    "pin": [
      "Phan Đình Giót",
      "Tô Vĩnh Diện",
      "Bế Văn Đàn"
    ],
    "ban": []
  },
  "Dion xứ Syracuse": {
    "pin": [
      "Plato",
      "Timoléon",
      "Aristotle"
    ],
    "ban": []
  },
  "Timoléon": {
    "pin": [
      "Dion xứ Syracuse",
      "Plato",
      "Alexander Đại Đế"
    ],
    "ban": []
  },
  "Thomas Hobbes": {
    "pin": [
      "John Locke",
      "Francis Bacon",
      "René Descartes"
    ],
    "ban": []
  },
  "Kim Nhật Thành": {
    "pin": [
      "Joseph Stalin",
      "Mao Trạch Đông",
      "Hồ Chí Minh"
    ],
    "ban": []
  },
  "John Rawls": {
    "pin": [
      "Immanuel Kant",
      "John Locke",
      "Jürgen Habermas"
    ],
    "ban": []
  },
  "Robert Mugabe": {
    "pin": [
      "Nelson Mandela",
      "Desmond Tutu",
      "Muammar Gaddafi"
    ],
    "ban": []
  },
  "Leonard Peikoff": {
    "pin": [
      "Ayn Rand",
      "Thomas Hobbes",
      "John Rawls"
    ],
    "ban": []
  },
  "Serge Latouche": {
    "pin": [
      "Michel Foucault",
      "Jacques Derrida",
      "Jean-Paul Sartre"
    ],
    "ban": []
  },
  "Quentin Skinner": {
    "pin": [
      "Thomas Hobbes",
      "Niccolò Machiavelli",
      "John Locke"
    ],
    "ban": []
  },
  "Silvia Federici": {
    "pin": [
      "Simone de Beauvoir",
      "Karl Marx",
      "Virginia Woolf"
    ],
    "ban": []
  },
  "Tony Blair": {
    "pin": [
      "Bill Clinton",
      "Margaret Thatcher",
      "Keir Starmer"
    ],
    "ban": []
  },
  "Kwame Anthony Appiah": {
    "pin": [
      "Edward Said",
      "John Rawls",
      "Slavoj Žižek"
    ],
    "ban": []
  },
  "Lê Thanh Vân": {
    "pin": [
      "Năm Cam",
      "Bảy Viễn",
      "Dung Hà"
    ],
    "ban": []
  },
  "Maurice Glasman": {
    "pin": [
      "Keir Starmer",
      "Tony Blair",
      "John Maynard Keynes"
    ],
    "ban": []
  },
  "Keir Starmer": {
    "pin": [
      "Tony Blair",
      "Maurice Glasman",
      "Winston Churchill"
    ],
    "ban": []
  },
  "Johns Hopkins": {
    "pin": [
      "Abraham Lincoln",
      "Alexis de Tocqueville",
      "John D. Rockefeller"
    ],
    "ban": []
  },
  "B. R. Ambedkar": {
    "pin": [
      "Mahatma Gandhi",
      "Rabindranath Tagore",
      "Indira Gandhi"
    ],
    "ban": []
  },
  "Sylvanus Olympio": {
    "pin": [
      "Gnassingbé Eyadéma",
      "Léopold Sédar Senghor",
      "Nelson Mandela"
    ],
    "ban": []
  },
  "Raymond Aron": {
    "pin": [
      "Jean-Paul Sartre",
      "Albert Camus",
      "Michel Foucault"
    ],
    "ban": []
  },
  "Betty Friedan": {
    "pin": [
      "Simone de Beauvoir",
      "Silvia Federici",
      "John Rawls"
    ],
    "ban": []
  },
  "Miloš Forman": {
    "pin": [
      "Woody Allen",
      "Clint Eastwood",
      "Wim Wenders"
    ],
    "ban": []
  },
  "Gnassingbé Eyadéma": {
    "pin": [
      "Sylvanus Olympio",
      "Léopold Sédar Senghor",
      "Robert Mugabe"
    ],
    "ban": []
  },
  "Đoàn Nhữ Hài": {
    "pin": [
      "Trần Anh Tông",
      "Trần Nhân Tông",
      "Trần Hưng Đạo"
    ],
    "ban": []
  },
  "Tùy Văn Đế": {
    "pin": [
      "Tần Thủy Hoàng",
      "Lý Thế Dân",
      "Tào Tháo"
    ],
    "ban": []
  },
  "Nguyễn Hiến Lê": {
    "pin": [
      "Phan Khôi",
      "Kim Định",
      "Vũ Trọng Phụng"
    ],
    "ban": []
  },
  "Robert Bly": {
    "pin": [
      "Carl Jung",
      "Betty Friedan",
      "Leonard Peikoff"
    ],
    "ban": []
  },
  "Robert Trivers": {
    "pin": [
      "Gregor Mendel",
      "Thomas Hunt Morgan",
      "Karl Deisseroth"
    ],
    "ban": []
  },
  "Lula da Silva": {
    "pin": [
      "Gustavo Petro",
      "Fidel Castro",
      "Javier Milei"
    ],
    "ban": []
  },
  "Sawano Hiroyuki": {
    "pin": [
      "Kenshi Yonezu",
      "Châu Kiệt Luân",
      "Vinh Khuất"
    ],
    "ban": []
  },
  "Chu Uy Liệt Vương": {
    "pin": [
      "Tần Thủy Hoàng",
      "Khổng Tử",
      "Thương Ưởng"
    ],
    "ban": []
  },
  "Elizabeth Cady Stanton": {
    "pin": [
      "Betty Friedan",
      "Mary Wollstonecraft",
      "Simone de Beauvoir"
    ],
    "ban": []
  },
  "Clara Zetkin": {
    "pin": [
      "Karl Marx",
      "Friedrich Engels",
      "Silvia Federici"
    ],
    "ban": []
  },
  "Chester W. Nimitz": {
    "pin": [
      "Douglas MacArthur",
      "Dwight D. Eisenhower",
      "Franklin D. Roosevelt"
    ],
    "ban": []
  },
  "Jawaharlal Nehru": {
    "pin": [
      "Mahatma Gandhi",
      "B. R. Ambedkar",
      "Indira Gandhi"
    ],
    "ban": []
  },
  "Ian Smith": {
    "pin": [
      "Robert Mugabe",
      "Nelson Mandela",
      "Margaret Thatcher"
    ],
    "ban": []
  },
  "Julius Nyerere": {
    "pin": [
      "Nelson Mandela",
      "Robert Mugabe",
      "Samora Machel"
    ],
    "ban": []
  },
  "Marcelino dos Santos": {
    "pin": [
      "Samora Machel",
      "Julius Nyerere",
      "Nelson Mandela"
    ],
    "ban": []
  },
  "Samora Machel": {
    "pin": [
      "Marcelino dos Santos",
      "Julius Nyerere",
      "Nelson Mandela"
    ],
    "ban": []
  },
  "Steve Biko": {
    "pin": [
      "Nelson Mandela",
      "Desmond Tutu",
      "Robert Mugabe"
    ],
    "ban": []
  },
  "Julian Casablancas": {
    "pin": [
      "Kurt Cobain",
      "Thom Yorke",
      "Noel Gallagher"
    ],
    "ban": []
  },
  "Rishi Sunak": {
    "pin": [
      "Keir Starmer",
      "Tony Blair",
      "Margaret Thatcher"
    ],
    "ban": []
  },
  "Aaron Swartz": {
    "pin": [
      "Tim Berners-Lee",
      "Edward Snowden",
      "Julian Assange"
    ],
    "ban": []
  },
  "Thạch Kính Đường": {
    "pin": [
      "Lý Thế Dân",
      "Tùy Văn Đế",
      "Ngô Quyền"
    ],
    "ban": []
  },
  "Louis Althusser": {
    "pin": [
      "Karl Marx",
      "Michel Foucault",
      "Jacques Derrida"
    ],
    "ban": []
  },
  "Federico Fellini": {
    "pin": [
      "Roberto Benigni",
      "Akira Kurosawa",
      "Miloš Forman"
    ],
    "ban": []
  },
  "Raoul Ruiz": {
    "pin": [
      "Agnès Varda",
      "Wim Wenders",
      "Alejandro González Iñárritu"
    ],
    "ban": []
  },
  "Roy Andersson": {
    "pin": [
      "Wim Wenders",
      "Miloš Forman",
      "Bong Joon-ho"
    ],
    "ban": []
  },
  "Lav Diaz": {
    "pin": [
      "Bong Joon-ho",
      "Apichatpong Weerasethakul",
      "Ryusuke Hamaguchi"
    ],
    "ban": []
  },
  "Hung Cao": {
    "pin": [
      "Donald Trump",
      "Barack Obama",
      "Chester W. Nimitz"
    ],
    "ban": []
  },
  "Diane Morgan": {
    "pin": [
      "Ricky Gervais",
      "Bo Burnham",
      "Emma Stone"
    ],
    "ban": []
  },
  "Eugen von Böhm-Bawerk": {
    "pin": [
      "Karl Marx",
      "Adam Smith",
      "John Maynard Keynes"
    ],
    "ban": []
  },
  "Vladimir Bekhterev": {
    "pin": [
      "Ivan Pavlov",
      "Sigmund Freud",
      "Wilhelm Wundt"
    ],
    "ban": []
  },
  "Émile Benveniste": {
    "pin": [
      "Claude Lévi-Strauss",
      "Michel Foucault",
      "Jacques Derrida"
    ],
    "ban": []
  },
  "Amílcar Cabral": {
    "pin": [
      "Samora Machel",
      "Marcelino dos Santos",
      "Patrice Lumumba"
    ],
    "ban": []
  },
  "Jaromil Jireš": {
    "pin": [
      "Miloš Forman",
      "Milan Kundera",
      "Agnès Varda"
    ],
    "ban": []
  },
  "Jean Eustache": {
    "pin": [
      "François Truffaut",
      "Jean-Luc Godard",
      "Agnès Varda"
    ],
    "ban": []
  },
  "Howard Webb": {
    "pin": [
      "Pierluigi Collina",
      "David Beckham",
      "Cristiano Ronaldo"
    ],
    "ban": []
  },
  "Pierluigi Collina": {
    "pin": [
      "Howard Webb",
      "Diego Maradona",
      "Cristiano Ronaldo"
    ],
    "ban": []
  },
  "Tưởng Vạn An": {
    "pin": [
      "Tưởng Giới Thạch",
      "Thái Anh Văn",
      "Mã Anh Cửu"
    ],
    "ban": []
  },
  "Elizabeth Holmes": {
    "pin": [
      "Elon Musk",
      "Ross Ulbricht",
      "Jeffrey Epstein"
    ],
    "ban": []
  },
  "Đặng Tất": {
    "pin": [
      "Đặng Dung",
      "Trần Khát Chân",
      "Nguyễn Trãi"
    ],
    "ban": []
  },
  "Đặng Dung": {
    "pin": [
      "Đặng Tất",
      "Trần Khát Chân",
      "Nguyễn Xí"
    ],
    "ban": []
  },
  "Horatio Nelson": {
    "pin": [
      "Napoleon Bonaparte",
      "Louis-Nicolas Davout",
      "Jean-de-Dieu Soult"
    ],
    "ban": []
  },
  "Jean-de-Dieu Soult": {
    "pin": [
      "Napoleon Bonaparte",
      "Louis-Nicolas Davout",
      "Horatio Nelson"
    ],
    "ban": []
  },
  "Louis-Nicolas Davout": {
    "pin": [
      "Napoleon Bonaparte",
      "Jean-de-Dieu Soult",
      "Horatio Nelson"
    ],
    "ban": []
  },
  "Raymond Poincaré": {
    "pin": [
      "Georges Clemenceau",
      "Henri Poincaré",
      "Woodrow Wilson"
    ],
    "ban": []
  },
  "Maurice Merleau-Ponty": {
    "pin": [
      "Jean-Paul Sartre",
      "Simone de Beauvoir",
      "Trần Đức Thảo"
    ],
    "ban": []
  },
  "Lưu Trọng Lư": {
    "pin": [
      "Xuân Diệu",
      "Hàn Mặc Tử",
      "Thế Lữ"
    ],
    "ban": []
  },
  "Paul Celan": {
    "pin": [
      "Franz Kafka",
      "Anne Carson",
      "Martin Heidegger"
    ],
    "ban": []
  },
  "Sakata Eio": {
    "pin": [
      "Kawabata Yasunari",
      "Magnus Carlsen"
    ],
    "ban": []
  },
  "Amadou-Mahtar M'Bow": {
    "pin": [
      "Léopold Sédar Senghor",
      "Julius Nyerere",
      "Nelson Mandela"
    ],
    "ban": []
  },
  "Trần Đình Hượu": {
    "pin": [
      "Nguyễn Hiến Lê",
      "Kim Định",
      "Phan Khôi"
    ],
    "ban": []
  },
  "Phạm Tuyên": {
    "pin": [
      "Văn Cao",
      "Trịnh Công Sơn",
      "Phạm Duy"
    ],
    "ban": []
  },
  "Pierre Bourdieu": {
    "pin": [
      "Michel Foucault",
      "Émile Durkheim",
      "Louis Althusser"
    ],
    "ban": []
  },
  "Khaled Hosseini": {
    "pin": [
      "Milan Kundera",
      "Margaret Atwood",
      "Haruki Murakami"
    ],
    "ban": []
  },
  "Jorge Mendes": {
    "pin": [
      "Cristiano Ronaldo",
      "José Mourinho",
      "Neymar Jr."
    ],
    "ban": []
  },
  "Neymar Jr.": {
    "pin": [
      "Lionel Messi",
      "Cristiano Ronaldo",
      "Kylian Mbappé"
    ],
    "ban": []
  },
  "Oh Hyuk": {
    "pin": [
      "G-Dragon",
      "Taeyeon",
      "Kenshi Yonezu"
    ],
    "ban": []
  },
  "Hà Thị Cầu": {
    "pin": [
      "Văn Cao",
      "Phạm Tuyên",
      "Ca nương Kiều Anh"
    ],
    "ban": []
  },
  "Michael Caine": {
    "pin": [
      "Meryl Streep",
      "John Malkovich",
      "Heath Ledger"
    ],
    "ban": []
  },
  "Alfred Riedl": {
    "pin": [
      "Henrique Calisto",
      "Park Hang-seo",
      "Lê Công Vinh"
    ],
    "ban": []
  },
  "Aki Kaurismäki": {
    "pin": [
      "Roy Andersson",
      "Ruben Östlund",
      "Wim Wenders"
    ],
    "ban": []
  },
  "Ruben Östlund": {
    "pin": [
      "Roy Andersson",
      "Aki Kaurismäki",
      "Bong Joon-ho"
    ],
    "ban": []
  },
  "Trang Pháp": {
    "pin": [
      "Sơn Tùng M-TP",
      "Ca nương Kiều Anh",
      "Tùng Dương"
    ],
    "ban": []
  },
  "Ca nương Kiều Anh": {
    "pin": [
      "Hà Thị Cầu",
      "Trang Pháp",
      "Tùng Dương"
    ],
    "ban": []
  },
  "Lance Oppenheim": {
    "pin": [
      "Chloé Zhao",
      "Bo Burnham",
      "Ruben Östlund"
    ],
    "ban": []
  },
  "Eiji Yoshikawa": {
    "pin": [
      "Miyamoto Musashi",
      "Kawabata Yasunari",
      "Akira Kurosawa"
    ],
    "ban": []
  },
  "Fadwa Tuqan": {
    "pin": [
      "Edward Said",
      "Simone de Beauvoir",
      "Anne Carson"
    ],
    "ban": []
  },
  "Moacir Barbosa": {
    "pin": [
      "Pelé",
      "Garrincha",
      "Rivaldo"
    ],
    "ban": []
  },
  "Sławomir Mrożek": {
    "pin": [
      "Milan Kundera",
      "Franz Kafka",
      "Henrik Ibsen"
    ],
    "ban": []
  },
  "Dương Thu Hương": {
    "pin": [
      "Bảo Ninh",
      "Nguyễn Huy Thiệp",
      "Milan Kundera"
    ],
    "ban": []
  },
  "Joe Hisaishi": {
    "pin": [
      "Sawano Hiroyuki",
      "Hans Zimmer",
      "Akira Kurosawa"
    ],
    "ban": []
  },
  "Hans Zimmer": {
    "pin": [
      "Christopher Nolan",
      "Ludwig Göransson",
      "Clint Mansell"
    ],
    "ban": []
  },
  "Mihály Víg": {
    "pin": [
      "Béla Tarr",
      "László Krasznahorkai",
      "Clint Mansell"
    ],
    "ban": []
  },
  "Marie Desplechin": {
    "pin": [
      "Marguerite Duras",
      "Simone de Beauvoir",
      "Hélène Cixous"
    ],
    "ban": []
  },
  "Clint Mansell": {
    "pin": [
      "Hans Zimmer",
      "Ludwig Göransson",
      "Mihály Víg"
    ],
    "ban": []
  },
  "Nguyễn Thanh Long": {
    "pin": [
      "Trịnh Xuân Thanh",
      "Tô Lâm",
      "Năm Cam"
    ],
    "ban": []
  },
  "George Weah": {
    "pin": [
      "Didier Drogba",
      "Ronaldo de Lima",
      "Nelson Mandela"
    ],
    "ban": []
  },
  "Lâm Thị Phương Thanh": {
    "pin": [
      "Tô Lâm",
      "Phan Văn Giang",
      "Nguyễn Phú Trọng"
    ],
    "ban": []
  },
  "Yoo Jae-suk": {
    "pin": [
      "Lee Kwang-soo",
      "Song Ji-hyo",
      "G-Dragon"
    ],
    "ban": []
  },
  "Rivaldo": {
    "pin": [
      "Ronaldo de Lima",
      "Ronaldinho",
      "Pelé"
    ],
    "ban": []
  },
  "Shakira": {
    "pin": [
      "Gabriel García Márquez",
      "Gustavo Petro",
      "Lionel Messi"
    ],
    "ban": []
  },
  "Didier Drogba": {
    "pin": [
      "George Weah",
      "José Mourinho",
      "Cristiano Ronaldo"
    ],
    "ban": []
  },
  "Song Ji-hyo": {
    "pin": [
      "Yoo Jae-suk",
      "Lee Kwang-soo",
      "Taeyeon"
    ],
    "ban": []
  },
  "Ludwig Göransson": {
    "pin": [
      "Christopher Nolan",
      "Hans Zimmer",
      "Clint Mansell"
    ],
    "ban": []
  },
  "Lee Kwang-soo": {
    "pin": [
      "Yoo Jae-suk",
      "Song Ji-hyo",
      "G-Dragon"
    ],
    "ban": []
  },
  "Thành Luke": {
    "pin": [
      "Vũ Đinh Trọng Thắng",
      "Sơn Tùng M-TP",
      "Oh Hyuk"
    ],
    "ban": []
  },
  "Asa": {
    "pin": [
      "G-Dragon",
      "Taeyeon",
      "milet"
    ],
    "ban": []
  },
  "Donatello": {
    "pin": [
      "Michelangelo",
      "Leonardo da Vinci",
      "Raphael"
    ],
    "ban": []
  },
  "Lorenzo de' Medici": {
    "pin": [
      "Leonardo da Vinci",
      "Michelangelo",
      "Sandro Botticelli"
    ],
    "ban": []
  },
  "Erasmus": {
    "pin": [
      "Thomas More",
      "Martin Luther",
      "Niccolò Machiavelli"
    ],
    "ban": []
  },
  "Albrecht Dürer": {
    "pin": [
      "Leonardo da Vinci",
      "Raphael",
      "Erasmus"
    ],
    "ban": []
  },
  "Charles Maurice de Talleyrand": {
    "pin": [
      "Napoleon Bonaparte",
      "Klemens von Metternich",
      "Louis XVI"
    ],
    "ban": []
  },
  "Marie Antoinette": {
    "pin": [
      "Louis XVI",
      "Maximilien Robespierre",
      "Napoleon Bonaparte"
    ],
    "ban": []
  },
  "Arthur Wellesley": {
    "pin": [
      "Napoleon Bonaparte",
      "Horatio Nelson",
      "Louis-Nicolas Davout"
    ],
    "ban": []
  },
  "Haile Selassie": {
    "pin": [
      "Kwame Nkrumah",
      "Nelson Mandela",
      "Bob Marley"
    ],
    "ban": []
  },
  "Kwame Nkrumah": {
    "pin": [
      "Patrice Lumumba",
      "Julius Nyerere",
      "Haile Selassie"
    ],
    "ban": []
  },
  "Gamal Abdel Nasser": {
    "pin": [
      "Muammar Gaddafi",
      "Jawaharlal Nehru",
      "Kwame Nkrumah"
    ],
    "ban": []
  },
  "Frantz Fanon": {
    "pin": [
      "Jean-Paul Sartre",
      "Amílcar Cabral",
      "Steve Biko"
    ],
    "ban": []
  },
  "Vương Bột": {
    "pin": [
      "Lý Bạch",
      "Đỗ Phủ",
      "Bạch Cư Dị",
      "Trần Hưng Đạo",
      "Vương Mãng",
      "Leopoldo Galtieri"
    ],
    "ban": []
  },
  "Lý Bạch": {
    "pin": [
      "Vương Bột",
      "Đỗ Phủ",
      "Bạch Cư Dị",
      "Vương Mãng"
    ],
    "ban": []
  },
  "Đỗ Phủ": {
    "pin": [
      "Vương Bột",
      "Lý Bạch",
      "Bạch Cư Dị",
      "Tống Thái Tổ",
      "Tăng Khánh Hồng"
    ],
    "ban": []
  },
  "Bạch Cư Dị": {
    "pin": [
      "Vương Bột",
      "Lý Bạch",
      "Đỗ Phủ",
      "Vương Mãng",
      "Võ Tắc Thiên"
    ],
    "ban": []
  },
  "Nikola Jokić": {
    "pin": [
      "LeBron James",
      "Stephen Curry"
    ],
    "ban": []
  },
  "Luka Modrić": {
    "pin": [
      "Cristiano Ronaldo",
      "Zinedine Zidane",
      "Florentino Pérez"
    ],
    "ban": []
  },
  "Kimi Antonelli": {
    "pin": [
      "Lewis Hamilton",
      "Max Verstappen",
      "Michael Schumacher"
    ],
    "ban": []
  },
  "Mỹ Tâm": {
    "pin": [
      "Mỹ Linh",
      "Trịnh Công Sơn"
    ],
    "ban": []
  },
  "Mỹ Linh": {
    "pin": [
      "Trịnh Công Sơn",
      "Mỹ Tâm"
    ],
    "ban": []
  },
  "Noam Chomsky": {
    "pin": [
      "Edward Sapir",
      "Bertrand Russell",
      "Michel Foucault",
      "Alan Turing"
    ],
    "ban": []
  },
  "Évariste Galois": {
    "pin": [
      "Joseph-Louis Lagrange",
      "Carl Friedrich Gauss",
      "Auguste Bravais"
    ],
    "ban": []
  },
  "Trần Huỳnh Duy Thức": {
    "pin": [
      "Phạm Đoan Trang",
      "Cù Huy Hà Vũ",
      "Huy Đức"
    ],
    "ban": []
  },
  "Phạm Bình Minh": {
    "pin": [
      "Nguyễn Cơ Thạch",
      "Nguyễn Phú Trọng",
      "Phạm Minh Chính"
    ],
    "ban": []
  },
  "Nguyễn Cơ Thạch": {
    "pin": [
      "Phạm Văn Đồng",
      "Lê Đức Thọ",
      "Nguyễn Duy Trinh",
      "Võ Văn Kiệt",
      "Phạm Bình Minh"
    ],
    "ban": []
  },
  "Victoria Beckham": {
    "pin": [
      "David Beckham"
    ],
    "ban": []
  },
  "David Beckham": {
    "pin": [
      "Landon Donovan",
      "Howard Webb",
      "Diego Maradona",
      "Victoria Beckham"
    ],
    "ban": []
  },
  "Lê Hy Tông": {
    "pin": [
      "Trương Công Giai"
    ],
    "ban": []
  },
  "Trương Công Giai": {
    "pin": [
      "Lê Hy Tông"
    ],
    "ban": []
  },
  "Nguyễn Phúc Khoát": {
    "pin": [
      "Nguyễn Hoàng",
      "Gia Long"
    ],
    "ban": []
  },
  "Auguste Bravais": {
    "pin": [
      "Évariste Galois",
      "Léon Foucault"
    ],
    "ban": []
  },
  "Léon Foucault": {
    "pin": [
      "Galileo Galilei",
      "Isaac Newton",
      "Auguste Bravais",
      "James Clerk Maxwell"
    ],
    "ban": []
  },
  "Edward Sapir": {
    "pin": [
      "Noam Chomsky"
    ],
    "ban": []
  },
  "Alfred Hitchcock": {
    "pin": [
      "François Truffaut",
      "Jean-Luc Godard"
    ],
    "ban": []
  },
  "Lê Thị Lựu": {
    "pin": [
      "Tô Ngọc Vân",
      "Lemur Cát Tường"
    ],
    "ban": []
  },
  "Lemur Cát Tường": {
    "pin": [
      "Tô Ngọc Vân",
      "Lê Thị Lựu"
    ],
    "ban": []
  },
  "Satyajit Ray": {
    "pin": [
      "Akira Kurosawa"
    ],
    "ban": []
  },
  "Florentino Pérez": {
    "pin": [
      "Zinedine Zidane",
      "Cristiano Ronaldo",
      "José Mourinho",
      "Vicente del Bosque"
    ],
    "ban": []
  },
  "Vicente del Bosque": {
    "pin": [
      "Florentino Pérez",
      "Luis de la Fuente",
      "Pep Guardiola",
      "Zinedine Zidane"
    ],
    "ban": []
  },
  "Alan Pardew": {
    "pin": [
      "Gareth Southgate"
    ],
    "ban": []
  },
  "Luis de la Fuente": {
    "pin": [
      "Vicente del Bosque",
      "Pep Guardiola"
    ],
    "ban": []
  },
  "Gareth Southgate": {
    "pin": [
      "David Beckham",
      "Harry Kane",
      "Alan Pardew"
    ],
    "ban": []
  },
  "Irina Shayk": {
    "pin": [
      "Cristiano Ronaldo"
    ],
    "ban": []
  },
  "Triệu Cao": {
    "pin": [
      "Tần Thủy Hoàng"
    ],
    "ban": []
  },
  "Bertha Benz": {
    "pin": [
      "Henry Ford"
    ],
    "ban": []
  },
  "Georges Méliès": {
    "pin": [
      "Alfred Hitchcock"
    ],
    "ban": []
  },
  "Triệu Lạc Tế": {
    "pin": [
      "Tập Cận Bình",
      "Vương Hỗ Ninh"
    ],
    "ban": []
  },
  "Triệu Trường Bằng": {
    "pin": [
      "Vitalik Buterin",
      "Elon Musk"
    ],
    "ban": []
  },
  "Phòng Huyền Linh": {
    "pin": [
      "Đường Cao Tổ",
      "Lý Kiến Thành"
    ],
    "ban": []
  },
  "Lý Kiến Thành": {
    "pin": [
      "Đường Cao Tổ",
      "Phòng Huyền Linh"
    ],
    "ban": []
  },
  "Đường Tuyên Tông": {
    "pin": [
      "Đường Cao Tổ"
    ],
    "ban": []
  },
  "Lý Thánh Tông": {
    "pin": [
      "Lý Thái Tông",
      "Lý Nhân Tông",
      "Lý Thường Kiệt"
    ],
    "ban": []
  },
  "Lê Văn Đức": {
    "pin": [
      "Minh Mạng",
      "Thiệu Trị"
    ],
    "ban": []
  },
  "Hiệp Hòa": {
    "pin": [
      "Tự Đức",
      "Dục Đức",
      "Tôn Thất Thuyết"
    ],
    "ban": []
  },
  "Dục Đức": {
    "pin": [
      "Tự Đức",
      "Thành Thái",
      "Hiệp Hòa"
    ],
    "ban": []
  },
  "Kiến Phúc": {
    "pin": [
      "Tự Đức",
      "Hàm Nghi",
      "Tôn Thất Thuyết"
    ],
    "ban": []
  },
  "Ca Văn Thỉnh": {
    "pin": [
      "Nguyễn Văn Huyên",
      "Đào Duy Anh"
    ],
    "ban": []
  },
  "Đào Duy Anh": {
    "pin": [
      "Nguyễn Văn Huyên",
      "Ca Văn Thỉnh"
    ],
    "ban": []
  },
  "Nguyễn Văn Huyên": {
    "pin": [
      "Hồ Chí Minh",
      "Ngụy Như Kon Tum",
      "Đào Duy Anh"
    ],
    "ban": []
  },
  "Vũ Đình Hòe": {
    "pin": [
      "Hồ Chí Minh",
      "Nguyễn Văn Huyên"
    ],
    "ban": []
  },
  "Ngụy Như Kon Tum": {
    "pin": [
      "Nguyễn Văn Huyên",
      "Tạ Quang Bửu"
    ],
    "ban": []
  },
  "Thành Long": {
    "pin": [
      "Lý Tiểu Long"
    ],
    "ban": []
  },
  "Jonny Greenwood": {
    "pin": [
      "Thom Yorke",
      "Matt Bellamy"
    ],
    "ban": []
  },
  "Matt Bellamy": {
    "pin": [
      "Thom Yorke",
      "Jonny Greenwood"
    ],
    "ban": []
  },
  "Adam Levine": {
    "pin": [
      "Ryan Tedder"
    ],
    "ban": []
  },
  "Ryan Tedder": {
    "pin": [
      "Adam Levine"
    ],
    "ban": []
  },
  "Eddie Berg": {
    "pin": [
      "Conor Mason"
    ],
    "ban": []
  },
  "Conor Mason": {
    "pin": [
      "Matt Bellamy",
      "Eddie Berg"
    ],
    "ban": []
  },
  "ZAYN": {
    "pin": [
      "Harry Styles"
    ],
    "ban": []
  },
  "Harry Styles": {
    "pin": [
      "ZAYN"
    ],
    "ban": []
  },
  "Nguyễn Đình Bắc": {
    "pin": [
      "Nguyễn Quang Hải",
      "Park Hang-seo",
      "Nguyễn Xuân Son"
    ],
    "ban": []
  },
  "Phương Hiếu Nhụ": {
    "pin": [
      "Chu Nguyên Chương",
      "Minh Thành Tổ"
    ],
    "ban": []
  },
  "Lê Văn Khôi": {
    "pin": [
      "Lê Văn Duyệt",
      "Minh Mạng",
      "Joseph Marchand"
    ],
    "ban": []
  },
  "Nông Văn Vân": {
    "pin": [
      "Minh Mạng",
      "Lê Văn Khôi"
    ],
    "ban": []
  },
  "Joseph Marchand": {
    "pin": [
      "Lê Văn Khôi",
      "Minh Mạng"
    ],
    "ban": []
  },
  "Fukuzawa Yukichi": {
    "pin": [
      "Thiên hoàng Minh Trị"
    ],
    "ban": []
  },
  "Hoàng Xuân Hãn": {
    "pin": [
      "Nguyễn Văn Huyên",
      "Đào Duy Anh",
      "Ngụy Như Kon Tum"
    ],
    "ban": []
  },
  "Parmenides": {
    "pin": [
      "Heraclitus",
      "Zeno xứ Elea",
      "Plato"
    ],
    "ban": []
  },
  "Andreas Werckmeister": {
    "pin": [
      "Johann Sebastian Bach"
    ],
    "ban": []
  },
  "Ludwig Feuerbach": {
    "pin": [
      "Karl Marx"
    ],
    "ban": []
  },
  "Emil Cioran": {
    "pin": [
      "Friedrich Nietzsche",
      "Albert Camus",
      "Jean-Paul Sartre"
    ],
    "ban": []
  },
  "Diệp Minh Châu": {
    "pin": [
      "Hồ Chí Minh",
      "Tô Ngọc Vân"
    ],
    "ban": []
  },
  "Jimi Hendrix": {
    "pin": [
      "Eric Clapton"
    ],
    "ban": []
  },
  "Eric Clapton": {
    "pin": [
      "Jimi Hendrix"
    ],
    "ban": []
  },
  "Trương Gia Bình": {
    "pin": [
      "Hoàng Nam Tiến",
      "Võ Nguyên Giáp"
    ],
    "ban": []
  },
  "Hoàng Nam Tiến": {
    "pin": [
      "Hoàng Đan",
      "Trương Gia Bình"
    ],
    "ban": []
  },
  "Ramesses II": {
    "pin": [
      "Tutankhamun",
      "Cleopatra"
    ],
    "ban": []
  },
  "Dante Alighieri": {
    "pin": [
      "William Shakespeare"
    ],
    "ban": []
  },
  "Charles Darwin": {
    "pin": [
      "Gregor Mendel",
      "Isaac Newton"
    ],
    "ban": []
  },
  "Victoria": {
    "pin": [
      "Otto von Bismarck",
      "Winston Churchill"
    ],
    "ban": []
  },
  "Max Weber": {
    "pin": [
      "Émile Durkheim",
      "Karl Marx"
    ],
    "ban": []
  },
  "Salvador Dalí": {
    "pin": [
      "Pablo Picasso",
      "Vincent van Gogh"
    ],
    "ban": []
  },
  "Hannah Arendt": {
    "pin": [
      "Martin Heidegger",
      "Karl Jaspers"
    ],
    "ban": []
  },
  "Nguyễn Gia Trí": {
    "pin": [
      "Tô Ngọc Vân",
      "Lê Thị Lựu",
      "Bùi Xuân Phái"
    ],
    "ban": []
  },
  "Nguyễn Tuân": {
    "pin": [
      "Nam Cao",
      "Vũ Trọng Phụng",
      "Xuân Diệu"
    ],
    "ban": []
  },
  "Lý Quang Diệu": {
    "pin": [
      "Đặng Tiểu Bình",
      "Hồ Chí Minh"
    ],
    "ban": []
  },
  "Stanley Kubrick": {
    "pin": [
      "Alfred Hitchcock",
      "Steven Spielberg",
      "Federico Fellini"
    ],
    "ban": []
  },
  "Mikhail Gorbachev": {
    "pin": [
      "Ronald Reagan",
      "Vladimir Lenin"
    ],
    "ban": []
  },
  "Steven Spielberg": {
    "pin": [
      "Stanley Kubrick",
      "Alfred Hitchcock",
      "Akira Kurosawa"
    ],
    "ban": []
  },
  "Steve Jobs": {
    "pin": [
      "Bill Gates",
      "Elon Musk",
      "Jeff Bezos"
    ],
    "ban": []
  },
  "Tim Berners-Lee": {
    "pin": [
      "Alan Turing",
      "Steve Jobs",
      "Bill Gates"
    ],
    "ban": []
  },
  "Jensen Huang": {
    "pin": [
      "Steve Jobs",
      "Elon Musk",
      "Mark Zuckerberg"
    ],
    "ban": []
  },
  "Tiger Woods": {
    "pin": [
      "Michael Jordan",
      "Michael Phelps",
      "Usain Bolt"
    ],
    "ban": []
  },
  "Mark Zuckerberg": {
    "pin": [
      "Steve Jobs",
      "Elon Musk",
      "Bill Gates"
    ],
    "ban": []
  },
  "Usain Bolt": {
    "pin": [
      "Michael Phelps",
      "Muhammad Ali",
      "Tiger Woods"
    ],
    "ban": []
  },
  "Mạc Ngọc Liễn": {
    "pin": [
      "Trịnh Tùng"
    ],
    "ban": []
  },
  "John Crawfurd": {
    "pin": [
      "Minh Mạng"
    ],
    "ban": []
  },
  "Samuel Morse": {
    "pin": [
      "Alexander Graham Bell"
    ],
    "ban": []
  },
  "Stephen A. Douglas": {
    "pin": [
      "Abraham Lincoln"
    ],
    "ban": []
  },
  "Vann Nath": {
    "pin": [
      "Pol Pot"
    ],
    "ban": []
  },
  "Daniel Webster": {
    "pin": [
      "Abraham Lincoln",
      "John Quincy Adams"
    ],
    "ban": []
  },
  "Trương Minh Giảng": {
    "pin": [
      "Minh Mạng",
      "Thiệu Trị"
    ],
    "ban": []
  },
  "Karl Schwarzschild": {
    "pin": [
      "Albert Einstein"
    ],
    "ban": []
  },
  "Satyendra Nath Bose": {
    "pin": [
      "Albert Einstein"
    ],
    "ban": []
  },
  "Herbert Marcuse": {
    "pin": [
      "Martin Heidegger",
      "Karl Marx"
    ],
    "ban": []
  },
  "Rafael Alberti": {
    "pin": [
      "María Teresa León",
      "Federico García Lorca"
    ],
    "ban": []
  },
  "María Teresa León": {
    "pin": [
      "Rafael Alberti",
      "Federico García Lorca"
    ],
    "ban": []
  },
  "Rafael Rodríguez Rapún": {
    "pin": [
      "Federico García Lorca"
    ],
    "ban": []
  },
  "Jürgen Klopp": {
    "pin": [
      "Pep Guardiola"
    ],
    "ban": []
  }
};

if (typeof module !== 'undefined') {
  module.exports = RELATIONS_MANUAL;
}
