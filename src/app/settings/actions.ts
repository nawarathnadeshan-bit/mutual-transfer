"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { HospitalModel } from "@/models/hospital";
import { UserModel } from "@/models/user";

const settingsSchema = z.object({
  currentHospitalId: z.string().min(1),
  expectedHospitalId: z.string().min(1),
});

export async function updateHospitals(formData: FormData) {
  const session = await auth();
  if (!session?.user?.googleId) redirect("/");

  const parsed = settingsSchema.safeParse({
    currentHospitalId: formData.get("currentHospitalId"),
    expectedHospitalId: formData.get("expectedHospitalId"),
  });
  if (!parsed.success) throw new Error("Please select both hospitals.");

  if (!process.env.MONGODB_URI) {
    redirect("/settings?saved=1");
  }

  await connectToDatabase();
  const [current, expected] = await Promise.all([
    HospitalModel.findById(parsed.data.currentHospitalId),
    HospitalModel.findById(parsed.data.expectedHospitalId),
  ]);
  if (!current || !expected) throw new Error("One or both hospitals are invalid.");

  await UserModel.updateOne(
    { googleId: session.user.googleId },
    {
      $set: {
        currentHospitalId: current._id,
        expectedHospitalId: expected._id,
      },
    }
  );

  redirect("/settings?saved=1");
}
