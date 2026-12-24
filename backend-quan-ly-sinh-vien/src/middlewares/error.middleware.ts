import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError.js';

// Gom mọi lỗi về cùng khuôn JSON { success, message, data }
export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  // Body gửi lên không phải JSON hợp lệ (express.json() báo lỗi 400)
  const loiParse = err as Error & { status?: number; type?: string };
  if (loiParse.type === 'entity.parse.failed') {
    res.status(400).json({ success: false, message: 'Body JSON không hợp lệ', data: null });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, message: err.message, data: null });
    return;
  }

  console.error(err);
  res.status(500).json({ success: false, message: 'Lỗi máy chủ', data: null });
};
