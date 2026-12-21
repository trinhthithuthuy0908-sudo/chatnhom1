/**
 * Hộp thông báo nhỏ cho thông báo THÀNH CÔNG, tự ẩn sau 3 giây (FRS UI-04; UI/UX 3.12).
 * `vars` điền chỗ trống của câu (ví dụ I-AD06-02 «{tên nhóm}» – AD).
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { formatMessage, messageText, type MessageKey } from '@chat/shared';

type ToastApi = { show: (key: MessageKey, vars?: Record<string, string>) => void };
const ToastContext = createContext<ToastApi>({ show: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null);
  const show = useCallback(
    (key: MessageKey, vars?: Record<string, string>) =>
      setToast((t) => ({ text: vars ? formatMessage(key, vars) : messageText(key), n: (t?.n ?? 0) + 1 })),
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.n}>
            {toast.text}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = (): ToastApi => useContext(ToastContext);
