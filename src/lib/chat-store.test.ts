import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getChat,
  getChatsForUser,
  getMessages,
  getUnreadChatsForUser,
  localChatTransport,
  markAllChatsRead,
  markChatRead,
  openOrCreateChat,
  sendChatMessage,
} from "./chat-store";

function createStorageMock() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
  };
}

describe("chat-store", () => {
  let storage: ReturnType<typeof createStorageMock>;

  beforeEach(() => {
    storage = createStorageMock();
    vi.stubGlobal("window", { localStorage: storage });
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe("openOrCreateChat", () => {
    it("creates a direct chat with sorted, deduplicated member IDs and marks it unread", () => {
      const chat = openOrCreateChat(["user-b", "user-a", "user-b"], "direct");

      expect(chat).toEqual({
        id: "chat-user-a-user-b",
        memberSetKey: "user-a|user-b",
        memberIds: ["user-a", "user-b"],
        type: "direct",
        matchType: "direct",
        createdAt: "2026-01-01T00:00:00.000Z",
      });
      expect(getUnreadChatsForUser("user-a").map((item) => item.id)).toEqual([chat.id]);
      expect(getUnreadChatsForUser("user-b").map((item) => item.id)).toEqual([chat.id]);
    });

    it("creates group chats for triangle and square matches", () => {
      const triangle = openOrCreateChat(["c", "a", "b"], "triangle");
      const square = openOrCreateChat(["d", "b", "c", "a"], "square");

      expect(triangle.type).toBe("group");
      expect(triangle.matchType).toBe("triangle");
      expect(square.type).toBe("group");
      expect(square.matchType).toBe("square");
    });

    it("returns the existing chat regardless of member order without resetting read state", () => {
      const first = openOrCreateChat(["user-a", "user-b"], "direct");
      markChatRead("user-a", first.id);

      vi.setSystemTime(new Date("2026-01-02T00:00:00.000Z"));
      const second = openOrCreateChat(["user-b", "user-a", "user-a"], "direct");

      expect(second).toEqual(first);
      expect(getChatsForUser("user-a")).toHaveLength(1);
      expect(getUnreadChatsForUser("user-a")).toEqual([]);
    });
  });

  describe("chat lookup", () => {
    it("returns only chats belonging to the requested user", () => {
      const ab = openOrCreateChat(["a", "b"], "direct");
      openOrCreateChat(["b", "c"], "direct");

      expect(getChatsForUser("a")).toEqual([ab]);
      expect(getChatsForUser("d")).toEqual([]);
    });

    it("looks up a chat by ID or returns undefined when missing", () => {
      const chat = openOrCreateChat(["a", "b"], "direct");

      expect(getChat(chat.id)).toEqual(chat);
      expect(getChat("chat-missing")).toBeUndefined();
    });
  });

  describe("sendChatMessage and getMessages", () => {
    it("trims content, stores messages, and marks only other members unread", () => {
      const chat = openOrCreateChat(["a", "b", "c"], "triangle");
      markAllChatsRead("a");
      markAllChatsRead("b");
      markAllChatsRead("c");

      const sent = sendChatMessage(chat.id, "a", "  Hello team!  ");

      expect(sent).not.toBeNull();
      expect(sent).toMatchObject({
        chatId: chat.id,
        senderId: "a",
        content: "Hello team!",
        createdAt: "2026-01-01T00:00:00.000Z",
      });
      expect(getUnreadChatsForUser("a")).toEqual([]);
      expect(getUnreadChatsForUser("b").map((item) => item.id)).toEqual([chat.id]);
      expect(getUnreadChatsForUser("c").map((item) => item.id)).toEqual([chat.id]);
    });

    it("rejects unknown chats, non-members, empty messages, and messages over 2000 characters", () => {
      const chat = openOrCreateChat(["a", "b"], "direct");

      expect(sendChatMessage("missing-chat", "a", "Hello")).toBeNull();
      expect(sendChatMessage(chat.id, "outsider", "Hello")).toBeNull();
      expect(sendChatMessage(chat.id, "a", "   ")).toBeNull();
      expect(sendChatMessage(chat.id, "a", "x".repeat(2001))).toBeNull();
      expect(getMessages(chat.id)).toEqual([]);
    });

    it("accepts a message of exactly 2000 characters", () => {
      const chat = openOrCreateChat(["a", "b"], "direct");
      const content = "x".repeat(2000);

      const sent = sendChatMessage(chat.id, "a", content);

      expect(sent?.content).toBe(content);
      expect(getMessages(chat.id)).toHaveLength(1);
    });

    it("returns messages only for the requested chat sorted ascending by createdAt", () => {
      const chat1 = openOrCreateChat(["a", "b"], "direct");
      const chat2 = openOrCreateChat(["a", "c"], "direct");

      vi.setSystemTime(new Date("2026-01-01T00:02:00.000Z"));
      sendChatMessage(chat1.id, "b", "Second");
      sendChatMessage(chat2.id, "c", "Other chat");

      vi.setSystemTime(new Date("2026-01-01T00:01:00.000Z"));
      sendChatMessage(chat1.id, "a", "First");

      expect(getMessages(chat1.id).map((message) => message.content)).toEqual([
        "First",
        "Second",
      ]);
      expect(getMessages(chat2.id).map((message) => message.content)).toEqual([
        "Other chat",
      ]);
    });
  });

  describe("unread tracking", () => {
    it("clears unread status for a single chat without affecting other chats or users", () => {
      const chat1 = openOrCreateChat(["a", "b"], "direct");
      const chat2 = openOrCreateChat(["a", "c"], "direct");

      markChatRead("a", chat1.id);

      expect(getUnreadChatsForUser("a").map((item) => item.id)).toEqual([chat2.id]);
      expect(getUnreadChatsForUser("b").map((item) => item.id)).toEqual([chat1.id]);
    });

    it("clears all unread chats for one user without affecting other users", () => {
      const chat1 = openOrCreateChat(["a", "b"], "direct");
      openOrCreateChat(["a", "c"], "direct");

      markAllChatsRead("a");

      expect(getUnreadChatsForUser("a")).toEqual([]);
      expect(getUnreadChatsForUser("b").map((item) => item.id)).toEqual([chat1.id]);
    });

    it("excludes unread entries for chats the user is not a member of", () => {
      const chat = openOrCreateChat(["a", "b"], "direct");
      storage.setItem("mutual-demo-unread", JSON.stringify({ outsider: { [chat.id]: true } }));

      expect(getUnreadChatsForUser("outsider")).toEqual([]);
    });
  });

  describe("storage resilience and SSR safety", () => {
    it("falls back to empty state when localStorage contains malformed JSON", () => {
      storage.setItem("mutual-demo-chats", "{not valid json");
      storage.setItem("mutual-demo-messages", "broken");
      storage.setItem("mutual-demo-unread", "invalid");

      expect(getChatsForUser("a")).toEqual([]);
      expect(getMessages("chat-a-b")).toEqual([]);
      expect(getUnreadChatsForUser("a")).toEqual([]);
    });

    it("returns safe defaults when window is undefined", () => {
      vi.stubGlobal("window", undefined);

      expect(getChatsForUser("a")).toEqual([]);
      expect(getChat("chat-a-b")).toBeUndefined();
      expect(getMessages("chat-a-b")).toEqual([]);
      expect(getUnreadChatsForUser("a")).toEqual([]);
      expect(sendChatMessage("chat-a-b", "a", "Hello")).toBeNull();
    });
  });

  it("exposes store functions through localChatTransport", () => {
    expect(localChatTransport.openOrCreate).toBe(openOrCreateChat);
    expect(localChatTransport.list).toBe(getChatsForUser);
    expect(localChatTransport.get).toBe(getChat);
    expect(localChatTransport.messages).toBe(getMessages);
    expect(localChatTransport.send).toBe(sendChatMessage);
  });
});
