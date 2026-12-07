import { createHash, randomBytes } from 'crypto'
import { cookies } from 'next/headers'
import { prisma } from './db'

export const COOKIE = 'nymo_session'
const HOUR = 60 * 60
const DAY = 24 * HOUR

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export async function createSession(userId: string, keep: boolean) {
  const token = randomBytes(32).toString('hex')
  const maxAge = keep ? 14 * DAY : 12 * HOUR
  const expiresAt = new Date(Date.now() + maxAge * 1000)
  await prisma.session.create({
    data: { userId, tokenHash: hashToken(token), expiresAt },
  })
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  })
}

export async function destroySession() {
  const token = cookies().get(COOKIE)?.value
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } })
  }
  cookies().set(COOKIE, '', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0 })
}

export async function currentUser() {
  const token = cookies().get(COOKIE)?.value
  if (!token) return null
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  })
  if (!session || session.expiresAt.getTime() < Date.now() || !session.user.active) {
    if (session) await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined)
    return null
  }
  return session.user
}
