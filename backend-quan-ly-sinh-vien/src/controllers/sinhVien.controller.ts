import { NextFunction, Request, Response } from 'express';
import {
  layDanhSachSinhVien,
  suaSinhVienTheoMa,
  themSinhVien,
  timSinhVienTheoMa,
  xoaSinhVienTheoMa,
} from '../services/sinhVien.service.js';
import { AppError } from '../utils/AppError.js';

export const getDanhSachSinhVien = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await layDanhSachSinhVien();
    res.status(200).json({
      success: true,
      message: 'Lấy danh sách sinh viên thành công',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getSinhVienTheoMa = async (
  req: Request<{ maSV: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const data = await timSinhVienTheoMa(req.params.maSV);
    if (!data) {
      throw new AppError(404, 'Không tìm thấy sinh viên');
    }
    res.status(200).json({
      success: true,
      message: 'Lấy thông tin sinh viên thành công',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const postSinhVien = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await themSinhVien(req.body as unknown);
    res.status(201).json({
      success: true,
      message: 'Thêm sinh viên thành công',
      data,
    });
  } catch (error) {
    next(error);
  }
};

// CHƯƠNG 4 — Sửa: mã lấy từ đường dẫn (req.params), dữ liệu mới lấy từ body (req.body)
export const capNhatSinhVien = async (
  req: Request<{ maSV: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const data = await suaSinhVienTheoMa(req.params.maSV, req.body as unknown);
    res.status(200).json({
      success: true,
      message: 'Đã cập nhật',
      data,
    });
  } catch (error) {
    next(error);
  }
};

// CHƯƠNG 4 — Xóa: chỉ cần mã trên đường dẫn; xóa xong không còn gì để trả nên data = null
export const xoaSinhVien = async (req: Request<{ maSV: string }>, res: Response, next: NextFunction): Promise<void> => {
  try {
    await xoaSinhVienTheoMa(req.params.maSV);
    res.status(200).json({
      success: true,
      message: 'Đã xóa',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
