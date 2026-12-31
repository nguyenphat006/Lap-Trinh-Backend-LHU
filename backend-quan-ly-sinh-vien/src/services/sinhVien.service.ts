import { ForeignKeyConstraintError, UniqueConstraintError } from 'sequelize';
import { ISinhVienDTO } from '../dtos/sinhVien.dto.js'; // Lưu ý: đuôi .js bắt buộc với NodeNext
import { Lop, SinhVien } from '../models/index.js';
import { AppError } from '../utils/AppError.js';

// Giới hạn độ dài khớp với kiểu cột trong dbo.SinhVien
const DO_DAI_TOI_DA: Record<keyof ISinhVienDTO, number> = {
  maSV: 5,
  hoTen: 150,
  email: 254,
  maLop: 50,
};
const MA_SV_HOP_LE = /^SV\d{3}$/;
const EMAIL_HOP_LE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Chuyển instance Sequelize thành object thuần theo DTO (không lộ thuộc tính nội bộ của ORM)
const sangDTO = (sv: SinhVien): ISinhVienDTO => ({
  maSV: sv.maSV,
  hoTen: sv.hoTen,
  email: sv.email,
  maLop: sv.maLop,
});

export const layDanhSachSinhVien = async (): Promise<ISinhVienDTO[]> => {
  const danhSach = await SinhVien.findAll({ order: [['maSV', 'ASC']] });
  return danhSach.map(sangDTO);
};

// Tìm theo mã; không có trả undefined để Controller quyết định 404
export const timSinhVienTheoMa = async (maSV: string): Promise<ISinhVienDTO | undefined> => {
  const sinhVien = await SinhVien.findByPk(maSV);
  return sinhVien ? sangDTO(sinhVien) : undefined;
};

// Kiểm tra các trường được yêu cầu: thiếu / rỗng / sai định dạng / vượt độ dài → 400 (không cắt chuỗi)
// Chỉ lấy đúng các trường trong danh sách, trường lạ trong body bị bỏ qua
const kiemTraDuLieu = <K extends keyof ISinhVienDTO>(duLieu: unknown, cacTruong: K[]): Pick<ISinhVienDTO, K> => {
  if (typeof duLieu !== 'object' || duLieu === null || Array.isArray(duLieu)) {
    throw new AppError(400, 'Body phải là một object JSON sinh viên');
  }
  const banGhi = duLieu as Record<string, unknown>;
  const loi: string[] = [];
  const ketQua: Partial<ISinhVienDTO> = {};

  for (const truong of cacTruong) {
    const giaTri = banGhi[truong];
    if (typeof giaTri !== 'string' || giaTri.trim() === '') {
      loi.push(`${truong} là bắt buộc`);
      continue;
    }
    const daCat = giaTri.trim();
    if (daCat.length > DO_DAI_TOI_DA[truong]) {
      loi.push(`${truong} tối đa ${DO_DAI_TOI_DA[truong]} ký tự`);
      continue;
    }
    ketQua[truong] = daCat;
  }

  if (ketQua.maSV && !MA_SV_HOP_LE.test(ketQua.maSV)) {
    loi.push('maSV phải có dạng SV + 3 chữ số (vd: SV003)');
  }
  if (ketQua.email && !EMAIL_HOP_LE.test(ketQua.email)) {
    loi.push('email không đúng định dạng');
  }
  if (loi.length > 0) {
    throw new AppError(400, loi.join('; '));
  }
  return ketQua as Pick<ISinhVienDTO, K>;
};

// PHẦN MỞ RỘNG (Chương 3): maLop phải tồn tại trong bảng Lop
const kiemTraLopTonTai = async (maLop: string): Promise<void> => {
  if (!(await Lop.findByPk(maLop))) {
    throw new AppError(400, `Mã lớp ${maLop} không tồn tại`);
  }
};

export const themSinhVien = async (duLieu: unknown): Promise<ISinhVienDTO> => {
  const sinhVienMoi = kiemTraDuLieu(duLieu, ['maSV', 'hoTen', 'email', 'maLop']);

  if (await SinhVien.findByPk(sinhVienMoi.maSV)) {
    throw new AppError(409, `Mã sinh viên ${sinhVienMoi.maSV} đã tồn tại`);
  }

  await kiemTraLopTonTai(sinhVienMoi.maLop);

  try {
    const daTao = await SinhVien.create(sinhVienMoi);
    return sangDTO(daTao);
  } catch (error) {
    // Hai request cùng mã gửi gần như đồng thời: khóa chính PK_SinhVien chặn bản thứ hai
    if (error instanceof UniqueConstraintError) {
      throw new AppError(409, `Mã sinh viên ${sinhVienMoi.maSV} đã tồn tại`);
    }
    // Lớp bị xóa giữa lúc kiểm tra và lúc ghi: khóa ngoại FK_SinhVien_Lop chặn lại
    if (error instanceof ForeignKeyConstraintError) {
      throw new AppError(400, `Mã lớp ${sinhVienMoi.maLop} không tồn tại`);
    }
    throw error;
  }
};

// CHƯƠNG 4 — Sửa: (1) đủ hoTen, email, maLop chưa? thiếu → 400  (2) có sinh viên này không? không → 404  (3) có thì mới sửa
// Chỉ sửa 3 trường này; maSV lấy từ đường dẫn nên người gọi không đổi được khóa chính
export const suaSinhVienTheoMa = async (maSV: string, duLieuMoi: unknown): Promise<ISinhVienDTO> => {
  const { hoTen, email, maLop } = kiemTraDuLieu(duLieuMoi, ['hoTen', 'email', 'maLop']);

  const sinhVien = await SinhVien.findByPk(maSV);
  if (!sinhVien) {
    throw new AppError(404, 'Không tìm thấy sinh viên');
  }

  await kiemTraLopTonTai(maLop);

  try {
    await sinhVien.update({ hoTen, email, maLop });
    return sangDTO(sinhVien);
  } catch (error) {
    if (error instanceof ForeignKeyConstraintError) {
      throw new AppError(400, `Mã lớp ${maLop} không tồn tại`);
    }
    throw error;
  }
};

// CHƯƠNG 4 — Xóa: tìm trước, không có → 404; có thì mới xóa
export const xoaSinhVienTheoMa = async (maSV: string): Promise<void> => {
  const sinhVien = await SinhVien.findByPk(maSV);
  if (!sinhVien) {
    throw new AppError(404, 'Không tìm thấy sinh viên');
  }
  await sinhVien.destroy();
};
