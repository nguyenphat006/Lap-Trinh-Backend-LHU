# backend-quan-ly-sinh-vien — Chương 3: SQL Server + Sequelize ORM

API Quản lý sinh viên (Express + TypeScript + Sequelize 6) đọc / ghi dữ liệu thật trong SQL Server.

- Họ tên: Nguyễn Đăng Phát — MSSV: 5266000162

## 1. Chuẩn bị SQL Server

- SQL Server (Database Engine) đang chạy, bật TCP/IP cổng `1433`, bật chế độ đăng nhập *SQL Server and Windows Authentication*.
- Chạy các script trong `sql/` **theo thứ tự** bằng tài khoản quản trị (SSMS hoặc `sqlcmd -E`). Tất cả chạy lặp được, không DROP dữ liệu.

| Thứ tự | File | Nội dung |
|---|---|---|
| 1 | `sql/01-quan-ly-sinh-vien.sql` | Tạo database `QuanLySinhVienDB` và bảng `dbo.SinhVien` (PK `maSV`) |
| 2 | `sql/02-seed.sql` | Thêm SV001, SV002 (không thêm trùng khi chạy lại) |
| 3 | `sql/03-app-login.sql` | Tạo login `sv_app`, chỉ cấp `SELECT, INSERT` trên `dbo.SinhVien` |
| 4 | `sql/04-mo-rong-lop.sql` | *(Mở rộng)* bảng `dbo.Lop`, khóa ngoại `SinhVien.maLop → Lop.maLop`, cấp `SELECT` trên `Lop` |

```bash
sqlcmd -S localhost -E -i sql/01-quan-ly-sinh-vien.sql
sqlcmd -S localhost -E -i sql/02-seed.sql
sqlcmd -S localhost -E -i sql/03-app-login.sql -v APP_PASSWORD="<mat-khau-cua-ban>"
sqlcmd -S localhost -E -i sql/04-mo-rong-lop.sql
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

## 4. API

| Method | URL | Kết quả |
|---|---|---|
| GET | `/` | 200 — server hoạt động |
| GET | `/api/v1/sinh-vien` | 200 — danh sách, sắp theo `maSV` |
| GET | `/api/v1/sinh-vien/:maSV` | 200 / 404 |
| POST | `/api/v1/sinh-vien` | 201 / 400 (dữ liệu sai, mã lớp không tồn tại, JSON hỏng) / 409 (trùng `maSV`) |

Mọi phản hồi theo khuôn `{ success, message, data }`; lỗi DB không rõ trả 500 mà không lộ câu SQL hay cấu hình.

## 5. Kiểm thử bằng Postman

Import `postman/Quan-ly-sinh-vien.postman_collection.json` và `postman/Local-5000.postman_environment.json`, chọn environment **Local 5000**.

Điều kiện: bảng `dbo.SinhVien` chỉ có SV001, SV002 (chưa có SV003). Chạy theo thứ tự:

1. `1. GET` → `2. POST` (POST SV003 = 201, gửi lại = 409, danh sách chỉ một SV003).
2. Dừng Node.js (Ctrl+C) → `pnpm dev` / `pnpm start` lại → chạy `3. Persistence` (SV003 vẫn còn).
3. `4. Validation` (các ca 400 / 404 và kiểm tra không có bản ghi lỗi nào được lưu).

Chạy lại từ đầu: xóa SV003 bằng tài khoản quản trị (`sv_app` không có quyền DELETE):
`DELETE FROM QuanLySinhVienDB.dbo.SinhVien WHERE maSV = 'SV003';`

## 6. Minh chứng (`minh-chung/`)

| Ảnh | Nội dung |
|---|---|
| `01-check-db.png` | `pnpm build` + `pnpm check:db` kết nối `QuanLySinhVienDB` bằng `sv_app` |
| `02-ssms-select-sau-post.png` | SELECT trong SSMS thấy SV001, SV002 và SV003 vừa POST |
| `03-postman-post-201.png` | POST SV003 → 201 Created |
| `04-postman-get-sv003-sau-restart.png` | Restart Node.js rồi GET SV003 → 200, dữ liệu vẫn còn |
| `05-postman-post-trung-409.png` | POST lại SV003 → 409 Conflict |
| `06-postman-post-sai-400.png` | POST dữ liệu sai → 400 Bad Request |
