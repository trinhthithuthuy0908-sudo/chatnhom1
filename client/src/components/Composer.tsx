/**
 * Ô soạn tin SC-04 (FRS-08; F-09; OQ-17): nhiều dòng, tự giãn tới 6 dòng; Enter gửi, Shift+Enter xuống dòng
 * (trên điện thoại Enter xuống dòng, gửi bằng nút). Bộ đếm hiện từ 4.500 ký tự; > 5.000 thì đỏ, khóa nút
 * "Gửi" và hiện E-CH02-01 (ST-11). Không tự cắt nội dung. Đếm theo code point sau NFC (LLD 3.3).
 *
 * Dùng lại cho SC-13 nhóm ẩn danh (AD-04) bằng `rules` = ANON_COMPOSER_RULES: tối đa 2.000 ký tự, bộ đếm từ
 * 1.800, lỗi E-AD04-02 (ST-AD-06). `onSend` có thể trả Promise<boolean>: false = máy chủ từ chối (ví dụ gửi quá
 * nhanh, ST-AD-05) → nội dung được trả lại vào ô nếu người dùng chưa gõ gì mới. `error`: lỗi hiện dưới ô.
 * Mặc định (không truyền `rules`) giữ nguyên hành vi của CH-02.
 */
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  ANON_MESSAGE_MAX_LENGTH,
  MESSAGES,
  MESSAGE_MAX,
  checkAnonMessageContent,
  checkMessageContent,
  cpLength,
  normalizeAnonContent,
  normalizeMessageContent,
  type MessageKey,
} from '@chat/shared';
import { formatCount } from '../lib/format';

export type ComposerRules = {
  normalize: (s: string) => string;
  /** Trả mã lỗi; `tooLongCode` nghĩa là quá dài, mọi mã khác (rỗng…) chỉ khóa nút "Gửi" */
  check: (normalized: string) => string | null;
  tooLongCode: string;
  max: number;
  counterFrom: number;
  tooLongKey: MessageKey;
};

/** CH-02 (FRS-08) */
export const DEFAULT_COMPOSER_RULES: ComposerRules = {
  normalize: normalizeMessageContent,
  check: checkMessageContent,
  tooLongCode: 'MESSAGE_TOO_LONG',
  max: MESSAGE_MAX,
  counterFrom: 4500,
  tooLongKey: 'E-CH02-01',
};

/** AD-04 (FRS SCR-13; R-AD-16; ST-AD-06) – quy tắc dùng chung với máy chủ */
export const ANON_COMPOSER_RULES: ComposerRules = {
  normalize: normalizeAnonContent,
  check: checkAnonMessageContent,
  tooLongCode: 'ANON_MESSAGE_TOO_LONG',
  max: ANON_MESSAGE_MAX_LENGTH,
  counterFrom: 1800,
  tooLongKey: 'E-AD04-02',
};

const isTouch = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

export function Composer({
  onSend,
  disabled = false,
  rules = DEFAULT_COMPOSER_RULES,
  error,
}: {
  onSend: (content: string) => void | Promise<boolean>;
  disabled?: boolean;
  rules?: ComposerRules;
  error?: string | null;
}) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  const errId = useId();
  const normalized = rules.normalize(text);
  const length = cpLength(normalized);
  const problem = rules.check(normalized);
  const tooLong = problem === rules.tooLongCode;
  const canSend = !disabled && problem === null;
  const shownError = tooLong ? MESSAGES[rules.tooLongKey] : (error ?? null);

  function submit() {
    if (!canSend) return;
    const sent = text;
    const result = onSend(sent);
    setText('');
    ref.current?.focus();
    // Máy chủ từ chối → giữ lại nội dung để gửi sau (ST-AD-05), trừ khi người dùng đã gõ tin khác
    if (result instanceof Promise) {
      void result.then((ok) => {
        if (!ok) setText((cur) => (cur === '' ? sent : cur));
      });
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing: đang gõ dấu bằng bộ gõ (IME) thì Enter không phải là "gửi"
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !isTouch()) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="composer-row">
        <label htmlFor={`${errId}-input`} className="visually-hidden">
          Nội dung tin nhắn
        </label>
        <textarea
          id={`${errId}-input`}
          ref={ref}
          className="input composer-input"
          rows={1}
          placeholder="Nhập tin nhắn… (Shift+Enter để xuống dòng)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          aria-invalid={Boolean(shownError)}
          aria-describedby={shownError ? errId : undefined}
        />
        <button type="submit" className="btn btn-primary" disabled={!canSend}>
          Gửi
        </button>
      </div>
      {length >= rules.counterFrom && (
        <p className={`composer-counter${tooLong ? ' error-text' : ''}`} aria-live="polite">
          {formatCount(length)}/{formatCount(rules.max)}
        </p>
      )}
      {shownError && (
        <p id={errId} className="field-error" role={tooLong ? undefined : 'alert'}>
          {shownError}
        </p>
      )}
    </form>
  );
}
