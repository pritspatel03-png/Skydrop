// Every error leaving the API has this shape:
//   { "error": { "code": "UPPER_SNAKE_CODE", "message": "...", "details": {} } }
export class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'AppError';
  }

  toBody() {
    return { error: { code: this.code, message: this.message, details: this.details } };
  }
}
