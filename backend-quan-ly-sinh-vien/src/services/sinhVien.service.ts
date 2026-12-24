import { ISinhVienDTO } from '../dtos/sinhVien.dto.js'; // Lưu ý: đuôi .js bắt buộc với NodeNext
import { AppError } from '../utils/AppError.js';

// Mảng dữ liệu tạm trong RAM (sẽ thay bằng SQL Server ở phần sau)
const danhSachSinhVien: ISinhVienDTO[] = [
  { maSV: 'SV001', hoTen: 'Minh Nhật', email: 'minhnhat@example.com', maLop: '25CT114' },
  { maSV: 'SV002', hoTen: 'Trần Thị Bình', email: 'binhtt@example.com', maLop: '25CT114' },
];

const CAC_TRUONG: (keyof ISinhVienDTO)[] = ['maSV', 'hoTen', 'email', 'maLop'];

export const layDanhSachSinhVien = (): ISinhVienDTO[] => {
  return [...danhSachSinhVien];
};

// Phần B: tìm một sinh viên theo mã, không thấy thì báo lỗi 404
export const timSinhVienTheoMa = (maSV: string): ISinhVienDTO => {
  const sinhVien = danhSachSinhVien.find((sv) => sv.maSV === maSV);
  if (!sinhVien) {
    throw new AppError(404, 'Không tìm thấy sinh viên');
  }
  return sinhVien;
};

// Phần B: kiểm tra đủ 4 trường (400), trùng maSV (409), hợp lệ thì thêm vào mảng
export const themSinhVien = (duLieu: unknown): ISinhVienDTO => {
  if (typeof duLieu !== 'object' || duLieu === null) {
    throw new AppError(400, 'Thiếu dữ liệu sinh viên');
  }
  const banGhi = duLieu as Record<string, unknown>;
  const truongThieu = CAC_TRUONG.filter(
    (truong) => typeof banGhi[truong] !== 'string' || (banGhi[truong] as string).trim() === '',
  );
  if (truongThieu.length > 0) {
    throw new AppError(400, `Thiếu hoặc sai trường: ${truongThieu.join(', ')}`);
  }

  const sinhVienMoi: ISinhVienDTO = {
    maSV: (banGhi.maSV as string).trim(),
    hoTen: (banGhi.hoTen as string).trim(),
    email: (banGhi.email as string).trim(),
    maLop: (banGhi.maLop as string).trim(),
  };
  if (danhSachSinhVien.some((sv) => sv.maSV === sinhVienMoi.maSV)) {
    throw new AppError(409, `Mã sinh viên ${sinhVienMoi.maSV} đã tồn tại`);
  }

  danhSachSinhVien.push(sinhVienMoi);
  return sinhVienMoi;
};
