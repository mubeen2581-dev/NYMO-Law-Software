import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const root = process.cwd()
const dest = path.join(os.tmpdir(), 'nymo-law-static-build')
const skip = new Set(['node_modules', '.next', 'out', '.git'])

function included(src) {
  const rel = path.relative(root, src)
  if (!rel) return true
  const parts = rel.split(path.sep)
  if (skip.has(parts[0])) return false
  if (parts[0] === 'src' && parts[1] === 'app' && parts[2] === 'api') return false
  return true
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: dest,
      stdio: 'inherit',
      shell: true,
      env: { ...process.env, NEXT_PUBLIC_STATIC_DEMO: 'true' },
    })
    child.on('error', reject)
    child.on('exit', code => {
      if (code === 0) resolve()
      else reject(new Error(`${command} exited with code ${code}`))
    })
  })
}

async function main() {
  fs.rmSync(dest, { recursive: true, force: true })
  fs.cpSync(root, dest, { recursive: true, filter: included })
  fs.symlinkSync(path.join(root, 'node_modules'), path.join(dest, 'node_modules'), 'junction')
  fs.writeFileSync(path.join(dest, '.env.production'), 'NEXT_PUBLIC_STATIC_DEMO=true\n')
  await run('npx', ['next', 'build'])
  const published = path.join(root, 'out')
  fs.rmSync(published, { recursive: true, force: true })
  fs.cpSync(path.join(dest, 'out'), published, { recursive: true })
  fs.rmSync(dest, { recursive: true, force: true })
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
