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

// Kiểm tra dữ liệu đầu vào: thiếu / rỗng / sai định dạng / vượt độ dài → 400 (không cắt chuỗi)
const kiemTraDuLieu = (duLieu: unknown): ISinhVienDTO => {
  if (typeof duLieu !== 'object' || duLieu === null || Array.isArray(duLieu)) {
    throw new AppError(400, 'Body phải là một object JSON sinh viên');
  }
  const banGhi = duLieu as Record<string, unknown>;
  const loi: string[] = [];
  const ketQua = {} as ISinhVienDTO;

  for (const truong of Object.keys(DO_DAI_TOI_DA) as (keyof ISinhVienDTO)[]) {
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
  return ketQua;
};

export const themSinhVien = async (duLieu: unknown): Promise<ISinhVienDTO> => {
  const sinhVienMoi = kiemTraDuLieu(duLieu);

  if (await SinhVien.findByPk(sinhVienMoi.maSV)) {
    throw new AppError(409, `Mã sinh viên ${sinhVienMoi.maSV} đã tồn tại`);
  }

  // PHẦN MỞ RỘNG: maLop phải tồn tại trong bảng Lop
  if (!(await Lop.findByPk(sinhVienMoi.maLop))) {
    throw new AppError(400, `Mã lớp ${sinhVienMoi.maLop} không tồn tại`);
  }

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
