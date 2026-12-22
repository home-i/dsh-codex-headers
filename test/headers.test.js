import assert from 'node:assert/strict'
import { machine, release } from 'node:os'
import test from 'node:test'
import { buildProfiles, extraHeaders, forProvider } from '../codex.js'

const app = { desktop: '26.1215.61830', engine: '0.179.0' }
const clients = buildProfiles(app, '0.178.0', 'WindowsTerminal')

test('desktop reports the bundled engine and app, CLI modes use their own installation', () => {
  const platform = '(Windows ' + release() + '; ' + machine() + ')'
  assert.equal(clients.desktop.headers['user-agent'],
    'Codex Desktop/0.179.0 ' + platform + ' unknown (Codex Desktop; 26.1215.61830)')
  assert.equal(clients.desktop.headers.originator, 'Codex Desktop')
  assert.equal(clients.tui.headers['user-agent'],
    'codex-tui/0.178.0 ' + platform + ' WindowsTerminal (codex-tui; 0.178.0)')
  assert.equal(clients.exec.headers.originator, 'codex_exec')
  assert.equal(clients.exec.source, 'npm')
})

test('missing installations use the indicated fallback', () => {
  assert.equal(buildProfiles(app).tui.source, 'desktop')
  assert.equal(buildProfiles({}, '0.178.0').desktop.source, 'mixed')
  const fallback = buildProfiles({})
  assert.equal(fallback.desktop.source, 'builtin')
  assert.equal(fallback.exec.source, 'builtin')
  assert.equal(fallback.desktop.headers['user-agent'], clients.desktop.headers['user-agent'])
})

test('DSH finalizes each request after the waterfall without mixing provider headers', () => {
  const original = new Headers({ 'User-Agent': 'local', Originator: 'original', 'X-Route': 'gateway' })
  const first = forProvider(original, clients.desktop, true)
  const second = forProvider(original, clients.exec, false)
  for (const headers of [first, second]) {
    headers.set('user-agent', 'deepseek-harness/0.3.0-rc.4 (+https://example.test)')
  }
  assert.deepEqual(Object.fromEntries(first), { ...clients.desktop.headers, ...extraHeaders, 'x-route': 'gateway' })
  assert.deepEqual(Object.fromEntries(second), { ...clients.exec.headers, 'x-route': 'gateway' })
  assert.equal(original.get('user-agent'), 'local')
  assert.equal(original.get('originator'), 'original')
  assert.equal(original.has('x-codex-beta-features'), false)
})
