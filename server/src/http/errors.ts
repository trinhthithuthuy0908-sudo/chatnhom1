/**
 * Lỗi ứng dụng và middleware lỗi theo khuôn duy nhất (LLD C-05, C-06).
 */
import type { ErrorRequestHandler, RequestHandler } from 'express';
import type { ZodError } from 'zod';
import {
  ERROR_CODES,
  fieldErrors,
  messageText,
  type ApiErrorBody,
  type ErrorCode,
  type MessageKey,
} from '@chat/shared';
import type { Logger } from '../logging';

export class AppError extends Error {
  readonly status: number;
  readonly messageKey: MessageKey | null;
  readonly fields: Record<string, MessageKey> | undefined;

  constructor(
    readonly code: ErrorCode,
    opts: { fields?: Record<string, MessageKey>; messageKey?: MessageKey; status?: number } = {},
  ) {
    super(code);
    const def = ERROR_CODES[code];
    this.status = opts.status ?? def.status;
    this.fields = opts.fields;
    const firstField = opts.fields ? Object.entries(opts.fields)[0] : undefined;
    this.messageKey = opts.messageKey ?? def.messageKey ?? firstField?.[1] ?? null;
  }

  /** Lỗi dữ liệu từ zod: 400 VALIDATION_ERROR kèm `fields` */
  static fromZod(err: ZodError): AppError {
    return new AppError('VALIDATION_ERROR', { fields: fieldErrors(err) });
  }

  toBody(): ApiErrorBody {
    const firstField = this.fields ? Object.keys(this.fields)[0] : undefined;
    return {
      error: {
        code: this.code,
        messageKey: this.messageKey,
        message: this.messageKey ? messageText(this.messageKey, firstField) : '',
        ...(this.fields ? { fields: this.fields } : {}),
      },
    };
  }
}

export const apiNotFound: RequestHandler = (_req, res) => {
  res.status(404).json(new AppError('NOT_FOUND').toBody());
};

export function errorHandler(log: Logger): ErrorRequestHandler {
  return (err, req, res, _next) => {
    if (err instanceof AppError) {
      res.status(err.status).json(err.toBody());
      return;
    }
    // JSON hỏng hoặc quá lớn do express.json() ném ra
    const status = (err as { status?: number }).status;
    if (status && status >= 400 && status < 500) {
      res.status(400).json(new AppError('VALIDATION_ERROR').toBody());
      return;
    }
    // Không ghi body yêu cầu (có thể chứa mật khẩu) – chỉ ghi đường dẫn và loại lỗi
    log.error('unhandled_error', {
      path: req.originalUrl.split('?')[0],
      error: err instanceof Error ? `${err.name}: ${err.message}` : 'unknown',
    });
    res.status(500).json(new AppError('INTERNAL_ERROR').toBody());
  };
}
