"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { localChatTransport, type ChatMatchType } from "@/lib/chat-store";

export function OpenChat({
  currentUserId,
  memberIds,
  matchType,
}: {
  currentUserId: string;
  memberIds: string[];
  matchType: ChatMatchType;
}) {
  const router = useRouter();

  useEffect(() => {
    const members = [...new Set([currentUserId, ...memberIds])];
    if (members.length < 2) {
      router.replace("/dashboard");
      return;
    }

    const chat = localChatTransport.openOrCreate(members, matchType);
    router.replace(`/chats/${chat.id}`);
  }, [currentUserId, memberIds, matchType, router]);

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <p className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-600 shadow-sm">Opening mutual chat...</p>
    </main>
  );
}
