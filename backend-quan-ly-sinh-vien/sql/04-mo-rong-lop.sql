-- PHẦN MỞ RỘNG: quan hệ Lop 1 - N SinhVien (chạy sau 01 → 02 → 03)
USE QuanLySinhVienDB;
GO

IF OBJECT_ID(N'dbo.Lop', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Lop (
        maLop  NVARCHAR(50)  NOT NULL,
        tenLop NVARCHAR(150) NOT NULL,
        CONSTRAINT PK_Lop PRIMARY KEY (maLop)
    );
END
GO

-- Lớp mẫu; thêm mọi mã lớp đang có trong SinhVien để FK tạo được mà không mất dữ liệu
IF NOT EXISTS (SELECT 1 FROM dbo.Lop WHERE maLop = N'25CT114')
    INSERT INTO dbo.Lop (maLop, tenLop) VALUES (N'25CT114', N'Công nghệ thông tin 25CT114');

INSERT INTO dbo.Lop (maLop, tenLop)
SELECT DISTINCT sv.maLop, sv.maLop
FROM dbo.SinhVien sv
WHERE NOT EXISTS (SELECT 1 FROM dbo.Lop l WHERE l.maLop = sv.maLop);
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_SinhVien_Lop')
    ALTER TABLE dbo.SinhVien
        ADD CONSTRAINT FK_SinhVien_Lop FOREIGN KEY (maLop) REFERENCES dbo.Lop (maLop);
GO

-- sv_app chỉ cần đọc Lop để kiểm tra mã lớp
GRANT SELECT ON dbo.Lop TO sv_app;
GO

SELECT l.maLop, l.tenLop, COUNT(sv.maSV) AS soSinhVien
FROM dbo.Lop l
LEFT JOIN dbo.SinhVien sv ON sv.maLop = l.maLop
GROUP BY l.maLop, l.tenLop;
GO
