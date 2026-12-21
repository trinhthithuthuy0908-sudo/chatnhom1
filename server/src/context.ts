/** Các phụ thuộc dùng chung, truyền tường minh vào app, service và realtime (dễ thay khi test). */
import type { Config } from './config';
import type { Logger } from './logging';
import type { RealtimeHub } from './realtime/hub';
import type { Db } from './storage/db';
import { anonRepo, type AnonRepo } from './storage/repositories/anon.repo';
import { conversationsRepo, type ConversationsRepo } from './storage/repositories/conversations.repo';
import { cursorsRepo, type CursorsRepo } from './storage/repositories/cursors.repo';
import { membersRepo, type MembersRepo } from './storage/repositories/members.repo';
import { messagesRepo, type MessagesRepo } from './storage/repositories/messages.repo';
import { sessionsRepo, type SessionsRepo } from './storage/repositories/sessions.repo';
import { usersRepo, type UsersRepo } from './storage/repositories/users.repo';

export type AppContext = {
  config: Config;
  db: Db;
  log: Logger;
  /** Đồng hồ của máy chủ; test thay được để giả lập phiên hết hạn (T-AUTH-08) */
  clock: () => Date;
  realtime: RealtimeHub;
  repos: {
    users: UsersRepo;
    sessions: SessionsRepo;
    conversations: ConversationsRepo;
    members: MembersRepo;
    messages: MessagesRepo;
    cursors: CursorsRepo;
    /** AD – Nhóm chat ẩn danh (LLD 3.14.1) */
    anon: AnonRepo;
  };
};

export function createContext(deps: Omit<AppContext, 'repos'>): AppContext {
  const { db } = deps;
  return {
    ...deps,
    repos: {
      users: usersRepo(db),
      sessions: sessionsRepo(db),
      conversations: conversationsRepo(db),
      members: membersRepo(db),
      messages: messagesRepo(db),
      cursors: cursorsRepo(db),
      anon: anonRepo(db),
    },
  };
}
