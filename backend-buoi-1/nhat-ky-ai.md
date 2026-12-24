# Nhật ký bài làm — Buổi 01: Tổng quan Backend và Prompt CTCO

- Họ tên: Nguyễn Đăng Phát
- MSSV: 5266000162

## 1. Phiên bản công cụ

| Lệnh | Kết quả |
|---|---|
| `node -v` | `v26.13.0` |
| `npm -v` | `11.20.0` |

## 2. Bước 1 — Tự viết và chạy

- `node hello.js` → terminal in `Hello Node.js`.
- `npm init -y` và `npm pkg set "scripts.start=node server.js"` → trong `package.json`:
  - `name`: `backend-buoi-1`
  - `version`: `1.0.0`
  - `scripts.start`: `node server.js`
- Chạy `npm start` với `server.js` tự viết (trả văn bản):
  - `http://localhost:3000/` → `Hello Backend` (ảnh: `minh-chung/buoc1-hello-backend.png`)
  - `http://localhost:3000/khong-co` → cũng là `Hello Backend`

## 3. Bước 2 — Hai câu dự đoán (viết trước khi hỏi AI)

1. Nếu mở `http://localhost:3000/` thì máy chủ trả mã HTTP **200** và JSON `{"message":"Hello Backend"}`.
2. Nếu mở `http://localhost:3000/khong-co` thì máy chủ trả mã HTTP **404** và JSON `{"message":"Không tìm thấy đường dẫn"}`.

## 4. Prompt 1 — Nâng cấp server.js (đã gửi)

```text
[Context] Tôi đã tự viết server.js bằng node:http và chạy được lời chào dạng văn bản bằng npm start. Mã hiện tại ở cuối prompt.
[Task] Sửa máy chủ để GET / trả HTTP 200 và JSON {"message":"Hello Backend"}. Đường dẫn khác trả 404 và JSON {"message":"Không tìm thấy đường dẫn"}.
[Constraint] Chỉ sửa server.js. Giữ node:http, localhost:3000 và cách chạy hiện tại. Dùng application/json; charset=utf-8 cho cả hai phản hồi.
[Output] Trả toàn bộ server.js sau khi sửa. Giải thích cách đọc req.method, req.url và cách chọn mã HTTP.

Mã hiện tại:
const http = require("node:http");
const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end("Hello Backend");
});
server.listen(3000, "localhost");
```

## 5. Đề xuất của AI đã kiểm tra

AI trả về `server.js` mới, đoạn kiểm tra đường dẫn là:

```js
res.setHeader("Content-Type", "application/json; charset=utf-8");

if (req.method === "GET" && req.url === "/") {
  res.statusCode = 200;
  res.end(JSON.stringify({ message: "Hello Backend" }));
  return;
}

res.statusCode = 404;
res.end(JSON.stringify({ message: "Không tìm thấy đường dẫn" }));
```

Giải thích của AI (tóm tắt):
- `req.method` là phương thức HTTP trình duyệt gửi (mở địa chỉ trên thanh URL là `GET`).
- `req.url` là phần đường dẫn sau tên miền và cổng, ví dụ `/` hoặc `/khong-co`.
- Nếu cả hai khớp `GET` và `/` thì đặt `res.statusCode = 200`; mọi trường hợp còn lại rơi xuống nhánh cuối và đặt `404`. `JSON.stringify` chuyển đối tượng JavaScript thành chuỗi JSON để gửi về.

Cách em kiểm tra: đưa mã vào `server.js`, bấm `Ctrl+C` để dừng máy chủ cũ rồi chạy lại `npm start`. Mở F12 → Network, lần lượt mở hai URL và chọn đúng dòng request theo tên (`localhost`, `khong-co`). Kết quả khớp với dự đoán ở mục 3, header `Content-Type` là `application/json; charset=utf-8` cho cả hai, chữ tiếng Việt hiển thị đúng dấu.

## 6. Mã HTTP và JSON thực tế (Bước 2)

| URL | Mã HTTP | JSON nhận được | Minh chứng |
|---|---|---|---|
| `http://localhost:3000/` | `200 OK` | `{"message":"Hello Backend"}` | `minh-chung/buoc2-network-200.png` |
| `http://localhost:3000/khong-co` | `404 Not Found` | `{"message":"Không tìm thấy đường dẫn"}` | `minh-chung/buoc2-network-404.png` |

Ghi chú: trong Network còn có dòng `favicon.ico` trả 404 — đó là trình duyệt tự xin biểu tượng trang, máy chủ không có đường dẫn này nên trả 404 theo nhánh cuối.

## 7. Prompt 2 — Giải thích luồng HTTP (đã gửi)

```text
[Context] Tôi đang chạy máy chủ Node.js viết bằng node:http, lắng nghe ở localhost:3000 (chạy bằng npm start). Khi mở http://localhost:3000/ tôi thấy trong tab Network mã HTTP 200 và JSON {"message":"Hello Backend"}.
[Task] Hãy giải thích từ lúc trình duyệt gửi yêu cầu GET đến lúc Node.js gửi phản hồi về. Giải thích thêm vì sao URL còn lại là http://localhost:3000/khong-co lại nhận mã 404 và JSON {"message":"Không tìm thấy đường dẫn"}.
[Constraint] Giải thích cho người mới học backend, chỉ dựa vào hai URL trên, không sửa hay đề xuất thay đổi mã nguồn.
[Output] Một sơ đồ chữ ngắn và tối đa bốn câu. Chỉ rõ ai gửi request, máy chủ chọn phản hồi dựa vào đâu và client nhận được gì.
```

Câu trả lời của AI:

```text
Trình duyệt ──GET / ──────────► Node.js (cổng 3000) ── req.method + req.url khớp "GET /" ──► 200 {"message":"Hello Backend"}
Trình duyệt ──GET /khong-co ──► Node.js (cổng 3000) ── không khớp ──────────────────────────► 404 {"message":"Không tìm thấy đường dẫn"}
```

Trình duyệt (client) là bên gửi request GET tới máy chủ Node.js đang lắng nghe ở localhost:3000. Máy chủ đọc `req.method` và `req.url` để chọn phản hồi: chỉ `GET /` được trả mã 200, mọi đường dẫn khác rơi vào nhánh 404. Client nhận về mã trạng thái HTTP, header `Content-Type: application/json; charset=utf-8` và phần thân là chuỗi JSON tương ứng.

## 8. Hai câu cuối nhật ký

**Câu 1.** Khi chạy bản tự viết, cả `http://localhost:3000/` và `http://localhost:3000/khong-co` đều hiển thị cùng dòng chữ `Hello Backend` (mã 200, dạng văn bản), vì mã chưa kiểm tra đường dẫn.

**Câu 2.** Sau khi sửa, máy chủ so sánh `req.method` và `req.url`: yêu cầu `GET /` khớp điều kiện nên được trả 200 kèm `{"message":"Hello Backend"}`, còn `/khong-co` không khớp nên rơi xuống nhánh cuối và nhận 404 kèm `{"message":"Không tìm thấy đường dẫn"}`.
