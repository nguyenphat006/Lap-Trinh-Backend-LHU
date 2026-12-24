// Lỗi nghiệp vụ kèm mã HTTP, được error.middleware chuyển thành JSON
export class AppError extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}
