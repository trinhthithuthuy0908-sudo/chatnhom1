/**
 * AD – giao diện giai đoạn AD-01..03 + giải tán:
 * SC-10 (mục "Nhóm ẩn danh", "Lời mời (n)"), SC-11 (tạo nhóm), hộp I-AD03-01 (R-AD-12a), SC-12 (lời mời),
 * SC-13 (bản tạm: "Bạn là …", dải cảnh báo), SC-14 (biệt danh, "(Bạn)", không nhãn trưởng nhóm; nút theo vai trò),
 * SC-15 (mời / đề xuất), SC-16 (duyệt), C-AD-07 (giải tán có xác nhận).
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const me = { id: 1, username: 'an.nguyen', displayName: 'An Nguyễn' };
vi.mock('../src/state/auth', () => ({ useAuth: () => ({ user: me, socket: null }) }));
const toasts: string[] = [];
// Hàm show ổn định giữa các lần render, như ToastProvider thật (useCallback)
const show = (key: string) => void toasts.push(key);
vi.mock('../src/state/toast', () => ({ useToast: () => ({ show }) }));

import { AnonSection } from '../src/components/anon/AnonSection';
import { AnonGroupPage } from '../src/pages/AnonGroup';
import { AnonGroupInfoPage } from '../src/pages/AnonGroupInfo';
import { AnonProvider } from '../src/state/anon';

const DUA_HAU = { code: 'dua-hau', name: 'Dưa hấu', emoji: '🍉' };
const SAU_RIENG = { code: 'sau-rieng', name: 'Sầu riêng', emoji: null };
const CHUOI = { code: 'chuoi', name: 'Chuối', emoji: '🍌' };
const json = (status: number, body: unknown) =>
  new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

type Handler = (url: string, method: string, body: unknown) => Response | undefined;
function mockFetch(handler: Handler) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    return handler(String(input), method, body) ?? json(204, null);
  });
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AnonProvider>
        <Routes>
          <Route path="/" element={<><p>SC-03</p><AnonSection /></>} />
          <Route path="/a/:id" element={<AnonGroupPage />} />
          <Route path="/a/:id/info" element={<AnonGroupInfoPage />} />
        </Routes>
      </AnonProvider>
    </MemoryRouter>,
  );
}

function detail(myRole: 'owner' | 'member') {
  return {
    group: { id: 7, name: 'Hội trà chiều', memberCount: 3, maxMembers: 50 },
    myRole,
    myAlias: myRole === 'owner' ? DUA_HAU : CHUOI,
    aliases: [CHUOI, DUA_HAU, SAU_RIENG],
    ...(myRole === 'owner' ? { pendingCount: 1 } : {}),
    messageTtlSeconds: 900,
    serverNow: new Date().toISOString(),
  };
}

describe('SC-10 mục "Nhóm ẩn danh" (R-AD-02)', () => {
  it('chưa có nhóm → I-AD01-01; nút "Lời mời" không có số', async () => {
    mockFetch((url) => (url === '/api/anon-groups' || url === '/api/anon-invites' ? json(200, { items: [] }) : undefined));
    renderAt('/');
    expect(await screen.findByText('Chưa có nhóm ẩn danh nào.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Lời mời' })).toBeTruthy();
  });

  it('có nhóm và 2 lời mời → hiện tên nhóm, "Lời mời (2)"', async () => {
    mockFetch((url) => {
      if (url === '/api/anon-groups')
        return json(200, { items: [{ id: 7, name: 'Hội trà chiều', myRole: 'owner', myAlias: DUA_HAU }] });
      if (url === '/api/anon-invites')
        return json(200, {
          items: [
            { id: 1, groupName: 'A', expiresAt: '2030-01-01T00:00:00.000Z' },
            { id: 2, groupName: 'B', expiresAt: '2030-01-01T00:00:00.000Z' },
          ],
        });
    });
    renderAt('/');
    expect(await screen.findByRole('link', { name: /Hội trà chiều/ })).toBeTruthy();
    expect(await screen.findByText('Lời mời (2)')).toBeTruthy();
  });
});

describe('SC-11 tạo nhóm → hộp I-AD03-01 → SC-13 (R-AD-01, R-AD-12a)', () => {
  it('tên chỉ có khoảng trắng → E-NH01-01, không gọi máy chủ; tên hợp lệ → báo biệt danh, "Vào nhóm" mở màn hình nhóm có "Bạn là …"', async () => {
    const user = userEvent.setup();
    const spy = mockFetch((url, method) => {
      if (url === '/api/anon-groups' && method === 'GET') return json(200, { items: [] });
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups' && method === 'POST')
        return json(201, { groupId: 7, groupName: 'Hội trà chiều', myAlias: DUA_HAU });
      if (url === '/api/anon-groups/7') return json(200, detail('owner'));
      if (url === '/api/anon-groups/7/messages')
        return json(200, { items: [], hasMore: false, nextBefore: null, serverNow: new Date().toISOString() });
    });
    renderAt('/');
    await user.click(await screen.findByRole('button', { name: '+ Tạo nhóm ẩn danh' }));
    const dialog = screen.getByRole('dialog', { name: 'Tạo nhóm ẩn danh' });
    expect(within(dialog).getByText(/Tin nhắn tự xóa sau 15 phút\./)).toBeTruthy();
    await user.type(within(dialog).getByLabelText('Tên nhóm'), '   ');
    await user.click(within(dialog).getByRole('button', { name: 'Tạo nhóm' }));
    expect(within(dialog).getByText('Vui lòng nhập tên nhóm (tối đa 100 ký tự).')).toBeTruthy();
    expect(spy.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false);

    await user.clear(within(dialog).getByLabelText('Tên nhóm'));
    await user.type(within(dialog).getByLabelText('Tên nhóm'), 'Hội trà chiều');
    await user.click(within(dialog).getByRole('button', { name: 'Tạo nhóm' }));
    const joined = await screen.findByRole('dialog', { name: 'Biệt danh của bạn' });
    expect(
      within(joined).getByText(
        'Bạn đã tham gia nhóm «Hội trà chiều» với biệt danh 🍉 Dưa hấu. Mọi người trong nhóm chỉ thấy bạn là 🍉 Dưa hấu.',
      ),
    ).toBeTruthy();
    await user.click(within(joined).getByRole('button', { name: 'Vào nhóm' }));
    expect(await screen.findByText('Bạn là 🍉 Dưa hấu')).toBeTruthy();
    expect(screen.getByText(/Bạn đang ẩn danh dưới tên một loại quả\. Tin nhắn tự xóa sau 15 phút\./)).toBeTruthy();
    // AC-FRSAD01-4: nhóm vừa tạo không có tin hệ thống nào → khung tin trống (I-AD04-03)
    expect(await screen.findByText('Chưa có tin nhắn nào. Tin nhắn trong nhóm tự xóa sau 15 phút.')).toBeTruthy();
  });
});

describe('SC-12 lời mời (R-AD-07, R-AD-12a)', () => {
  it('chỉ có tên nhóm và "Bạn được mời vào nhóm ẩn danh"; "Đồng ý" → báo biệt danh; "Từ chối" ở lời mời khác → dòng biến mất', async () => {
    const user = userEvent.setup();
    let invites = [
      { id: 11, groupName: 'Hội trà chiều', expiresAt: '2030-01-01T00:00:00.000Z' },
      { id: 12, groupName: 'CLB cầu lông', expiresAt: '2030-01-01T00:00:00.000Z' },
    ];
    mockFetch((url, method) => {
      if (url === '/api/anon-groups') return json(200, { items: [] });
      if (url === '/api/anon-invites') return json(200, { items: invites });
      if (url === '/api/anon-invites/12/decline' && method === 'POST') {
        invites = invites.filter((i) => i.id !== 12);
        return json(204, null);
      }
      if (url === '/api/anon-invites/11/accept' && method === 'POST')
        return json(200, { groupId: 7, groupName: 'Hội trà chiều', myAlias: SAU_RIENG });
    });
    renderAt('/');
    await user.click(await screen.findByText('Lời mời (2)'));
    const dialog = screen.getByRole('dialog', { name: 'Lời mời' });
    expect(await within(dialog).findByText('CLB cầu lông')).toBeTruthy();
    expect(within(dialog).getAllByText('Bạn được mời vào nhóm ẩn danh')).toHaveLength(2);
    const row12 = within(dialog).getByText('CLB cầu lông').closest('li')!;
    await user.click(within(row12).getByRole('button', { name: 'Từ chối' }));
    expect(within(dialog).queryByText('CLB cầu lông')).toBeNull();

    await user.click(within(dialog).getByRole('button', { name: 'Đồng ý' }));
    const joined = await screen.findByRole('dialog', { name: 'Biệt danh của bạn' });
    expect(within(joined).getByText(/với biệt danh Sầu riêng\. Mọi người trong nhóm chỉ thấy bạn là Sầu riêng\./)).toBeTruthy();
  });

  it('lời mời không còn hiệu lực → E-CH02-03 và dòng biến mất (ST-AD-10)', async () => {
    const user = userEvent.setup();
    mockFetch((url) => {
      if (url === '/api/anon-groups') return json(200, { items: [] });
      if (url === '/api/anon-invites')
        return json(200, { items: [{ id: 11, groupName: 'Hội trà chiều', expiresAt: '2030-01-01T00:00:00.000Z' }] });
      if (url === '/api/anon-invites/11/accept')
        return json(404, {
          error: { code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03', message: 'Không tìm thấy hội thoại hoặc bạn không có quyền truy cập.' },
        });
    });
    renderAt('/');
    await user.click(await screen.findByText('Lời mời (1)'));
    const dialog = screen.getByRole('dialog', { name: 'Lời mời' });
    await user.click(await within(dialog).findByRole('button', { name: 'Đồng ý' }));
    expect(await within(dialog).findByText(/Không tìm thấy hội thoại hoặc bạn không có quyền truy cập\./)).toBeTruthy();
    expect(within(dialog).queryByText('Hội trà chiều')).toBeNull();
  });
});

describe('SC-14 thông tin nhóm ẩn danh (R-AD-13, R-AD-14a; AP-AD-03)', () => {
  it('thành viên thường: biệt danh theo thứ tự máy chủ, dòng của mình có "(Bạn)", không có tên thật hay "Trưởng nhóm"; chỉ có nút "Mời thành viên"; mời → I-AD02-02', async () => {
    const user = userEvent.setup();
    toasts.length = 0;
    const spy = mockFetch((url, method) => {
      if (url === '/api/anon-groups' || url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail('member'));
      if (url.startsWith('/api/users?q=')) return json(200, { items: [{ id: 3, username: 'cuong.le', displayName: 'Cường Lê' }] });
      if (url === '/api/anon-groups/7/invites' && method === 'POST') return json(202, { result: 'proposed' });
    });
    renderAt('/a/7/info');
    expect(await screen.findByText('Thành viên (3/50)')).toBeTruthy();
    const list = screen.getByRole('list', { name: 'Danh sách biệt danh' });
    expect(within(list).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['🍌Chuối (Bạn)', '🍉Dưa hấu', 'SSầu riêng']);
    expect(screen.queryByText(/Trưởng nhóm/)).toBeNull();
    expect(screen.queryByRole('button', { name: /Yêu cầu chờ duyệt/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Giải tán nhóm' })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Mời thành viên' }));
    const dialog = screen.getByRole('dialog', { name: 'Mời thành viên' });
    await user.type(within(dialog).getByLabelText('Tìm đồng nghiệp'), 'cuong');
    await user.click(await within(dialog).findByRole('button', { name: /Cường Lê/ }, { timeout: 2000 }));
    expect(spy.mock.calls.some(([u, init]) => u === '/api/anon-groups/7/invites' && init?.method === 'POST' && init.body === '{"userId":3}')).toBe(true);
    expect(toasts).toEqual(['I-AD02-02']);
    expect(screen.queryByRole('dialog', { name: 'Mời thành viên' })).toBeNull();
  });

  it('trưởng nhóm: "Yêu cầu chờ duyệt (1)" mở SC-16 có tên thật người được mời, "Duyệt" đổi trạng thái; "Giải tán nhóm" hỏi C-AD-07 rồi về SC-03', async () => {
    const user = userEvent.setup();
    const spy = mockFetch((url, method) => {
      if (url === '/api/anon-groups' || url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7' && method === 'GET') return json(200, detail('owner'));
      if (url === '/api/anon-groups/7/invites' && method === 'GET')
        return json(200, {
          items: [{ id: 5, status: 'pending_owner', expiresAt: new Date(Date.now() + 6.5 * 86400000).toISOString(), invitee: { displayName: 'Cường Lê' } }],
        });
      if (url === '/api/anon-groups/7/invites/5/approve')
        return json(200, {
          invite: { id: 5, status: 'pending_invitee', expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(), invitee: { displayName: 'Cường Lê' } },
        });
      if (url === '/api/anon-groups/7' && method === 'DELETE') return json(204, null);
    });
    renderAt('/a/7/info');
    await user.click(await screen.findByRole('button', { name: 'Yêu cầu chờ duyệt (1)' }));
    const dialog = screen.getByRole('dialog', { name: 'Yêu cầu chờ duyệt' });
    expect(await within(dialog).findByText('Cường Lê')).toBeTruthy();
    expect(within(dialog).getByText('Chờ bạn duyệt · Hết hạn sau 7 ngày')).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Duyệt' }));
    expect(await within(dialog).findByText(/Chờ người được mời đồng ý/)).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: 'Hủy lời mời' })).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Đóng' }));
    expect(screen.getByRole('button', { name: 'Yêu cầu chờ duyệt' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Giải tán nhóm' }));
    const confirm = screen.getByRole('dialog', {
      name: 'Giải tán nhóm «Hội trà chiều»? Mọi tin, thành viên và lời mời sẽ bị xóa. Không thể khôi phục.',
    });
    await user.click(within(confirm).getByRole('button', { name: 'Giải tán nhóm' }));
    expect(await screen.findByText('SC-03')).toBeTruthy();
    expect(spy.mock.calls.some(([u, init]) => u === '/api/anon-groups/7' && init?.method === 'DELETE')).toBe(true);
  });
});
