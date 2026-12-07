import { api } from '@/lib/api'
import type { SabcState } from './types'

let queue = Promise.resolve()

export async function loadState() {
  return api<SabcState>('/api/legal-aid')
}

export function saveState(state: SabcState) {
  const run = queue.then(async () => {
    await api('/api/legal-aid', { method: 'PUT', body: JSON.stringify(state) })
  })
  queue = run.then(() => undefined, () => undefined)
  return run
}

export function resetState() {
  const run = queue.then(() => api<SabcState>('/api/legal-aid/reset', { method: 'POST' }))
  queue = run.then(() => undefined, () => undefined)
  return run
}
