// Starts the test build of Simple Reader on data of its own, beside the
// maintainer's open one. See SKILL.md beside this file.
//   node start.mjs <data folder> [book]
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Says why the copy can't be started, and stops. */
function fail(message) {
  console.error(message)
  process.exit(1)
}

const [folder, book] = process.argv.slice(2)
if (!folder) fail('Usage: node start.mjs <data folder> [book]')

const exe = fileURLToPath(new URL('../../../src-tauri/target/debug/sreader.exe', import.meta.url))
const { identifier } = JSON.parse(readFileSync(new URL('test.conf.json', import.meta.url), 'utf8'))
if (!existsSync(exe)) fail(`No test build at ${exe}: build it first, see SKILL.md`)
if (!readFileSync(exe).includes(identifier)) fail(`${exe} is not a test build: its identifier isn't ${identifier}`)
if (book && !existsSync(book)) fail(`No book at ${book}`)

const dir = resolve(folder)
// Marks a folder this script made, so it never takes one with real data.
const mark = join(dir, 'test-copy')
mkdirSync(dir, { recursive: true })
if (readdirSync(dir).length && !existsSync(mark)) fail(`${dir} has files that aren't from a test: use another folder`)
writeFileSync(mark, '')

const args = ['--data-dir', dir]
if (book) args.push(resolve(book))
const app = spawn(exe, args, { detached: true, stdio: 'ignore' })
app.on('error', (error) => fail(`Can't start ${exe}: ${error.message}`))
app.on('exit', () => fail('The copy closed at once: another test copy may be running and took the launch. Stop that one first.'))
setTimeout(() => {
  console.log(`Running, process ${app.pid}, data in ${dir}`)
  process.exit(0)
}, 3000)
