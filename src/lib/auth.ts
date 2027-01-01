import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { isDevAuthEnabled } from "./auth-mode";
import { getDevProfile } from "./dev-profiles";

const devAuthEnabled = isDevAuthEnabled();

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    ...(devAuthEnabled
      ? [
          Credentials({
            name: "Development profile",
            credentials: { profileId: { label: "Profile", type: "text" } },
            async authorize(credentials) {
              const profile = getDevProfile(String(credentials?.profileId ?? ""));
              if (!profile) return null;

              return {
                id: profile.id,
                googleId: profile.id,
                name: profile.name,
                email: profile.email,
                image: profile.image,
              };
            },
          }),
        ]
      : [Google]),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/" },
  callbacks: {
    async jwt({ token, account, profile, user }) {
      if (devAuthEnabled && user?.googleId) {
        token.googleId = user.googleId as string;
      } else if (account?.provider === "google" && profile?.sub) {
        token.googleId = profile.sub;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.googleId) {
        session.user.googleId = token.googleId as string;
      }
      return session;
    },
  },
});
