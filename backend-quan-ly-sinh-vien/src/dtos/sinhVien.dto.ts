// Khuôn dữ liệu sinh viên dùng chung giữa Service, Controller và Route
export interface ISinhVienDTO {
  maSV: string; // Mã sinh viên, vd: "SV001"
  hoTen: string; // Họ và tên
  email: string; // Email liên hệ
  maLop: string; // Mã lớp học, vd: "25CT114"
}
