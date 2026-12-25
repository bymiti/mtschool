/**
 * Strand names and blurbs of each subject, keyed by the curriculum `strand` slug.
 * The same slug can mean different things in two subjects (`chuyen-de`, `mo-dau`),
 * so always look a strand up under its subject.
 */

/** @typedef {{ title: string, blurb: string }} StrandLabel */

/** Khoa học tự nhiên 6-9. Most of its strands go on in the subjects of lớp 10-12. */
const khoaHocTuNhien = {
  'mo-dau-do-luong': {
    title: 'Mở đầu và đo lường',
    blurb: 'Phương pháp học khoa học tự nhiên, an toàn thí nghiệm, đo lường và sai số.',
  },
  'chat-va-hon-hop': {
    title: 'Chất và hỗn hợp',
    blurb: 'Tính chất và sự chuyển thể của chất, chất tinh khiết, hỗn hợp, dung dịch và tách chất.',
  },
  'hoa-hoc-va-doi-song': {
    title: 'Hoá học và đời sống',
    blurb: 'Vật liệu, nhiên liệu, lương thực, thực phẩm và khai thác tài nguyên từ vỏ Trái Đất.',
  },
  'te-bao': {
    title: 'Tế bào',
    blurb:
      'Tế bào là đơn vị của sự sống: thành phần hoá học, cấu trúc, trao đổi chất qua màng, chuyển hoá năng lượng và phân bào.',
  },
  'da-dang-the-gioi-song': {
    title: 'Đa dạng thế giới sống',
    blurb:
      'Phân loại sinh vật, khoá lưỡng phân, virus, vi khuẩn, nguyên sinh vật, nấm, thực vật và động vật.',
  },
  'co-hoc': {
    title: 'Cơ học',
    blurb: 'Chuyển động, lực, định luật Newton, động lượng, áp suất và biến dạng.',
  },
  'nang-luong': {
    title: 'Năng lượng',
    blurb: 'Các dạng năng lượng, công, công suất và bảo toàn năng lượng.',
  },
  'thien-van': {
    title: 'Trái Đất và bầu trời',
    blurb: 'Chuyển động nhìn thấy của Mặt Trời, Mặt Trăng và hệ Mặt Trời.',
  },
  'cau-tao-chat': {
    title: 'Cấu tạo chất',
    blurb: 'Nguyên tử, nguyên tố, bảng tuần hoàn, phân tử và liên kết hoá học.',
  },
  'am-hoc': { title: 'Âm học', blurb: 'Sự truyền âm, độ cao, độ to và phản xạ âm.' },
  'quang-hoc': {
    title: 'Quang học',
    blurb: 'Ánh sáng, phản xạ, khúc xạ, gương, lăng kính và thấu kính.',
  },
  'tu-hoc': { title: 'Từ học', blurb: 'Nam châm, từ trường, cảm ứng điện từ và lực từ.' },
  'trao-doi-chat': {
    title: 'Trao đổi chất và chuyển hoá năng lượng',
    blurb:
      'Quang hợp, hô hấp tế bào, trao đổi khí, trao đổi nước và chất dinh dưỡng ở thực vật và động vật.',
  },
  'cam-ung': {
    title: 'Cảm ứng ở sinh vật',
    blurb: 'Hướng động, ứng động, phản xạ, hệ thần kinh và tập tính của động vật.',
  },
  'sinh-truong-phat-trien': {
    title: 'Sinh trưởng và phát triển',
    blurb: 'Mô phân sinh, hormone thực vật và động vật, vòng đời và các yếu tố ảnh hưởng.',
  },
  'sinh-san': {
    title: 'Sinh sản ở sinh vật',
    blurb: 'Sinh sản vô tính, hữu tính ở thực vật và động vật, điều hoà sinh sản và ứng dụng.',
  },
  'phan-ung-hoa-hoc': {
    title: 'Phản ứng hoá học',
    blurb:
      'Phương trình hoá học, mol, oxi hoá – khử, năng lượng, tốc độ phản ứng, cân bằng và điện hoá.',
  },
  'hoa-vo-co': {
    title: 'Hoá vô cơ',
    blurb: 'Acid, base, muối, oxide, phân bón, halogen, nitrogen và sulfur.',
  },
  'dien-hoc': {
    title: 'Điện học',
    blurb: 'Điện tích, điện trường, dòng điện, mạch điện và định luật Ohm.',
  },
  'nhiet-hoc': { title: 'Nhiệt học', blurb: 'Nhiệt độ, nội năng, truyền nhiệt và khí lí tưởng.' },
  'co-the-nguoi': {
    title: 'Sinh học cơ thể người',
    blurb:
      'Các hệ cơ quan: vận động, tiêu hoá, tuần hoàn, hô hấp, bài tiết, thần kinh, nội tiết và sinh sản.',
  },
  'sinh-thai': {
    title: 'Sinh thái học',
    blurb:
      'Môi trường, quần thể, quần xã, hệ sinh thái, chuỗi và lưới thức ăn, bảo tồn và phát triển bền vững.',
  },
  'kim-loai': {
    title: 'Kim loại',
    blurb: 'Tính chất kim loại, dãy hoạt động, nhóm IA, IIA, kim loại chuyển tiếp và phức chất.',
  },
  'hoa-huu-co': {
    title: 'Hoá hữu cơ',
    blurb:
      'Hydrocarbon, alcohol, carboxylic acid, ester, lipid, carbohydrate, hợp chất chứa nitrogen và polymer.',
  },
  'di-truyen': {
    title: 'Di truyền học',
    blurb:
      'Gene, DNA, mã di truyền, quy luật Mendel, nhiễm sắc thể, đột biến, phả hệ và di truyền quần thể.',
  },
  'tien-hoa': {
    title: 'Tiến hoá',
    blurb:
      'Bằng chứng tiến hoá, chọn lọc tự nhiên, các học thuyết tiến hoá và sự phát sinh sự sống.',
  },
};

/** By subject slug. @type {Record<string, Record<string, StrandLabel>>} */
export const strands = {
  toan: {
    'so-hoc': {
      title: 'Số học',
      blurb: 'Số tự nhiên, phân số, số thập phân, số nguyên và phép tính.',
    },
    'hinh-hoc': {
      title: 'Hình học',
      blurb: 'Hình phẳng, hình khối, tam giác, đường tròn và vectơ.',
    },
    'on-tap': { title: 'Ôn tập', blurb: 'Các chương ôn tập tổng hợp theo từng lớp.' },
    'do-luong': { title: 'Đo lường', blurb: 'Độ dài, khối lượng, thời gian, tiền và diện tích.' },
    'thong-ke-xac-suat': {
      title: 'Thống kê và xác suất',
      blurb: 'Thu thập, biểu diễn dữ liệu và tính khả năng xảy ra.',
    },
    'hoat-dong': {
      title: 'Hoạt động trải nghiệm',
      blurb: 'Hoạt động thực hành và trải nghiệm toán học.',
    },
    'dai-so': { title: 'Đại số', blurb: 'Biểu thức, phương trình, bất phương trình và hàm số.' },
    'giai-tich': { title: 'Giải tích', blurb: 'Dãy số, giới hạn, đạo hàm và tích phân.' },
    'roi-rac': { title: 'Toán rời rạc', blurb: 'Đếm, tổ hợp và đồ thị.' },
    'tai-chinh': {
      title: 'Toán tài chính',
      blurb: 'Lãi suất, tiết kiệm và tính toán trong đời sống.',
    },
  },
  'khoa-hoc-tu-nhien': khoaHocTuNhien,
  'vat-li': {
    'mo-dau-do-luong': {
      title: 'Mở đầu và đo lường',
      blurb: 'Phương pháp học vật lí, an toàn thí nghiệm, đo lường và sai số.',
    },
    'co-hoc': khoaHocTuNhien['co-hoc'],
    'nang-luong': khoaHocTuNhien['nang-luong'],
    'chuyen-de': {
      title: 'Chuyên đề học tập',
      blurb: 'Các chuyên đề Vật lí 10, 11, 12 mở rộng theo hướng nghề nghiệp và ứng dụng.',
    },
    'dao-dong-song': {
      title: 'Dao động và sóng',
      blurb: 'Dao động điều hoà, sóng cơ, sóng dừng và sóng điện từ.',
    },
    'dien-hoc': khoaHocTuNhien['dien-hoc'],
    'nhiet-hoc': khoaHocTuNhien['nhiet-hoc'],
    'tu-hoc': khoaHocTuNhien['tu-hoc'],
    'vat-li-hat-nhan': {
      title: 'Vật lí hạt nhân',
      blurb: 'Cấu trúc hạt nhân, phóng xạ, phân hạch và nhiệt hạch.',
    },
  },
  'hoa-hoc': {
    'mo-dau': {
      title: 'Mở đầu',
      blurb: 'Khoa học tự nhiên, an toàn phòng thí nghiệm, dụng cụ đo và phương pháp học hoá học.',
    },
    'cau-tao-chat': khoaHocTuNhien['cau-tao-chat'],
    'phan-ung-hoa-hoc': khoaHocTuNhien['phan-ung-hoa-hoc'],
    'hoa-vo-co': khoaHocTuNhien['hoa-vo-co'],
    'chuyen-de': {
      title: 'Chuyên đề học tập',
      blurb: 'Các chuyên đề Hoá học 10, 11, 12 mở rộng theo hướng thực hành và ứng dụng.',
    },
    'hoa-huu-co': khoaHocTuNhien['hoa-huu-co'],
    'kim-loai': khoaHocTuNhien['kim-loai'],
  },
  'sinh-hoc': {
    'mo-dau': {
      title: 'Mở đầu',
      blurb: 'Môn Sinh học, phương pháp nghiên cứu và các cấp độ tổ chức của thế giới sống.',
    },
    'te-bao': khoaHocTuNhien['te-bao'],
    'vi-sinh-vat-virus': {
      title: 'Vi sinh vật và virus',
      blurb:
        'Dinh dưỡng, sinh trưởng và ứng dụng của vi sinh vật; cấu tạo, nhân lên và bệnh do virus.',
    },
    'chuyen-de': {
      title: 'Chuyên đề học tập',
      blurb: 'Các chuyên đề Sinh học 10, 11, 12 mở rộng theo hướng thực hành và ứng dụng.',
    },
    'sinh-hoc-co-the': {
      title: 'Sinh học cơ thể',
      blurb:
        'Trao đổi chất ở thực vật và động vật, mối quan hệ giữa các quá trình sinh lí và ngành nghề liên quan.',
    },
    'cam-ung': khoaHocTuNhien['cam-ung'],
    'sinh-truong-phat-trien': khoaHocTuNhien['sinh-truong-phat-trien'],
    'sinh-san': khoaHocTuNhien['sinh-san'],
    'di-truyen': khoaHocTuNhien['di-truyen'],
    'tien-hoa': khoaHocTuNhien['tien-hoa'],
    'sinh-thai': khoaHocTuNhien['sinh-thai'],
  },
  'tin-hoc': {
    'may-tinh-va-xa-hoi': { title: 'Máy tính và xã hội', blurb: '' },
    'mang-va-internet': { title: 'Mạng máy tính và Internet', blurb: '' },
    'du-lieu': { title: 'Dữ liệu và thông tin', blurb: '' },
    'dao-duc-phap-luat': { title: 'Đạo đức, pháp luật và văn hoá số', blurb: '' },
    'ung-dung': { title: 'Ứng dụng tin học', blurb: '' },
    'thuat-toan': { title: 'Thuật toán', blurb: '' },
    'lap-trinh': { title: 'Lập trình', blurb: '' },
    'huong-nghiep': { title: 'Hướng nghiệp', blurb: '' },
    'chuyen-de': { title: 'Chuyên đề học tập', blurb: '' },
    'tri-tue-nhan-tao': { title: 'Trí tuệ nhân tạo', blurb: '' },
  },
};
