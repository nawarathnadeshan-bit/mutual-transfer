import { describe, expect, it } from "vitest";
import { DEV_HOSPITALS } from "./dev-hospitals";
import { DEV_PROFILES, getDevProfile } from "./dev-profiles";
import { findMutualCycles } from "./matching";

describe("DEV_PROFILES and getDevProfile", () => {
  it("returns the matching profile for a known ID", () => {
    expect(getDevProfile("dev-nisha")?.name).toBe("Nisha Fernando");
  });

  it("returns undefined for unknown or empty IDs", () => {
    expect(getDevProfile("does-not-exist")).toBeUndefined();
    expect(getDevProfile("")).toBeUndefined();
  });

  it("uses unique IDs and emails and valid dev hospital names", () => {
    const ids = DEV_PROFILES.map((profile) => profile.id);
    const emails = DEV_PROFILES.map((profile) => profile.email);
    const hospitalNames = new Set(DEV_HOSPITALS.map((hospital) => hospital.name));

    expect(new Set(ids).size).toBe(DEV_PROFILES.length);
    expect(new Set(emails).size).toBe(DEV_PROFILES.length);

    for (const profile of DEV_PROFILES) {
      expect(hospitalNames.has(profile.currentHospitalName)).toBe(true);
      expect(hospitalNames.has(profile.expectedHospitalName)).toBe(true);
    }
  });

  it("provides demo profiles that form direct, triangle, and square mutual cycles", () => {
    const nodes = DEV_PROFILES.map((profile) => ({
      id: profile.id,
      currentHospitalId: profile.currentHospitalName,
      expectedHospitalId: profile.expectedHospitalName,
    }));

    expect(findMutualCycles(nodes, "dev-nisha").some((cycle) => cycle.type === "direct")).toBe(true);
    expect(findMutualCycles(nodes, "dev-shanika").some((cycle) => cycle.type === "triangle")).toBe(true);
    expect(findMutualCycles(nodes, "dev-harshi").some((cycle) => cycle.type === "square")).toBe(true);
  });
});
