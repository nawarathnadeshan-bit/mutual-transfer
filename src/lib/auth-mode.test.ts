import { describe, expect, it } from "vitest";
import { isDevAuthEnabled } from "./auth-mode";

describe("isDevAuthEnabled", () => {
  it("enables development authentication locally", () => {
    expect(isDevAuthEnabled({ NODE_ENV: "development" })).toBe(true);
  });

  it("enables it on Vercel Preview when explicitly opted in", () => {
    expect(
      isDevAuthEnabled({
        NODE_ENV: "production",
        VERCEL_ENV: "preview",
        AUTH_DEV_MODE: "true",
      }),
    ).toBe(true);
  });

  it("does not enable it on Vercel Production", () => {
    expect(
      isDevAuthEnabled({
        NODE_ENV: "production",
        VERCEL_ENV: "production",
        AUTH_DEV_MODE: "true",
      }),
    ).toBe(false);
  });

  it("does not enable it on Preview without explicit opt-in", () => {
    expect(
      isDevAuthEnabled({
        NODE_ENV: "production",
        VERCEL_ENV: "preview",
      }),
    ).toBe(false);
  });
});
