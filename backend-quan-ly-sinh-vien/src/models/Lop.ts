import { DataTypes, InferAttributes, InferCreationAttributes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

// PHẦN MỞ RỘNG: Model ánh xạ bảng dbo.Lop (sql/04-mo-rong-lop.sql)
export class Lop extends Model<InferAttributes<Lop>, InferCreationAttributes<Lop>> {
  declare maLop: string;
  declare tenLop: string;
}

Lop.init(
  {
    maLop: { type: DataTypes.STRING(50), primaryKey: true, allowNull: false },
    tenLop: { type: DataTypes.STRING(150), allowNull: false },
  },
  {
    sequelize,
    tableName: 'Lop',
    schema: 'dbo',
    timestamps: false,
  },
);
