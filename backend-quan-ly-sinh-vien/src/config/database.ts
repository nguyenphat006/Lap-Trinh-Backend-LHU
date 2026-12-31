import 'dotenv/config';
import { Sequelize } from 'sequelize';

// Đọc biến môi trường bắt buộc; thiếu thì dừng sớm để dễ chẩn đoán
const docBien = (ten: string): string => {
  const giaTri = process.env[ten];
  if (!giaTri) {
    throw new Error(`Thiếu biến môi trường ${ten} trong file .env`);
  }
  return giaTri;
};

export const DB_NAME = docBien('DB_NAME');

// Một instance Sequelize dùng chung cho toàn ứng dụng (dialect mssql, driver tedious)
export const sequelize = new Sequelize(DB_NAME, docBien('DB_USER'), docBien('DB_PASSWORD'), {
  dialect: 'mssql',
  host: docBien('DB_HOST'),
  port: Number(process.env.DB_PORT || 1433),
  logging: false,
  dialectOptions: {
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: process.env.DB_TRUST_CERT === 'true',
    },
  },
});
