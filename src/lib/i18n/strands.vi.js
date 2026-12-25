/**
 * Strand names and blurbs of each subject, keyed by the curriculum `strand` slug.
 * The same slug can mean different things in two subjects (`chuyen-de`, `mo-dau`),
 * so always look a strand up under its subject.
 */

/** @typedef {{ title: string, blurb: string }} StrandLabel */

/**
 * Khoa học tự nhiên 6-9. Most of its strands go on in the subjects of lớp 10-12,
 * under the same title but with other lessons, so each subject has its own blurb.
 */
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
      'Cấu tạo và chức năng của tế bào, sự lớn lên và sinh sản của tế bào, từ tế bào đến cơ thể.',
  },
  'da-dang-the-gioi-song': {
    title: 'Đa dạng thế giới sống',
    blurb:
      'Phân loại sinh vật, khoá lưỡng phân, virus, vi khuẩn, nguyên sinh vật, nấm, thực vật và động vật.',
  },
  'co-hoc': {
    title: 'Cơ học',
    blurb:
      'Lực, tốc độ, khối lượng riêng, áp suất, moment lực, đòn bẩy, cơ năng, công và công suất.',
  },
  'nang-luong': {
    title: 'Năng lượng',
    blurb:
      'Các dạng năng lượng, sự chuyển hoá, năng lượng hao phí, năng lượng tái tạo và tiết kiệm năng lượng.',
  },
  'thien-van': {
    title: 'Trái Đất và bầu trời',
    blurb: 'Chuyển động nhìn thấy của Mặt Trời, Mặt Trăng, hệ Mặt Trời và Ngân Hà.',
  },
  'cau-tao-chat': {
    title: 'Cấu tạo chất',
    blurb: 'Nguyên tử, nguyên tố, bảng tuần hoàn, phân tử, liên kết hoá học và hoá trị.',
  },
  'am-hoc': { title: 'Âm học', blurb: 'Sự truyền âm, độ cao, độ to và phản xạ âm.' },
  'quang-hoc': {
    title: 'Quang học',
    blurb: 'Ánh sáng, phản xạ, khúc xạ, gương, lăng kính và thấu kính.',
  },
  'tu-hoc': {
    title: 'Từ học',
    blurb: 'Nam châm, từ trường, nam châm điện, cảm ứng điện từ và dòng điện xoay chiều.',
  },
  'trao-doi-chat': {
    title: 'Trao đổi chất và chuyển hoá năng lượng',
    blurb:
      'Quang hợp, hô hấp tế bào, trao đổi khí, trao đổi nước và chất dinh dưỡng ở thực vật và động vật.',
  },
  'cam-ung': {
    title: 'Cảm ứng ở sinh vật',
    blurb: 'Cảm ứng ở thực vật và động vật, tập tính của động vật và vận dụng vào thực tiễn.',
  },
  'sinh-truong-phat-trien': {
    title: 'Sinh trưởng và phát triển',
    blurb: 'Mô phân sinh, vòng đời, các yếu tố ảnh hưởng và ứng dụng trong trồng trọt, chăn nuôi.',
  },
  'sinh-san': {
    title: 'Sinh sản ở sinh vật',
    blurb:
      'Sinh sản vô tính, sinh sản hữu tính, các yếu tố ảnh hưởng và điều khiển sinh sản ở sinh vật.',
  },
  'phan-ung-hoa-hoc': {
    title: 'Phản ứng hoá học',
    blurb: 'Mol, dung dịch và nồng độ, phương trình hoá học, tốc độ phản ứng và chất xúc tác.',
  },
  'hoa-vo-co': {
    title: 'Hoá vô cơ',
    blurb: 'Acid, base, thang pH, oxide, muối và phân bón hoá học.',
  },
  'dien-hoc': {
    title: 'Điện học',
    blurb:
      'Nhiễm điện do cọ xát, dòng điện, mạch điện, định luật Ohm, năng lượng và công suất điện.',
  },
  'nhiet-hoc': {
    title: 'Nhiệt học',
    blurb: 'Năng lượng nhiệt, nội năng, sự truyền nhiệt và sự nở vì nhiệt.',
  },
  'co-the-nguoi': {
    title: 'Sinh học cơ thể người',
    blurb:
      'Các hệ cơ quan: vận động, tiêu hoá, tuần hoàn, hô hấp, bài tiết, thần kinh, nội tiết và sinh sản.',
  },
  'sinh-thai': {
    title: 'Sinh thái học',
    blurb:
      'Môi trường, quần thể, quần xã, hệ sinh thái, sinh quyển, cân bằng tự nhiên và bảo vệ môi trường.',
  },
  'kim-loai': {
    title: 'Kim loại',
    blurb:
      'Tính chất chung của kim loại, dãy hoạt động hoá học, tách kim loại, hợp kim và so sánh với phi kim.',
  },
  'hoa-huu-co': {
    title: 'Hoá hữu cơ',
    blurb: 'Alkane, alkene, ethylic alcohol, acetic acid, lipid, carbohydrate, protein và polymer.',
  },
  'di-truyen': {
    title: 'Di truyền học',
    blurb: 'Quy luật Mendel, DNA, gene, nhiễm sắc thể, đột biến và ứng dụng công nghệ di truyền.',
  },
  'tien-hoa': {
    title: 'Tiến hoá',
    blurb:
      'Chọn lọc nhân tạo, chọn lọc tự nhiên, cơ chế tiến hoá và sự phát sinh, phát triển sự sống trên Trái Đất.',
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
    'co-hoc': {
      title: 'Cơ học',
      blurb:
        'Chuyển động, lực, định luật Newton, động lượng, chuyển động tròn, áp suất và biến dạng.',
    },
    'nang-luong': {
      title: 'Năng lượng',
      blurb: 'Công, công suất, động năng, thế năng, bảo toàn cơ năng và hiệu suất.',
    },
    'chuyen-de': {
      title: 'Chuyên đề học tập',
      blurb: 'Các chuyên đề Vật lí 10, 11, 12 mở rộng theo hướng nghề nghiệp và ứng dụng.',
    },
    'dao-dong-song': {
      title: 'Dao động và sóng',
      blurb: 'Dao động điều hoà, sóng cơ, sóng dừng và sóng điện từ.',
    },
    'dien-hoc': {
      title: 'Điện học',
      blurb: 'Điện tích, điện trường, điện thế, tụ điện, dòng điện, nguồn điện và định luật Ohm.',
    },
    'nhiet-hoc': {
      title: 'Nhiệt học',
      blurb: 'Sự chuyển thể, nội năng, nhiệt độ, nhiệt dung riêng và khí lí tưởng.',
    },
    'tu-hoc': {
      title: 'Từ học',
      blurb: 'Từ trường, lực từ, cảm ứng điện từ, máy phát điện xoay chiều và sóng điện từ.',
    },
    'vat-li-hat-nhan': {
      title: 'Vật lí hạt nhân',
      blurb: 'Cấu trúc hạt nhân, phóng xạ, phân hạch và nhiệt hạch.',
    },
  },
  'hoa-hoc': {
    'mo-dau': {
      title: 'Mở đầu',
      blurb: 'Đối tượng nghiên cứu, vai trò của hoá học và phương pháp học tập môn Hoá học.',
    },
    'cau-tao-chat': {
      title: 'Cấu tạo chất',
      blurb:
        'Cấu tạo nguyên tử, lớp vỏ electron, bảng tuần hoàn, định luật tuần hoàn và liên kết hoá học.',
    },
    'phan-ung-hoa-hoc': {
      title: 'Phản ứng hoá học',
      blurb:
        'Phản ứng oxi hoá – khử, năng lượng hoá học, tốc độ phản ứng, cân bằng hoá học, pin điện và điện phân.',
    },
    'hoa-vo-co': {
      title: 'Hoá vô cơ',
      blurb: 'Nhóm halogen, hydrogen halide, nitrogen, ammonia, sulfur và sulfuric acid.',
    },
    'chuyen-de': {
      title: 'Chuyên đề học tập',
      blurb: 'Các chuyên đề Hoá học 10, 11, 12 mở rộng theo hướng thực hành và ứng dụng.',
    },
    'hoa-huu-co': {
      title: 'Hoá hữu cơ',
      blurb:
        'Hydrocarbon, alcohol, phenol, carboxylic acid, ester, lipid, carbohydrate, hợp chất chứa nitrogen và polymer.',
    },
    'kim-loai': {
      title: 'Kim loại',
      blurb:
        'Cấu tạo, tính chất và ăn mòn kim loại, hợp kim, nhóm IA, IIA, kim loại chuyển tiếp và phức chất.',
    },
  },
  'sinh-hoc': {
    'mo-dau': {
      title: 'Mở đầu',
      blurb: 'Môn Sinh học, phương pháp nghiên cứu và các cấp độ tổ chức của thế giới sống.',
    },
    'te-bao': {
      title: 'Tế bào',
      blurb:
        'Thành phần hoá học và cấu trúc tế bào, trao đổi chất qua màng, chuyển hoá năng lượng và phân bào.',
    },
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
    'cam-ung': {
      title: 'Cảm ứng ở sinh vật',
      blurb: 'Hướng động, ứng động, phản xạ, hệ thần kinh và tập tính của động vật.',
    },
    'sinh-truong-phat-trien': {
      title: 'Sinh trưởng và phát triển',
      blurb: 'Mô phân sinh, hormone thực vật và động vật, biến thái và các yếu tố ảnh hưởng.',
    },
    'sinh-san': {
      title: 'Sinh sản ở sinh vật',
      blurb: 'Sinh sản vô tính, hữu tính ở thực vật và động vật, điều hoà sinh sản và nhân giống.',
    },
    'di-truyen': {
      title: 'Di truyền học',
      blurb:
        'Gene, DNA, mã di truyền, quy luật Mendel, nhiễm sắc thể, đột biến, phả hệ và di truyền quần thể.',
    },
    'tien-hoa': {
      title: 'Tiến hoá',
      blurb:
        'Bằng chứng tiến hoá, chọn lọc tự nhiên, các học thuyết tiến hoá và quá trình phát sinh chủng loại.',
    },
    'sinh-thai': {
      title: 'Sinh thái học',
      blurb:
        'Quần thể, quần xã, hệ sinh thái, diễn thế, chu trình vật chất, phục hồi, bảo tồn và phát triển bền vững.',
    },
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
