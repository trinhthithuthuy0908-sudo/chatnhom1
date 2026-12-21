/**
 * AD-04 – giao diện SC-13 và chấm "có tin mới" (FRS-AD-04; 10-ui-ux 3.16.5, 3.16.6; T-AD-36, T-AD-37):
 * - Mỗi tin: biệt danh hoặc "Bạn" (R-AD-12), giờ gửi, "còn {n} phút" → "còn dưới 1 phút" → tự biến mất đúng hạn
 *   mà không tải lại trang (R-AD-20), dùng đồng hồ giả; thời gian còn lại bù lệch theo serverNow (RR-AD-07).
 * - Gửi qua anon:send: tin hiện ngay với "Bạn"; gửi quá nhanh → E-AD04-01 dưới ô soạn, nội dung được giữ (ST-AD-05).
 * - Ô soạn: bộ đếm từ 1.800 ký tự, quá 2.000 → E-AD04-02 và khóa nút "Gửi" (ST-AD-06).
 * - R-AD-23: tin văn bản của người khác ở nhóm đang không mở → chấm trên mục và dòng nhóm, không có số; mở nhóm → tắt.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { AnonMessageDTO, AnonSendAck } from '@chat/shared';

type Fn = (...args: never[]) => void;
const h = vi.hoisted(() => {
  const handlers = new Map<string, Set<Fn>>();
  const sent: { payload: { groupId: number; content: string; clientMsgId: string }; ack: (err: Error | null, a: unknown) => void }[] = [];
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
      return {
        emit(_ev: string, payload: (typeof sent)[number]['payload'], ack: (typeof sent)[number]['ack']) {
          sent.push({ payload, ack });
        },
      };
    },
  };
  const fire = (ev: string, payload: unknown) => handlers.get(ev)?.forEach((fn) => (fn as (p: unknown) => void)(payload));
  return { handlers, sent, socket, fire };
});
vi.mock('../src/state/auth', () => ({
  useAuth: () => ({ user: { id: 1, username: 'an.nguyen', displayName: 'An Nguyễn' }, socket: h.socket }),
}));
const show = () => {};
vi.mock('../src/state/toast', () => ({ useToast: () => ({ show }) }));

import { AnonSection } from '../src/components/anon/AnonSection';
import { AnonGroupPage } from '../src/pages/AnonGroup';
import { AnonProvider } from '../src/state/anon';

const DUA_HAU = { code: 'dua-hau', name: 'Dưa hấu', emoji: '🍉' };
const CHUOI = { code: 'chuoi', name: 'Chuối', emoji: '🍌' };
const T0 = new Date('2026-11-15T03:00:00.000Z'); // 10:00 giờ Việt Nam
const MIN = 60_000;
const iso = (ms: number) => new Date(T0.getTime() + ms).toISOString();

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function msg(id: number, over: Partial<AnonMessageDTO>): AnonMessageDTO {
  return {
    id,
    groupId: 7,
    type: 'text',
    content: `tin ${id}`,
    alias: CHUOI,
    mine: false,
    createdAt: iso(0),
    expiresAt: iso(15 * MIN),
    ...over,
  };
}

const detail = {
  group: { id: 7, name: 'Hội trà chiều', memberCount: 3, maxMembers: 50 },
  myRole: 'member',
  myAlias: DUA_HAU,
  aliases: [CHUOI, DUA_HAU],
  messageTtlSeconds: 900,
  serverNow: T0.toISOString(),
};

function mockApi(messages: AnonMessageDTO[], serverNow = T0.toISOString()) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url === '/api/anon-groups')
      return json(200, { items: [{ id: 7, name: 'Hội trà chiều', myRole: 'member', myAlias: DUA_HAU }, { id: 8, name: 'Nhóm H', myRole: 'member', myAlias: DUA_HAU }] });
    if (url === '/api/anon-invites') return json(200, { items: [] });
    if (url === '/api/anon-groups/7') return json(200, detail);
    if (url.startsWith('/api/anon-groups/7/messages'))
      return json(200, { items: messages, hasMore: false, nextBefore: null, serverNow });
    return json(404, { error: { code: 'NOT_FOUND', messageKey: null, message: '' } });
  });
}

function renderApp(path: string) {
  render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AnonProvider>
        <AnonSection />
        <Routes>
          <Route path="/" element={<p>SC-03</p>} />
          <Route path="/a/:id" element={<AnonGroupPage />} />
        </Routes>
      </AnonProvider>
    </MemoryRouter>,
  );
}

const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(T0);
  h.handlers.clear();
  h.sent.length = 0;
  h.socket.connected = true;
});
afterEach(() => {
  vi.useRealTimers();
});

describe('T-AD-37 / R-AD-20: thời gian còn lại và tự gỡ tin (đồng hồ giả)', () => {
  it('"Bạn" cho tin của mình, biệt danh cho người khác; "còn 15 phút" → "còn 5 phút" → "còn dưới 1 phút" → biến mất', async () => {
    mockApi([
      msg(1, { type: 'system', alias: null, content: '🥭 Xoài đã tham gia nhóm', expiresAt: iso(12 * MIN) }),
      msg(2, { content: 'Trưa nay ăn bún chả không cả nhà?' }),
      msg(3, { content: 'Đi luôn! 🍜', alias: DUA_HAU, mine: true }),
    ]);
    renderApp('/a/7');
    const other = await screen.findByText('Trưa nay ăn bún chả không cả nhà?');
    const otherRow = other.closest('li')!;
    expect(within(otherRow).getByText('Chuối')).toBeTruthy();
    expect(otherRow.getAttribute('aria-label')).toBe('🍌 Chuối, 10:00 · còn 15 phút: Trưa nay ăn bún chả không cả nhà?');
    const mineRow = screen.getByText('Đi luôn! 🍜').closest('li')!;
    expect(within(mineRow).getByText('Bạn')).toBeTruthy();
    expect(within(mineRow).queryByText(/Dưa hấu/)).toBeNull();
    expect(within(mineRow).getByText('10:00 · còn 15 phút')).toBeTruthy();
    expect(screen.getByText('🥭 Xoài đã tham gia nhóm · còn 12 phút').className).toContain('anon-system');

    await advance(10 * MIN);
    expect(within(otherRow).getByText('10:00 · còn 5 phút')).toBeTruthy();
    expect(screen.getByText('🥭 Xoài đã tham gia nhóm · còn 2 phút')).toBeTruthy();

    await advance(2 * MIN); // 12 phút: tin hệ thống hết hạn trước
    expect(screen.queryByText(/Xoài đã tham gia nhóm/)).toBeNull();
    expect(screen.getByText('Trưa nay ăn bún chả không cả nhà?')).toBeTruthy();

    await advance(2 * MIN + 30_000); // 14 phút 30 giây
    expect(within(otherRow).getByText('10:00 · còn dưới 1 phút')).toBeTruthy();

    await advance(30_000); // đúng 15 phút: hai tin tự biến mất, không cần tải lại
    expect(screen.queryByText('Trưa nay ăn bún chả không cả nhà?')).toBeNull();
    expect(screen.queryByText('Đi luôn! 🍜')).toBeNull();
    expect(screen.getByText('Chưa có tin nhắn nào. Tin nhắn trong nhóm tự xóa sau 15 phút.')).toBeTruthy();
  });

  it('bù lệch đồng hồ: máy chủ nhanh hơn máy người dùng 5 phút → tin hạn 15 phút hiện "còn 10 phút" và biến mất sau 10 phút', async () => {
    mockApi([msg(2, { content: 'lệch giờ' })], iso(5 * MIN));
    renderApp('/a/7');
    const row = (await screen.findByText('lệch giờ')).closest('li')!;
    expect(within(row).getByText(/còn 10 phút/)).toBeTruthy();
    await advance(10 * MIN);
    expect(screen.queryByText('lệch giờ')).toBeNull();
  });

  it('anon:messages_expired của nhóm đang mở gỡ ngay các tin đó; anon:message_new nối tin mới vào cuối', async () => {
    mockApi([msg(2, { content: 'tin A' }), msg(3, { content: 'tin B' })]);
    renderApp('/a/7');
    await screen.findByText('tin A');
    act(() => h.fire('anon:messages_expired', { groupId: 7, messageIds: [2] }));
    expect(screen.queryByText('tin A')).toBeNull();
    act(() => h.fire('anon:messages_expired', { groupId: 8, messageIds: [3] })); // nhóm khác: không đụng tới
    expect(screen.getByText('tin B')).toBeTruthy();
    act(() => h.fire('anon:message_new', { groupId: 7, message: msg(4, { content: 'tin C' }) }));
    expect(screen.getByText('tin C')).toBeTruthy();
    act(() => h.fire('anon:message_new', { groupId: 8, message: msg(5, { groupId: 8, content: 'tin nhóm khác' }) }));
    expect(screen.queryByText('tin nhóm khác')).toBeNull();
  });
});

describe('Gửi tin qua anon:send (R-AD-22; ST-AD-05, ST-AD-06)', () => {
  it('tin hiện ngay với "Bạn" và "Đang gửi…"; ack thành công → giờ gửi và "còn 15 phút"; payload có groupId, clientMsgId', async () => {
    mockApi([]);
    renderApp('/a/7');
    const box = (await screen.findByLabelText('Nội dung tin nhắn')) as HTMLTextAreaElement;
    await screen.findByText(/Chưa có tin nhắn nào/);
    fireEvent.change(box, { target: { value: '  Xin chào cả nhà  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi' }));
    const row = screen.getByText('Xin chào cả nhà').closest('li')!;
    expect(within(row).getByText('Bạn')).toBeTruthy();
    expect(within(row).getByText('Đang gửi…')).toBeTruthy();
    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.payload).toMatchObject({ groupId: 7, content: '  Xin chào cả nhà  ' });
    expect(h.sent[0]!.payload.clientMsgId).toMatch(/^[0-9a-f-]{36}$/);

    const saved = msg(9, { content: 'Xin chào cả nhà', alias: DUA_HAU, mine: true });
    act(() => h.sent[0]!.ack(null, { ok: true, message: saved, duplicate: false } satisfies AnonSendAck));
    const savedRow = screen.getByText('Xin chào cả nhà').closest('li')!;
    expect(within(savedRow).getByText('10:00 · còn 15 phút')).toBeTruthy();
    // anon:message_new của chính tin đó tới tab này: không nhân đôi
    act(() => h.fire('anon:message_new', { groupId: 7, message: saved }));
    expect(screen.getAllByText('Xin chào cả nhà')).toHaveLength(1);
  });

  it('gửi quá nhanh (ANON_RATE_LIMITED) → E-AD04-01 dưới ô soạn, tin bị gỡ, nội dung trả lại vào ô', async () => {
    mockApi([]);
    renderApp('/a/7');
    const box = (await screen.findByLabelText('Nội dung tin nhắn')) as HTMLTextAreaElement;
    await screen.findByText(/Chưa có tin nhắn nào/);
    fireEvent.change(box, { target: { value: 'tin thứ 11' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi' }));
    expect(box.value).toBe('');
    await act(async () => {
      h.sent[0]!.ack(null, { ok: false, error: { code: 'ANON_RATE_LIMITED', messageKey: 'E-AD04-01' } });
    });
    expect(screen.getByText('Bạn gửi quá nhanh. Mỗi người chỉ gửi được tối đa 10 tin mỗi phút trong một nhóm.')).toBeTruthy();
    expect(box.value).toBe('tin thứ 11');
    expect(screen.queryByText('Đang gửi…')).toBeNull();
  });

  it('không có ack trong 10 giây hoặc mất kết nối → "Gửi lỗi" + "Gửi lại" với CÙNG clientMsgId', async () => {
    mockApi([]);
    h.socket.connected = false;
    renderApp('/a/7');
    const box = (await screen.findByLabelText('Nội dung tin nhắn')) as HTMLTextAreaElement;
    await screen.findByText(/Chưa có tin nhắn nào/);
    fireEvent.change(box, { target: { value: 'mất mạng' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi' }));
    expect(screen.getByText(/Gửi lỗi/)).toBeTruthy();
    expect(h.sent).toHaveLength(0);
    h.socket.connected = true;
    fireEvent.click(screen.getByRole('button', { name: 'Gửi lại' }));
    expect(h.sent).toHaveLength(1);
    act(() => h.sent[0]!.ack(new Error('timeout'), null));
    expect(screen.getByText(/Gửi lỗi/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Gửi lại' }));
    expect(h.sent[1]!.payload.clientMsgId).toBe(h.sent[0]!.payload.clientMsgId);
  });

  it('ô soạn: bộ đếm từ 1.800 ký tự; 2.001 ký tự → E-AD04-02, nút "Gửi" khóa', async () => {
    mockApi([]);
    renderApp('/a/7');
    const box = (await screen.findByLabelText('Nội dung tin nhắn')) as HTMLTextAreaElement;
    await screen.findByText(/Chưa có tin nhắn nào/);
    fireEvent.change(box, { target: { value: 'a'.repeat(1799) } });
    expect(screen.queryByText(/\/2\.000/)).toBeNull();
    fireEvent.change(box, { target: { value: 'a'.repeat(2000) } });
    expect(screen.getByText('2.000/2.000')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Gửi' }) as HTMLButtonElement).disabled).toBe(false);
    fireEvent.change(box, { target: { value: 'a'.repeat(2001) } });
    expect(screen.getByText('Tin nhắn vượt quá 2.000 ký tự.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Gửi' }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('T-AD-36 / R-AD-23: chấm "có tin mới", không có số', () => {
  it('tin văn bản của người khác ở nhóm không mở → chấm trên mục và dòng nhóm; tin của mình / tin hệ thống → không; mở nhóm → tắt', async () => {
    mockApi([]);
    renderApp('/');
    const row7 = (await screen.findByText('Hội trà chiều')).closest('a')!;
    const heading = screen.getByRole('heading', { name: 'Nhóm ẩn danh' });
    expect(screen.queryAllByRole('img', { name: 'Có tin mới' })).toHaveLength(0);

    act(() => h.fire('anon:message_new', { groupId: 7, message: msg(1, { type: 'system', alias: null }) }));
    act(() => h.fire('anon:message_new', { groupId: 7, message: msg(2, { mine: true }) }));
    expect(screen.queryAllByRole('img', { name: 'Có tin mới' })).toHaveLength(0);

    act(() => h.fire('anon:message_new', { groupId: 7, message: msg(3, {}) }));
    expect(within(row7).getByRole('img', { name: 'Có tin mới' })).toBeTruthy();
    expect(within(heading).getByRole('img', { name: 'Có tin mới' })).toBeTruthy();
    expect(row7.textContent).toBe('🎭Hội trà chiều'); // không có con số
    const row8 = screen.getByText('Nhóm H').closest('a')!;
    expect(within(row8).queryByRole('img', { name: 'Có tin mới' })).toBeNull();

    fireEvent.click(row7); // mở nhóm → tắt chấm
    await screen.findByText(/Chưa có tin nhắn nào/);
    expect(screen.queryAllByRole('img', { name: 'Có tin mới' })).toHaveLength(0);
    // Đang mở G: tin mới ở G không bật chấm
    act(() => h.fire('anon:message_new', { groupId: 7, message: msg(4, {}) }));
    expect(screen.queryAllByRole('img', { name: 'Có tin mới' })).toHaveLength(0);
  });
});
