/**
 * Ô soạn tin SC-04 (FRS-08; F-09; OQ-17; ST-11): Enter gửi, Shift+Enter xuống dòng, chặn tin rỗng,
 * bộ đếm từ 4.500 ký tự, > 5.000 thì báo E-CH02-01 và khóa nút "Gửi" (không tự cắt).
 */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MESSAGES } from '@chat/shared';
import { Composer } from '../src/components/Composer';

const box = () => screen.getByLabelText('Nội dung tin nhắn') as HTMLTextAreaElement;
const sendBtn = () => screen.getByRole('button', { name: 'Gửi' }) as HTMLButtonElement;

describe('Composer', () => {
  it('Shift+Enter xuống dòng, Enter gửi nguyên văn (có dấu, nhiều dòng) rồi xóa ô soạn', async () => {
    const onSend = vi.fn();
    const user = userEvent.setup();
    render(<Composer onSend={onSend} />);
    await user.type(box(), 'Chào bạn{Shift>}{Enter}{/Shift}Tiếng Việt: ắ ặ ỗ ữ ỹ');
    expect(onSend).not.toHaveBeenCalled();
    expect(box().value).toBe('Chào bạn\nTiếng Việt: ắ ặ ỗ ữ ỹ');
    await user.keyboard('{Enter}');
    expect(onSend).toHaveBeenCalledWith('Chào bạn\nTiếng Việt: ắ ặ ỗ ữ ỹ');
    expect(box().value).toBe('');
  });

  it('tin rỗng hoặc chỉ khoảng trắng/xuống dòng: nút "Gửi" bị khóa, Enter không gửi (AC-CH02-4)', async () => {
    const onSend = vi.fn();
    const user = userEvent.setup();
    render(<Composer onSend={onSend} />);
    expect(sendBtn().disabled).toBe(true);
    await user.type(box(), '   {Shift>}{Enter}{/Shift}  ');
    expect(sendBtn().disabled).toBe(true);
    await user.keyboard('{Enter}');
    expect(onSend).not.toHaveBeenCalled();
  });

  it('đang gõ bằng bộ gõ tiếng Việt (IME) thì Enter không gửi', () => {
    const onSend = vi.fn();
    render(<Composer onSend={onSend} />);
    fireEvent.change(box(), { target: { value: 'xin chao' } });
    fireEvent.keyDown(box(), { key: 'Enter', isComposing: true });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('bộ đếm hiện từ 4.500; đúng 5.000 vẫn gửi được; 5.001 → E-CH02-01, nút khóa, không tự cắt (ST-11)', () => {
    const onSend = vi.fn();
    render(<Composer onSend={onSend} />);
    fireEvent.change(box(), { target: { value: 'a'.repeat(4499) } });
    expect(screen.queryByText(/\/5\.000$/)).toBeNull();

    fireEvent.change(box(), { target: { value: 'ắ'.repeat(5000) } });
    expect(screen.getByText('5.000/5.000')).toBeTruthy();
    expect(sendBtn().disabled).toBe(false);

    fireEvent.change(box(), { target: { value: 'ắ'.repeat(5001) } });
    expect(screen.getByText('5.001/5.000')).toBeTruthy();
    expect(screen.getByText(MESSAGES['E-CH02-01'])).toBeTruthy();
    expect(sendBtn().disabled).toBe(true);
    expect(box().value).toHaveLength(5001);
    fireEvent.keyDown(box(), { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('emoji đếm theo code point: 5.000 emoji vẫn gửi được', () => {
    render(<Composer onSend={() => {}} />);
    fireEvent.change(box(), { target: { value: '😀'.repeat(5000) } });
    expect(sendBtn().disabled).toBe(false);
  });
});
