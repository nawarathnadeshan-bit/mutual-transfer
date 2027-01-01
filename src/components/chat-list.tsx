"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEV_PROFILES } from "@/lib/dev-profiles";
import { getChatsForUser, type ChatRecord } from "@/lib/chat-store";
import { NotificationBell } from "@/components/notification-bell";

export function ChatList({ currentUserId }: { currentUserId: string }) {
  const [chats, setChats] = useState<ChatRecord[]>([]);

  useEffect(() => {
    const refresh = () => setChats(getChatsForUser(currentUserId));
    refresh();
    const timer = window.setInterval(refresh, 2000);
    return () => window.clearInterval(timer);
  }, [currentUserId]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-4 py-8 pb-24 sm:px-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Your conversations</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-950">Chats</h1>
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell currentUserId={currentUserId} />
          <Link href="/dashboard" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">Dashboard</Link>
        </div>
      </header>

      {chats.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-lg font-bold text-slate-950">No chats yet</h2>
          <p className="mt-2 text-sm text-slate-600">Open a mutual match from the dashboard to start a conversation.</p>
          <Link href="/dashboard" className="mt-5 inline-flex rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white">View matches</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-3">
          {chats.map((chat) => {
            const members = chat.memberIds
              .filter((id) => id !== currentUserId)
              .map((id) => DEV_PROFILES.find((profile) => profile.id === id))
              .filter(Boolean);
            const title = members.map((member) => member?.name).join(", ");

            return (
              <Link key={chat.id} href={`/chats/${chat.id}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/30">
                <div className="flex -space-x-2">
                  {members.slice(0, 3).map((member) => member?.image ? (
                    <img key={member.id} src={member.image} alt="" className="h-11 w-11 rounded-full border-2 border-white object-cover" />
                  ) : null)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-950">{title || "Mutual chat"}</p>
                  <p className="mt-1 text-xs font-semibold capitalize text-emerald-700">{chat.matchType} mutual</p>
                </div>
                <span aria-hidden="true" className="text-slate-400">→</span>
              </Link>
            );
          })}
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white px-4 py-2 sm:hidden" aria-label="Mobile navigation">
        <div className="mx-auto flex max-w-sm justify-around">
          <Link href="/dashboard" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600">Matches</Link>
          <Link href="/chats" className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">Chats</Link>
          <Link href="/settings" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600">Settings</Link>
        </div>
      </nav>
    </main>
  );
}
