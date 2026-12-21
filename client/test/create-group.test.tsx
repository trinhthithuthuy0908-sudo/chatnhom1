/**
 * SC-06 Tạo nhóm (FRS-11): trình duyệt chặn trước – thiếu tên (E-NH01-01), chọn < 2 người (E-NH01-02) –
 * và KHÔNG gửi gì lên máy chủ; đủ điều kiện thì gửi đúng tên + danh sách id.
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MESSAGES } from '@chat/shared';

const upsert = vi.fn();
vi.mock('../src/state/chat', () => ({ useChat: () => ({ upsert }) }));
import { CreateGroupDialog } from '../src/components/CreateGroupDialog';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const binh = { id: 2, username: 'binh.tran', displayName: 'Bình Trần' };
const cuong = { id: 3, username: 'cuong.le', displayName: 'Cường Lê' };

function setup() {
  const onClose = vi.fn();
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <CreateGroupDialog onClose={onClose} />
    </MemoryRouter>,
  );
  return { onClose, user: userEvent.setup() };
}

async function pick(user: ReturnType<typeof userEvent.setup>, q: string, name: string) {
  const box = screen.getByLabelText('Thêm thành viên');
  await user.clear(box);
  await user.type(box, q);
  await user.click(await screen.findByRole('button', { name: new RegExp(name) }, { timeout: 2000 }));
}

describe('SC-06 Tạo nhóm', () => {
  it('bỏ trống tên và chưa chọn ai → E-NH01-01 và E-NH01-02, không gọi tạo nhóm (AC-FRS11-2, 3)', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Tạo nhóm' }));
    expect(screen.getByText(MESSAGES['E-NH01-01'])).toBeTruthy();
    expect(screen.getByText(MESSAGES['E-NH01-02'])).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('chỉ chọn 1 người → E-NH01-02, không tạo; chọn đủ 2 → gửi { name, memberIds } và đóng hộp thoại', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.startsWith('/api/users')) return json(200, { items: [binh, cuong] });
      if (url === '/api/conversations/group') {
        return json(201, { conversation: { id: 9, type: 'group', name: 'Phòng Kế hoạch' } });
      }
      throw new Error('unexpected ' + url + ' ' + init?.method);
    });
    const { user, onClose } = setup();
    await user.type(screen.getByLabelText('Tên nhóm'), 'Phòng Kế hoạch');
    await pick(user, 'bình', 'Bình Trần');
    expect(screen.getByText('Đã chọn: 1 người')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Tạo nhóm' }));
    expect(screen.getByText(MESSAGES['E-NH01-02'])).toBeTruthy();
    expect(fetchSpy.mock.calls.some(([u]) => String(u) === '/api/conversations/group')).toBe(false);

    await pick(user, 'cường', 'Cường Lê');
    expect(screen.getByText('Đã chọn: 2 người')).toBeTruthy();
    // người đã chọn không hiện lại trong kết quả
    expect(screen.queryByRole('button', { name: /^B Bình Trần/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Tạo nhóm' }));
    const call = fetchSpy.mock.calls.find(([u]) => String(u) === '/api/conversations/group')!;
    expect(JSON.parse(String(call[1]!.body))).toEqual({ name: 'Phòng Kế hoạch', memberIds: [2, 3] });
    expect(onClose).toHaveBeenCalled();
    expect(upsert).toHaveBeenCalled();
  });

  it('bấm "×" bỏ chọn một người', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => json(200, { items: [binh, cuong] }));
    const { user } = setup();
    await pick(user, 'bình', 'Bình Trần');
    await user.click(screen.getByRole('button', { name: 'Bỏ chọn Bình Trần' }));
    expect(screen.getByText('Đã chọn: 0 người')).toBeTruthy();
  });
});
