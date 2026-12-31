# Nhật ký Prompt CTCO — Chương 2: Kiến trúc dự án Node.js

- Họ tên: Nguyễn Đăng Phát
- MSSV: 526000162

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

Ảnh Postman của Chương 2 (`postman-get-root.png`, `postman-get-sinh-vien.png`) nằm trong bài nộp Chương 2. Hai request được gửi bằng URL đầy đủ `http://localhost:5000/...` (tương đương `{{baseUrl}}` = `http://localhost:5000`).

## 7. Trả lời 4 câu hỏi bảo vệ

1. **Tầng View được thay bằng gì?** Bằng JSON Response theo khuôn thống nhất `{ success, message, data }`; client (Postman, web, app) tự hiển thị dữ liệu đó.
2. **Vì sao `NodeNext` bắt buộc ghi đuôi `.js`?** Vì dự án là ESM (`"type": "module"`) và Node ESM không tự đoán đuôi file. TypeScript không đổi đường dẫn import khi biên dịch, nên trong `.ts` phải ghi sẵn tên file `.js` sẽ tồn tại trong `dist/` lúc chạy.
3. **Vì sao Service không nhận `req` / `res`?** Service chỉ xử lý nghiệp vụ và dữ liệu, không phụ thuộc HTTP hay Express. Nhờ đó dễ kiểm thử, dùng lại được, và sang Chương 3 chỉ cần thay mảng tạm bằng SQL Server mà không sửa Route / Controller.
4. **`interface ISinhVienDTO` có tự chặn dữ liệu sai từ Postman không?** Không. Interface chỉ tồn tại lúc biên dịch và bị xóa khi ra JavaScript; dữ liệu Postman gửi đến lúc chạy nên phải tự kiểm tra (như hàm `themSinhVien` kiểm đủ 4 trường kiểu `string` và trả 400).

---

# Chương 3 — Kết nối SQL Server & Sequelize ORM

## C3.1 Checkpoint 0

- Tiếp tục đúng project `backend-quan-ly-sinh-vien` của Chương 2 (không `pnpm init` lại). Bản Chương 2 được giữ lại trong file nộp `526000162_NguyenDangPhat_Chuong02.zip`.
- `node -v` = `v26.13.0`, `pnpm -v` = `10.25.0`; `pnpm build` 0 lỗi; GET `/`, `/api/v1/sinh-vien`, `/api/v1/sinh-vien/SV001` chạy đúng trước khi đổi sang Database.
- SQL Server 2022 (instance mặc định) nghe TCP `127.0.0.1,1433`, bật chế độ SQL + Windows Authentication.

## C3.2 Prompt 4 — Liệt kê file cần sửa (chưa viết code)

```text
[Role] Bạn là giảng viên Node.js hướng dẫn sinh viên.
[Context] Project Express + TypeScript (ESM, NodeNext, pnpm) đang có routes / controllers / services / dtos; Service lưu sinh viên bằng mảng RAM.
[Task] Đọc cấu trúc hiện tại, liệt kê file cần thêm / sửa để chuyển sang SQL Server bằng Sequelize 6 + tedious.
[Constraint] Chưa viết code. Giữ URL, DTO, khuôn { success, message, data } và các validation cũ.
[Output] Bảng file: thêm mới / sửa / giữ nguyên, mỗi dòng một câu lý do.
```

Kết quả AI (đã đối chiếu với slide 8): thêm `sql/01..03`, `src/config/database.ts`, `src/models/SinhVien.ts`, `src/scripts/check-db.ts`; sửa `sinhVien.service.ts`, `sinhVien.controller.ts`, `server.ts`; giữ `sinhVien.routes.ts`, `sinhVien.dto.ts`.

## C3.3 Prompt 5 — Script SQL

```text
[Context] SQL Server 2022, database QuanLySinhVienDB.
[Task] Viết sql/01-quan-ly-sinh-vien.sql (tạo DB + dbo.SinhVien) và sql/02-seed.sql (SV001, SV002).
[Constraint] Đúng schema: maSV VARCHAR(5) PK NOT NULL, hoTen NVARCHAR(150), email NVARCHAR(254), maLop NVARCHAR(50), tất cả NOT NULL.
  Không thêm id / timestamps / UNIQUE email. Chạy lặp không lỗi, không DROP, seed không tạo trùng. Chuỗi tiếng Việt dùng N'...'.
[Output] Hai file SQL đầy đủ.
```

Em đã kiểm: chạy mỗi file 2 lần không lỗi, bảng vẫn đúng 2 dòng; tiếng Việt hiển thị đúng trong SSMS; khóa chính tên `PK_SinhVien`.

## C3.4 Prompt 6 — Tài khoản ứng dụng

```text
[Task] Viết sql/03-app-login.sql tạo login sv_app chỉ có SELECT + INSERT trên dbo.SinhVien.
[Constraint] Không ghi mật khẩu thật trong file (dùng biến sqlcmd $(APP_PASSWORD)); chạy lặp được; không cấp db_owner hay quyền DELETE / UPDATE.
[Output] File SQL + câu truy vấn kiểm tra quyền đã cấp.
```

Kết quả kiểm: `sys.database_permissions` chỉ có `INSERT` và `SELECT` trên `SinhVien` cho `sv_app`.

## C3.5 Prompt 7 — Kết nối Database

```text
[Context] Project ESM + NodeNext, đã cài sequelize@6 và tedious bằng pnpm.
[Task] Tạo src/config/database.ts (dialect mssql, đọc .env) và src/scripts/check-db.ts gọi sequelize.authenticate().
[Constraint] Chỉ tạo đúng 2 file kết nối; không Model, không HTTP server, không sync(); không hard-code mật khẩu; lỗi chỉ in message, không in cấu hình; check-db xong phải close().
[Output] Code 2 file + script "check:db" cho package.json.
```

Lỗi em gặp và cách sửa (ghi lại theo đúng yêu cầu vibe coding có kiểm soát):

| Lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| `Login failed for user 'sv_app'` khi chạy `pnpm check:db` | Mật khẩu sinh ngẫu nhiên có ký tự `#`; dotenv coi `#` là bắt đầu chú thích nên cắt mất phần sau | Đặt lại mật khẩu không có `#` (vẫn đủ chữ hoa, chữ thường, số) và ghi chú trong README |

Sau khi sửa: `Kết nối SQL Server thành công: database QuanLySinhVienDB`, `SUSER_SNAME()` = `sv_app` (ảnh `minh-chung/01-check-db.png`).

## C3.6 Prompt 8 — Model + Service + Controller + server.ts

```text
[Context] Bảng dbo.SinhVien đúng 4 cột như trên; ISinhVienDTO giữ nguyên; database.ts đã kết nối được.
[Task] 1) src/models/SinhVien.ts: class SinhVien extends Model, Model.init 4 trường, tableName "SinhVien", schema "dbo", timestamps false, maSV primaryKey (không autoIncrement).
  2) Service chuyển sang async: findAll order maSV ASC; findByPk (null → undefined); themSinhVien validate → create, trùng mã 409.
  3) Controller 3 handler async/await, try/catch → next(error).
  4) server.ts: await sequelize.authenticate() rồi mới app.listen.
[Constraint] Không thêm field ngoài DB; không sync(); không đưa Model vào Controller; giữ URL và khuôn JSON; import nội bộ có đuôi .js.
[Output] Code từng file đã sửa.
```

Điểm em đã review và chỉnh so với code AI đề xuất:

- AI trả thẳng instance Sequelize ra Controller → em thêm hàm `sangDTO()` trong Service để JSON chỉ có 4 trường, không lộ thuộc tính nội bộ của ORM.
- Validation được bổ sung theo slide 17: `maSV` dạng `SV` + 3 chữ số, email đúng định dạng, `hoTen` ≤ 150, `email` ≤ 254, `maLop` ≤ 50 → 400, **không cắt chuỗi**.
- Trùng mã: kiểm `findByPk` trước khi `create` (409), và bắt thêm `UniqueConstraintError` cho trường hợp hai request cùng mã gửi đồng thời (khóa chính chặn bản thứ hai).
- Thêm middleware 404 cho URL không tồn tại; lỗi DB không rõ trả 500 `Lỗi máy chủ`, chỉ ghi log phía server.

## C3.7 Phần mở rộng — Lop 1 - N SinhVien

```text
[Task] Tạo bảng dbo.Lop (maLop PK, tenLop), FK SinhVien.maLop → Lop.maLop, Model Lop và khai báo hasMany / belongsTo.
[Constraint] Không đổi response chính, không thêm CRUD lớp; POST với mã lớp không tồn tại trả 400; sv_app chỉ thêm quyền SELECT trên Lop.
[Output] sql/04-mo-rong-lop.sql, src/models/Lop.ts, src/models/index.ts và đoạn sửa Service.
```

Kết quả: `Lop.hasMany(SinhVien)` / `SinhVien.belongsTo(Lop)` trong `src/models/index.ts`; POST `maLop = 99XX999` → 400 `Mã lớp 99XX999 không tồn tại`; bắt thêm `ForeignKeyConstraintError` → 400.

## C3.8 Kết quả kiểm thử thực tế

| Ca | Kết quả |
|---|---|
| `pnpm check:db` | Kết nối được `QuanLySinhVienDB` bằng `sv_app` |
| GET `/`, danh sách, SV001 | 200, đúng 4 trường, khớp `SELECT` trong SSMS |
| POST SV003 | 201 → SSMS thấy SV003 |
| Restart Node.js → GET SV003 | 200, dữ liệu vẫn còn (cả `pnpm dev` và `pnpm start`) |
| POST SV003 lần 2 | 409, danh sách chỉ có một SV003 |
| Thiếu / rỗng `hoTen`, `maLop`; `maSV` sai; email sai; vượt độ dài; JSON hỏng; mã lớp không tồn tại | 400 |
| GET SV999, URL `/khong-co` | 404 |
| Sau các ca lỗi | Không có SV004..SV010 trong Database |

Collection `postman/Quan-ly-sinh-vien.postman_collection.json` có test cho từng request; chạy bằng newman: 18 request, 37 assertion, 0 lỗi (gồm cả thư mục Persistence sau khi restart).

## C3.9 Trả lời câu hỏi cuối chương

1. **DTO khác Model thế nào?** DTO (`ISinhVienDTO`) là khuôn dữ liệu trao đổi qua API, chỉ tồn tại lúc biên dịch. Model (`SinhVien`) là class Sequelize ánh xạ bảng `dbo.SinhVien` (tên bảng, schema, kiểu cột, khóa chính) và có các hàm truy vấn `findAll`, `findByPk`, `create`. Service nhận Model từ DB rồi đổi sang DTO trước khi trả ra.
2. **Vì sao phải `await`?** Đọc / ghi Database là I/O bất đồng bộ nên Model trả về Promise. Không `await` thì Controller gửi Promise rỗng hoặc trả response trước khi có dữ liệu, và lỗi DB không vào được `catch` → `next(error)`.
3. **PK chống trùng ra sao?** `maSV` là khóa chính `PK_SinhVien` nên SQL Server từ chối mọi bản ghi trùng mã. Service kiểm `findByPk` trước để trả 409 rõ ràng; nếu hai request đến cùng lúc, khóa chính vẫn chặn bản thứ hai và lỗi `UniqueConstraintError` được đổi thành 409.
4. **Vì sao POST và GET phải cùng nguồn?** Nếu POST ghi vào mảng RAM mà GET đọc từ DB (hoặc ngược lại) thì dữ liệu vừa thêm sẽ không thấy được, và restart làm mất dữ liệu. Cả hai cùng đi qua Model → SQL Server nên dữ liệu nhất quán và còn nguyên sau khi restart.
5. **Dữ liệu lưu ở đâu?** Trong SQL Server. Sequelize chỉ là lớp ánh xạ trong code, tedious là driver giao tiếp; ORM không thay thế Database và không làm SQL "biến mất" (Sequelize vẫn sinh câu `SELECT ... FROM [dbo].[SinhVien]`).

---

# Chương 4 — RESTful API CRUD, kiểm thử bằng Postman và tài liệu Swagger

## C4.1 Chuẩn bị

- Tiếp tục đúng project chương 3 (bảng `dbo.SinhVien` và Model `SinhVien` giữ nguyên).
- `pnpm build` + `pnpm check:db` chạy đúng trước khi sửa.
- `sv_app` chương 3 chỉ có `SELECT, INSERT` → thêm `sql/05-cap-quyen-sua-xoa.sql` cấp `UPDATE, DELETE` trên `dbo.SinhVien` (vẫn không cấp quyền nào trên toàn database).
- Cài `swagger-jsdoc`, `swagger-ui-express` và `@types/swagger-jsdoc`, `@types/swagger-ui-express` bằng pnpm.

## C4.2 Prompt 9 — API sửa sinh viên (PUT)

```text
[Role] Bạn là giảng viên Node.js hướng dẫn sinh viên.
[Context] Project Express + TypeScript (ESM, NodeNext) đã có Route → Controller → Service → Model SinhVien (Sequelize, SQL Server), AppError(statusCode, message) và errorHandler.
[Task] Thêm API PUT /api/v1/sinh-vien/:maSV để sửa sinh viên.
[Constraint] Viết theo Route, Controller, Service. Service: kiểm tra đủ hoTen, email, maLop (thiếu → 400) rồi mới tìm sinh viên (không có → 404), có thì mới sửa.
  Chỉ cho sửa hoTen, email, maLop; mã lấy từ req.params.maSV. Không dùng any. Import nội bộ có đuôi .js. Giữ khuôn { success, message, data }.
[Output] Code thêm vào sinhVien.service.ts, sinhVien.controller.ts, sinhVien.routes.ts.
```

Prompt trên đã dặn sẵn ba điều ở slide 29. Em dùng đoạn code "đừng chép" trong slide để đối chiếu với code AI trả về:

```ts
export const updateSV = async (req, res) => {
  await SinhVien.update(req.body, { where: { maSV: req.params.maSV } });
  res.json({ message: 'Cập nhật thành công' });
};
```

| Chỗ sai | Hậu quả | Bản em dùng |
|---|---|---|
| Không tìm trước | PUT SV999 vẫn báo thành công (update 0 dòng) | `findByPk` trước, không có → `AppError(404, 'Không tìm thấy sinh viên')` |
| Nhận nguyên `req.body` | Người gọi đổi được cả `maSV` (khóa chính) | Hàm kiểm tra chỉ lấy `hoTen`, `email`, `maLop`; `maSV` lấy từ đường dẫn |
| Bỏ qua Service, không `next(error)` | Controller sửa thẳng database, lỗi DB không về errorHandler | Route → `capNhatSinhVien` → `suaSinhVienTheoMa` → Model; controller có `try/catch → next(error)` |

Em còn chỉnh thêm so với code mẫu ở slide 11:

- Tách hàm `kiemTraDuLieu(duLieu, cacTruong)` dùng chung cho POST (4 trường) và PUT (3 trường), nên PUT cũng chặn email sai định dạng, chuỗi quá độ dài cột, chuỗi chỉ có khoảng trắng. Vì vậy ví dụ "sửa SV003 với email `abc`" ở slide 32 đã bị từ chối 400 ngay từ chương này.
- Mã lớp phải tồn tại trong bảng `Lop` (phần mở rộng chương 3) → 400; bắt thêm `ForeignKeyConstraintError`.
- Kiểm tra lại bằng tay: gửi `{"maSV":"SV002", ...}` lên `PUT /SV001` → SV001 vẫn giữ mã SV001.

## C4.3 Prompt 10 — API xóa sinh viên (DELETE)

```text
[Context] Đã có PUT theo đúng 3 tầng.
[Task] Thêm DELETE /api/v1/sinh-vien/:maSV.
[Constraint] Service tìm trước bằng findByPk, không có → 404, có thì sv.destroy(). Controller không đọc req.body, trả 200 { success: true, message: "Đã xóa", data: null }.
[Output] Code thêm vào service, controller, routes.
```

Kết quả: xóa SV003 → 200, gọi lại → 404 và bảng vẫn chỉ còn SV001, SV002 (xóa một lần hay nhiều lần, bảng như nhau).

## C4.4 Prompt 11 — Trang Swagger

```text
[Context] Project có 5 API sinh viên trong src/routes/sinhVien.routes.ts.
[Task] Cấu hình swagger-jsdoc + swagger-ui-express tại /api-docs và viết ghi chú @swagger cho cả 5 API.
[Constraint] apis: ["./src/routes/*.ts"]; đường dẫn trong ghi chú dùng {maSV}, không dùng :maSV; thụt lề YAML đúng; mô tả đủ mã 200/201/400/404/409 đúng như code đang trả; không đổi logic API.
[Output] src/config/swagger.ts, đoạn sửa server.ts và ghi chú cho từng route.
```

Em đã kiểm:

- Spec sinh ra có đúng 5 thao tác: `/api/v1/sinh-vien` (get, post) và `/api/v1/sinh-vien/{maSV}` (get, put, delete).
- Dùng `components` (tham số `MaSV`, schema `SinhVien`, `SinhVienCapNhat`, `PhanHoiLoi`) để không lặp ghi chú ở mỗi route.
- Helmet (CSP) không chặn trang vì `swagger-ui-express` nạp script bằng file riêng.
- Sửa một chỗ AI viết chưa đúng: ví dụ chung của `PhanHoiLoi` là "Không tìm thấy sinh viên" nên ca 400 của PUT cũng hiện câu này → đổi thành ví dụ trung tính.
- Bấm Try it out → Execute PUT SV003 ngay trên trang → 200 (ảnh `minh-chung/chuong-4/05-swagger-try-it-out-put-200.png`).

## C4.5 Kết quả 12 ca kiểm thử ở phụ lục (con số thật nhận được)

Chạy theo thứ tự 1 → 12 bằng collection `postman/Quan-ly-sinh-vien-chuong-4.postman_collection.json` (newman, log ở `minh-chung/chuong-4/09-newman-12-ca.txt`), điều kiện ban đầu bảng chỉ có SV001, SV002:

| # | Gọi | Phải nhận | Nhận thật | Ghi chú |
|---|---|---|---|---|
| 1 | GET danh sách | 200 | 200 | SV001, SV002 |
| 2 | POST SV003, đủ 4 trường | 201 | 201 | thêm với tên nhập sai "Ngọc Mây" |
| 3 | POST SV003 lần nữa | 409 | 409 | "Mã sinh viên SV003 đã tồn tại" |
| 4 | POST thiếu hoTen | 400 | 400 | "hoTen là bắt buộc" |
| 5 | GET SV003 | 200 | 200 | hoTen = "Ngọc Mây" |
| 6 | PUT SV003, đủ 3 trường | 200 | 200 | "Đã cập nhật", hoTen = "Ngọc Mai" |
| 7 | PUT SV003, thiếu email | 400 | 400 | "email là bắt buộc" |
| — | GET SV003 sau ca 7 | 200 | 200 | dữ liệu còn nguyên "Ngọc Mai", ca 7 không ghi đè |
| 8 | PUT SV999, đủ 3 trường | 404 | 404 | "Không tìm thấy sinh viên" |
| 9 | GET SV999 | 404 | 404 | |
| 10 | DELETE SV003 | 200 | 200 | "Đã xóa", `data: null` |
| 11 | GET SV003 | 404 | 404 | |
| 12 | DELETE SV003 lần nữa | 404 | 404 | bảng vẫn SV001, SV002 |

Tổng: 14 request, 31 kiểm tra, **0 lỗi**. Các ca PUT 200 / 400 / 404, DELETE 200 / 404 và GET sau khi xóa cũng được chụp lại bằng Postman trong `minh-chung/chuong-4/`.

Ngoài 12 ca: PUT email `abc` → 400 "email không đúng định dạng"; PUT mã lớp `99XX999` → 400 "Mã lớp 99XX999 không tồn tại".

## C4.6 Trả lời bốn câu cuối chương

1. **Gọi PUT đổi email của SV002, trong code SV002 và email mới lấy từ đâu?** `SV002` nằm trên đường dẫn `/api/v1/sinh-vien/SV002`, Express đưa vào `req.params.maSV` (route khai báo `/:maSV`). Email mới nằm trong body JSON, đọc từ `req.body` (nhờ `express.json()`). Controller chuyển cả hai cho `suaSinhVienTheoMa(maSV, duLieuMoi)`.
2. **Sửa SV999 không có trong bảng thì server trả số mấy, vì sao?** Trả **404**. Service gửi đủ dữ liệu nên qua bước kiểm tra 400, rồi `SinhVien.findByPk('SV999')` trả `null` → ném `AppError(404, 'Không tìm thấy sinh viên')`, errorHandler đổi thành 404. Nếu không tìm trước mà gọi thẳng `update` thì sẽ báo thành công sai sự thật.
3. **Xóa SV003 hai lần, lần sau nhận 404, code có sai không?** Không sai. Sau lần đầu SV003 không còn trong bảng nên "không tìm thấy" là nói thật. Gọi xóa một hay nhiều lần thì bảng vẫn như nhau (SV001, SV002).
4. **Swagger ghi bắt buộc có email, gửi thiếu email server có tự từ chối không?** Swagger tự nó **không** chặn được gì, nó chỉ là tài liệu (người gọi bằng Postman hay code khác vẫn gửi thiếu được). Server từ chối 400 là nhờ code trong Service (`kiemTraDuLieu` kiểm tra `email`). Vì vậy sửa code thì phải sửa luôn ghi chú Swagger phía trên để hai bên nói giống nhau.

## C4.7 Phần chưa làm

- Bài tập "Làm sửa và xóa cho một bảng của đồ án nhóm": cần bảng của đồ án nhóm, không nằm trong project này nên chưa làm ở đây.
