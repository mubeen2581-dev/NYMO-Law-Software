import { demoApi } from '@/lib/demoApi'

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (process.env.NEXT_PUBLIC_STATIC_DEMO === 'true') return demoApi<T>(path, init)
  const headers = new Headers(init?.headers)
  if (init?.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  const response = await fetch(path, { ...init, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = typeof data.error === 'string' ? data.error : 'The request could not be completed.'
    throw new Error(message)
  }
  return data as T
}
