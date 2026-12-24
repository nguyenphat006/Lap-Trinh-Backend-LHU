import { DB_NAME, sequelize } from '../config/database.js';

// Kiểm tra kết nối Database độc lập với HTTP server
const kiemTraKetNoi = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    const [ketQua] = await sequelize.query('SELECT DB_NAME() AS tenDb, SUSER_SNAME() AS dangNhap');
    console.log(`Kết nối SQL Server thành công: database ${DB_NAME}`);
    console.log(ketQua);
  } catch (error) {
    // Chỉ in thông báo lỗi, không in cấu hình (tránh lộ mật khẩu)
    console.error('Kết nối SQL Server thất bại:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

await kiemTraKetNoi();
