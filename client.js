window.__ModuleLoader__.load({
  id: 'dsh-codex-headers',
  factory(require) {
    const { createElement: h, useEffect, useId, useState } = require('react')
    const id = 'dsh-codex-headers'
    const dictionaries = {
      zh: {
        title: 'Codex 身份伪造', client: '客户端', desktop: '桌面版', tui: '交互终端', exec: 'codex exec',
        extra: '附带 Responses 功能请求头', extraHint: '包含流式响应和 Codex 功能设置。使用其他协议时建议关闭。',
        providers: '模型提供商', missing: '未配置', noProviders: '请先在「设置 → 模型」中添加提供商。',
        inactive: '当前选择没有匹配的提供商。', clear: '清空选择', none: '只对已勾选并保存的提供商应用请求头。',
        preview: '请求头预览', source_desktop: '版本来自本机 Codex 桌面版', source_npm: '版本来自本机 npm 软件包',
        source_builtin: '使用插件内置版本', source_mixed: '部分使用后备版本',
        loading: '正在读取设置…', refresh: '刷新', loadFailed: '无法读取设置，请刷新重试。', readOnly: '当前设置只读。',
        save: '保存', saving: '正在保存…', saved: '已保存，下次请求生效。', saveFailed: '保存失败，请刷新后重试。',
        conflict: '设置已在别处更改。载入最新设置会放弃当前草稿。', discard: '载入最新设置',
      },
      en: {
        title: 'Codex headers', client: 'Client', desktop: 'Desktop', tui: 'Terminal UI', exec: 'codex exec',
        extra: 'Include Responses feature headers', extraHint: 'Includes streaming and Codex feature settings. Turn off for other protocols.',
        providers: 'Model providers', missing: 'Unconfigured', noProviders: 'Add a provider in Settings → Models first.',
        inactive: 'No configured provider matches this selection.', clear: 'Clear selection', none: 'Headers apply only to providers in your saved selection.',
        preview: 'Header preview', source_desktop: 'Local Codex desktop version', source_npm: 'Local npm package version',
        source_builtin: 'Bundled version', source_mixed: 'Includes a fallback version',
        loading: 'Loading settings…', refresh: 'Refresh', loadFailed: 'Couldn’t load settings. Refresh to retry.', readOnly: 'Settings are read-only.',
        save: 'Save', saving: 'Saving…', saved: 'Saved. Applies to the next request.', saveFailed: 'Couldn’t save. Refresh and try again.',
        conflict: 'Settings changed elsewhere. Loading the latest settings discards your draft.', discard: 'Load latest settings',
      },
    }

    const css = `
      .dch-page {
        display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; container-type: inline-size;
        width: 100%; min-width: 0; padding: 8px 0; color: var(--dsw-alias-label-primary);
        font-size: 14px; line-height: 20px; overflow-wrap: anywhere;
      }
      .dch-page h2, .dch-page h3 { margin: 0; font-weight: 500; }
      .dch-page h2 { font-size: 18px; line-height: 28px; }
      .dch-page h3 { font-size: 13px; line-height: 22px; }
      .dch-line { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; justify-content: space-between; }
      .dch-group { display: grid; gap: 9px; grid-template-columns: minmax(0, 1fr); }
      .dch-card {
        padding: 0 16px; border: .5px solid var(--dsw-alias-settings-card-stroke);
        border-radius: var(--dsw-radius-xl); background: var(--dsw-alias-settings-card-fill);
      }
      .dch-card > * { padding: 14px 0; }
      .dch-card > * + * { border-top: .5px solid var(--dsw-alias-border-l2); }
      .dch-note { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
      .dch-page [role=alert] { color: var(--dsw-alias-state-error-primary); }
      .dch-modes { display: grid; grid-template-columns: repeat(3, 1fr); padding: 3px; gap: 2px;
        background: var(--dsw-alias-bg-module-platform); border-radius: var(--dsw-radius-lg); }
      .dch-modes label { display: grid; position: relative; }
      .dch-modes input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: pointer; }
      .dch-modes span { text-align: center; padding: 6px 12px; border-radius: var(--dsw-radius-md); color: var(--dsw-alias-label-secondary); }
      .dch-modes input:checked + span { background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-primary);
        box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l3); font-weight: 500; }
      .dch-check { display: flex; align-items: center; gap: 10px; cursor: pointer; }
      .dch-check input { appearance: auto; accent-color: var(--dsw-alias-brand-primary); width: 16px; height: 16px; flex: none; margin: 0; cursor: inherit; }
      .dch-check .dch-note { display: block; margin-top: 2px; }
      .dch-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(190px, 100%), 1fr)); gap: 14px 20px; }
      .dch-page dl { margin: 0; font: 12px/18px var(--ds-font-family-code, ui-monospace, monospace); user-select: text; }
      .dch-header { display: grid; grid-template-columns: minmax(0, 34%) minmax(0, 1fr); gap: 4px 16px; padding: 10px 0; }
      .dch-header dt { color: var(--dsw-alias-label-secondary); }
      .dch-header dd { margin: 0; }
      .dch-page button { cursor: pointer; border: 0; padding: 4px 8px; font: inherit; font-size: 13px;
        color: var(--dsw-alias-brand-text); background: transparent; border-radius: var(--dsw-radius-md); }
      .dch-page .dch-save { padding: 7px 16px; min-height: 36px; font-size: 14px; color: var(--dsw-alias-label-primary-foreground); background: var(--dsw-alias-button-primary-fill); }
      .dch-page button:disabled, .dch-page label:has(:disabled) { opacity: .5; cursor: default; }
      .dch-modes input:disabled { cursor: default; }
      .dch-page :focus-visible, .dch-modes input:focus-visible + span { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
      @media (hover: hover) {
        .dch-page button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
        .dch-page .dch-save:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
      }
      @container (max-width: 440px) {
        .dch-header { grid-template-columns: minmax(0, 1fr); }
        .dch-modes { width: 100%; }
        .dch-modes span { padding: 6px 2px; font-size: 12px; }
      }
    `

    function Settings({ t, useHeaderConfig, loadPreview, saveConfig }) {
      const group = useId()
      const current = useHeaderConfig(snapshot => snapshot)
      const [draft, setDraft] = useState(null)
      const [preview, setPreview] = useState(undefined)
      const [refresh, setRefresh] = useState(0)
      const [feedback, setFeedback] = useState(null)
      const saving = feedback === 'saving'

      useEffect(() => {
        const controller = new AbortController()
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])
        loadPreview(signal).then(result => {
          if (!controller.signal.aborted) setPreview(result)
        }).catch(() => {
          if (!controller.signal.aborted) setPreview(null)
        })
        return () => controller.abort()
      }, [loadPreview, refresh])

      const reload = () => {
        setPreview(undefined)
        setFeedback(null)
        setRefresh(value => value + 1)
      }
      const loading = preview === undefined
      const heading = h('div', { className: 'dch-line' },
        h('h2', null, t('title')),
        h('button', { type: 'button', onClick: reload, disabled: loading || saving }, t('refresh')),
      )
      const page = (...children) => h('div', { className: 'dch-page', 'aria-busy': loading || saving }, h('style', null, css), heading, ...children)
      if (!preview || current.status !== 'ready') {
        return page(h('div', { role: loading ? 'status' : 'alert' }, t(loading ? 'loading' : 'loadFailed')))
      }

      const value = draft?.value ?? current.value
      const disabled = saving || !current.writable
      const conflict = draft && !saving && draft.revision !== current.revision
      const active = new Map(preview.providers.map(provider => [provider.id, provider.name]))
      const ids = new Set([...active.keys(), ...current.value.providers, ...value.providers])
      if (!active.size) {
        ids.add('openai')
        ids.add('openai-codex')
      }
      const chosen = new Set(value.providers)
      const profile = preview.profiles[value.profile]
      const headers = value.extra ? { ...profile.headers, ...preview.extraHeaders } : profile.headers

      function change(patch) {
        setFeedback(null)
        setDraft({ revision: draft?.revision ?? current.revision, value: { ...value, ...patch } })
      }

      async function save() {
        setFeedback('saving')
        try {
          const accepted = await saveConfig(draft.value, draft.revision)
          if (accepted) setDraft(null)
          setFeedback(accepted ? 'saved' : 'saveFailed')
        } catch {
          setFeedback('saveFailed')
        }
      }

      function providerOption(key) {
        const name = active.get(key) || key
        const detail = active.has(key) ? name !== key && key : t('missing')
        return h('label', { className: 'dch-check', key },
          h('input', {
            type: 'checkbox', checked: chosen.has(key), disabled,
            onChange: event => {
              const next = new Set(chosen)
              if (event.target.checked) next.add(key)
              else next.delete(key)
              change({ providers: [...next] })
            },
          }),
          h('span', null, name, detail && h('span', { className: 'dch-note' }, detail)),
        )
      }

      let hint
      if (!active.size) hint = 'noProviders'
      else if (!chosen.size) hint = 'none'
      else if (!value.providers.some(key => active.has(key))) hint = 'inactive'

      let message = feedback
      if (conflict) message = 'conflict'
      else if (!current.writable) message = 'readOnly'

      return page(
        h('div', { className: 'dch-card' },
          h('div', { className: 'dch-line' },
            h('span', null, t('client')),
            h('div', { className: 'dch-modes', role: 'radiogroup', 'aria-label': t('client') },
              ['desktop', 'tui', 'exec'].map(key => h('label', { key },
                h('input', { type: 'radio', name: group, value: key, checked: value.profile === key, disabled, onChange: () => change({ profile: key }) }),
                h('span', null, t(key)),
              )),
            ),
          ),
          h('label', { className: 'dch-check' },
            h('input', { type: 'checkbox', checked: value.extra, disabled, onChange: event => change({ extra: event.target.checked }) }),
            h('span', null, t('extra'), h('span', { className: 'dch-note' }, t('extraHint'))),
          ),
        ),
        h('section', { className: 'dch-group' },
          h('div', { className: 'dch-line' },
            h('h3', null, t('providers')),
            h('button', { type: 'button', disabled: disabled || !chosen.size, onClick: () => change({ providers: [] }) }, t('clear')),
          ),
          h('div', { className: 'dch-card' }, h('div', { className: 'dch-options' }, [...ids].map(providerOption))),
          hint && h('div', { className: 'dch-note', role: 'status' }, t(hint)),
        ),
        h('section', { className: 'dch-group' },
          h('div', { className: 'dch-line' },
            h('h3', null, t('preview')), h('span', { className: 'dch-note' }, t('source_' + profile.source)),
          ),
          h('dl', { className: 'dch-card' }, Object.entries(headers).map(([key, text]) =>
            h('div', { key, className: 'dch-header' }, h('dt', null, key), h('dd', null, text)),
          )),
        ),
        h('div', { className: 'dch-line' },
          h('div', { className: 'dch-note', role: conflict || feedback === 'saveFailed' ? 'alert' : 'status' },
            message && !saving && t(message)),
          conflict
            ? h('button', { type: 'button', onClick: () => { setDraft(null); setFeedback(null) } }, t('discard'))
            : h('button', { type: 'button', className: 'dch-save', disabled: disabled || !draft, onClick: save }, t(saving ? 'saving' : 'save')),
        ),
      )
    }

    return {
      name: id,
      inject: ['slots', 'locale', 'connection', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(id, dictionaries), 'Codex header settings')
        const t = ctx.locale.bind(id)
        const form = ctx.configForms.get(id)
        async function loadPreview(signal) {
          const [response] = await Promise.all([
            ctx.connection.rpc.call('/dsh-codex-headers', 'preview', null, signal),
            ctx.configForms.describe().ensure(),
          ])
          return response.ok ? response.value : null
        }
        function saveConfig(values, revision) {
          const operations = ['profile', 'providers', 'extra'].map(field => ({ op: 'set', path: [field], value: values[field] }))
          return form.mutate(operations, revision)
        }
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id, locale: id, order: 15, label: () => t('title'),
          inject: () => ({ hooks: { headerConfig: form }, loadPreview, saveConfig }),
        }, Settings))
      },
    }
  },
})
