import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ChatList } from "@/components/chat-list";

export default async function ChatsPage() {
  const session = await auth();
  if (!session?.user?.googleId) redirect("/");

  return <ChatList currentUserId={session.user.googleId} />;
}
