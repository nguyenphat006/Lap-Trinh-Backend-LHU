import { NextFunction, Request, Response } from 'express';
import {
  layDanhSachSinhVien,
  themSinhVien,
  timSinhVienTheoMa,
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
