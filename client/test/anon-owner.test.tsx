/**
 * AD-05, AD-06 – giao diện (FRS-AD-05, FRS-AD-06; SCR-13, SCR-14, SCR-17; T-AD-40, T-AD-43, T-AD-44, T-AD-47, T-AD-48):
 * - SC-13: trưởng nhóm thấy nút "Xóa" (nhãn ẩn "Xóa tin của …") trên mọi tin, hỏi C-AD-01; thành viên thường không thấy.
 *   `anon:message_deleted` gỡ tin; `anon:messages_cleared` + tin S-AD-05 → chỉ còn 1 dòng.
 * - SC-14: nút theo vai trò; "Xóa thành viên" (C-AD-03), "Xóa toàn bộ hội thoại" (C-AD-02), "Chuyển quyền trưởng nhóm"
 *   (C-AD-06), "Rời nhóm" (C-AD-04 với thành viên thường; SC-17 với trưởng nhóm).
 * - SC-17: có người khác → 2 lựa chọn; chỉ còn trưởng nhóm → chỉ "Giải tán nhóm" (R-AD-30); E-AD06-02 hiện trong hộp.
 * - `anon:owner_granted` → I-AD06-01, nút trưởng nhóm hiện ngay (ST-AD-09); `anon:removed` → I-NH03, về SC-03 (ST-AD-07).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { AnonMessageDTO } from '@chat/shared';

type Fn = (...args: never[]) => void;
const h = vi.hoisted(() => {
  const handlers = new Map<string, Set<Fn>>();
  const socket = {
    connected: true,
    on(ev: string, fn: Fn) {
      if (!handlers.has(ev)) handlers.set(ev, new Set());
      handlers.get(ev)!.add(fn);
    },
    off(ev: string, fn: Fn) {
      handlers.get(ev)?.delete(fn);
    },
    timeout() {
      return { emit() {} };
    },
  };
  const fire = (ev: string, payload: unknown) => handlers.get(ev)?.forEach((fn) => (fn as (p: unknown) => void)(payload));
  const toasts: string[] = [];
  return { socket, fire, toasts };
});
vi.mock('../src/state/auth', () => ({
  useAuth: () => ({ user: { id: 1, username: 'an.nguyen', displayName: 'An Nguyễn' }, socket: h.socket }),
}));
const show = (key: string) => void h.toasts.push(key);
vi.mock('../src/state/toast', () => ({ useToast: () => ({ show }) }));

import { AnonSection } from '../src/components/anon/AnonSection';
import { AnonGroupPage } from '../src/pages/AnonGroup';
import { AnonGroupInfoPage } from '../src/pages/AnonGroupInfo';
import { AnonProvider } from '../src/state/anon';

const DUA_HAU = { code: 'dua-hau', name: 'Dưa hấu', emoji: '🍉' };
const CHUOI = { code: 'chuoi', name: 'Chuối', emoji: '🍌' };
const SAU_RIENG = { code: 'sau-rieng', name: 'Sầu riêng', emoji: null };

const json = (status: number, body: unknown) =>
  new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const err = (status: number, code: string, messageKey: string) => json(status, { error: { code, messageKey, message: '' } });

type Handler = (url: string, method: string, body: unknown) => Response | undefined;
function mockFetch(handler: Handler) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    return handler(String(input), method, body) ?? json(204, null);
  });
}
const calls = (spy: ReturnType<typeof mockFetch>, method: string, url: string) =>
  spy.mock.calls.filter(([u, init]) => u === url && (init?.method ?? 'GET') === method).map(([, init]) => (init?.body ? JSON.parse(String(init.body)) : undefined));

function detail(myRole: 'owner' | 'member', aliases = [CHUOI, DUA_HAU, SAU_RIENG]) {
  return {
    group: { id: 7, name: 'Hội trà chiều', memberCount: aliases.length, maxMembers: 50 },
    myRole,
    myAlias: DUA_HAU,
    aliases,
    ...(myRole === 'owner' ? { pendingCount: 0 } : {}),
    messageTtlSeconds: 900,
    serverNow: new Date().toISOString(),
  };
}

function msg(id: number, over: Partial<AnonMessageDTO> = {}): AnonMessageDTO {
  return {
    id,
    groupId: 7,
    type: 'text',
    content: `tin ${id}`,
    alias: CHUOI,
    mine: false,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
    ...over,
  };
}

const groupsList = (role: 'owner' | 'member') => ({ items: [{ id: 7, name: 'Hội trà chiều', myRole: role, myAlias: DUA_HAU }] });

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

afterEach(() => {
  vi.restoreAllMocks();
  h.toasts.length = 0;
});

// ======================================================================
describe('SC-13 – nút "Xóa" trên tin (R-AD-24, R-AD-25; AC-FRSAD05-4)', () => {
  it('trưởng nhóm: mọi tin có nút "Xóa"; bấm → C-AD-01 → gọi B7, tin biến mất; anon:message_deleted, anon:messages_cleared cập nhật khung tin', async () => {
    const user = userEvent.setup();
    const messages = [
      msg(1, { type: 'system', alias: null, content: '🍌 Chuối đã tham gia nhóm' }),
      msg(2, { content: 'Chào cả nhà' }),
      msg(3, { alias: DUA_HAU, mine: true, content: 'Tin của tôi' }),
      msg(4, { content: 'Tin thứ tư' }),
    ];
    const spy = mockFetch((url, method) => {
      if (url === '/api/anon-groups') return json(200, groupsList('owner'));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail('owner'));
      if (url.startsWith('/api/anon-groups/7/messages') && method === 'GET')
        return json(200, { items: messages, hasMore: false, nextBefore: null, serverNow: new Date().toISOString() });
    });
    renderAt('/a/7');
    expect(await screen.findByText('Chào cả nhà')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Xóa tin của hệ thống' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Xóa tin của Bạn' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Xóa tin của 🍌 Chuối' })).toHaveLength(2);

    await user.click(screen.getAllByRole('button', { name: 'Xóa tin của 🍌 Chuối' })[0]!);
    const dialog = screen.getByRole('dialog', { name: 'Xóa tin này? Mọi thành viên sẽ không còn thấy tin.' });
    await user.click(within(dialog).getByRole('button', { name: 'Xóa' }));
    expect(calls(spy, 'DELETE', '/api/anon-groups/7/messages/2')).toHaveLength(1);
    expect(screen.queryByText('Chào cả nhà')).toBeNull();

    // Trưởng nhóm ở tab khác xóa tin 4 → sự kiện gỡ tin
    act(() => h.fire('anon:message_deleted', { groupId: 7, messageId: 4 }));
    expect(screen.queryByText('Tin thứ tư')).toBeNull();
    act(() => h.fire('anon:message_deleted', { groupId: 8, messageId: 3 })); // nhóm khác: không đổi
    expect(screen.getByText('Tin của tôi')).toBeTruthy();

    // Xóa toàn bộ: messages_cleared rồi tin hệ thống S-AD-05 → chỉ còn 1 dòng
    act(() => {
      h.fire('anon:messages_cleared', { groupId: 7 });
      h.fire('anon:message_new', {
        groupId: 7,
        message: msg(9, { type: 'system', alias: null, content: 'Trưởng nhóm đã xóa lịch sử trò chuyện' }),
      });
    });
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(1);
    expect(rows[0]!.textContent).toContain('Trưởng nhóm đã xóa lịch sử trò chuyện');
  });

  it('thành viên thường: không có nút "Xóa" trên tin nào', async () => {
    mockFetch((url) => {
      if (url === '/api/anon-groups') return json(200, groupsList('member'));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail('member'));
      if (url.startsWith('/api/anon-groups/7/messages'))
        return json(200, { items: [msg(2), msg(3, { mine: true, alias: DUA_HAU })], hasMore: false, nextBefore: null, serverNow: new Date().toISOString() });
    });
    renderAt('/a/7');
    expect(await screen.findByText('tin 2')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Xóa tin/ })).toBeNull();
  });
});

// ======================================================================
describe('SC-14 – nút theo vai trò (GR-AD-03)', () => {
  it('thành viên thường: chỉ "Mời thành viên" và "Rời nhóm"; "Rời nhóm" → C-AD-04 → B16 → về SC-03', async () => {
    const user = userEvent.setup();
    const spy = mockFetch((url) => {
      if (url === '/api/anon-groups') return json(200, groupsList('member'));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail('member'));
    });
    renderAt('/a/7/info');
    await screen.findByText('Thành viên (3/50)');
    const buttons = within(screen.getByRole('region', { name: 'Thông tin nhóm' }))
      .getAllByRole('button')
      .map((b) => b.textContent);
    expect(buttons).toEqual(expect.arrayContaining(['Mời thành viên', 'Rời nhóm']));
    for (const owner of ['Xóa thành viên', 'Xóa toàn bộ hội thoại', 'Chuyển quyền trưởng nhóm', 'Giải tán nhóm']) {
      expect(screen.queryByRole('button', { name: owner }), owner).toBeNull();
    }

    await user.click(screen.getByRole('button', { name: 'Rời nhóm' }));
    const dialog = screen.getByRole('dialog', { name: 'Bạn chắc chắn muốn rời nhóm «Hội trà chiều»?' });
    await user.click(within(dialog).getByRole('button', { name: 'Rời nhóm' }));
    expect(await screen.findByText('SC-03')).toBeTruthy();
    expect(calls(spy, 'POST', '/api/anon-groups/7/leave')).toHaveLength(1);
    expect(screen.queryByText('Hội trà chiều')).toBeNull(); // nhóm biến khỏi danh sách
  });

  it('trưởng nhóm: "Xóa thành viên" → chọn biệt danh → C-AD-03 → B14; "Xóa toàn bộ hội thoại" → C-AD-02 → B8', async () => {
    const user = userEvent.setup();
    const spy = mockFetch((url, method) => {
      if (url === '/api/anon-groups') return json(200, groupsList('owner'));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail('owner'));
      if (url.startsWith('/api/anon-groups/7/messages') && method === 'GET')
        return json(200, { items: [], hasMore: false, nextBefore: null, serverNow: new Date().toISOString() });
    });
    renderAt('/a/7/info');
    await user.click(await screen.findByRole('button', { name: 'Xóa thành viên' }));
    let dialog = screen.getByRole('dialog', { name: 'Xóa thành viên' });
    // Không có dòng của chính mình
    expect(within(dialog).getAllByRole('radio').map((r) => (r as HTMLInputElement).value)).toEqual(['chuoi', 'sau-rieng']);
    expect(within(dialog).getByRole('button', { name: 'Xóa' })).toHaveProperty('disabled', true);
    await user.click(within(dialog).getByRole('radio', { name: 'Chuối' }));
    await user.click(within(dialog).getByRole('button', { name: 'Xóa' }));
    expect(within(dialog).getByText('Xóa 🍌 Chuối khỏi nhóm?')).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Xóa' }));
    expect(calls(spy, 'DELETE', '/api/anon-groups/7/members/chuoi')).toHaveLength(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Thành viên (2/50)')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Xóa toàn bộ hội thoại' }));
    dialog = screen.getByRole('dialog', { name: 'Xóa toàn bộ hội thoại? Mọi tin trong nhóm sẽ bị xóa và không thể khôi phục.' });
    await user.click(within(dialog).getByRole('button', { name: 'Xóa toàn bộ' }));
    expect(calls(spy, 'DELETE', '/api/anon-groups/7/messages')).toHaveLength(1);
  });

  it('T-AD-48: "Chuyển quyền trưởng nhóm" → chọn B → C-AD-06 → B15 leave=false; các nút trưởng nhóm biến mất', async () => {
    const user = userEvent.setup();
    let role: 'owner' | 'member' = 'owner';
    const spy = mockFetch((url, method) => {
      if (url === '/api/anon-groups') return json(200, groupsList(role));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail(role));
      if (url === '/api/anon-groups/7/transfer-owner' && method === 'POST') {
        role = 'member';
        return json(200, { left: false, myRole: 'member' });
      }
    });
    renderAt('/a/7/info');
    await user.click(await screen.findByRole('button', { name: 'Chuyển quyền trưởng nhóm' }));
    const dialog = screen.getByRole('dialog', { name: 'Chuyển quyền trưởng nhóm' });
    await user.click(within(dialog).getByRole('radio', { name: 'Sầu riêng' }));
    await user.click(within(dialog).getByRole('button', { name: 'Chuyển quyền' }));
    expect(
      within(dialog).getByText('Chuyển quyền trưởng nhóm cho Sầu riêng? Bạn sẽ trở thành thành viên thường và giữ nguyên biệt danh.'),
    ).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Chuyển quyền' }));
    expect(calls(spy, 'POST', '/api/anon-groups/7/transfer-owner')).toEqual([{ alias: 'sau-rieng', leave: false }]);
    expect(screen.queryByRole('button', { name: 'Giải tán nhóm' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Xóa thành viên' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Rời nhóm' })).toBeTruthy();
  });
});

// ======================================================================
describe('SC-17 – "Rời nhóm" của trưởng nhóm (R-AD-29, R-AD-30)', () => {
  it('T-AD-44, ST-AD-12: hai lựa chọn; chuyển quyền rồi rời → B15 leave=true → SC-03; biệt danh không hợp lệ → E-AD06-02 trong hộp', async () => {
    const user = userEvent.setup();
    let firstTry = true;
    const spy = mockFetch((url, method) => {
      if (url === '/api/anon-groups') return json(200, groupsList('owner'));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail('owner'));
      if (url === '/api/anon-groups/7/transfer-owner' && method === 'POST') {
        if (firstTry) {
          firstTry = false;
          return err(400, 'ANON_TRANSFER_TARGET_INVALID', 'E-AD06-02');
        }
        return json(200, { left: true });
      }
    });
    renderAt('/a/7/info');
    await user.click(await screen.findByRole('button', { name: 'Rời nhóm' }));
    const dialog = screen.getByRole('dialog', { name: 'Rời nhóm' });
    expect(
      within(dialog).getByText('Bạn là trưởng nhóm. Trước khi rời nhóm, hãy chuyển quyền cho một thành viên khác hoặc giải tán nhóm.'),
    ).toBeTruthy();
    expect(within(dialog).getByRole('radio', { name: 'Chuyển quyền rồi rời nhóm' })).toBeTruthy();
    expect(within(dialog).getByRole('radio', { name: 'Giải tán nhóm' })).toBeTruthy();

    await user.click(within(dialog).getByRole('radio', { name: 'Chuyển quyền rồi rời nhóm' }));
    const submit = within(dialog).getByRole('button', { name: 'Chuyển quyền và rời nhóm' });
    expect(submit).toHaveProperty('disabled', true); // bắt buộc chọn biệt danh
    expect(within(dialog).queryByRole('radio', { name: 'Dưa hấu' })).toBeNull(); // không có chính mình
    await user.click(within(dialog).getByRole('radio', { name: 'Chuối' }));
    await user.click(submit);
    expect(await within(dialog).findByText('Biệt danh đã chọn không còn là thành viên của nhóm. Vui lòng chọn lại.')).toBeTruthy();

    await user.click(within(dialog).getByRole('radio', { name: 'Sầu riêng' }));
    await user.click(within(dialog).getByRole('button', { name: 'Chuyển quyền và rời nhóm' }));
    expect(await screen.findByText('SC-03')).toBeTruthy();
    expect(calls(spy, 'POST', '/api/anon-groups/7/transfer-owner')).toEqual([
      { alias: 'chuoi', leave: true },
      { alias: 'sau-rieng', leave: true },
    ]);
  });

  it('chọn "Giải tán nhóm": hiện C-AD-07 (không khôi phục được), nút đổi thành "Giải tán nhóm" → B4 → SC-03', async () => {
    const user = userEvent.setup();
    const spy = mockFetch((url) => {
      if (url === '/api/anon-groups') return json(200, groupsList('owner'));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail('owner'));
    });
    renderAt('/a/7/info');
    await user.click(await screen.findByRole('button', { name: 'Rời nhóm' }));
    const dialog = screen.getByRole('dialog', { name: 'Rời nhóm' });
    await user.click(within(dialog).getByRole('radio', { name: 'Giải tán nhóm' }));
    expect(within(dialog).getByText(/Không thể khôi phục\./)).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Giải tán nhóm' }));
    expect(await screen.findByText('SC-03')).toBeTruthy();
    expect(calls(spy, 'DELETE', '/api/anon-groups/7')).toHaveLength(1);
  });

  it('T-AD-47 / R-AD-30: nhóm chỉ còn trưởng nhóm → chỉ có "Giải tán nhóm", không có lựa chọn chuyển quyền', async () => {
    const user = userEvent.setup();
    mockFetch((url) => {
      if (url === '/api/anon-groups') return json(200, groupsList('owner'));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail('owner', [DUA_HAU]));
    });
    renderAt('/a/7/info');
    await user.click(await screen.findByRole('button', { name: 'Rời nhóm' }));
    const dialog = screen.getByRole('dialog', { name: 'Rời nhóm' });
    expect(within(dialog).queryByRole('radio', { name: 'Chuyển quyền rồi rời nhóm' })).toBeNull();
    expect(within(dialog).queryByText(/Chuyển quyền/)).toBeNull();
    expect(within(dialog).getByRole('radio', { name: 'Giải tán nhóm' })).toHaveProperty('checked', true);
    expect(within(dialog).getByRole('button', { name: 'Giải tán nhóm' })).toHaveProperty('disabled', false);
    // SC-14 cũng không có "Chuyển quyền trưởng nhóm", "Xóa thành viên" khi không còn ai khác
    expect(screen.queryByRole('button', { name: 'Chuyển quyền trưởng nhóm' })).toBeNull();
  });
});

// ======================================================================
describe('Sự kiện chỉ tới một người (R-AD-26, R-AD-32)', () => {
  it('ST-AD-09: anon:owner_granted → I-AD06-01 và các nút trưởng nhóm hiện ngay', async () => {
    let role: 'owner' | 'member' = 'member';
    mockFetch((url) => {
      if (url === '/api/anon-groups') return json(200, groupsList(role));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail(role));
    });
    renderAt('/a/7/info');
    await screen.findByText('Thành viên (3/50)');
    expect(screen.queryByRole('button', { name: 'Giải tán nhóm' })).toBeNull();
    role = 'owner';
    act(() => h.fire('anon:owner_granted', { groupId: 7 }));
    expect(await screen.findByRole('button', { name: 'Giải tán nhóm' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Xóa thành viên' })).toBeTruthy();
    expect(h.toasts).toEqual(['I-AD06-01']);
  });

  it('ST-AD-07: anon:removed (removed) khi đang mở nhóm → I-NH03, về SC-03, nhóm biến khỏi danh sách', async () => {
    mockFetch((url) => {
      if (url === '/api/anon-groups') return json(200, groupsList('member'));
      if (url === '/api/anon-invites') return json(200, { items: [] });
      if (url === '/api/anon-groups/7') return json(200, detail('member'));
      if (url.startsWith('/api/anon-groups/7/messages'))
        return json(200, { items: [msg(2)], hasMore: false, nextBefore: null, serverNow: new Date().toISOString() });
    });
    renderAt('/a/7');
    expect(await screen.findByText('tin 2')).toBeTruthy();
    act(() => h.fire('anon:removed', { groupId: 7, reason: 'removed' }));
    expect(await screen.findByText('SC-03')).toBeTruthy();
    expect(h.toasts).toEqual(['I-NH03']);
    expect(screen.queryByText('Hội trà chiều')).toBeNull();
  });
});
