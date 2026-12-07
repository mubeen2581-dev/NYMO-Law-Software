import { runSabcChecks } from '../src/lib/legal-aid/checks'

const failures = runSabcChecks()
if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log('SaBC checks passed')
