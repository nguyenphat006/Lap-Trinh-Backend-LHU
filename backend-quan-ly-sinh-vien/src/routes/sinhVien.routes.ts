import { Router } from 'express';
import {
  capNhatSinhVien,
  getDanhSachSinhVien,
  getSinhVienTheoMa,
  postSinhVien,
  xoaSinhVien,
} from '../controllers/sinhVien.controller.js';

const router = Router();

// Route chỉ định tuyến, không viết logic xử lý tại đây.
// Ghi chú @swagger phía trên mỗi route là nội dung trang http://localhost:5000/api-docs

/**
 * @swagger
 * /api/v1/sinh-vien:
 *   get:
 *     summary: Xem danh sách sinh viên
 *     description: Trả mọi sinh viên trong dbo.SinhVien, sắp theo maSV tăng dần.
 *     responses:
 *       200:
 *         description: Lấy danh sách thành công
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Lấy danh sách sinh viên thành công
 *               data:
 *                 - { maSV: SV001, hoTen: Minh Nhật, email: minhnhat@example.com, maLop: 25CT114 }
 *                 - { maSV: SV002, hoTen: Trần Thị Bình, email: binhtt@example.com, maLop: 25CT114 }
 */
router.get('/', getDanhSachSinhVien);

/**
 * @swagger
 * /api/v1/sinh-vien/{maSV}:
 *   get:
 *     summary: Xem một sinh viên
 *     parameters:
 *       - $ref: '#/components/parameters/MaSV'
 *     responses:
 *       200:
 *         description: Tìm thấy
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Lấy thông tin sinh viên thành công
 *               data: { maSV: SV001, hoTen: Minh Nhật, email: minhnhat@example.com, maLop: 25CT114 }
 *       404:
 *         description: Không có sinh viên này
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PhanHoiLoi' }
 */
router.get('/:maSV', getSinhVienTheoMa);

/**
 * @swagger
 * /api/v1/sinh-vien:
 *   post:
 *     summary: Thêm sinh viên
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SinhVien' }
 *           example: { maSV: SV003, hoTen: Ngọc Mai, email: ngocmai@example.com, maLop: 25CT114 }
 *     responses:
 *       201:
 *         description: Đã tạo mới
 *       400:
 *         description: Thiếu / sai dữ liệu, mã lớp không tồn tại hoặc body không phải JSON
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PhanHoiLoi' }
 *       409:
 *         description: maSV đã tồn tại
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PhanHoiLoi' }
 */
router.post('/', postSinhVien);

/**
 * @swagger
 * /api/v1/sinh-vien/{maSV}:
 *   put:
 *     summary: Sửa thông tin sinh viên
 *     description: Phải gửi đủ hoTen, email, maLop. Không đổi được maSV (mã lấy từ đường dẫn).
 *     parameters:
 *       - $ref: '#/components/parameters/MaSV'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SinhVienCapNhat' }
 *           example: { hoTen: Ngọc Mai, email: ngocmai@example.com, maLop: 25CT114 }
 *     responses:
 *       200:
 *         description: Đã cập nhật
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Đã cập nhật
 *               data: { maSV: SV003, hoTen: Ngọc Mai, email: ngocmai@example.com, maLop: 25CT114 }
 *       400:
 *         description: Thiếu thông tin, sai định dạng / độ dài hoặc mã lớp không tồn tại
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PhanHoiLoi' }
 *       404:
 *         description: Không có sinh viên này
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PhanHoiLoi' }
 */
router.put('/:maSV', capNhatSinhVien);

/**
 * @swagger
 * /api/v1/sinh-vien/{maSV}:
 *   delete:
 *     summary: Xóa sinh viên
 *     parameters:
 *       - $ref: '#/components/parameters/MaSV'
 *     responses:
 *       200:
 *         description: Đã xóa
 *         content:
 *           application/json:
 *             example: { success: true, message: Đã xóa, data: null }
 *       404:
 *         description: Không có sinh viên này (kể cả khi xóa lần thứ hai)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PhanHoiLoi' }
 */
router.delete('/:maSV', xoaSinhVien);

export default router;
