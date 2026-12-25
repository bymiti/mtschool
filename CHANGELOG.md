# Changelog

All notable changes to **mtschool** are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: 4-digit MAJOR.MINOR.PATCH.MICRO.

## [Unreleased]

### Changed

- Năm site riêng của Toán, Vật lí, Hoá học, Sinh học và Tin học gộp thành một site, mtschool, tại `https://bymiti.github.io/mtschool/`. Trang đầu cho chọn lớp hoặc môn; mỗi lớp có trang riêng (`/lop-N/`) liệt kê mọi môn của lớp đó; bài học nằm ở `/<môn>/lop-N/<chương>/<bài>/`.
- Khoa học tự nhiên lớp 6-9 thành một môn theo đúng thứ tự sách, thay vì chia cho ba site. Mười một bài mở đầu từng có hai bản nay còn một.
- Các bài cấu trúc dữ liệu và thuật toán nằm ở `/tin-hoc/chuyen-sau/`; tiến độ luyện tập của phần này được giữ lại. Tiến độ các môn khác lưu ở site cũ không chuyển sang.
- Trang "Tìm bài" tìm trong mọi môn và lọc được theo môn; trang "Thuật ngữ" tìm trong mọi môn, mỗi môn có trang riêng.

### Added

- Chương trình Tin học lớp 3-12: 335 bài trong sách, hiện dạng "Sắp ra mắt", có liên kết "Học sâu hơn" tới bài thuật toán liên quan.
- `npm run stubs -- --strict` so bài chưa soạn với `scripts/allowed-stubs.json`, danh sách chỉ được ngắn lại.
- `npm run size-report` đo thêm chunk riêng của từng route, bảng widget của từng môn, trang "Tìm bài" và các trang "Thuật ngữ".

### Removed

- Chuyển hướng từ URL bài cũ của các site riêng.

Các mục dưới đây là lịch sử của site Toán, nền của mtschool, trước khi gộp.

## [0.1.0.0] - 2026-12-22

### Changed

- Trang đầu tải nhẹ hơn: dữ liệu chương trình gửi cho trình duyệt không còn ghi chú soạn bài. `npm run size-report` báo lỗi khi một chunk dùng chung vượt 40 KB gzip.
- Push lên `main` chỉ còn một cổng kiểm tra, trong `deploy.yml`; `ci.yml` chỉ chạy cho pull request.
- Chương đã đủ bài không còn nhãn "Đã có".
- Trang 404 nói đúng cách quay lại và thêm nút "Đến Lớp N" khi địa chỉ hỏng nằm trong một lớp.
- Đổi tên site từ ToánTốt thành mtmath: repo chuyển sang `bymiti/mtmath`, địa chỉ mới `https://bymiti.github.io/mtmath/`. Các site anh em cũng chuyển sang org `bymiti` và đổi tên: TinTưởng thành mtinformatics, LíLẽ thành mtphysics, HoáHợp thành mtchemistry, SinhSôi thành mtbiology. Tiến độ "đã làm" lưu ở địa chỉ cũ không chuyển sang địa chỉ mới.
- Đổi tên site từ MathMate thành ToánTốt: repo `tiennm99dev/toantot`, địa chỉ mới `https://tiennm99dev.github.io/toantot/`. Các site anh em cũng đổi sang tên tiếng Việt: AlgorithmAlly thành TinTưởng, PhysicsFriend thành LíLẽ, ChemCoach thành HoáHợp, BioBuddy thành SinhSôi. Tiến độ "đã làm" lưu trong trình duyệt dưới cả hai tên cũ (MathMax và MathMate) được chuyển sang tên mới ở lần mở bài đầu tiên.
- Đổi tên site từ MathMax thành MathMate: repo `tiennm99dev/mathmate`, địa chỉ mới `https://tiennm99dev.github.io/mathmate/`. Các site anh em cũng đổi tên: AlgoAtlas thành AlgorithmAlly, PhysMax thành PhysicsFriend, ChemMax thành ChemCoach, BioMax thành BioBuddy. Tiến độ "đã làm" lưu trong trình duyệt dưới tên cũ được chuyển sang tên mới ở lần mở bài đầu tiên.
- Nâng cấp lên SvelteKit 3 (adapter-static 4), Vitest 5 và KaTeX 0.19. Cấu hình SvelteKit chuyển từ `svelte.config.js` sang plugin `sveltekit()` trong `vite.config.js`; alias `$lib` thay bằng subpath import `#lib/*` trong `package.json`; liên kết nội bộ dùng `resolve()` của `$app/paths` thay cho `base` (đã bị gỡ).

### Fixed

- Chấm bài: `mW` và `MW` không còn bị coi là một đơn vị; `2.125` được nhận khi đáp án là 2,125, còn `2.500` vẫn là 2500; `1,03 tỉ` được nhận khi đơn vị là tỉ đồng; hai đầu mút của sai số cho phép đều được nhận; bộ ôn tập nhận số có dấu chấm ngăn hàng nghìn.
- Lời giải và gợi ý trích nội dung phương án thay vì gọi theo vị trí, vì phương án hiện theo thứ tự xáo trộn. Bài dùng π nói rõ lấy giá trị nào, và bài làm tròn chỉ nhận sai số tối đa nửa đơn vị của hàng được hỏi.
- `npm run check` lại kiểm tra thật: mã nguồn đã vượt giới hạn 20 MB của TypeScript nên bước này báo 0 lỗi mà không kiểm tra gì. Các lỗi kiểu bị che đã được sửa.
- Dùng bàn phím: sau câu trả lời đúng hoặc khi mở lời giải, tiêu điểm chuyển tới nhận xét hoặc lời giải thay vì mất.
- Trang "Thuật ngữ" tìm được cả cách viết `định lý`, `tỷ lệ`.
- Nút "Nghe" báo khi thiết bị không có giọng đọc tiếng Việt thay vì đọc bằng giọng khác.
- Liên kết repo (chân trang) và workflow deploy còn trỏ về chủ sở hữu cũ `tiennm99`; nay trỏ về org `tiennm99dev`, đồng thời bỏ biến `SITE_URL` không được dùng ở đâu.
- Tailwind không sinh ra CSS: dự án cài Tailwind 4 nhưng `src/app.css` vẫn dùng chỉ thị `@tailwind` của v3, nên trang xuất bản gần như không có style. Nay nạp bằng `@import 'tailwindcss/index.css'` + `@config`.
- Sàng Eratosthenes: bấm vào số nguyên tố lớn hơn 50 làm khoá lưới vĩnh viễn (cờ `rippling` không bao giờ được gỡ khi không còn bội số nào để xoá).
- Định lý Pythagoras: hoạt ảnh nội suy thẳng từng đỉnh nên không bảo toàn diện tích (co còn ~11% ở giữa chừng), và hình vuông trên cạnh huyền nằm tràn ra ngoài khung vẽ. Nay morph bằng chuỗi phép trượt + phép quay (định thức 1) dựa trên `geom-engine/transforms.js`, và khung vẽ mở rộng để mọi hình luôn nằm trong tầm nhìn.
- Góc nội tiếp: bài đọc hiển thị góc ở tâm không dấu nên mâu thuẫn với chính định lý khi M nằm trên cung nhỏ. Nay hiển thị số đo cung bị chắn, đúng với mọi vị trí của M.

### Added

- Trang "Tìm bài" (`/tim-bai/`): tìm theo tên bài, tên chương, số bài và lớp, không cần gõ dấu.
- Trang chương hiện tiến độ từng bài, trang chủ có thẻ "Học tiếp" dẫn về bài mở gần nhất, và mỗi bài có liên kết nhảy tới từng phần.
- Lớp 1-5: nút "Nghe" đọc cả bài tập, gợi ý, lời giải và ví dụ.
- Chân trang dẫn tới bốn môn còn lại.
- Bài tập `text` có `caseSensitive` cho công thức phân biệt hoa thường, kèm nhận xét riêng khi chỉ sai hoa thường.
- Mọi trang có canonical và thẻ `og:*` để xem trước liên kết.
- Trang lỗi nói rõ khi mất mạng và có nút tải lại.
- Trang "Thuật ngữ" (`/thuat-ngu/`): thuật ngữ của từng lớp xếp theo bảng chữ cái, kèm tên tiếng Anh, định nghĩa ngắn và liên kết tới bài học; tìm kiếm không cần gõ dấu. Liên kết ở thanh đầu trang, trang chủ, trang lớp, và khối "Thuật ngữ trong bài" ở cuối mỗi bài có thuật ngữ. Dữ liệu từng lớp nằm ở `src/lib/glossary/lop-<N>.js`.
- `/sitemap.xml` được prerender từ chương trình: trang chủ, mọi trang lớp, chương, mạch kiến thức và bài học, với URL tuyệt đối theo `paths.origin` (`SITE_ORIGIN`).
- Lớp 9 — Hệ phương trình bậc nhất hai ẩn (`/dai-so/he-phuong-trinh-bac-nhat/`): hai đường thẳng dạng `ax + by = c`, kéo để tịnh tiến, ba nút xem nhanh trường hợp cắt nhau / song song / trùng nhau.
- `subtendedArc` / `angleOnCircle` trong `geom-engine/circle.js`; `morphSquareA` / `morphSquareB` trong bài Pythagoras; test hồi quy cho cả ba lỗi trên.
- Vitest nạp được module rune `*.svelte.js` (thêm plugin Svelte + alias `$lib`), nhờ đó logic tương tác mới có thể kiểm thử.
- `src/lib/algebra-engine/system.js`: `solveSystem` (nghiệm duy nhất / vô nghiệm / vô số nghiệm), `clipToBox`, `constantThrough`, `isDegenerate` — kèm 17 unit test.

## [0.0.1.0] - 2026-04-30

### Added

- Initial SvelteKit + Tailwind scaffold (JS only, `paths.base = '/mathmax'`, `@sveltejs/adapter-static`).
- Vietnamese landing page: hero, scope chips (lớp 6-9), three topic cards (Số học / Đại số / Hình học) all "Sắp ra mắt".
- Apache-2.0 LICENSE, README, RUNBOOK.
- GitHub Actions: CI (build) on PR, deploy to GitHub Pages on `main`.
- Public repo `github.com/tiennm99/mathmax` w/ topics + Pages enabled (workflow build_type).
