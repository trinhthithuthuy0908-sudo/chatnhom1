/**
 * SC-01 Đăng ký – kiểm tra phía trình duyệt (FRS-01, FRS-02).
 * AC-FRS01-3: sai định dạng thì hiện lỗi và KHÔNG gửi gì lên máy chủ.
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { RegisterPage } from '../src/pages/Register';

function LoginProbe() {
  const loc = useLocation();
  return <p data-testid="login">{JSON.stringify(loc.state)}</p>;
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/register']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('SC-01 Đăng ký', () => {
  it('AC-FRS01-3: tên "an nguyen" → hiện E-TK01-02, không gọi máy chủ', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Tên đăng nhập'), 'an nguyen');
    await user.type(screen.getByLabelText('Mật khẩu'), 'abc12345');
    await user.type(screen.getByLabelText('Tên hiển thị'), 'An Nguyễn');
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }));

    expect(
      screen.getByText(/Tên đăng nhập phải dài 3–30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm hoặc gạch dưới\./),
    ).toBeTruthy();
    expect(screen.getByLabelText('Tên đăng nhập').getAttribute('aria-invalid')).toBe('true');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('AC-FRS02-1: mật khẩu "abcdefgh" → E-TK02-01 khi rời ô', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Mật khẩu'), 'abcdefgh');
    await user.tab();
    expect(screen.getByText(/Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số\./)).toBeTruthy();
  });

  it('ô đang báo lỗi: sửa đúng thì lỗi biến mất ngay khi gõ, không đợi rời ô (tránh mất cú bấm "Đăng ký")', async () => {
    const user = userEvent.setup();
    renderPage();
    const input = screen.getByLabelText('Tên đăng nhập');
    await user.type(input, 'ab');
    await user.tab();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    await user.type(input, 'c');
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(screen.queryByText(/Tên đăng nhập phải dài/)).toBeNull();
  });

  it('chữ hoa tự chuyển thành chữ thường khi gõ (SCR-01)', async () => {
    const user = userEvent.setup();
    renderPage();
    const input = screen.getByLabelText('Tên đăng nhập') as HTMLInputElement;
    await user.type(input, 'AN.Nguyen');
    expect(input.value).toBe('an.nguyen');
  });

  it('AC-FRS01-1: hợp lệ → gọi A1 rồi chuyển sang SC-02 với tên điền sẵn và thông báo I-TK01', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse(201, { user: { id: 1, username: 'an.nguyen', displayName: 'An Nguyễn' } }));
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Tên đăng nhập'), 'an.nguyen');
    await user.type(screen.getByLabelText('Mật khẩu'), 'matkhau123');
    await user.type(screen.getByLabelText('Tên hiển thị'), 'An Nguyễn');
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }));

    expect(await screen.findByTestId('login')).toHaveProperty(
      'textContent',
      JSON.stringify({ username: 'an.nguyen', toast: 'I-TK01' }),
    );
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe('/api/auth/register');
    expect(JSON.parse(String(init?.body))).toEqual({
      username: 'an.nguyen',
      password: 'matkhau123',
      displayName: 'An Nguyễn',
    });
  });

  it('FRS-01 E1: máy chủ báo trùng tên → E-TK01-01 dưới ô, xóa trắng ô mật khẩu', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(409, {
        error: {
          code: 'USERNAME_TAKEN',
          messageKey: 'E-TK01-01',
          message: 'Tên đăng nhập đã tồn tại, vui lòng chọn tên khác.',
          fields: { username: 'E-TK01-01' },
        },
      }),
    );
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Tên đăng nhập'), 'an.nguyen');
    await user.type(screen.getByLabelText('Mật khẩu'), 'matkhau123');
    await user.type(screen.getByLabelText('Tên hiển thị'), 'An Nguyễn');
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }));

    expect(await screen.findByText(/Tên đăng nhập đã tồn tại, vui lòng chọn tên khác\./)).toBeTruthy();
    expect((screen.getByLabelText('Mật khẩu') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Tên hiển thị') as HTMLInputElement).value).toBe('An Nguyễn');
  });

  it('mất mạng → dải thông báo E-GEN-01', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Tên đăng nhập'), 'an.nguyen');
    await user.type(screen.getByLabelText('Mật khẩu'), 'matkhau123');
    await user.type(screen.getByLabelText('Tên hiển thị'), 'An');
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }));
    expect((await screen.findByRole('alert')).textContent).toContain(
      'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.',
    );
  });
});
