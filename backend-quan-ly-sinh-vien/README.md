# backend-quan-ly-sinh-vien — Chương 4: RESTful API CRUD, Postman và Swagger

API Quản lý sinh viên (Express + TypeScript + Sequelize 6 + SQL Server) đủ bốn việc CRUD: xem, thêm, **sửa (PUT)**, **xóa (DELETE)**, kèm trang tài liệu Swagger.

- Họ tên: Nguyễn Đăng Phát — MSSV: 526000162

## 1. Chuẩn bị SQL Server

- SQL Server (Database Engine) đang chạy, bật TCP/IP cổng `1433`, bật chế độ đăng nhập *SQL Server and Windows Authentication*.
- Chạy các script trong `sql/` **theo thứ tự** bằng tài khoản quản trị (SSMS hoặc `sqlcmd -E`). Tất cả chạy lặp được, không DROP dữ liệu.

| Thứ tự | File | Nội dung |
|---|---|---|
| 1 | `sql/01-quan-ly-sinh-vien.sql` | Tạo database `QuanLySinhVienDB` và bảng `dbo.SinhVien` (PK `maSV`) |
| 2 | `sql/02-seed.sql` | Thêm SV001, SV002 (không thêm trùng khi chạy lại) |
| 3 | `sql/03-app-login.sql` | Tạo login `sv_app`, cấp `SELECT, INSERT` trên `dbo.SinhVien` |
| 4 | `sql/04-mo-rong-lop.sql` | *(Mở rộng chương 3)* bảng `dbo.Lop`, khóa ngoại `SinhVien.maLop → Lop.maLop`, cấp `SELECT` trên `Lop` |
| 5 | `sql/05-cap-quyen-sua-xoa.sql` | **Chương 4:** cấp thêm `UPDATE, DELETE` trên `dbo.SinhVien` cho API sửa / xóa |

```bash
sqlcmd -S localhost -E -i sql/01-quan-ly-sinh-vien.sql
sqlcmd -S localhost -E -i sql/02-seed.sql
sqlcmd -S localhost -E -i sql/03-app-login.sql -v APP_PASSWORD="<mat-khau-cua-ban>"
sqlcmd -S localhost -E -i sql/04-mo-rong-lop.sql
sqlcmd -S localhost -E -i sql/05-cap-quyen-sua-xoa.sql
```

Mật khẩu của `sv_app` không nằm trong script; trong SSMS bật *Query → SQLCMD Mode* và dùng dòng `:setvar APP_PASSWORD "..."`.
Ứng dụng **không dùng `sa`**.

## 2. Cấu hình

```bash
cp .env.example .env   # rồi điền DB_PASSWORD đúng mật khẩu của sv_app
```

Mật khẩu chỉ nằm trong `.env` (đã có trong `.gitignore`). Tránh ký tự `#` trong mật khẩu vì dotenv hiểu `#` là chú thích.

## 3. Lệnh chạy

```bash
pnpm install
pnpm build       # biên dịch TypeScript → dist/
pnpm check:db    # chỉ kiểm tra kết nối DB (authenticate), không mở HTTP server
pnpm dev         # chạy dev (tsx watch)
pnpm start       # chạy bản build
```

Server kết nối SQL Server xong mới `listen` cổng `PORT` (mặc định 5000); không `sync()` và không seed khi khởi động.

## 4. API (đủ 5 API sinh viên)

| Việc | Lời gọi | Xong thì | Trục trặc |
|---|---|---|---|
| Xem danh sách | `GET /api/v1/sinh-vien` | 200 | |
| Xem một người | `GET /api/v1/sinh-vien/:maSV` | 200 | 404 |
| Thêm | `POST /api/v1/sinh-vien` | 201 | 400, 409 |
| **Sửa** (chương 4) | `PUT /api/v1/sinh-vien/:maSV` | 200 | 400, 404 |
| **Xóa** (chương 4) | `DELETE /api/v1/sinh-vien/:maSV` | 200 | 404 |

- **PUT** bắt buộc gửi đủ `hoTen`, `email`, `maLop` (cùng quy tắc kiểm tra như POST: định dạng email, độ dài, mã lớp phải tồn tại). Chỉ 3 trường này được sửa; `maSV` lấy từ đường dẫn nên không đổi được khóa chính dù body có gửi `maSV`.
- Thứ tự kiểm tra của PUT: thiếu / sai dữ liệu → 400, không có sinh viên → 404, có thì mới sửa → 200.
- **DELETE** tìm trước, không có → 404; xóa xong trả `{ success: true, message: "Đã xóa", data: null }`. Xóa lần hai trả 404 (bảng vẫn như cũ).
- Mọi phản hồi theo khuôn `{ success, message, data }`; lỗi DB không rõ trả 500 mà không lộ câu SQL hay cấu hình.

## 5. Trang Swagger

Mở **http://localhost:5000/api-docs** khi server đang chạy.

- `src/config/swagger.ts`: `swagger-jsdoc` đọc các ghi chú `@swagger` trong `./src/routes/*.ts` (đường dẫn tính từ thư mục gốc dự án, nên chạy `pnpm dev` / `pnpm start` tại thư mục này).
- `src/routes/sinhVien.routes.ts`: mỗi route có ghi chú `@swagger` ngay phía trên (tham số `{maSV}`, body mẫu, các mã phản hồi).
- `src/server.ts`: `app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))`, đặt trước route API và trước middleware 404.

Swagger chỉ mô tả; việc từ chối dữ liệu sai vẫn do code trong Service làm.

## 6. Kiểm thử bằng Postman

Import `postman/Local-5000.postman_environment.json` và chọn environment **Local 5000**.

**Chương 4 — 12 ca phụ lục:** `postman/Quan-ly-sinh-vien-chuong-4.postman_collection.json`

- Điều kiện: bảng `dbo.SinhVien` chỉ có SV001, SV002. Chạy theo thứ tự 1 → 12 (có thêm bước "Sau ca 7" kiểm tra dữ liệu còn nguyên và bước cuối kiểm tra bảng trở về SV001, SV002).
- Collection tự dọn: sau ca 10 SV003 đã bị xóa, nên chạy lại được ngay.
- Chạy bằng dòng lệnh: `npx newman run postman/Quan-ly-sinh-vien-chuong-4.postman_collection.json -e postman/Local-5000.postman_environment.json`

**Chương 3:** `postman/Quan-ly-sinh-vien.postman_collection.json` (GET / POST / persistence / validation).

## 7. Minh chứng

### Chương 4 (`minh-chung/chuong-4/`)

| File | Nội dung |
|---|---|
| `01-swagger-du-5-api.png` | Trang `/api-docs` hiện đủ 5 API: GET, POST, GET, PUT, DELETE |
| `02-postman-put-sv003-200-sua-ngoc-mai.png` | PUT SV003 đủ 3 trường → 200, "Ngọc Mây" đã thành "Ngọc Mai" |
| `03-postman-put-sv003-thieu-email-400.png` | PUT SV003 bỏ email → 400 "email là bắt buộc" |
| `04-postman-put-sv999-404.png` | PUT SV999 đủ 3 trường → 404 |
| `05-swagger-try-it-out-put-200.png` | Bấm Try it out → Execute PUT SV003 ngay trên Swagger → 200 |
| `06-postman-delete-sv003-200.png` | DELETE SV003 → 200 "Đã xóa" |
| `07-postman-delete-sv003-lan-2-404.png` | DELETE SV003 lần nữa → 404 |
| `08-postman-get-sv003-sau-xoa-404.png` | GET SV003 sau khi xóa → 404 |
| `09-newman-12-ca.txt` | Kết quả chạy đủ 12 ca phụ lục bằng newman: 14 request, 31 kiểm tra, 0 lỗi |

### Chương 3 (`minh-chung/`)

| Ảnh | Nội dung |
|---|---|
| `01-check-db.png` | `pnpm build` + `pnpm check:db` kết nối `QuanLySinhVienDB` bằng `sv_app` |
| `02-ssms-select-sau-post.png` | SELECT trong SSMS thấy SV001, SV002 và SV003 vừa POST |
| `03-postman-post-201.png` | POST SV003 → 201 Created |
| `04-postman-get-sv003-sau-restart.png` | Restart Node.js rồi GET SV003 → 200, dữ liệu vẫn còn |
| `05-postman-post-trung-409.png` | POST lại SV003 → 409 Conflict |
| `06-postman-post-sai-400.png` | POST dữ liệu sai → 400 Bad Request |
