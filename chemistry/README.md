# mtchemistry

Hoá học tương tác cho học sinh Việt Nam lớp 6-12, theo bộ sách Kết nối tri thức với cuộc sống (KNTT): mạch Hoá học của Khoa học tự nhiên 6-9 và Hoá học 10-12 cùng các Chuyên đề học tập. Học qua mô hình tương tác: bảng tuần hoàn, mô hình nguyên tử, phân tử, cân bằng phương trình, thang pH và dụng cụ thí nghiệm.

## Status

Cả 163 bài Hoá học trong sách KNTT lớp 6-12 đã được soạn, không còn bài trống (`npm run stubs`). Bài mới thêm vào chương trình mà chưa soạn sẽ hiện dạng "Sắp ra mắt" (noindex).

- `/` chọn lớp; `/lop-N/` các chương theo tập; `/lop-N/<chương>/` các bài; `/lop-N/<chương>/<bài>/` bài học.
- `/cau-tao-chat/`, `/phan-ung-hoa-hoc/`, `/hoa-huu-co/`, ... gom chương của một mạch kiến thức qua mọi lớp.
- `/tim-bai/` tìm bài theo tên bài, tên chương, số bài và lớp (gõ không dấu cũng được); `/thuat-ngu/` tra thuật ngữ của từng lớp.
- Trang lớp 6-9 dẫn tới các chương Khoa học tự nhiên cùng lớp ở mtphysics và mtbiology.
- `/_gallery/` (noindex) hiển thị mọi thành phần trực quan để rà soát.

Live URL: https://bymiti.github.io/mtchemistry/

## Develop

Yêu cầu: Node 24+, npm.

```sh
npm ci
npm run dev           # http://localhost:5173/mtchemistry/
npm run lint          # ESLint (eslint-plugin-svelte)
npm run format:check  # Prettier --check
npm run check         # svelte-kit sync + svelte-check --fail-on-warnings (JSDoc strict)
npm test              # Vitest
npm run build         # Static output → build/
npm run size-report   # Kích thước gzip JS của từng bài và chunk dùng chung (sau build)
npm run stubs         # Đếm bài chưa soạn theo lớp, chương
npm run preview       # Serve build/
```

`npm run stubs -- lop-10/<chương>` chỉ đếm một chương và liệt kê bài còn trống; `--strict` trả mã 1 khi phạm vi đó còn bài chưa soạn.

## Deploy

Push lên `main` được kiểm tra và xuất bản bởi một workflow duy nhất, `.github/workflows/deploy.yml`: kiểm tra `VERSION` khớp `package.json`, lint, format:check, check, test, `stubs -- --strict`, build (với `SITE_BASE=/<tên repo>`) và size-report; bước nào lỗi thì không có gì lên GitHub Pages. `.github/workflows/ci.yml` chạy đúng các bước đó cho pull request. Xem `RUNBOOK.md` để rollback.

## Architecture

mtchemistry là site anh em của [mtmath](https://github.com/bymiti/mtmath) và dùng chung phần lõi với nó.

- **Phần dùng chung (đồng bộ)**: `src/lib/core/`, các engine `src/lib/*-engine/`, `src/routes/`, `src/params/`, `scripts/`, config, workflow và skill soạn bài được chép từ mtmath bằng `scripts/sync-core.sh` của mtmath. Mỗi file có dòng ghi chú "Synced from bymiti/mtmath"; commit nguồn nằm trong `CORE_VERSION`. Không sửa các file này ở đây: sửa ở mtmath, commit, rồi chạy `scripts/sync-core.sh <đường dẫn tới mtchemistry>` trong mtmath.
- **Phần riêng của mtchemistry**: `src/lib/curriculum/lop-6.json` … `lop-12.json` và `strands.json` (sinh một lần từ manifest bằng `node scripts/import-curriculum.js --grades 6-12 <manifest>`, sau đó sửa tay), `src/lib/curriculum/curriculum.test.js`, `src/lib/curriculum/legacy-redirects.js` (rỗng), `src/lib/curriculum/sister-chapters.json` (chương Khoa học tự nhiên lớp 6-9 nằm ở mtphysics và mtbiology; sinh bằng `scripts/build-sister-chapters.js` chạy từ mtmath, không sửa tay), `src/lib/i18n/site.vi.js` (tên site, các mạch kiến thức), `src/lib/domain/`, `src/lib/glossary/`, `src/lib/site/`, `src/lib/lessons/` và `static/`.
- **Static**: SvelteKit + `@sveltejs/adapter-static`, cấu hình trong `vite.config.js`: `paths.base` là `/mtchemistry` (tên package; đổi bằng `SITE_BASE`), `paths.origin` là `https://bymiti.github.io` (đổi bằng `SITE_ORIGIN`), CSP chế độ `hash`, Tailwind 4, Be Vietnam Pro, KaTeX render sẵn lúc prerender. `/sitemap.xml` liệt kê trang chủ, trang Thuật ngữ, trang Tìm bài, mọi trang lớp, chương, mạch kiến thức và bài học.
- **Language**: JavaScript only (Svelte 5 runes, JSDoc qua `jsconfig.json` với `checkJs: true`).
- **Thành phần Hoá học** (`src/lib/domain/`): mỗi thành phần có engine thuần (không DOM) kèm test Vitest và một demo `<tên>.gallery.svelte` hiện ở `/_gallery/`. Props được mô tả bằng JSDoc ở đầu mỗi file `.svelte`.

| Thành phần          | Engine                             | Dùng cho                                                                                     |
| ------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------- |
| `periodic-table`    | `elements.js`, `periodic-table.js` | 118 nguyên tố: nguyên tử khối, độ âm điện, cấu hình electron, vị trí, nhóm A/B, khối s/p/d/f |
| `atom-model`        | `atom.js`                          | mô hình Bohr của nguyên tử và ion, số hạt p/n/e, khối lượng theo amu                         |
| `molecule-viewer`   | `molecule.js`                      | mô hình quả cầu – que 2D (SVG) của các phân tử thường gặp, liên kết đơn/đôi/ba               |
| `equation-balancer` | `formula.js`, `equation.js`        | đọc công thức, cân bằng phương trình (kể cả phương trình ion) bằng ma trận, đếm nguyên tử    |
| `ph-scale`          | `ph.js`                            | thang pH, [H⁺], [OH⁻], pOH, quỳ tím, phenolphthalein, pH của chất quen thuộc                 |
| `lab-glassware`     | `glassware.js`                     | ống nghiệm, cốc, bình tam giác, ống đong, bình định mức, burette; GHĐ, ĐCNN, pha loãng       |

`chem-formula.svelte` viết công thức hoá học với chỉ số dưới và điện tích (`Fe2(SO4)3`, `SO4^2-`); dùng nó thay cho tự gõ `<sub>`.

## Adding a lesson

Hợp đồng của một bài học (thư mục, schema `content.vi.js`, số lượng tối thiểu, kiểm tra trước khi merge) là của mtmath và giống hệt ở đây: xem [phần "Adding a lesson" trong README của mtmath](https://github.com/bymiti/mtmath#adding-a-lesson). Agent soạn bài theo brief đồng bộ ở `.claude/skills/write-lesson/SKILL.md`.

Ở mtchemistry:

- Người soạn một chương chỉ thêm file trong `src/lib/lessons/lop-N/<chương>/`; slug lấy nguyên từ `src/lib/curriculum/lop-N.json`.
- Dùng thành phần Hoá học ở `src/lib/domain/` (import qua `#lib/domain/...`) trước khi tự vẽ; xem chúng chạy ở `/_gallery/`. Thành phần mới cho nhiều chương được thêm vào `src/lib/domain/` kèm engine, test và demo gallery.
- Trong `content.vi.js`, viết công thức hoá học bằng TeX (`$\\mathrm{H_2SO_4}$`) và không đặt chữ tiếng Việt có dấu trong TeX (KaTeX không có font cho chúng).
- Bài tập `text` hỏi công thức hoá học (hoặc kí hiệu nguyên tố) đặt `caseSensitive: true`, vì `CO` khác `Co`; tên chất viết toàn chữ thường trong `accept` vẫn không phân biệt hoa thường. Không đặt cho bài chỉ hỏi tên.
- Bài mẫu: `src/lib/lessons/lop-10/cau-tao-nguyen-tu/thanh-phan-cua-nguyen-tu/` — phóng to vào nguyên tử đúng tỉ lệ (`widget.svelte` với `engine.js` có test) và widget phụ lắp nguyên tử trên `atom-model`.

```sh
npx vitest run src/lib/lessons/lop-N/<chương>
npm run lint && npm run format:check && npm run check
npm test
npm run build && npm run size-report
npm run stubs -- lop-N/<chương>   # phải báo 0 stubs
```

## License

Apache-2.0. Xem `LICENSE`.
