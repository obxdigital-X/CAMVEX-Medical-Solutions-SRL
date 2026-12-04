import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { ALL_PERMISSIONS } from "@/lib/admin-auth"

// One-time seed of the first admin account (username: admin), for a fresh
// database only. It does nothing once any administrator exists, and the
// password must come from the ADMIN_SEED_PASSWORD environment variable — it is
// never hardcoded, so this public URL cannot be used to recreate a known login.
export async function GET() {
  try {
    const anyAdmin = await db.select({ id: user.id }).from(user).where(eq(user.role, "admin")).limit(1)
    if (anyAdmin.length > 0) {
      return NextResponse.json({ ok: true, message: "Ya existe un administrador." })
    }

    const password = process.env.ADMIN_SEED_PASSWORD
    if (!password || password.length < 8) {
      return NextResponse.json(
        { ok: false, error: "Define ADMIN_SEED_PASSWORD (mínimo 8 caracteres) en Vercel para crear el primer administrador." },
        { status: 403 },
      )
    }

    const existing = await db.select({ id: user.id }).from(user).where(eq(user.username, "admin")).limit(1)
    if (existing.length === 0) {
      await auth.api.signUpEmail({
        body: {
          // Email is required by Better Auth; username is what's used to log in.
          email: "admin@camvexrd.com",
          password,
          name: "Administrador",
          username: "admin",
        },
      })
    }

    await db
      .update(user)
      .set({ role: "admin", permissions: JSON.stringify(ALL_PERMISSIONS) })
      .where(eq(user.username, "admin"))

    return NextResponse.json({ ok: true, message: "Administrador creado." })
  } catch (err) {
    console.log("[seed-admin] error:", err instanceof Error ? err.message : err)
    return NextResponse.json({ ok: false, error: "No se pudo crear el administrador." }, { status: 500 })
  }
}
