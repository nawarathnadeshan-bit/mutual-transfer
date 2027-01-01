export type ChatMatchType = "direct" | "triangle" | "square";

export type ChatRecord = {
  id: string;
  memberSetKey: string;
  memberIds: string[];
  type: "direct" | "group";
  matchType: ChatMatchType;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  createdAt: string;
};

const CHATS_KEY = "mutual-demo-chats";
const MESSAGES_KEY = "mutual-demo-messages";
const UNREAD_KEY = "mutual-demo-unread";

type UnreadMap = Record<string, Record<string, boolean>>;

function memberSetKey(memberIds: string[]) {
  return [...new Set(memberIds)].sort().join("|");
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function readUnread(): UnreadMap {
  return read<UnreadMap>(UNREAD_KEY, {});
}

function setUnread(chatId: string, memberIds: string[], unread: boolean, exceptUserId?: string) {
  const unreadMap = readUnread();
  for (const memberId of memberIds) {
    if (memberId === exceptUserId) continue;
    unreadMap[memberId] ??= {};
    unreadMap[memberId][chatId] = unread;
  }
  write(UNREAD_KEY, unreadMap);
}

export function markChatRead(userId: string, chatId: string) {
  const unreadMap = readUnread();
  unreadMap[userId] ??= {};
  unreadMap[userId][chatId] = false;
  write(UNREAD_KEY, unreadMap);
}

export function markAllChatsRead(userId: string) {
  const unreadMap = readUnread();
  unreadMap[userId] = {};
  write(UNREAD_KEY, unreadMap);
}

export function openOrCreateChat(memberIds: string[], matchType: ChatMatchType) {
  const uniqueMembers = [...new Set(memberIds)].sort();
  const key = memberSetKey(uniqueMembers);
  const chats = read<ChatRecord[]>(CHATS_KEY, []);
  const existing = chats.find((chat) => chat.memberSetKey === key);
  if (existing) return existing;

  const chat: ChatRecord = {
    id: `chat-${key.split("|").join("-")}`,
    memberSetKey: key,
    memberIds: uniqueMembers,
    type: matchType === "direct" ? "direct" : "group",
    matchType,
    createdAt: new Date().toISOString(),
  };
  write(CHATS_KEY, [chat, ...chats]);
  setUnread(chat.id, uniqueMembers, true);
  return chat;
}

export function getChatsForUser(userId: string) {
  return read<ChatRecord[]>(CHATS_KEY, []).filter((chat) => chat.memberIds.includes(userId));
}

export function getChat(chatId: string) {
  return read<ChatRecord[]>(CHATS_KEY, []).find((chat) => chat.id === chatId);
}

export function getMessages(chatId: string) {
  return read<ChatMessage[]>(MESSAGES_KEY, [])
    .filter((message) => message.chatId === chatId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function sendChatMessage(chatId: string, senderId: string, content: string) {
  const text = content.trim();
  const chat = getChat(chatId);
  if (!chat?.memberIds.includes(senderId) || !text || text.length > 2000) return null;

  const message: ChatMessage = {
    id: `message-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    chatId,
    senderId,
    content: text,
    createdAt: new Date().toISOString(),
  };
  const messages = read<ChatMessage[]>(MESSAGES_KEY, []);
  write(MESSAGES_KEY, [...messages, message]);
  setUnread(chatId, chat.memberIds, true, senderId);
  return message;
}

export function getUnreadChatsForUser(userId: string) {
  const unreadMap = readUnread()[userId] ?? {};
  return read<ChatRecord[]>(CHATS_KEY, []).filter(
    (chat) => chat.memberIds.includes(userId) && unreadMap[chat.id] === true
  );
}

export interface ChatTransport {
  openOrCreate(memberIds: string[], matchType: ChatMatchType): ChatRecord;
  list(userId: string): ChatRecord[];
  get(chatId: string): ChatRecord | undefined;
  messages(chatId: string): ChatMessage[];
  send(chatId: string, senderId: string, content: string): ChatMessage | null;
}

export const localChatTransport: ChatTransport = {
  openOrCreate: openOrCreateChat,
  list: getChatsForUser,
  get: getChat,
  messages: getMessages,
  send: sendChatMessage,
};
