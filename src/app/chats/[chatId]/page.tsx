import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ChatConversation } from "@/components/chat-conversation";

export default async function ConversationPage({ params }: { params: Promise<{ chatId: string }> }) {
  const session = await auth();
  if (!session?.user?.googleId) redirect("/");

  const { chatId } = await params;
  return <ChatConversation chatId={chatId} currentUserId={session.user.googleId} />;
}
