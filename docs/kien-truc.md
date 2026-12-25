# Kiến trúc

Một ứng dụng SvelteKit tĩnh cho sáu môn học. Danh sách môn, tên và khoảng lớp nằm ở `src/lib/core/subjects.js`.

## Đường dẫn

| Đường dẫn                                 | Trang                                                          |
| ----------------------------------------- | -------------------------------------------------------------- |
| `/`                                       | chọn lớp, chọn môn                                             |
| `/lop-N/`                                 | các môn của một lớp                                            |
| `/<môn>/`                                 | các lớp và mạch kiến thức của một môn                          |
| `/<môn>/lop-N/`, `/<môn>/lop-N/<chương>/` | các chương theo tập; các bài của chương                        |
| `/<môn>/lop-N/<chương>/<bài>/`            | bài học, hoặc trang "Sắp ra mắt"                               |
| `/<môn>/<mạch>/`                          | chương của một mạch kiến thức qua mọi lớp                      |
| `/tin-hoc/chuyen-sau/`                    | [phần chuyên sâu thuật toán](chuyen-sau-thuat-toan.md)         |
| `/tim-bai/`                               | tìm bài theo tên, chương, số bài, lớp và môn, không cần gõ dấu |
| `/thuat-ngu/`, `/thuat-ngu/<môn>/`        | tìm thuật ngữ trong mọi môn; thuật ngữ của một môn             |
| `/_gallery/`                              | trang ẩn (noindex) hiển thị mọi hình dùng chung để rà soát     |

`chuyen-sau` không bao giờ được là slug của một mạch kiến thức; `curriculum.test.js` kiểm tra.

## Thư mục

```
src/lib/core/                     khung trang, luyện tập, tìm kiếm, thuật ngữ, hình dùng chung
src/lib/*-engine/, actions/,      module thuần và thành phần dùng chung
  components/, utils/
src/lib/curriculum/<môn>/         lop-N.json, strands.json
src/lib/lessons/<môn>/lop-N/<chương>/<bài>/
src/lib/lessons/<môn>/widgets.js  bảng widget của một môn, nạp khi cần
src/lib/glossary/<môn>/           dữ liệu trang "Thuật ngữ"
src/lib/domain/<physics|chemistry|biology>/
src/lib/dsa/                      phần chuyên sâu thuật toán
src/lib/site/                     hình trang trí và màu của từng môn
```

## Chương trình

- `src/lib/curriculum/index.js` dùng được ở trình duyệt: kiểu JSDoc và các hàm tạo đường dẫn (`lessonPath(mon, lop, chuong, bai)`, ...). Không tự ghép đường dẫn ở nơi khác.
- `src/lib/curriculum/index.server.js` đọc mọi `lop-N.json`; hàm nào cũng nhận môn làm tham số đầu tiên. Chỉ `+page.server.js`, `+server.js` và test được import. SvelteKit báo lỗi build nếu code trình duyệt import file này, nhờ vậy chương trình của sáu môn không lọt vào chunk của mọi trang. Trang nhận dữ liệu gọn qua `gradeView`, `chapterView`, `lessonView`, `strandView`.
- Bài được coi là đã soạn khi có `content.vi.js`. TeX được render sẵn trong `+page.server.js`; `+page.js` chỉ nạp widget từ `widgets.js` của môn.
- Nhập một môn từ manifest: `node scripts/import-curriculum.js --grades 10-12 --out src/lib/curriculum/<môn> <manifest>`. Sau lần nhập đầu, `lop-N.json` được sửa tay.
- Số bài có thể lặp trong một lớp (Bài 12A và 12B, hai định hướng của Tin học), nên không dùng `no` làm khoá.
- `src/lib/curriculum/tin-hoc/dsa-links.json` nối bài Tin học với bài thuật toán, hiện ở mục "Học sâu hơn".

## Nền tảng

- **Trang tĩnh**: SvelteKit 3 với `@sveltejs/adapter-static`, cấu hình trong `vite.config.js`. `paths.base` là `/<tên package>` (`/mtschool`; đổi bằng `SITE_BASE`), `paths.origin` là `https://bymiti.github.io` (đổi bằng `SITE_ORIGIN`). GitHub Pages dùng `static/404.html`, viết tay, cho địa chỉ lạ. `/sitemap.xml` liệt kê mọi trang trừ bài chưa soạn và `/_gallery/`.
- **Thẻ chia sẻ**: mọi trang có canonical và `og:*`. `og:title` và `og:description` được chép lúc build từ `<title>` và `<meta name="description" content=… />` trong `<svelte:head>` của chính trang đó; viết thẻ description theo thứ tự thuộc tính khác thì build báo lỗi.
- **CSP**: chế độ `hash`, mỗi trang có thẻ meta CSP với hash của script inline; `style-src` cho phép `'unsafe-inline'` vì Svelte và KaTeX ghi style inline. Ngoài `'self'`, CSP chỉ mở cho bong bóng giới thiệu tác giả trong `src/app.html`.
- **Ngôn ngữ**: chỉ JavaScript (Svelte 5, JSDoc, `checkJs: true` trong `jsconfig.json`). Giữ `disableSizeLimit: true`: khi mã JavaScript vượt 20 MB, TypeScript lặng lẽ bỏ kiểm tra kiểu cả dự án mà `npm run check` vẫn báo 0 lỗi. Import nội bộ qua `#lib/...`.
- **Chuỗi giao diện**: tiếng Việt, ở `src/lib/i18n/` (tên site, trang lớp, trang môn, mạch kiến thức) và `src/lib/core/copy.vi.js`.
- **Tiến độ** lưu trong `localStorage` theo đường dẫn đầy đủ của bài, nên hai môn có cùng slug chương và bài không lẫn nhau. Phần chuyên sâu có khoá riêng.

## Module và thành phần dùng chung

- **Engine** thuần, không phụ thuộc DOM, có test đi kèm: `geom-engine` (hình học phẳng, không gian), `numtheory-engine` (ƯCLN, BCNN, sàng), `algebra-engine` (phương trình, hệ, đa thức), `fraction-engine`, `stats-engine` (số đặc trưng, tần số, xác suất), `units-engine` (đơn vị, tiền, đồng hồ).
- **Viết số kiểu Việt**: `src/lib/core/number-format.js`, `fractions.js`, `decimal.js`.
- **Hình**: `src/lib/core/visuals/`, hình cho bé ở `src/lib/core/kid/pictures/`. Props mô tả bằng JSDoc ở đầu mỗi file.
- **Công thức**: `src/lib/components/tex.svelte` là wrapper KaTeX duy nhất phía trình duyệt; nội dung bài không cần nó.
- **Kéo thả**: `use:draggable` (`src/lib/actions/draggable.svelte.js`), con trỏ và phím mũi tên, vùng chạm tối thiểu 44 px.
- **Luyện tập**: `drill-board.svelte` (đề sinh ngẫu nhiên theo kĩ năng, có thang gợi ý và lần thử thứ hai), `adaptive-drill.svelte` (ưu tiên kĩ năng còn yếu), `card-sorter.svelte` (xếp thẻ vào nhóm).

### Thành phần theo môn

Mỗi thành phần trong `src/lib/domain/` có engine thuần kèm test và một demo `<tên>.gallery.svelte` hiện ở `/_gallery/`.

| `physics/`         | Dùng cho                                                               |
| ------------------ | ---------------------------------------------------------------------- |
| `vector-field`     | điện trường, trường hấp dẫn của nguồn điểm, trường đều, đường sức      |
| `force-diagram`    | biểu diễn lực, tổng hợp và phân tích lực, cân bằng lực                 |
| `motion-plot`      | đồ thị độ dịch chuyển – thời gian, vận tốc – thời gian, số liệu đo     |
| `circuit-board`    | mạch nối tiếp, song song, định luật Ohm, khoá K, ampe kế               |
| `ray-optics-bench` | thấu kính hội tụ, phân kì, ba tia đặc biệt; khúc xạ, phản xạ toàn phần |
| `wave-plot`        | hình dạng sóng, li độ theo thời gian, giao thoa, sóng dừng             |
| `thermometer`      | thang °C, °F, K; cân bằng nhiệt, nhiệt lượng                           |

Góc đo ngược chiều kim đồng hồ từ trục +x, trục y hướng lên. `vector.js` và `arrow.js` là phần dùng chung của các thành phần trên.

| `chemistry/`        | Dùng cho                                                                     |
| ------------------- | ---------------------------------------------------------------------------- |
| `periodic-table`    | 118 nguyên tố: nguyên tử khối, độ âm điện, cấu hình electron, vị trí, nhóm   |
| `atom-model`        | mô hình Bohr của nguyên tử và ion, số hạt p/n/e                              |
| `molecule-viewer`   | mô hình quả cầu – que của các phân tử thường gặp, liên kết đơn/đôi/ba        |
| `equation-balancer` | đọc công thức, cân bằng phương trình (kể cả phương trình ion), đếm nguyên tử |
| `ph-scale`          | thang pH, [H⁺], [OH⁻], pOH, chất chỉ thị, pH của chất quen thuộc             |
| `lab-glassware`     | ống nghiệm, cốc, bình tam giác, ống đong, bình định mức, burette; GHĐ, ĐCNN  |

`chem-formula.svelte` viết công thức với chỉ số dưới và điện tích (`Fe2(SO4)3`, `SO4^2-`); dùng nó thay cho tự gõ `<sub>`.

| `biology/`             | Dùng cho                                                                         |
| ---------------------- | -------------------------------------------------------------------------------- |
| `diagram-hotspots`     | sơ đồ có số (tế bào, phân tử nước, tim người); tìm hiểu, gọi tên, tìm vị trí     |
| `punnett-square`       | giao tử, bảng Punnett, tỉ lệ kiểu gene và kiểu hình                              |
| `pedigree-chart`       | sơ đồ phả hệ, quy luật di truyền phù hợp và kiểu gene có thể có                  |
| `food-web`             | lưới thức ăn theo bậc dinh dưỡng, loại bỏ loài và hệ quả, năng lượng qua các bậc |
| `dna-codon-translator` | mạch mã hoá, mạch khuôn, mRNA, bảng mã di truyền, đột biến điểm                  |
| `population-chart`     | tăng trưởng chữ J và chữ S, thời gian nhân đôi, tháp tuổi                        |

Thêm sơ đồ cho `diagram-hotspots` bằng cách khai báo hình và các bộ phận trong `diagrams.js`; test kiểm tra các điểm bấm nằm trong hình và không chồng nhau.

## Giao diện

- Tailwind 4 qua `@tailwindcss/postcss`, chữ Be Vietnam Pro. Theme khai báo trong `src/app.css`.
- **Theo cấp học**: `src/lib/core/band.js` chia `tieu-hoc` (lớp 1-5), `thcs` (6-9), `thpt` (10-12) và `chung` (trang không có lớp); `site-shell.svelte` gắn `data-band`, `src/app.css` giữ token và lớp `.decor-*`.
- **Theo môn**: `src/lib/site/decor.css` có một khối `[data-subject='<môn>']` cho mỗi môn, đặt `--tile-line`, `--spot-line`, `--subject-tint`, `--subject-ink`; `:root` giữ hình của Toán làm mặc định, gồm cả hình cho bé. `data-subject` phải nằm trên chính phần tử có `data-band` hoặc phần tử cha của nó.
- Hình trang trí ở `src/lib/site/decor/<môn>/` là SVG vẽ tay, chỉ gồm `svg, g, path, circle, ellipse, rect, line, polyline, polygon`, không có chữ, liên kết, id hay chú thích; mỗi tile tối đa 6 KB, mỗi spot 3 KB, tổng 24 KB. `src/lib/core/decor.test.js` kiểm tra.

## Giới hạn dung lượng

`npm run size-report` đọc kết quả build và báo lỗi khi vượt (số gzip, trừ khi ghi khác):

| Phần                                                           | Giới hạn                                               |
| -------------------------------------------------------------- | ------------------------------------------------------ |
| một chunk của bài học                                          | 60 KB; cả bài trên 30 KB thì cảnh báo                  |
| `widgets.js` của mỗi môn                                       | 40 KB                                                  |
| chunk mà trang nạp ngay từ đầu, gồm chunk riêng của từng route | 40 KB                                                  |
| chunk chỉ phần chuyên sâu dùng                                 | 60 KB                                                  |
| `/thuat-ngu/<môn>/`                                            | 540 KB chưa nén, 100 KB gzip, 40 KB thuộc tính `class` |
| `/thuat-ngu/`, `/tim-bai/`                                     | 100 KB                                                 |

Trang sách giáo khoa không được import `#lib/dsa/` trong code trình duyệt; load phía server thì được.
