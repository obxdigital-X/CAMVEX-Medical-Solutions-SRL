import { betterAuth } from "better-auth"
import { username, admin } from "better-auth/plugins"
import { nextCookies } from "better-auth/next-js"
import { pool } from "@/lib/db"

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  // Login is by username ("admin"), so we don't require a real email.
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  plugins: [
    username(),
    admin(),
    // MUST be last. Forwards Better Auth's Set-Cookie headers into Next.js
    // when auth.api.* runs inside a Server Action (e.g. endAdminSession's
    // signOut). Without it, logout revokes the session in the DB but the stale
    // cookie stays in the browser, so the next login is sent with an invalid
    // cookie and rejected — appearing as "contraseña incorrecta" until the user
    // manually clears cookies.
    nextCookies(),
  ],
  trustedOrigins: [
    ...(process.env.NODE_ENV === "development"
      ? [
          "http://localhost:3000",
          ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
          ...(process.env.V0_DEV_APP_URL ? [process.env.V0_DEV_APP_URL] : []),
          ...(process.env.V0_BUILD_URL ? [process.env.V0_BUILD_URL] : []),
          ...(process.env.V0_SANDBOX_URL ? [process.env.V0_SANDBOX_URL] : []),
        ]
      : []),
    ...(process.env.NODE_ENV === "production"
      ? [
          // Every public domain of the project, so logging in works from any of
          // them (not only the auto-detected Vercel URL). Extra domains can be
          // added with TRUSTED_ORIGINS="https://a.com,https://b.com".
          "https://camvexmedicalsolutions.com",
          "https://www.camvexmedicalsolutions.com",
          "https://camvextester.vercel.app",
          "https://camvexmedicalsolutions-obx-digital.vercel.app",
          ...(process.env.TRUSTED_ORIGINS ? process.env.TRUSTED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean) : []),
          ...(process.env.VERCEL_BRANCH_URL ? [`https://${process.env.VERCEL_BRANCH_URL}`] : []),
          ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
        ]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  ...(process.env.NODE_ENV === "development"
    ? {
        advanced: {
          // In dev (v0 preview iframe), force cross-site cookies so the
          // session cookie is stored by the browser.
          defaultCookieAttributes: {
            sameSite: "none" as const,
            secure: true,
          },
        },
      }
    : {}),
})
