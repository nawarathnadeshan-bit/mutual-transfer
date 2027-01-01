import dns from "node:dns";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dns.setServers(["1.1.1.1", "8.8.8.8"]);

async function seedDevUsers() {
  const { connectToDatabase } = await import("../src/lib/mongodb");
  const { DEV_PROFILES } = await import("../src/lib/dev-profiles");
  const { HospitalModel } = await import("../src/models/hospital");
  const { UserModel } = await import("../src/models/user");

  await connectToDatabase();

  for (const profile of DEV_PROFILES) {
    const currentHospital = await HospitalModel.findOne({ name: profile.currentHospitalName });
    const expectedHospital = await HospitalModel.findOne({ name: profile.expectedHospitalName });

    if (!currentHospital || !expectedHospital) {
      throw new Error(`Missing seed hospital for ${profile.name}. Run npm run seed:hospitals first.`);
    }

    await UserModel.updateOne(
      { googleId: profile.id },
      {
        $set: {
          googleId: profile.id,
          name: profile.name,
          email: profile.email,
          image: profile.image,
          currentHospitalId: currentHospital._id,
          expectedHospitalId: expectedHospital._id,
          profession: "nurse",
          onboardingCompleted: true,
        },
      },
      { upsert: true }
    );
  }

  console.log(`Seeded ${DEV_PROFILES.length} development nurse profiles.`);
  process.exit(0);
}

seedDevUsers().catch((error) => {
  console.error(error);
  process.exit(1);
});
