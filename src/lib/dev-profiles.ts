export type DevProfile = {
  id: string;
  name: string;
  email: string;
  image: string;
  currentHospitalName: string;
  expectedHospitalName: string;
};

export const DEV_PROFILES: DevProfile[] = [
  { id: "dev-nisha", name: "Nisha Fernando", email: "nisha@example.test", image: "https://i.pravatar.cc/160?img=47", currentHospitalName: "National Hospital of Sri Lanka", expectedHospitalName: "Kandy National Hospital" },
  { id: "dev-kavindi", name: "Kavindi Perera", email: "kavindi@example.test", image: "https://i.pravatar.cc/160?img=32", currentHospitalName: "Kandy National Hospital", expectedHospitalName: "National Hospital of Sri Lanka" },
  { id: "dev-shanika", name: "Shanika Silva", email: "shanika@example.test", image: "https://i.pravatar.cc/160?img=44", currentHospitalName: "Karapitiya Teaching Hospital", expectedHospitalName: "National Hospital of Sri Lanka" },
  { id: "dev-amali", name: "Amali Raj", email: "amali@example.test", image: "https://i.pravatar.cc/160?img=49", currentHospitalName: "National Hospital of Sri Lanka", expectedHospitalName: "Galle General Hospital" },
  { id: "dev-dilani", name: "Dilani Jayasinghe", email: "dilani@example.test", image: "https://i.pravatar.cc/160?img=25", currentHospitalName: "Galle General Hospital", expectedHospitalName: "Karapitiya Teaching Hospital" },
  { id: "dev-harshi", name: "Harshi Mendis", email: "harshi@example.test", image: "https://i.pravatar.cc/160?img=36", currentHospitalName: "Jaffna Teaching Hospital", expectedHospitalName: "Anuradhapura Teaching Hospital" },
  { id: "dev-rashmi", name: "Rashmi Bandara", email: "rashmi@example.test", image: "https://i.pravatar.cc/160?img=45", currentHospitalName: "Anuradhapura Teaching Hospital", expectedHospitalName: "Kurunegala Teaching Hospital" },
  { id: "dev-tharushi", name: "Tharushi Weerasinghe", email: "tharushi@example.test", image: "https://i.pravatar.cc/160?img=29", currentHospitalName: "Kurunegala Teaching Hospital", expectedHospitalName: "Colombo South Teaching Hospital" },
  { id: "dev-priyanka", name: "Priyanka Jayawardena", email: "priyanka@example.test", image: "https://i.pravatar.cc/160?img=48", currentHospitalName: "Colombo South Teaching Hospital", expectedHospitalName: "Jaffna Teaching Hospital" },
];

export function getDevProfile(id: string) {
  return DEV_PROFILES.find((profile) => profile.id === id);
}
