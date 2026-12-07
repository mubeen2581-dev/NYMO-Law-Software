export type DataMode = 'demo' | 'live'

let mode: DataMode = 'demo'

export function currentDataMode(): DataMode {
  return mode
}

export function setDataMode(next: DataMode) {
  mode = next
}

export function isLiveData() {
  return mode === 'live'
}
