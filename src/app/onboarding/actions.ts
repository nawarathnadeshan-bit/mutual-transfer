"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/user";
import { HospitalModel } from "@/models/hospital";
import { getDevProfile } from "@/lib/dev-profiles";

const onboardingSchema = z.object({
  currentHospitalId: z.string().min(1),
  expectedHospitalId: z.string().min(1),
});

export async function saveOnboarding(formData: FormData) {
  const session = await auth();
  if (!session?.user?.googleId) redirect("/");

  const parsed = onboardingSchema.safeParse({
    currentHospitalId: formData.get("currentHospitalId"),
    expectedHospitalId: formData.get("expectedHospitalId"),
  });
  if (!parsed.success) throw new Error("Please select both hospitals.");

  if (!process.env.MONGODB_URI) {
    redirect("/dashboard");
  }

  await connectToDatabase();
  const [current, expected] = await Promise.all([
    HospitalModel.findById(parsed.data.currentHospitalId),
    HospitalModel.findById(parsed.data.expectedHospitalId),
  ]);
  if (!current || !expected) throw new Error("One or both hospitals are invalid.");

  const devProfile = getDevProfile(session.user.googleId);
  await UserModel.updateOne(
    { googleId: session.user.googleId },
    {
      $set: {
        googleId: session.user.googleId,
        name: devProfile?.name ?? session.user.name ?? "Nurse",
        email: devProfile?.email ?? session.user.email ?? "unknown@example.invalid",
        image: devProfile?.image ?? session.user.image ?? undefined,
        currentHospitalId: current._id,
        expectedHospitalId: expected._id,
        profession: "nurse",
        onboardingCompleted: true,
      },
    },
    { upsert: true }
  );

  redirect("/dashboard");
}
