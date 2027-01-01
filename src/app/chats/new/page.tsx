import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { OpenChat } from "@/components/open-chat";

export default async function OpenChatPage({ searchParams }: { searchParams: Promise<{ members?: string; match?: string }> }) {
  const session = await auth();
  if (!session?.user?.googleId) redirect("/");

  const params = await searchParams;
  return (
    <OpenChat
      currentUserId={session.user.googleId}
      memberIds={params.members?.split(",").filter(Boolean) ?? []}
      matchType={params.match === "triangle" || params.match === "square" ? params.match : "direct"}
    />
  );
}
