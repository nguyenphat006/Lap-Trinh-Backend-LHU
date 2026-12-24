import { Request, Response } from 'express';
import {
  layDanhSachSinhVien,
  themSinhVien,
  timSinhVienTheoMa,
} from '../services/sinhVien.service.js';

export const getDanhSachSinhVien = (req: Request, res: Response): void => {
  const data = layDanhSachSinhVien();
  res.status(200).json({
    success: true,
    message: 'Lấy danh sách sinh viên thành công',
    data,
  });
};

export const getSinhVienTheoMa = (req: Request<{ maSV: string }>, res: Response): void => {
  const data = timSinhVienTheoMa(req.params.maSV);
  res.status(200).json({
    success: true,
    message: 'Lấy thông tin sinh viên thành công',
    data,
  });
};

export const postSinhVien = (req: Request, res: Response): void => {
  const data = themSinhVien(req.body as unknown);
  res.status(201).json({
    success: true,
    message: 'Thêm sinh viên thành công',
    data,
  });
};
