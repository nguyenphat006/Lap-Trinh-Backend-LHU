import { Lop } from './Lop.js';
import { SinhVien } from './SinhVien.js';

// PHẦN MỞ RỘNG: quan hệ 1 lớp - N sinh viên qua khóa ngoại SinhVien.maLop → Lop.maLop
Lop.hasMany(SinhVien, { foreignKey: 'maLop', sourceKey: 'maLop', as: 'danhSachSinhVien' });
SinhVien.belongsTo(Lop, { foreignKey: 'maLop', targetKey: 'maLop', as: 'lop' });

export { Lop, SinhVien };
