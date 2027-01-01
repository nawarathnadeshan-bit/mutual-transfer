import { describe, expect, it } from "vitest";
import { findMutualCycles, type MatchUser } from "./matching";

function user(id: string, current: string, expected: string): MatchUser {
  return { id, currentHospitalId: current, expectedHospitalId: expected };
}

describe("findMutualCycles", () => {
  it("finds a direct two-person mutual", () => {
    const users = [user("a", "X", "Y"), user("b", "Y", "X")];
    expect(findMutualCycles(users, "a")).toEqual([
      { memberIds: ["a", "b"], type: "direct" },
    ]);
  });

  it("finds a triangle mutual", () => {
    const users = [
      user("a", "X", "Y"),
      user("b", "Y", "Z"),
      user("c", "Z", "X"),
    ];
    expect(findMutualCycles(users, "a")).toEqual([
      { memberIds: ["a", "b", "c"], type: "triangle" },
    ]);
  });

  it("finds a square mutual", () => {
    const users = [
      user("a", "W", "X"),
      user("b", "X", "Y"),
      user("c", "Y", "Z"),
      user("d", "Z", "W"),
    ];
    expect(findMutualCycles(users, "a")[0].type).toBe("square");
    expect(findMutualCycles(users, "a")[0].memberIds).toHaveLength(4);
  });

  it("removes duplicate cycle rotations", () => {
    const users = [
      user("a", "X", "Y"),
      user("b", "Y", "Z"),
      user("c", "Z", "X"),
    ];
    const aMatches = findMutualCycles(users, "a");
    const bMatches = findMutualCycles(users, "b");
    expect(aMatches).toHaveLength(1);
    expect(bMatches).toHaveLength(1);
  });

  it("does not return cycles longer than four people", () => {
    const users = [
      user("a", "A", "B"),
      user("b", "B", "C"),
      user("c", "C", "D"),
      user("d", "D", "E"),
      user("e", "E", "A"),
    ];
    expect(findMutualCycles(users, "a")).toEqual([]);
  });
});
