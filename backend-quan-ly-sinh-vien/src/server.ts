import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import sinhVienRoutes from './routes/sinhVien.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(helmet());
app.use(cors());
app.use(express.json()); // Đọc body JSON từ request

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'API Quản lý sinh viên đang hoạt động',
    data: { status: 'ok' },
  });
});

app.use('/api/v1/sinh-vien', sinhVienRoutes);

// Middleware xử lý lỗi đặt sau cùng (Phần B)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
