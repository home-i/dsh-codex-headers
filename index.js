import z from '@deepseek-ai/schemastery'
import { detectProfiles, extraHeaders, forProvider } from './codex.js'

export const name = 'dsh-codex-headers'
export const inject = ['llm', 'piAiProviders']

export const Config = z.object({
  profile: z.union(['desktop', 'tui', 'exec']).default('desktop').volatile(),
  providers: z.array(z.string()).default(['openai', 'openai-codex']).volatile(),
  extra: z.boolean().default(true).volatile(),
})

function availableProviders(llm) {
  // pi-ai marks both catalog (false) and user-defined (true) routes.
  const routes = llm.listConfigurableProviders().filter(entry => typeof entry.declared === 'boolean')
  const ids = new Set(routes.map(entry => entry.provider))
  return llm.listProviders().filter(entry => ids.has(entry.id)).map(({ id, name }) => ({ id, name }))
}

export async function apply(ctx, config) {
  let profiles = await detectProfiles()
  ctx.on('llm-pi-ai/request-headers', (request, headers, next) => {
    const prepared = next()
    if (!config.providers.get().includes(request.provider)) return prepared
    return forProvider(prepared, profiles[config.profile.get()], config.extra.get())
  }, { prepend: true })

  ctx.inject(['connection', 'webServer', 'llm'], scope => {
    let pending
    scope.connection.rpc.handle('/dsh-codex-headers', async (method, payload, signal, peer) => {
      if (peer?.principal?.kind !== 'owner' || method !== 'preview') {
        return { ok: false, error: { code: 'forbidden', message: 'Owner access required.', details: {} } }
      }
      signal.throwIfAborted()
      pending ??= detectProfiles().finally(() => { pending = undefined })
      const detected = await pending
      signal.throwIfAborted()
      profiles = detected
      return { ok: true, value: { profiles, extraHeaders, providers: availableProviders(scope.llm) } }
    })
  })
}
