-- CHƯƠNG 4: API sửa (PUT) và xóa (DELETE) cần thêm quyền UPDATE, DELETE cho sv_app
-- Chạy sau 01 → 02 → 03 (→ 04), bằng tài khoản quản trị. Chạy lặp không lỗi.
USE QuanLySinhVienDB;
GO

GRANT UPDATE, DELETE ON dbo.SinhVien TO sv_app;
GO

-- Kiểm tra: sv_app có đủ SELECT, INSERT, UPDATE, DELETE trên SinhVien (và SELECT trên Lop nếu đã chạy 04)
SELECT dp.name AS nguoiDung, p.permission_name AS quyen, OBJECT_NAME(p.major_id) AS bang
FROM sys.database_permissions p
JOIN sys.database_principals dp ON dp.principal_id = p.grantee_principal_id
WHERE dp.name = N'sv_app' AND p.class = 1
ORDER BY bang, quyen;
GO
