import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/user";
import { HospitalModel } from "@/models/hospital";
import { HospitalPicker } from "@/components/hospital-picker";
import { DEV_HOSPITALS } from "@/lib/dev-hospitals";
import { getDevProfile } from "@/lib/dev-profiles";
import { updateHospitals } from "./actions";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const session = await auth();
  if (!session?.user?.googleId) redirect("/");

  let hospitals = DEV_HOSPITALS;
  let currentHospitalId: string | undefined;
  let expectedHospitalId: string | undefined;

  if (process.env.MONGODB_URI) {
    await connectToDatabase();
    const [user, hospitalDocs] = await Promise.all([
      UserModel.findOne({ googleId: session.user.googleId }).lean(),
      HospitalModel.find({}).sort({ name: 1 }).lean(),
    ]);
    if (!user) redirect("/onboarding");

    hospitals = hospitalDocs.map((hospital) => ({
      _id: String(hospital._id),
      name: hospital.name,
      district: hospital.district,
      province: hospital.province,
    }));
    currentHospitalId = user.currentHospitalId ? String(user.currentHospitalId) : undefined;
    expectedHospitalId = user.expectedHospitalId ? String(user.expectedHospitalId) : undefined;
  } else {
    const profile = getDevProfile(session.user.googleId);
    currentHospitalId = DEV_HOSPITALS.find((hospital) => hospital.name === profile?.currentHospitalName)?._id;
    expectedHospitalId = DEV_HOSPITALS.find((hospital) => hospital.name === profile?.expectedHospitalName)?._id;
  }

  const params = await searchParams;

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-950/5 sm:p-8">
        <p className="text-sm font-semibold text-emerald-700">Account settings</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">Change transfer hospitals</h1>
        {params.saved ? <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">Hospitals updated successfully.</p> : null}

        <form action={updateHospitals} className="mt-7 space-y-6">
          <HospitalPicker name="currentHospitalId" label="Current hospital" hospitals={hospitals} defaultValue={currentHospitalId} />
          <HospitalPicker name="expectedHospitalId" label="Expected hospital" hospitals={hospitals} defaultValue={expectedHospitalId} />
          <button type="submit" className="h-12 w-full rounded-xl bg-emerald-600 px-5 font-semibold text-white hover:bg-emerald-700">
            Save changes
          </button>
        </form>
      </section>
    </main>
  );
}
