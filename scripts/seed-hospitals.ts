import "dotenv/config";
import { connectToDatabase } from "../src/lib/mongodb";
import { HospitalModel } from "../src/models/hospital";

const hospitals = [
  { name: "National Hospital of Sri Lanka", district: "Colombo", province: "Western" },
  { name: "Colombo South Teaching Hospital", district: "Colombo", province: "Western" },
  { name: "Kandy National Hospital", district: "Kandy", province: "Central" },
  { name: "Peradeniya Teaching Hospital", district: "Kandy", province: "Central" },
  { name: "Karapitiya Teaching Hospital", district: "Galle", province: "Southern" },
  { name: "Galle General Hospital", district: "Galle", province: "Southern" },
  { name: "Anuradhapura Teaching Hospital", district: "Anuradhapura", province: "North Central" },
  { name: "Jaffna Teaching Hospital", district: "Jaffna", province: "Northern" },
  { name: "Batticaloa Teaching Hospital", district: "Batticaloa", province: "Eastern" },
  { name: "Kurunegala Teaching Hospital", district: "Kurunegala", province: "North Western" },
  { name: "Badulla General Hospital", district: "Badulla", province: "Uva" },
  { name: "Ratnapura Teaching Hospital", district: "Ratnapura", province: "Sabaragamuwa" },
];

async function seedHospitals() {
  await connectToDatabase();

  for (const hospital of hospitals) {
    await HospitalModel.updateOne(
      { name: hospital.name },
      { $set: hospital },
      { upsert: true }
    );
  }

  console.log(`Seeded ${hospitals.length} hospitals.`);
  process.exit(0);
}

seedHospitals().catch((error) => {
  console.error(error);
  process.exit(1);
});
