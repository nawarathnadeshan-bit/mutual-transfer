import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/user";
import { HospitalModel } from "@/models/hospital";
import { DEV_PROFILES, getDevProfile, type DevProfile } from "@/lib/dev-profiles";
import { findMutualCycles, type MutualCycle } from "@/lib/matching";
import { NotificationBell } from "@/components/notification-bell";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.googleId) redirect("/");

  let profile = getDevProfile(session.user.googleId);
  let currentHospitalName = profile?.currentHospitalName ?? "National Hospital of Sri Lanka";
  let expectedHospitalName = profile?.expectedHospitalName ?? "Kandy National Hospital";
  let displayProfiles: DevProfile[] = DEV_PROFILES;
  let matchCycles: MutualCycle[] = [];

  if (process.env.MONGODB_URI) {
    await connectToDatabase();
    const user = await UserModel.findOne({ googleId: session.user.googleId }).lean();
    if (!user || !user.onboardingCompleted) redirect("/onboarding");

    const users = await UserModel.find({ onboardingCompleted: true }).populate("currentHospitalId expectedHospitalId").lean();
    const dbProfiles: DevProfile[] = users.map((dbUser) => {
      const current = dbUser.currentHospitalId as unknown as { _id?: unknown; name?: string };
      const expected = dbUser.expectedHospitalId as unknown as { _id?: unknown; name?: string };
      return {
        id: String(dbUser.googleId),
        name: String(dbUser.name),
        email: "",
        image: String(dbUser.image ?? ""),
        currentHospitalName: current?.name ?? "Not set",
        expectedHospitalName: expected?.name ?? "Not set",
      };
    });

    displayProfiles = dbProfiles;
    profile = dbProfiles.find((item) => item.id === session.user.googleId);

    const nodes = users.map((dbUser) => {
      const current = dbUser.currentHospitalId as unknown as { _id?: unknown };
      const expected = dbUser.expectedHospitalId as unknown as { _id?: unknown };
      return {
        id: String(dbUser.googleId),
        currentHospitalId: String(current?._id ?? dbUser.currentHospitalId),
        expectedHospitalId: String(expected?._id ?? dbUser.expectedHospitalId),
      };
    });
    matchCycles = findMutualCycles(nodes, session.user.googleId);

    const [currentHospital, expectedHospital] = await Promise.all([
      HospitalModel.findById(user.currentHospitalId).lean(),
      HospitalModel.findById(user.expectedHospitalId).lean(),
    ]);
    currentHospitalName = currentHospital?.name ?? "Not set";
    expectedHospitalName = expectedHospital?.name ?? "Not set";
  } else {
    const nodes = DEV_PROFILES.map((item) => ({
      id: item.id,
      currentHospitalId: item.currentHospitalName,
      expectedHospitalId: item.expectedHospitalName,
    }));
    matchCycles = findMutualCycles(nodes, session.user.googleId);
  }

  const badgeLabels = {
    direct: "Direct Mutual",
    triangle: "Triangle Mutual",
    square: "Square Mutual",
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6">
      <header className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex min-w-0 items-center gap-3">
          {profile?.image ? <img src={profile.image} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" /> : null}
          <div className="min-w-0">
            <p className="truncate font-bold text-slate-950">{profile?.name ?? session.user.name}</p>
            <p className="text-xs text-emerald-700">Development profile</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <NotificationBell currentUserId={session.user.googleId} />
          <Link href="/chats" className="hidden rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex">
            Chats
          </Link>
          <Link href="/settings" className="hidden rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex">
            Settings
          </Link>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }} className="hidden sm:block">
            <button type="submit" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Sign out</button>
          </form>
        </div>
      </header>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Current hospital</p>
          <p className="mt-2 font-bold text-slate-950">{currentHospitalName}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Expected hospital</p>
          <p className="mt-2 font-bold text-slate-950">{expectedHospitalName}</p>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold text-emerald-700">Available options</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-950">Mutual matches</h1>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">{matchCycles.length}</span>
        </div>

        {matchCycles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <h2 className="text-xl font-bold text-slate-950">No mutual matches yet</h2>
            <p className="mt-2 text-sm text-slate-600">Try another development profile or change your transfer hospitals.</p>
          </div>
        ) : (
          <div className="grid gap-5">
            {matchCycles.map((cycle) => {
              const members = cycle.memberIds
                .map((id) => displayProfiles.find((item) => item.id === id))
                .filter((item): item is DevProfile => Boolean(item));

              return (
                <article key={cycle.memberIds.join("-")} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${cycle.type === "direct" ? "bg-blue-50 text-blue-700" : cycle.type === "triangle" ? "bg-violet-50 text-violet-700" : "bg-amber-50 text-amber-800"}`}>
                      {badgeLabels[cycle.type]}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{members.length} nurse{members.length === 1 ? "" : "s"}</span>
                  </div>

                  {cycle.type !== "direct" ? (
                    <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Transfer flow</p>
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-800">
                        {members.map((member, index) => (
                          <span key={member.id} className="flex items-center gap-2">
                            <span className="rounded-lg bg-white px-2.5 py-1.5 shadow-sm">{member.currentHospitalName}</span>
                            {index < members.length - 1 ? <span className="text-emerald-600">→</span> : <span className="text-emerald-600">→ {members[0].currentHospitalName}</span>}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
                    {members.map((member) => (
                      <div key={member.id} className="rounded-xl border border-slate-200 p-3">
                        <div className="flex items-center gap-3">
                          {member.image ? <img src={member.image} alt="" className="h-10 w-10 rounded-full object-cover" /> : null}
                          <p className="text-sm font-bold text-slate-950">{member.name}</p>
                        </div>
                        <div className="mt-3 space-y-1 text-xs">
                          <p><span className="text-slate-500">From:</span> <strong className="text-slate-800">{member.currentHospitalName}</strong></p>
                          <p><span className="text-slate-500">To:</span> <strong className="text-emerald-700">{member.expectedHospitalName}</strong></p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 p-4">
                    <Link
                      href={`/chats/new?members=${encodeURIComponent(cycle.memberIds.join(","))}&match=${cycle.type}`}
                      className="inline-flex w-full justify-center rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white sm:w-auto"
                    >
                      {cycle.type === "direct" ? "Chat" : "Create Group Chat"}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white px-4 py-2 sm:hidden" aria-label="Mobile navigation">
        <div className="mx-auto flex max-w-sm justify-around">
          <Link href="/dashboard" className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
            Matches
          </Link>
          <Link href="/chats" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600">
            Chats
          </Link>
          <Link href="/settings" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600">
            Settings
          </Link>
        </div>
      </nav>
    </main>
  );
}
