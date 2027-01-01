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

  it("enables it in the test environment", () => {
    expect(isDevAuthEnabled({ NODE_ENV: "test" })).toBe(true);
  });

  it("does not enable it in production when VERCEL_ENV is unset", () => {
    expect(
      isDevAuthEnabled({
        NODE_ENV: "production",
        AUTH_DEV_MODE: "true",
      }),
    ).toBe(false);
  });

  it("does not enable it on Preview when AUTH_DEV_MODE is not true", () => {
    expect(
      isDevAuthEnabled({
        NODE_ENV: "production",
        VERCEL_ENV: "preview",
        AUTH_DEV_MODE: "false",
      }),
    ).toBe(false);
  });

  it("does not enable it when NODE_ENV is production and VERCEL_ENV is development", () => {
    expect(
      isDevAuthEnabled({
        NODE_ENV: "production",
        VERCEL_ENV: "development",
        AUTH_DEV_MODE: "true",
      }),
    ).toBe(false);
  });
});
