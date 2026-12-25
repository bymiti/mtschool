# Soạn một bài học

Tài liệu này là hợp đồng của một bài học: thư mục, schema nội dung, số lượng tối thiểu và các bước kiểm tra. `src/lib/core/content-schema.js` kiểm tra nó bằng code; khi hai bên lệch nhau, sửa cả hai trong cùng một commit. Agent soạn bài theo brief ở `.claude/skills/write-lesson/SKILL.md`. Bài thuật toán ở `/tin-hoc/chuyen-sau/` có hợp đồng riêng: [chuyen-sau-thuat-toan.md](chuyen-sau-thuat-toan.md).

## Thư mục của một chương

Người soạn một chương chỉ thêm file trong `src/lib/lessons/<môn>/lop-N/<chương>/`. `<môn>` là slug trong `src/lib/core/subjects.js`: `toan`, `khoa-hoc-tu-nhien`, `vat-li`, `hoa-hoc`, `sinh-hoc`, `tin-hoc`. Không cần sửa registry, route, i18n hay trang hub: trang bài, hub và trạng thái "Sắp ra mắt" đều sinh ra từ `src/lib/curriculum/<môn>/lop-N.json` và từ việc file `content.vi.js` có tồn tại hay không.

```
src/lib/lessons/<môn>/lop-N/<chương>/
  <bài>/
    content.vi.js        bắt buộc: export default nội dung bài (chỉ dữ liệu)
    widget.svelte        tương tác chính; bắt buộc với bài lý thuyết
    <tên>.widget.svelte  widget phụ, gọi từ block { type: 'widget', name: '<tên>' }
    engine.js            logic thuần (không DOM), kèm engine.test.js
    *.svelte.js          trạng thái tương tác dùng rune, kèm *.test.js
  _shared/               helper dùng chung cho nhiều bài trong chương
```

- Slug chương và bài lấy nguyên từ `lop-N.json`; mỗi bài trong JSON có `kind`, `keyIdeas` và `interactiveIdea` để định hướng nội dung. Chương trình chỉ có trong code phía server và test: trang bài chưa soạn nhận `keyIdeas` và `interactiveIdea` qua `plan` từ `+page.server.js`.
- Không sửa `src/lib/core/`, `src/lib/curriculum/`, `src/routes/`, `src/params/`, script hay config. Helper cần cho nhiều chương được viết ở `_shared/` trước, rồi đưa lên core trong một lượt riêng.
- Thành phần riêng của Vật lí, Hoá học và Sinh học nằm ở `src/lib/domain/<physics|chemistry|biology>/`, danh sách ở [kien-truc.md](kien-truc.md#thành-phần-theo-môn); bài Khoa học tự nhiên dùng được cả ba. Mỗi file mô tả props bằng JSDoc ở đầu. Mỗi thành phần có một bản demo `<tên>.gallery.svelte` cùng thư mục (xuất `title` trong `<script module>`), được `/_gallery/` tự liệt kê.

## Nội dung (`content.vi.js`)

```js
/** @type {import('#lib/core/content-schema.js').LessonContent} */
export default {
  summary: 'Một câu, văn bản thường, cho thẻ meta description.',
  intro: 'Rich text: TeX inline $a^2$, display $$a^2+b^2=c^2$$, dấu đô la thật viết \\$.',
  objectives: ['Mục tiêu "Em sẽ học được"'],
  sections: [
    {
      heading: 'Tiêu đề mục',
      blocks: [
        { type: 'p', text: '…' },
        { type: 'tex', tex: '\\frac{a}{b}' },
        { type: 'list', items: ['…'], ordered: false },
        { type: 'callout', tone: 'definition', title: 'Định nghĩa', text: '…' },
        { type: 'table', head: ['x', 'y'], rows: [['1', '2']], caption: '…' },
        { type: 'widget', name: 'balance' },
      ],
    },
  ],
  explore: { title: '…', instruction: '…' },
  examples: [{ problem: '…', steps: ['…', '…'], answer: '…' }],
  practice: [{ type: 'number', prompt: '…', answer: 3.5, unit: 'cm', hints: ['…'], solution: '…' }],
  takeaways: ['…'],
};
```

- Mọi trường văn bản là rich text trừ `summary` (không TeX) và `tex` (mã TeX, không có dấu `$`). Dấu `$` phải đóng đủ. TeX được render sẵn lúc prerender, nên trình duyệt không tải KaTeX cho nội dung.
- `tone` của callout: `definition`, `theorem`, `note`, `warning`. `sections[i].project: true` đánh dấu đề bài dự án của bài hoạt động hay chuyên đề.
- `explore` có khi và chỉ khi có `widget.svelte`; nó là khung tiêu đề và hướng dẫn quanh widget. Mỗi block `widget` cần file `<tên>.widget.svelte` cùng thư mục.
- `examples` hiện bằng trình chiếu từng bước; `practice` là bài tập tự chấm. Trường lạ bị báo lỗi.

Bài tập (`practice`) đều có `prompt`, `hints` (ít nhất một, mở dần từng gợi ý) và `solution`; đáp án là dữ liệu, không phải code:

| `type`     | Trường                                     | Cách chấm                                                                                |
| ---------- | ------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `number`   | `answer`, `tolerance?`, `unit?`            | nhận `3,5` và `3.5`; đơn vị nếu có, xem bên dưới                                         |
| `fraction` | `answer: [p, q]`, `simplest?`              | bằng giá trị; `simplest` đòi phân số tối giản                                            |
| `choice`   | `options`, `answer` (chỉ số)               | một lựa chọn                                                                             |
| `multi`    | `options`, `answers` (các chỉ số)          | đúng đủ tập lựa chọn                                                                     |
| `text`     | `accept: string[]`, `caseSensitive?`       | bỏ khoảng trắng hai đầu, không phân biệt hoa thường và dấu; `caseSensitive` xem bên dưới |
| `order`    | `items`, `answer` (thứ tự đúng các chỉ số) | kéo sắp xếp                                                                              |
| `match`    | `left`, `right`, `pairs: [[trái, phải]]`   | nối cặp                                                                                  |
| `count`    | `picture`, `answer`, `choices?`            | bé đếm hình rồi chạm thẻ số                                                              |

`picture` là tên một hình trong `src/lib/core/kid/pictures/index.js`.

- Một dấu chấm đứng trước đúng ba chữ số được đọc là dấu ngăn hàng nghìn trước, rồi mới là dấu thập phân nếu cách đọc đó khớp đáp án: `2.125` đúng với cả đáp án 2125 lẫn 2,125. Số tận cùng bằng 0 như `2.500` chỉ được đọc là 2500, để học sinh quên đổi đơn vị (2500 g thay vì 2,5 kg) không được tính là đúng; riêng bài hỏi đến ba chữ số thập phân (`tolerance` từ `0.0005` trở xuống) nhận cả `2.480` là 2,48, trừ số tận cùng bằng `.000`.
- `tolerance` nhận cả hai đầu mút.
- Đơn vị không phân biệt hoa thường, trừ mili với mêga ở các đơn vị W, Wh, A, V, VA, J, eV, N, Pa, Hz, T, Wb, C, F, H, Ω, Bq, Sv: `mW` khác `MW`. `tỉ`, `triệu`, `nghìn` được nhận thay cho `tỉ đồng`, `triệu đồng`, `nghìn đồng`. Đúng số nhưng sai đơn vị thì học sinh được báo riêng là sai đơn vị.
- `caseSensitive: true` dùng cho công thức như `CO`: mục nào của `accept` có chữ hoa thì phải gõ đúng hoa thường, mục viết toàn chữ thường (`carbon monoxide`) vẫn không phân biệt. Đúng chữ nhưng sai hoa thường thì có nhận xét riêng.
- Phương án của `choice` và `multi` hiện theo thứ tự xáo trộn, nên gợi ý và lời giải trích nội dung của phương án, không gọi theo vị trí hay số thứ tự ("khẳng định thứ hai", "ba phát biểu đầu", "phương án 2", "đáp án B").
- Đề yêu cầu làm tròn đến một hàng thì `tolerance` tối đa bằng nửa đơn vị của hàng đó (hàng phần trăm: `0.005`).
- Bài dùng giá trị gần đúng của π phải ghi rõ trong đề: "dùng phím $\\pi$ của máy tính cầm tay" hoặc "lấy $\\pi \\approx 3{,}14$".

`src/lib/core/content-guards.js` kiểm tra ba quy tắc cuối.

## Số lượng tối thiểu

`src/lib/core/content.test.js` kiểm tra mọi bài đã soạn theo `kind` trong curriculum:

| `kind`                  | Tối thiểu                                          |
| ----------------------- | -------------------------------------------------- |
| `theory`                | 2 mục, 2 ví dụ, 5 bài tập và `widget.svelte`       |
| `practice`, `review`    | 8 bài tập; widget không bắt buộc                   |
| `activity`, `chuyen-de` | 1 mục nội dung, 1 mục `project: true` và 3 bài tập |

Lớp 1-5 dùng giao diện cho bé (`kid-lesson-page.svelte`, tự chọn theo lớp): `intro` tối đa 300 ký tự, nút chạm lớn, widget trước chữ, mỗi thẻ một ý và nút "Nghe" đọc to. Nút này cũng đọc bài tập (đề, rồi các lựa chọn theo thứ tự đang hiện), gợi ý đã mở, lời giải và ví dụ. Chỗ trống viết là `...`, có dấu cách phía trước, để được đọc là "chỗ trống"; dấu ba chấm dính vào chữ hoặc đứng sau dấu phẩy, chấm phẩy chỉ là chỗ ngắt; `□` đọc là "ô trống". Bài tập cho bé nên dùng `count`, `choice`, `match` và `order`.

## Widget

- Svelte 5 runes, JavaScript với JSDoc (`checkJs` strict); widget không nhận props. Import qua `#lib/...`.
- Dùng hình dựng sẵn ở `src/lib/core/visuals/` (props mô tả ở đầu mỗi file; xem tất cả ở trang ẩn `/_gallery/`), `segmented-control`, `slider-field`, `ui.js`, `use:draggable` và các engine `src/lib/*-engine/`.
- Mọi điều khiển dùng được bằng con trỏ và bàn phím, có nhãn tiếng Việt cho trình đọc màn hình, vừa màn hình 390 px.
- Chỉ import `#lib/components/tex.svelte` khi widget cần TeX thay đổi theo thao tác; KaTeX nằm ở chunk riêng.
- JS của một bài nên dưới 30 KB gzip; `npm run size-report` báo lỗi khi một chunk của bài vượt 60 KB. Các giới hạn khác của lệnh này ở [kien-truc.md](kien-truc.md#giới-hạn-dung-lượng).
- Logic không tầm thường nằm trong `engine.js` hoặc `*.svelte.js` có test chạy trong Node, không cần DOM.

## Kiểm tra trước khi merge

Chạy từ gốc repo, sau khi soạn xong một chương:

```sh
npx vitest run src/lib/lessons/<môn>/lop-N/<chương>   # test của chương, nhanh
npm run lint && npm run format:check && npm run check
npm test
npm run build && npm run size-report
npm run stubs -- <môn>/lop-N/<chương>                 # phải báo 0 stubs
npm run stubs -- --strict                             # danh sách bài được phép trống phải khớp
git status --short                                    # chỉ đường dẫn trong thư mục chương
```

## Bài Tin học trong sách

335 bài Tin học lớp 3-12 đã có trong chương trình nhưng chưa soạn. `scripts/allowed-stubs.json` liệt kê từng bài đó, và `npm run stubs -- --strict` (chạy trong CI) báo lỗi khi:

1. một bài chưa soạn không có trong danh sách;
2. một bài trong danh sách đã soạn, hoặc không còn trong chương trình;
3. một dòng không bắt đầu bằng `tin-hoc/`.

Vì vậy danh sách chỉ ngắn lại: soạn xong bài nào thì xoá dòng của bài đó trong cùng commit. Không có lệnh nào thêm dòng.

Bài Tin học đầu tiên còn cần ba việc ngoài thư mục chương, làm một lần:

- thêm `src/lib/lessons/tin-hoc/widgets.js`, giống file cùng tên của các môn khác;
- thêm `tin-hoc` vào bảng `loaders` trong `+page.js` của route bài học;
- soạn thuật ngữ cho mọi lớp Tin học, vì môn đã có bài thì lớp nào cũng phải có thuật ngữ.

## Thuật ngữ

Mỗi lớp của một môn có một file `src/lib/glossary/<môn>/lop-<N>.js`, hoặc nhiều phần `lop-<N>.<phần>.js` (Khoa học tự nhiên chia theo Vật lí, Hoá học, Sinh học). Mỗi file `export default` một mảng mục `{ id, term, en, def, lesson, see?, aka? }`; `src/lib/core/glossary.js` mô tả từng trường.

- `lesson` là `<chương>/<bài>` của bài định nghĩa thuật ngữ, cùng môn và cùng lớp.
- `see` dẫn tới mục liên quan: `<id>` trong cùng lớp, `lop-N/<id>` trong cùng môn, hoặc `<môn>/lop-N/<id>`.
- `def` tối đa 240 kí tự, 140 với lớp 1-5. Mỗi file tối đa 60 mục và 16 KB, mỗi môn tối đa 180 KB.

`src/lib/core/glossary.test.js` kiểm tra tất cả.
