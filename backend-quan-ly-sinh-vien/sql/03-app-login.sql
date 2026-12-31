-- Tài khoản ứng dụng sv_app: chỉ SELECT + INSERT trên dbo.SinhVien (không dùng sa)
-- Mật khẩu KHÔNG ghi trong file, truyền qua biến sqlcmd:
--   sqlcmd -S localhost -E -i sql/03-app-login.sql -v APP_PASSWORD="<mat-khau>"
-- Trong SSMS: bật Query > SQLCMD Mode và bỏ chú thích dòng :setvar bên dưới.
-- :setvar APP_PASSWORD "<mat-khau>"
USE master;
GO

IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = N'sv_app')
    CREATE LOGIN sv_app WITH PASSWORD = N'$(APP_PASSWORD)', CHECK_POLICY = ON, DEFAULT_DATABASE = QuanLySinhVienDB;
ELSE
    ALTER LOGIN sv_app WITH PASSWORD = N'$(APP_PASSWORD)';
GO

USE QuanLySinhVienDB;
GO

IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'sv_app')
    CREATE USER sv_app FOR LOGIN sv_app;
GO

GRANT SELECT, INSERT ON dbo.SinhVien TO sv_app;
GO

-- Kiểm tra quyền đã cấp
SELECT dp.name AS nguoiDung, p.permission_name AS quyen, OBJECT_NAME(p.major_id) AS bang
FROM sys.database_permissions p
JOIN sys.database_principals dp ON dp.principal_id = p.grantee_principal_id
WHERE dp.name = N'sv_app' AND p.class = 1;
GO
