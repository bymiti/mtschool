# Changelog

All notable changes to **mtchemistry** are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: 4-digit MAJOR.MINOR.PATCH.MICRO.

## [Unreleased]

## [0.1.0.0] - 2026-12-22

### Added

- Đã soạn đủ 163 bài Hoá học lớp 6-12, không còn trang "Sắp ra mắt".
- Trang "Tìm bài" (`/tim-bai/`): tìm theo tên bài, tên chương, số bài và lớp, không cần gõ dấu.
- Trang lớp 6-9 dẫn tới các chương Khoa học tự nhiên cùng lớp ở mtphysics và mtbiology; chân trang dẫn tới bốn môn còn lại.
- Trang "Thuật ngữ" (`/thuat-ngu/`) với thuật ngữ Hoá học của lớp 6-12.
- Trang chương hiện tiến độ từng bài, trang chủ có thẻ "Học tiếp", và mỗi bài có liên kết nhảy tới từng phần.
- Mọi trang có canonical và thẻ `og:*` để xem trước liên kết; trang lỗi nói rõ khi mất mạng.

### Fixed

- Chấm bài: công thức hoá học phải gõ đúng chữ hoa, chữ thường (`SO2`, không phải `so2`) và có nhận xét riêng khi chỉ sai hoa thường; tên chất vẫn không phân biệt.
- Chấm bài: `mW` và `MW` không còn bị coi là một đơn vị; số có ba chữ số thập phân gõ bằng dấu chấm như `2.479` được nhận.
- Lời giải và gợi ý trích nội dung phương án thay vì gọi theo vị trí, vì phương án hiện theo thứ tự xáo trộn. Bài làm tròn chỉ nhận sai số tối đa nửa đơn vị của hàng được hỏi, và đề nói rõ khi không được làm tròn kết quả trung gian.
- `npm run check` không còn báo 0 lỗi mà bỏ qua kiểm tra khi mã nguồn vượt giới hạn 20 MB của TypeScript.

### Changed

- Push lên `main` chỉ còn một cổng kiểm tra, trong `deploy.yml`; `ci.yml` chỉ chạy cho pull request.
- Trang 404 nói đúng cách quay lại và thêm nút "Đến Lớp N" khi địa chỉ hỏng nằm trong lớp 6-12.
- Đổi tên site từ HoáHợp thành mtchemistry và chuyển repo sang tổ chức `bymiti`: repo `bymiti/mtchemistry`, địa chỉ mới `https://bymiti.github.io/mtchemistry/`. Site gốc ToánTốt đổi thành mtmath, các site anh em thành mtphysics, mtbiology và mtinformatics. Tiến độ "đã làm" lưu trong trình duyệt ở địa chỉ cũ không được chuyển sang.
- Đổi tên site từ ChemCoach thành HoáHợp: repo `tiennm99dev/hoahop`, địa chỉ mới `https://tiennm99dev.github.io/hoahop/`. Site gốc MathMate đổi thành ToánTốt. Tiến độ "đã làm" lưu trong trình duyệt dưới cả hai tên cũ (ChemMax và ChemCoach) được chuyển sang tên mới ở lần mở bài đầu tiên.
- Đổi tên site từ ChemMax thành ChemCoach: repo `tiennm99dev/chemcoach`, địa chỉ mới `https://tiennm99dev.github.io/chemcoach/`. Site gốc MathMax đổi thành MathMate. Tiến độ "đã làm" lưu trong trình duyệt dưới tên cũ được chuyển sang tên mới ở lần mở bài đầu tiên.

## [0.0.1.0] - 2026-10-25

### Added

- Site Hoá học lớp 6-12 theo KNTT, dựng trên phần lõi đồng bộ từ MathMax: trang chọn lớp, hub lớp, chương, mạch kiến thức và trang "Sắp ra mắt" cho 163 bài trong 47 chương.
- Chương trình học `lop-6.json` … `lop-12.json` nhập từ manifest Hoá học (KHTN 6-9 mạch Hoá học, Hoá học 10-12 và Chuyên đề học tập).
- Thành phần Hoá học trong `src/lib/domain/`: `periodic-table` (đủ 118 nguyên tố), `atom-model`, `molecule-viewer`, `equation-balancer`, `ph-scale`, `lab-glassware`, mỗi thành phần có engine thuần kèm test và demo ở `/_gallery/`.
- Bài mẫu Lớp 10 — Bài 1. Thành phần của nguyên tử: phóng to vào nguyên tử đúng tỉ lệ và lắp nguyên tử từ proton, neutron, electron.
- Apache-2.0 LICENSE, README, RUNBOOK; CI và deploy GitHub Pages từ `main`.
