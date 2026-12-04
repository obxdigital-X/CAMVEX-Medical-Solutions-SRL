import { auth } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"
import { NextResponse, type NextRequest } from "next/server"

const handler = toNextJsHandler(auth)

export const GET = handler.GET

// Accounts are only created by an administrator from the panel (server-side
// call to auth.api.signUpEmail, which never goes through this route). Public
// self-registration is blocked so nobody can create their own login.
export async function POST(request: NextRequest) {
  const path = new URL(request.url).pathname
  if (/\/api\/auth\/sign-up(\/|$)/.test(path)) {
    return NextResponse.json({ error: "El registro público está deshabilitado." }, { status: 403 })
  }
  return handler.POST(request)
}
