/**
 * Nhật ký dạng JSON một dòng. KHÔNG bao giờ truyền mật khẩu, chuỗi phiên (cookie sid)
 * hay nội dung tin nhắn vào đây (HLD G-06; SRS TK-02 R2).
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export type LogFields = Record<string, string | number | boolean | null | undefined>;
export type Logger = Record<LogLevel, (event: string, fields?: LogFields) => void>;

const ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

export function createLogger(
  level: LogLevel,
  sink: (line: string) => void = (line) => process.stdout.write(line + '\n'),
): Logger {
  const make =
    (lv: LogLevel) =>
    (event: string, fields: LogFields = {}) => {
      if (ORDER[lv] < ORDER[level]) return;
      sink(JSON.stringify({ time: new Date().toISOString(), level: lv, event, ...fields }));
    };
  return { debug: make('debug'), info: make('info'), warn: make('warn'), error: make('error') };
}
