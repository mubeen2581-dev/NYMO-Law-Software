const KEY = 'nymo-auth'

export const DEMO_EMAIL = 'sarah.johnson@nymolaw.co.uk'
export const DEMO_PASSWORD = 'password'

export function signIn(email: string) {
  sessionStorage.setItem(KEY, JSON.stringify({ email, at: Date.now() }))
}

export function signOut() {
  sessionStorage.removeItem(KEY)
}

export function isSignedIn() {
  return Boolean(sessionStorage.getItem(KEY))
}
