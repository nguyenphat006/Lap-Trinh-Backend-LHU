# Nhật ký Prompt CTCO — Chương 2: Kiến trúc dự án Node.js

- Họ tên: Nguyễn Đăng Phát
- MSSV: 5266000162

## 1. Môi trường

| Lệnh | Kết quả |
|---|---|
| `node -v` | `v26.13.0` |
| `pnpm -v` | `10.25.0` |

Thư viện đã cài: `express 5.3.0`, `cors 2.8.6`, `dotenv 18.0.10`, `helmet 9.0.0`; dev: `typescript 7.0.2`, `tsx 4.23.16`, `@types/node`, `@types/express`, `@types/cors`.

## 2. Prompt 1 — Sinh khuôn dữ liệu `ISinhVienDTO`

```text
[Context] Dự án Express + TypeScript (NodeNext) quản lý sinh viên, chưa kết nối SQL Server.
[Task] Tạo file src/dtos/sinhVien.dto.ts khai báo dữ liệu một sinh viên.
[Constraint] Export interface ISinhVienDTO gồm maSV, hoTen, email, maLop kiểu string; không dùng any.
[Output] Trả code đầy đủ của file kèm chú thích tiếng Việt ngắn gọn.
```

Câu trả lời của AI (đã đưa vào `src/dtos/sinhVien.dto.ts`):

```ts
// Khuôn dữ liệu sinh viên dùng chung giữa Service, Controller và Route
export interface ISinhVienDTO {
  maSV: string; // Mã sinh viên, vd: "SV001"
  hoTen: string; // Họ và tên
  email: string; // Email liên hệ
  maLop: string; // Mã lớp học, vd: "25CT114"
}
```

Em đã kiểm: đủ 4 trường, tất cả kiểu `string`, không có `any`, có `export` để Service và Controller import được. `pnpm build` chạy 0 lỗi.

## 3. Prompt 2 — Giải thích đường đi Request

```text
[Context] Em vừa chạy xong GET /api/v1/sinh-vien qua server.ts, sinhVien.routes.ts, controller và service.
[Task] Mô tả từng bước Request đi từ Postman đến lúc nhận JSON, và giải thích vì sao Service không nhận biến res.
[Constraint] Ngắn gọn tối đa 5 dòng, chỉ dùng đúng tên file em vừa tạo.
[Output] Sơ đồ chữ 1 chiều và 2 câu giải thích dễ hiểu cho người mới.
```

Câu trả lời của AI:

```text
Postman ─GET /api/v1/sinh-vien─► server.ts ─► sinhVien.routes.ts ─► sinhVien.controller.ts ─► sinhVien.service.ts ─► mảng tạm
Postman ◄──── 200 { success, message, data } ──── sinhVien.controller.ts ◄──── trả về ISinhVienDTO[] ────┘
```

`server.ts` thấy đường dẫn bắt đầu bằng `/api/v1/sinh-vien` nên chuyển cho `sinhVien.routes.ts`; route `GET /` gọi `getDanhSachSinhVien` trong controller, controller gọi `layDanhSachSinhVien()` của service rồi gói kết quả thành JSON gửi về Postman. Service không nhận `res` vì nó chỉ lo dữ liệu và nghiệp vụ, trả về mảng thuần; nhờ vậy có thể tái sử dụng và sang Chương 3 thay mảng tạm bằng SQL Server mà không đụng tới HTTP, Route hay Controller.

Em đã kiểm bằng cách đọc lại 4 file: đúng thứ tự gọi như sơ đồ, và `sinhVien.service.ts` không import `express`, không có `req` / `res`.

## 4. Prompt 3 — Phần B: bổ sung `GET /:maSV` và `POST /`

```text
[Context] Dự án Express + TypeScript (NodeNext) đã có ISinhVienDTO và GET /api/v1/sinh-vien chạy ổn.
[Task] Bổ sung GET /:maSV (200/404) và POST / (201/400/409) kèm AppError.ts và error.middleware.ts.
[Constraint] Mọi import nội bộ có đuôi .js; không dùng any; Service không dùng req/res; giữ nguyên API cũ.
[Output] Mã nguồn từng file sửa và 3 JSON body mẫu để thử Postman (201, 400, 409).
```

Tóm tắt câu trả lời của AI (mã đầy đủ nằm trong `src/`):

- `src/utils/AppError.ts`: lớp `AppError extends Error` có thêm `statusCode`.
- `src/services/sinhVien.service.ts`: thêm `timSinhVienTheoMa(maSV)` (không thấy → `throw new AppError(404, 'Không tìm thấy sinh viên')`) và `themSinhVien(duLieu: unknown)` (thiếu / rỗng trường → 400, trùng `maSV` → 409, hợp lệ → thêm vào mảng).
- `src/controllers/sinhVien.controller.ts`: thêm `getSinhVienTheoMa` (200) và `postSinhVien` (201).
- `src/routes/sinhVien.routes.ts`: thêm `router.get('/:maSV', ...)` và `router.post('/', ...)`.
- `src/middlewares/error.middleware.ts`: bắt `AppError` → trả `{ success: false, message, data: null }` đúng mã; body JSON sai cú pháp → 400; lỗi khác → 500.
- `src/server.ts`: thêm `app.use(errorHandler)` ở cuối, sau khi gắn route.

Ba body mẫu AI đưa ra:

```json
// 201 — hợp lệ
{ "maSV": "SV003", "hoTen": "Lê Văn Cường", "email": "cuonglv@example.com", "maLop": "25CT114" }
// 400 — thiếu email, maLop
{ "maSV": "SV004", "hoTen": "Phạm An" }
// 409 — trùng mã SV001
{ "maSV": "SV001", "hoTen": "Minh Nhật", "email": "minhnhat@example.com", "maLop": "25CT114" }
```

Điểm em đã kiểm và sửa so với đề xuất ban đầu: `req.body` trong Express có kiểu `any`, nên em ép về `unknown` trước khi đưa vào service (`themSinhVien(req.body as unknown)`) để giữ đúng ràng buộc "không dùng any" và bắt buộc service tự kiểm tra từng trường.

## 5. Góc bắt lỗi code AI (đoạn code sai trong đề)

| Lỗi | Vì sao sai | Cách sửa trong dự án |
|---|---|---|
| 1. `from '../services/sinhVien.service'` | Với `NodeNext`, Node chạy ESM nên phải ghi đường dẫn đầy đủ của file sau khi biên dịch; thiếu `.js` sẽ báo `ERR_MODULE_NOT_FOUND`. | `from '../services/sinhVien.service.js'` |
| 2. `(req: any, res: any)` | `any` tắt kiểm tra kiểu, đi ngược `strict: true`; gõ sai tên thuộc tính cũng không bị báo. | `(req: Request, res: Response): void` |
| 3. `res.json([...])` ngay trong route | Route vừa định tuyến vừa xử lý và tự bịa dữ liệu, phá vỡ phân lớp Routes → Controllers → Services; JSON cũng không theo khuôn `{ success, message, data }`. | Route chỉ gọi `getDanhSachSinhVien`; controller gọi service và trả đúng khuôn. |

## 6. Bảng tự kiểm (kết quả thực tế)

| Mã | Thao tác | Kết quả thực tế | Đạt |
|---|---|---|---|
| T01 | `pnpm build` | Kết thúc 0 lỗi, tạo `dist/` (server, controllers, dtos, middlewares, routes, services, utils) | ☑ |
| T02 | `pnpm dev` | In `API running at http://localhost:5000` | ☑ |
| T03 | `GET {{baseUrl}}/` | `200`, `{"success":true,"message":"API Quản lý sinh viên đang hoạt động","data":{"status":"ok"}}` | ☑ |
| T04 | `GET {{baseUrl}}/api/v1/sinh-vien` | `200`, `data` là mảng 2 sinh viên mẫu SV001, SV002 | ☑ |
| T05 | Đọc `src/services/sinhVien.service.ts` | Không import `express`, không có `req` / `res` | ☑ |
| T06 | Mở `nhat-ky-prompt.md` | Có Prompt 1, Prompt 2 (và Prompt 3) cùng câu trả lời đã kiểm | ☑ |
| T07 | `GET .../sinh-vien/SV999` | `404`, `{"success":false,"message":"Không tìm thấy sinh viên","data":null}` | ☑ |
| T08 | `POST .../sinh-vien` hợp lệ / trùng | Hợp lệ SV003 → `201`; trùng SV001 → `409` "Mã sinh viên SV001 đã tồn tại"; thiếu trường → `400` "Thiếu hoặc sai trường: email, maLop" | ☑ |

Ảnh Postman: `minh-chung/postman-get-root.png` (GET /) và `minh-chung/postman-get-sinh-vien.png` (GET /api/v1/sinh-vien). Hai request được gửi bằng URL đầy đủ `http://localhost:5000/...` (tương đương `{{baseUrl}}` = `http://localhost:5000`).

## 7. Trả lời 4 câu hỏi bảo vệ

1. **Tầng View được thay bằng gì?** Bằng JSON Response theo khuôn thống nhất `{ success, message, data }`; client (Postman, web, app) tự hiển thị dữ liệu đó.
2. **Vì sao `NodeNext` bắt buộc ghi đuôi `.js`?** Vì dự án là ESM (`"type": "module"`) và Node ESM không tự đoán đuôi file. TypeScript không đổi đường dẫn import khi biên dịch, nên trong `.ts` phải ghi sẵn tên file `.js` sẽ tồn tại trong `dist/` lúc chạy.
3. **Vì sao Service không nhận `req` / `res`?** Service chỉ xử lý nghiệp vụ và dữ liệu, không phụ thuộc HTTP hay Express. Nhờ đó dễ kiểm thử, dùng lại được, và sang Chương 3 chỉ cần thay mảng tạm bằng SQL Server mà không sửa Route / Controller.
4. **`interface ISinhVienDTO` có tự chặn dữ liệu sai từ Postman không?** Không. Interface chỉ tồn tại lúc biên dịch và bị xóa khi ra JavaScript; dữ liệu Postman gửi đến lúc chạy nên phải tự kiểm tra (như hàm `themSinhVien` kiểm đủ 4 trường kiểu `string` và trả 400).
