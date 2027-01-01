"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEV_PROFILES } from "@/lib/dev-profiles";
import {
  getUnreadChatsForUser,
  markAllChatsRead,
  markChatRead,
  type ChatRecord,
} from "@/lib/chat-store";

export function NotificationBell({ currentUserId }: { currentUserId: string }) {
  const [unreadChats, setUnreadChats] = useState<ChatRecord[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const refresh = () => setUnreadChats(getUnreadChatsForUser(currentUserId));
    refresh();
    const timer = window.setInterval(refresh, 2000);
    return () => window.clearInterval(timer);
  }, [currentUserId]);

  function openNotification(chatId: string) {
    markChatRead(currentUserId, chatId);
    setUnreadChats(getUnreadChatsForUser(currentUserId));
    setOpen(false);
  }

  function markAllRead() {
    markAllChatsRead(currentUserId);
    setUnreadChats([]);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`${unreadChats.length} unread chat notifications`}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082A23.848 23.848 0 0 0 18 16.75V10a6 6 0 1 0-12 0v6.75a23.848 23.848 0 0 0 3.143.332M14.857 17.082a4 4 0 0 1-5.714 0M14.857 17.082h-5.714" />
        </svg>
        {unreadChats.length > 0 ? (
          <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadChats.length > 99 ? "99+" : unreadChats.length}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed left-4 right-4 top-20 z-50 max-h-[70vh] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:w-80">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="font-bold text-slate-950">Notifications</p>
            {unreadChats.length > 0 ? (
              <button type="button" onClick={markAllRead} className="text-xs font-bold text-emerald-700 hover:text-emerald-800">
                Mark all as read
              </button>
            ) : null}
          </div>

          {unreadChats.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-slate-500">No unread chats</p>
          ) : (
            <div className="max-h-80 overflow-y-auto p-2">
              {unreadChats.map((chat) => {
                const members = chat.memberIds
                  .filter((id) => id !== currentUserId)
                  .map((id) => DEV_PROFILES.find((profile) => profile.id === id))
                  .filter(Boolean);
                const title = members.map((member) => member?.name).join(", ") || "Mutual chat";

                return (
                  <Link
                    key={chat.id}
                    href={`/chats/${chat.id}`}
                    onClick={() => openNotification(chat.id)}
                    className="block rounded-xl px-3 py-3 hover:bg-emerald-50"
                  >
                    <p className="text-sm font-bold text-slate-950">New message in {title}</p>
                    <p className="mt-1 text-xs font-semibold capitalize text-emerald-700">{chat.matchType} mutual</p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
