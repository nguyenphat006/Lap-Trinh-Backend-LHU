import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError.js';

// URL không khớp route nào → 404 theo cùng khuôn JSON
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({ success: false, message: `Không tìm thấy đường dẫn ${req.originalUrl}`, data: null });
};

// Gom mọi lỗi về cùng khuôn JSON { success, message, data }
export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  // Body gửi lên không phải JSON hợp lệ (express.json() báo lỗi)
  const loiParse = err as Error & { type?: string };
  if (loiParse.type === 'entity.parse.failed') {
    res.status(400).json({ success: false, message: 'Body JSON không hợp lệ', data: null });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, message: err.message, data: null });
    return;
  }

  // Lỗi Database / lỗi chưa biết: chỉ ghi log phía server, không trả câu SQL hay cấu hình cho client
  console.error(`[${err.name}] ${err.message}`);
  res.status(500).json({ success: false, message: 'Lỗi máy chủ', data: null });
};
