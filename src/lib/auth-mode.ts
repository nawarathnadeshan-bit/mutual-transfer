type AuthModeEnvironment = Partial<
  Pick<NodeJS.ProcessEnv, "NODE_ENV" | "VERCEL_ENV" | "AUTH_DEV_MODE">
>;

export function isDevAuthEnabled(
  environment: AuthModeEnvironment = process.env,
): boolean {
  return (
    environment.NODE_ENV !== "production" ||
    (environment.VERCEL_ENV === "preview" &&
      environment.AUTH_DEV_MODE === "true")
  );
}
