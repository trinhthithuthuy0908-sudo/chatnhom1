/** SC-03 danh sách hội thoại (FRS-10, FRS-15): tên người kia, "Bạn: " với tin của mình, badge, "99+", I-CH06. */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MESSAGES, type ConversationSummary } from '@chat/shared';
import { ConversationList } from '../src/components/ConversationList';

const me = { id: 1, username: 'an.nguyen', displayName: 'An Nguyễn' };
const binh = { id: 2, username: 'binh.tran', displayName: 'Bình Trần' };
const cuong = { id: 3, username: 'cuong.le', displayName: 'Cường Lê' };

const conv = (id: number, peer: typeof binh, sender: typeof me, preview: string, unread: number): ConversationSummary => ({
  id,
  type: 'direct',
  name: null,
  peer,
  memberCount: 2,
  myRole: 'member',
  lastMessage: { id: id * 10, type: 'text', sender, createdAt: '2026-11-14T02:05:00.000Z', preview },
  lastMessageAt: '2026-11-14T02:05:00.000Z',
  createdAt: '2026-11-14T01:00:00.000Z',
  unread,
});

const renderList = (items: ConversationSummary[] | null) =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ConversationList items={items} meId={me.id} loadError={false} onRetry={() => {}} />
    </MemoryRouter>,
  );

describe('ConversationList', () => {
  it('danh sách trống → I-CH06', () => {
    renderList([]);
    expect(screen.getByText(MESSAGES['I-CH06'])).toBeTruthy();
  });

  it('hiện tên người kia, trích đoạn (tiền tố "Bạn: " nếu là tin của mình), badge và "99+"; liên kết tới SC-04', () => {
    renderList([conv(5, binh, binh, 'Họp lúc 9 giờ nhé', 3), conv(6, cuong, me, 'Ok anh', 0), conv(7, cuong, cuong, 'x', 150)]);
    const rows = screen.getAllByRole('link');
    expect(rows.map((r) => r.getAttribute('href'))).toEqual(['/c/5', '/c/6', '/c/7']);
    expect(rows[0]!.textContent).toContain('Bình Trần');
    expect(rows[0]!.textContent).toContain('Họp lúc 9 giờ nhé');
    expect(rows[0]!.getAttribute('aria-label')).toBe('Bình Trần, 3 tin chưa đọc');
    expect(rows[1]!.textContent).toContain('Bạn: Ok anh');
    expect(rows[1]!.querySelector('.badge')).toBeNull();
    expect(rows[2]!.querySelector('.badge')?.textContent).toBe('99+');
  });

  it('nhóm: hiện tên nhóm; trích đoạn có thể là tin hệ thống (FRS-14); nhóm chưa có tin vẫn hiện', () => {
    const group: ConversationSummary = {
      ...conv(8, binh, binh, '', 0),
      type: 'group',
      name: 'Phòng Kế hoạch',
      peer: null,
      memberCount: 3,
      lastMessage: { id: 80, type: 'system', sender: null, createdAt: '2026-11-14T02:05:00.000Z', preview: 'An Nguyễn đã thêm Dũng Phạm vào nhóm' },
    };
    const fresh: ConversationSummary = { ...group, id: 9, name: 'Nhóm mới', lastMessage: null, lastMessageAt: null };
    renderList([group, fresh]);
    const rows = screen.getAllByRole('link');
    expect(rows[0]!.textContent).toContain('Phòng Kế hoạch');
    expect(rows[0]!.textContent).toContain('An Nguyễn đã thêm Dũng Phạm vào nhóm');
    expect(rows[0]!.textContent).not.toContain('Bạn:');
    expect(rows[1]!.textContent).toContain('Nhóm mới');
  });
});
