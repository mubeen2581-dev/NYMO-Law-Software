import { NextResponse } from 'next/server'
import { toSessionUser, type SessionUser } from './access'
import { currentUser } from './session'

export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status })
}

export function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status })
}

export async function requireUser(): Promise<SessionUser | NextResponse> {
  const user = await currentUser()
  if (!user) return fail('Sign in required.', 401)
  return toSessionUser(user)
}

export function denied(user: SessionUser | NextResponse): user is NextResponse {
  return user instanceof NextResponse
}
