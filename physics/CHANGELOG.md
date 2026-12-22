# Changelog

All notable changes to **mtphysics** are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: 4-digit MAJOR.MINOR.PATCH.MICRO.

## [Unreleased]

## [0.1.0.0] - 2026-12-22

### Added

- Trang "Tìm bài" (`/tim-bai/`): tìm theo tên bài, tên chương, số bài và lớp, không cần gõ dấu.
- Trang lớp 6-9 dẫn tới các chương Khoa học tự nhiên nằm ở mtchemistry và mtbiology; chân trang dẫn tới bốn môn còn lại.
- Trang chương hiện tiến độ từng bài, trang chủ có thẻ "Học tiếp" dẫn về bài mở gần nhất, và mỗi bài có liên kết nhảy tới từng phần.
- Mọi trang có canonical và thẻ `og:*` để xem trước liên kết; trang lỗi nói rõ khi mất mạng và có nút tải lại.

- Trang "Thuật ngữ" (`/thuat-ngu/`) từ phần lõi của ToánTốt: thuật ngữ Vật lí của từng lớp xếp theo bảng chữ cái, kèm tên tiếng Anh, định nghĩa ngắn và liên kết tới bài học; tìm kiếm không cần gõ dấu. Liên kết ở thanh đầu trang, trang chủ, trang lớp, và khối "Thuật ngữ trong bài" ở cuối mỗi bài có thuật ngữ. Dữ liệu từng lớp nằm ở `src/lib/glossary/lop-6.js` … `lop-12.js`, hiện có 223 mục.

### Changed

- Trang đầu tải nhẹ hơn: dữ liệu chương trình gửi cho trình duyệt không còn ghi chú soạn bài.
- Push lên `main` chỉ còn một cổng kiểm tra, trong `deploy.yml`; `ci.yml` chỉ chạy cho pull request.
- Trang 404 nói đúng cách quay lại và thêm nút "Đến Lớp N" khi địa chỉ hỏng nằm trong một lớp.
- Đổi tên site từ LíLẽ thành mtphysics và chuyển repo sang tổ chức `bymiti`: repo `bymiti/mtphysics`, địa chỉ mới `https://bymiti.github.io/mtphysics/`. Site gốc ToánTốt đổi thành mtmath, các site anh em thành mtchemistry, mtbiology và mtinformatics. Tiến độ "đã làm" lưu trong trình duyệt ở địa chỉ cũ không được chuyển sang.
- Đổi tên site từ PhysicsFriend thành LíLẽ: repo `tiennm99dev/lile`, địa chỉ mới `https://tiennm99dev.github.io/lile/`. Các site anh em cũng đổi sang tên tiếng Việt: MathMate thành ToánTốt, AlgorithmAlly thành TinTưởng, ChemCoach thành HoáHợp, BioBuddy thành SinhSôi. Tiến độ "đã làm" lưu trong trình duyệt dưới cả hai tên cũ (PhysMax và PhysicsFriend) được chuyển sang tên mới ở lần mở bài đầu tiên.
- Đổi tên site từ PhysMax thành PhysicsFriend: repo `tiennm99dev/physicsfriend`, địa chỉ mới `https://tiennm99dev.github.io/physicsfriend/`. Các site anh em cũng đổi tên: MathMax thành MathMate, AlgoAtlas thành AlgorithmAlly, ChemMax thành ChemCoach, BioMax thành BioBuddy. Tiến độ "đã làm" lưu trong trình duyệt dưới tên cũ được chuyển sang tên mới ở lần mở bài đầu tiên.

### Fixed

- Chấm bài: `mW` và `MW`, `mA` và `MA` không còn bị coi là một đơn vị; `1.125` được nhận khi đáp án là 1,125; hai đầu mút của sai số cho phép đều được nhận.
- Lời giải và gợi ý trích nội dung phương án thay vì gọi theo vị trí. Bài dùng π nói rõ lấy giá trị nào, bài làm tròn chỉ nhận sai số tối đa nửa đơn vị của hàng được hỏi, và những bài mà làm tròn giữa chừng cho kết quả khác thì nói rõ không làm tròn kết quả trung gian hoặc cho sẵn hằng số.
- Lớp 10, chuyên đề Trái Đất và bầu trời: mô hình của Ptolemy được tả bằng vòng tròn nhỏ có tâm chạy trên vòng tròn lớn, thay cho hai tên gọi dễ nhầm.
- `npm run check` kiểm tra kiểu thật cả khi mã nguồn vượt giới hạn 20 MB của TypeScript.

## [0.0.1.0] - 2026-10-25

### Added

- Site Vật lí lớp 6-12 theo KNTT, dựng trên phần lõi đồng bộ từ MathMax: trang chọn lớp, hub lớp, chương, mạch kiến thức và trang "Sắp ra mắt" cho 189 bài trong 44 chương.
- Chương trình học `lop-6.json` … `lop-12.json` nhập từ manifest Vật lí (KHTN 6-9 mạch Vật lí, Vật lí 10-12 và Chuyên đề học tập).
- Thành phần Vật lí trong `src/lib/domain/`: `vector-field`, `force-diagram`, `motion-plot`, `circuit-board`, `ray-optics-bench`, `wave-plot`, `thermometer`, mỗi thành phần có engine thuần kèm test và demo ở `/_gallery/`.
- Bài mẫu Lớp 10 — Bài 1. Làm quen với Vật lí: thí nghiệm máng nghiêng của Galilei để kiểm tra giả thuyết, dòng thời gian các cuộc cách mạng công nghiệp.
- Apache-2.0 LICENSE, README, RUNBOOK; CI và deploy GitHub Pages từ `main`.
