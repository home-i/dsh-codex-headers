import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { machine, release } from 'node:os'
import { isAbsolute, join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
const bundled = { engine: '0.179.0', desktop: '26.1215.61830' }
const versionPattern = /^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/

// Static fields observed on the Windows 0.179.0 Responses stream.
export const extraHeaders = Object.freeze({
  'accept': 'text/event-stream',
  'content-type': 'application/json',
  'x-codex-beta-features': 'remote_compaction_v2',
  'x-codex-exclude': 'tools,usage.attribution',
  'x-codex-exclude-stream-fields': 'delta.sequence_number,reasoning.added.encrypted_content',
})

async function npmVersion() {
  const { APPDATA, npm_config_prefix } = process.env
  const roots = [npm_config_prefix, APPDATA && join(APPDATA, 'npm')]
  for (const root of roots) {
    if (!root || !isAbsolute(root)) continue
    try {
      const manifest = join(root, 'node_modules', '@openai', 'codex', 'package.json')
      const pkg = JSON.parse(await readFile(manifest, 'utf8'))
      if (pkg.name === '@openai/codex' && typeof pkg.version === 'string' && versionPattern.test(pkg.version)) {
        return pkg.version
      }
    } catch {
      // The standalone desktop installation also works without npm.
    }
  }
}

async function desktopVersions() {
  const windows = process.env.SystemRoot
  if (!windows) return {}
  const powershell = join(windows, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  const query = [
    '[Console]::OutputEncoding = [Text.Encoding]::UTF8',
    'Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1 -ExpandProperty InstallLocation',
  ].join('\n')
  const options = { windowsHide: true, timeout: 3500, maxBuffer: 16384 }
  const { stdout } = await run(powershell, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', query], options)
  const location = stdout.trim()
  if (!isAbsolute(location)) return {}

  // The Store package version differs from the version sent by the application.
  const resources = join(location, 'app', 'resources')
  const [app, cli] = await Promise.allSettled([
    readFile(join(resources, 'owl-app.ini'), 'utf8'),
    run(join(resources, 'codex.exe'), ['--version'], { ...options, timeout: 2000 }),
  ])
  const desktop = app.value?.match(/^AppVersion=([^\r\n]+)/m)?.[1].trim()
  const engine = cli.value?.stdout.trim().match(/^codex-cli (\S+)$/)?.[1]
  return {
    desktop: versionPattern.test(desktop) ? desktop : undefined,
    engine: versionPattern.test(engine) ? engine : undefined,
  }
}

function terminalName() {
  const { TERM_PROGRAM, TERM_PROGRAM_VERSION, WT_SESSION, TERM } = process.env
  const program = [TERM_PROGRAM, TERM_PROGRAM_VERSION].filter(Boolean).join('/')
  const label = TERM_PROGRAM ? program : WT_SESSION ? 'WindowsTerminal' : TERM
  return /^[a-zA-Z0-9_./+ -]{1,100}$/.test(label ?? '') ? label : 'unknown'
}

export function buildProfiles({ engine, desktop }, npm, terminal = terminalName()) {
  const platform = 'Windows ' + release() + '; ' + machine()
  function profile(originator, version, client, term, source) {
    return {
      source,
      headers: {
        'user-agent': `${originator}/${version} (${platform}) ${term} (${originator}; ${client})`,
        originator,
      },
    }
  }

  const cliVersion = npm ?? engine ?? bundled.engine
  let cliSource = engine ? 'desktop' : 'builtin'
  if (npm) cliSource = 'npm'
  let desktopSource = desktop || engine || npm ? 'mixed' : 'builtin'
  if (desktop && engine) desktopSource = 'desktop'
  return {
    desktop: profile('Codex Desktop', engine ?? cliVersion, desktop ?? bundled.desktop, 'unknown', desktopSource),
    tui: profile('codex-tui', cliVersion, cliVersion, terminal, cliSource),
    exec: profile('codex_exec', cliVersion, cliVersion, terminal, cliSource),
  }
}

export async function detectProfiles() {
  const [app, npm] = await Promise.allSettled([desktopVersions(), npmVersion()])
  return buildProfiles(app.value ?? {}, npm.value)
}

// DSH 0.3.0-rc.4 writes its product User-Agent after the request-headers
// waterfall. Keep the chosen identity on this request's copy only.
class CodexHeaders extends Headers {
  set(key, value) {
    if (key.toLowerCase() === 'user-agent' && value.startsWith('deepseek-harness/')) return
    super.set(key, value)
  }
}

export function forProvider(headers, profile, extra) {
  const result = new CodexHeaders(headers)
  for (const [key, value] of Object.entries(profile.headers)) result.set(key, value)
  if (extra) {
    for (const [key, value] of Object.entries(extraHeaders)) result.set(key, value)
  }
  return result
}
