import { denied, fail, ok, requireUser } from '@/server/http'

export async function GET() {
  const user = await requireUser()
  if (denied(user)) return user
  return ok({ user })
}

export async function POST() {
  return fail('Use DELETE to sign out.', 405)
}
