import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { sequelize } from './config/database.js';
import { swaggerSpec } from './config/swagger.js';
import sinhVienRoutes from './routes/sinhVien.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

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

// Trang tài liệu Swagger: http://localhost:5000/api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/v1/sinh-vien', sinhVienRoutes);

// 404 cho URL không tồn tại, rồi middleware xử lý lỗi đặt sau cùng
app.use(notFoundHandler);
app.use(errorHandler);

// Kết nối Database xong mới nhận request; không sync / seed khi khởi động
const start = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log('Kết nối SQL Server thành công');
    app.listen(PORT, () => {
      console.log(`API running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Không kết nối được SQL Server:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
};

void start();
