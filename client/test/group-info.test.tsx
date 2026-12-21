/**
 * SC-07 Thông tin nhóm (FRS-13, SCR-07 bản 0.3 – OQ-70): trưởng nhóm thấy ô "Tên nhóm" kèm "Lưu",
 * "Thêm thành viên" (bấm vào tên trong kết quả là thêm ngay; người đã thuộc nhóm hiện "Đã là thành viên",
 * không bấm được), "Xóa" cạnh thành viên khác, không thấy "Rời nhóm"; thành viên thường thấy tên nhóm dạng chữ,
 * danh sách và "Rời nhóm". Xóa và rời đều có hộp xác nhận.
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

let me = { id: 1, username: 'an.nguyen', displayName: 'An Nguyễn' };
vi.mock('../src/state/auth', () => ({ useAuth: () => ({ user: me, socket: null }) }));
const show = () => {};
vi.mock('../src/state/toast', () => ({ useToast: () => ({ show }) }));
import { GroupInfoPage } from '../src/pages/GroupInfo';

const A = { id: 1, username: 'an.nguyen', displayName: 'An Nguyễn' };
const B = { id: 2, username: 'binh.tran', displayName: 'Bình Trần' };
const C = { id: 3, username: 'cuong.le', displayName: 'Cường Lê' };
const D = { id: 4, username: 'dung.pham', displayName: 'Dũng Phạm' };
const json = (status: number, body: unknown) =>
  new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function detail(myRole: 'owner' | 'member') {
  return {
    conversation: { id: 7, type: 'group', name: 'Phòng Kế hoạch', peer: null, memberCount: 3, myRole, lastMessage: null, lastMessageAt: null, createdAt: '2026-11-14T00:00:00.000Z', unread: 0 },
    members: [
      { user: A, role: 'owner' },
      { user: B, role: 'member' },
      { user: C, role: 'member' },
    ],
  };
}

function renderAs(user: typeof A, role: 'owner' | 'member') {
  me = user;
  const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    if (url === '/api/conversations/7' && method === 'GET') return json(200, detail(role));
    if (url === '/api/conversations/7' && method === 'PATCH') {
      const body = JSON.parse(String(init?.body)) as { name: string };
      return json(200, { conversation: { ...detail(role).conversation, name: body.name } });
    }
    if (url.startsWith('/api/users?q=')) return json(200, { items: [B, D] });
    if (url === '/api/conversations/7/members' && method === 'POST') return json(201, { ok: true });
    return json(204, null);
  });
  render(
    <MemoryRouter initialEntries={['/c/7/info']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/c/:id/info" element={<GroupInfoPage />} />
        <Route path="/" element={<p>SC-03</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return fetchSpy;
}

describe('SC-07 theo vai trò', () => {
  it('trưởng nhóm: ô "Tên nhóm" luôn hiện kèm "Lưu", "Thêm thành viên", 2 nút "Xóa" (không xóa chính mình); không có "Rời nhóm"; nhãn "Trưởng nhóm"', async () => {
    renderAs(A, 'owner');
    const input = (await screen.findByRole('textbox', { name: 'Tên nhóm' })) as HTMLInputElement;
    // Chờ đúng điều kiện (ô có tên nhóm), không dựa vào thời điểm findBy* tìm thấy ô
    await waitFor(() => expect(input.value).toBe('Phòng Kế hoạch'));
    expect(screen.getByRole('button', { name: 'Lưu' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Đổi tên nhóm' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Thêm thành viên' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Xóa' })).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Rời nhóm' })).toBeNull();
    expect(screen.getByText('Trưởng nhóm')).toBeTruthy();
  });

  it('thành viên thường: không có sửa/thêm/xóa; có "Rời nhóm" kèm hộp xác nhận; xác nhận → POST leave rồi về SC-03', async () => {
    const fetchSpy = renderAs(B, 'member');
    await screen.findByText('Phòng Kế hoạch');
    expect(screen.queryByRole('textbox', { name: 'Tên nhóm' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Lưu' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Thêm thành viên' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Xóa' })).toBeNull();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Rời nhóm' }));
    expect(screen.getByRole('dialog', { name: 'Bạn chắc chắn muốn rời nhóm Phòng Kế hoạch?' })).toBeTruthy();
    expect(fetchSpy.mock.calls.some(([u]) => String(u).endsWith('/leave'))).toBe(false);
    await user.click(screen.getAllByRole('button', { name: 'Rời nhóm' }).at(-1)!);
    expect(fetchSpy.mock.calls.some(([u, i]) => String(u) === '/api/conversations/7/leave' && i?.method === 'POST')).toBe(true);
    expect(await screen.findByText('SC-03')).toBeTruthy();
  });

  it('trưởng nhóm sửa tên trong ô rồi bấm "Lưu" → PATCH với tên mới; tên rỗng thì báo lỗi, không gọi máy chủ', async () => {
    const fetchSpy = renderAs(A, 'owner');
    const input = (await screen.findByRole('textbox', { name: 'Tên nhóm' })) as HTMLInputElement;
    await waitFor(() => expect(input.value).toBe('Phòng Kế hoạch'));
    const user = userEvent.setup();
    await user.clear(input);
    await user.click(screen.getByRole('button', { name: 'Lưu' }));
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(fetchSpy.mock.calls.some(([, i]) => i?.method === 'PATCH')).toBe(false);
    await user.type(input, 'Nhóm Dự án');
    await user.click(screen.getByRole('button', { name: 'Lưu' }));
    const patch = fetchSpy.mock.calls.find(([, i]) => i?.method === 'PATCH');
    expect(patch && JSON.parse(String(patch[1]?.body))).toEqual({ name: 'Nhóm Dự án' });
    expect(await screen.findByDisplayValue('Nhóm Dự án')).toBeTruthy();
  });

  it('thêm thành viên: người đã thuộc nhóm hiện "Đã là thành viên" và không bấm được; bấm vào người khác (dòng có chữ "Thêm") là thêm ngay', async () => {
    const fetchSpy = renderAs(A, 'owner');
    await screen.findByRole('textbox', { name: 'Tên nhóm' });
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Thêm thành viên' }));
    await user.type(screen.getByRole('searchbox', { name: 'Thêm thành viên' }), 'ph');
    const existing = await screen.findByRole('button', { name: 'Bình Trần (binh.tran) – Đã là thành viên' });
    expect((existing as HTMLButtonElement).disabled).toBe(true);
    const add = screen.getByRole('button', { name: 'Thêm Dũng Phạm (dung.pham) vào nhóm' });
    expect(add.textContent).toContain('Thêm');
    expect(screen.queryByRole('button', { name: /^Thêm$/ })).toBeNull(); // không còn nút "Thêm" riêng
    await user.click(add);
    const post = fetchSpy.mock.calls.find(([u, i]) => String(u) === '/api/conversations/7/members' && i?.method === 'POST');
    expect(post && JSON.parse(String(post[1]?.body))).toEqual({ userId: 4 });
    expect(fetchSpy.mock.calls.filter(([u, i]) => String(u) === '/api/conversations/7/members' && i?.method === 'POST')).toHaveLength(1);
  });

  it('trưởng nhóm bấm "Xóa" → hộp "Xóa Bình Trần khỏi nhóm?"; "Hủy" thì không gọi máy chủ', async () => {
    const fetchSpy = renderAs(A, 'owner');
    await screen.findByRole('textbox', { name: 'Tên nhóm' });
    const user = userEvent.setup();
    await user.click(screen.getAllByRole('button', { name: 'Xóa' })[0]!);
    expect(screen.getByRole('dialog', { name: 'Xóa Bình Trần khỏi nhóm?' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Hủy' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(fetchSpy.mock.calls.some(([, i]) => i?.method === 'DELETE')).toBe(false);
  });
});
