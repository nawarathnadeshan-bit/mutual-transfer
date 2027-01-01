import { signIn } from "@/lib/auth";
import { isDevAuthEnabled } from "@/lib/auth-mode";
import { DEV_PROFILES } from "@/lib/dev-profiles";

const devAuthEnabled = isDevAuthEnabled();

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <section className="w-full max-w-2xl rounded-3xl border border-emerald-100 bg-white p-6 text-center shadow-xl shadow-emerald-950/5 sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-2xl text-white" aria-hidden="true">
          MT
        </div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
          Nursing Mutual Transfers
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Find the right transfer together
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-slate-600">
          Development mode uses sample nurse profiles. No Google account or real user data is accessed.
        </p>

        {devAuthEnabled ? (
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {DEV_PROFILES.map((profile) => (
              <form
                key={profile.id}
                action={async () => {
                  "use server";
                  await signIn("credentials", { profileId: profile.id, redirectTo: "/dashboard" });
                }}
              >
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100"
                >
                  <img src={profile.image} alt="" className="h-11 w-11 rounded-full object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-slate-950">{profile.name}</span>
                    <span className="block truncate text-xs text-slate-500">Development profile</span>
                  </span>
                </button>
              </form>
            ))}
          </div>
        ) : (
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/dashboard" });
            }}
            className="mt-8"
          >
            <button type="submit" className="h-12 w-full rounded-xl bg-emerald-600 px-5 font-semibold text-white transition hover:bg-emerald-700">
              Sign in with Google
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
