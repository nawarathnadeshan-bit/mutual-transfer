"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DEV_PROFILES } from "@/lib/dev-profiles";
import { getChat, getMessages, markChatRead, sendChatMessage, type ChatMessage, type ChatRecord } from "@/lib/chat-store";
import { NotificationBell } from "@/components/notification-bell";

export function ChatConversation({ chatId, currentUserId }: { chatId: string; currentUserId: string }) {
  const [chat, setChat] = useState<ChatRecord | null | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: number | undefined;
    const timeout = window.setTimeout(() => {
      const fetchedChat = getChat(chatId);
      setChat(fetchedChat ?? null);

      if (!fetchedChat?.memberIds.includes(currentUserId)) return;

      markChatRead(currentUserId, chatId);
      const refresh = () => setMessages(getMessages(chatId));
      refresh();
      timer = window.setInterval(refresh, 2000);
    }, 0);

    return () => {
      window.clearTimeout(timeout);
      if (timer) window.clearInterval(timer);
    };
  }, [chatId, currentUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (chat === undefined) {
    return null;
  }

  if (!chat) {
    return <main className="mx-auto max-w-3xl px-4 py-10"><p className="rounded-xl bg-red-50 p-4 text-red-700">Chat not found.</p></main>;
  }

  if (!chat.memberIds.includes(currentUserId)) {
    return <main className="mx-auto max-w-3xl px-4 py-10"><p className="rounded-xl bg-red-50 p-4 text-red-700">You are not a member of this chat.</p></main>;
  }

  const members = chat.memberIds
    .filter((id) => id !== currentUserId)
    .map((id) => DEV_PROFILES.find((profile) => profile.id === id))
    .filter(Boolean);
  const title = members.map((member) => member?.name).join(", ");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) return;

    const sent = sendChatMessage(chatId, currentUserId, text);
    if (!sent) {
      setError("Message could not be sent.");
      return;
    }
    setError("");
    setText("");
    setMessages(getMessages(chatId));
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-3 py-4 sm:px-6 sm:py-8">
      <header className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <Link href="/chats" className="rounded-lg px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100">←</Link>
        <div className="flex -space-x-2">
          {members.slice(0, 3).map((member) => member?.image ? <img key={member.id} src={member.image} alt="" className="h-10 w-10 rounded-full border-2 border-white object-cover" /> : null)}
        </div>
        <div className="min-w-0">
          <h1 className="truncate font-bold text-slate-950">{title}</h1>
          <p className="text-xs font-semibold capitalize text-emerald-700">{chat.matchType} mutual</p>
        </div>
        <div className="ml-auto"><NotificationBell currentUserId={currentUserId} /></div>
      </header>

      <section className="mt-4 flex-1 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-5" aria-label="Messages">
        {messages.length === 0 ? (
          <div className="flex h-full min-h-72 items-center justify-center text-center">
            <div>
              <p className="font-bold text-slate-800">Start the conversation</p>
              <p className="mt-1 text-sm text-slate-500">Only members of this mutual can view these messages.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => {
              const sender = DEV_PROFILES.find((profile) => profile.id === message.senderId);
              const own = message.senderId === currentUserId;
              return (
                <div key={message.id} className={`flex items-end gap-2 ${own ? "justify-end" : "justify-start"}`}>
                  {!own ? sender?.image ? <img src={sender.image} alt="" className="h-8 w-8 rounded-full object-cover" /> : null : null}
                  <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${own ? "rounded-br-md bg-emerald-600 text-white" : "rounded-bl-md border border-slate-200 bg-white text-slate-900"}`}>
                    {!own ? <p className="mb-1 text-xs font-bold text-slate-600">{sender?.name ?? "Nurse"}</p> : null}
                    <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
                    <time className={`mt-1 block text-[10px] ${own ? "text-emerald-100" : "text-slate-400"}`}>
                      {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </time>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </section>

      <form onSubmit={submit} className="mt-3 flex gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        <label htmlFor="message" className="sr-only">Message</label>
        <input
          id="message"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={2000}
          placeholder="Write a message..."
          className="min-w-0 flex-1 rounded-xl px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-200"
        />
        <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700">Send</button>
      </form>
      {error ? <p className="mt-2 text-sm text-red-600" role="alert">{error}</p> : null}
    </main>
  );
}
