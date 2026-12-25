# mtschool

Các môn học tương tác cho học sinh Việt Nam lớp 1-12, theo bộ sách Kết nối tri thức với cuộc sống (KNTT): kéo thả, thử nghiệm, minh hoạ trực quan và bài tập tự chấm.

Trang web: https://bymiti.github.io/mtschool/

| Môn               | Lớp   | Trạng thái                                                  |
| ----------------- | ----- | ----------------------------------------------------------- |
| Toán              | 1-12  | 784 bài                                                     |
| Khoa học tự nhiên | 6-9   | 195 bài                                                     |
| Vật lí            | 10-12 | 116 bài                                                     |
| Hoá học           | 10-12 | 108 bài                                                     |
| Sinh học          | 10-12 | 123 bài                                                     |
| Tin học           | 3-12  | 335 bài trong sách chưa soạn; 186 bài chuyên sâu thuật toán |

Bài chưa soạn hiện dạng "Sắp ra mắt" và không được máy tìm kiếm lập chỉ mục.

## Bắt đầu nhanh

Cần Node 24 trở lên và npm.

```sh
npm ci
npm run dev    # http://localhost:5173/mtschool/
```

| Lệnh                                        | Việc                                                     |
| ------------------------------------------- | -------------------------------------------------------- |
| `npm run lint`, `npm run format:check`      | ESLint, Prettier (`npm run format` để sửa)               |
| `npm run check`                             | kiểm tra kiểu với svelte-check, cảnh báo cũng là lỗi     |
| `npm test`                                  | Vitest                                                   |
| `npm run stubs -- <môn>[/lop-N[/<chương>]]` | đếm bài chưa soạn; `--strict` so với danh sách được phép |
| `npm run build`, `npm run size-report`      | trang tĩnh trong `build/`, rồi kiểm tra dung lượng       |
| `npm run preview`                           | xem `build/`                                             |

## Tài liệu

- [docs/kien-truc.md](docs/kien-truc.md): đường dẫn, thư mục, chương trình, giao diện, giới hạn dung lượng.
- [docs/soan-bai.md](docs/soan-bai.md): soạn một bài học trong sách và mục thuật ngữ.
- [docs/chuyen-sau-thuat-toan.md](docs/chuyen-sau-thuat-toan.md): phần chuyên sâu thuật toán của Tin học.
- [RUNBOOK.md](RUNBOOK.md): xuất bản, quay lại bản cũ, đổi tên miền.

## License

Apache-2.0. Xem `LICENSE`.
