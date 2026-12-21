/**
 * Gọi REST API cùng địa chỉ, kèm cookie phiên (LLD 3.2 api/http.ts).
 * Mọi 401 (trừ khi gọi với skipAuthRedirect) được coi là "phiên đã hết" → UI-07 (LLD C-07).
 */
import { MESSAGES, isMessageKey, messageText, type ApiErrorBody, type MessageKey } from '@chat/shared';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody | null = null,
  ) {
    super(body?.error.code ?? (status === 0 ? 'NETWORK_ERROR' : `HTTP_${status}`));
  }
  get code(): string | undefined {
    return this.body?.error.code;
  }
  get fields(): Record<string, MessageKey> {
    return this.body?.error.fields ?? {};
  }
}

let unauthorizedHandler: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null): void {
  unauthorizedHandler = fn;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export async function api<T>(
  method: Method,
  path: string,
  body?: unknown,
  opts: { skipAuthRedirect?: boolean } = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0); // mất mạng / máy chủ tắt → E-GEN-01 (UI-12)
  }
  if (res.status === 204) return undefined as T;
  const data = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    if (res.status === 401 && !opts.skipAuthRedirect) unauthorizedHandler?.();
    throw new ApiError(res.status, (data as ApiErrorBody | null) ?? null);
  }
  return data as T;
}

/** Câu thông báo cho lỗi chung (dải thông báo): theo messageKey của máy chủ, nếu không có thì E-GEN-01. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError && isMessageKey(err.body?.error.messageKey)) {
    return messageText(err.body!.error.messageKey!);
  }
  return MESSAGES['E-GEN-01'];
}
