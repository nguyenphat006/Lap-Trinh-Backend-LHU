import swaggerJsdoc from 'swagger-jsdoc';

// Thư viện đọc các ghi chú @swagger trong thư mục routes rồi dựng thành tài liệu OpenAPI
export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'API Quản lý sinh viên',
      version: '1.0.0',
      description: 'RESTful API CRUD sinh viên (Express + TypeScript + Sequelize + SQL Server). Mọi phản hồi theo khuôn { success, message, data }.',
    },
    servers: [{ url: `http://localhost:${process.env.PORT || 5000}` }],
    components: {
      parameters: {
        MaSV: {
          in: 'path',
          name: 'maSV',
          required: true,
          description: 'Mã sinh viên dạng SV + 3 chữ số',
          schema: { type: 'string', pattern: '^SV\\d{3}$' },
          example: 'SV001',
        },
      },
      schemas: {
        SinhVien: {
          type: 'object',
          required: ['maSV', 'hoTen', 'email', 'maLop'],
          properties: {
            maSV: { type: 'string', maxLength: 5, example: 'SV003' },
            hoTen: { type: 'string', maxLength: 150, example: 'Ngọc Mai' },
            email: { type: 'string', format: 'email', maxLength: 254, example: 'ngocmai@example.com' },
            maLop: { type: 'string', maxLength: 50, example: '25CT114' },
          },
        },
        SinhVienCapNhat: {
          type: 'object',
          required: ['hoTen', 'email', 'maLop'],
          description: 'Chỉ sửa được 3 trường này; maSV nằm trên đường dẫn',
          properties: {
            hoTen: { type: 'string', maxLength: 150, example: 'Ngọc Mai' },
            email: { type: 'string', format: 'email', maxLength: 254, example: 'ngocmai@example.com' },
            maLop: { type: 'string', maxLength: 50, example: '25CT114' },
          },
        },
        PhanHoiLoi: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Thông báo lỗi, vd: email là bắt buộc' },
            data: { nullable: true, example: null },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
});
