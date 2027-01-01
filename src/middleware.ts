export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding/:path*", "/settings/:path*", "/chats/:path*", "/api/profile/:path*", "/api/chats/:path*", "/api/notifications/:path*"],
};
