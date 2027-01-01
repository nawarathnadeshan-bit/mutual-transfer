import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/user";
import { HospitalModel } from "@/models/hospital";
import { HospitalPicker } from "@/components/hospital-picker";
import { DEV_HOSPITALS } from "@/lib/dev-hospitals";
import { saveOnboarding } from "./actions";

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user?.googleId) redirect("/");

  let hospitals = DEV_HOSPITALS;

  if (process.env.MONGODB_URI) {
    await connectToDatabase();
    const [user, hospitalDocs] = await Promise.all([
      UserModel.findOne({ googleId: session.user.googleId }).lean(),
      HospitalModel.find({}).sort({ name: 1 }).lean(),
    ]);

    if (user?.onboardingCompleted) redirect("/dashboard");
    hospitals = hospitalDocs.map((hospital) => ({
      _id: String(hospital._id),
      name: hospital.name,
      district: hospital.district,
      province: hospital.province,
    }));
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-950/5 sm:p-8">
        <p className="text-sm font-semibold text-emerald-700">First-time setup</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">Set your transfer hospitals</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Choose only from seeded Sri Lankan government hospitals.</p>

        <form action={saveOnboarding} className="mt-7 space-y-6">
          <HospitalPicker name="currentHospitalId" label="Current hospital" hospitals={hospitals} />
          <HospitalPicker name="expectedHospitalId" label="Expected hospital" hospitals={hospitals} />
          <button type="submit" className="h-12 w-full rounded-xl bg-emerald-600 px-5 font-semibold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200">
            Save and continue
          </button>
        </form>
      </section>
    </main>
  );
}
