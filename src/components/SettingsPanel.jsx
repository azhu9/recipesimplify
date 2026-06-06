import { useState } from 'react'
import LockIcon from './LockIcon'

/**
 * API key is held only in component state (in-memory for this browser tab).
 * It is never written to localStorage/sessionStorage/cookies and never
 * leaves the browser except in the Authorization header of requests the
 * user explicitly initiates to api.anthropic.com.
 */
export default function SettingsPanel({ apiKey, onChangeApiKey, onClose }) {
  const [draft, setDraft] = useState(apiKey)
  const [reveal, setReveal] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    onChangeApiKey(draft.trim())
    onClose()
  }

  function handleClear() {
    setDraft('')
    onChangeApiKey('')
  }

  return (
    <div
      className="absolute right-0 top-full z-30 mt-2 w-[min(22rem,calc(100vw-2.5rem))] rounded-2xl border border-forest/15 bg-paper p-5 shadow-xl"
      role="dialog"
      aria-label="API key settings"
    >
      <div className="mb-3 flex items-center gap-2">
        <LockIcon unlocked={Boolean(apiKey)} className="size-5 text-forest" />
        <h2 className="font-serif text-lg font-medium text-charcoal">Anthropic API key</h2>
      </div>
      <p className="mb-4 text-sm leading-relaxed text-charcoal-soft">
        Your key is kept in memory for this browser tab only — never saved to disk,
        never sent anywhere except directly to{' '}
        <span className="font-medium text-charcoal">api.anthropic.com</span> when you
        extract a recipe. Reloading the page clears it.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <input
            type={reveal ? 'text' : 'password'}
            autoComplete="off"
            spellCheck="false"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="sk-ant-api03-..."
            className="w-full rounded-xl border border-forest/20 bg-cream/60 px-3.5 py-2.5 pr-16 font-mono text-sm text-charcoal placeholder:text-charcoal-soft/60 focus:border-forest-light focus:outline-none focus:ring-2 focus:ring-forest-light/30"
          />
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-medium text-forest-light hover:bg-forest-pale"
          >
            {reveal ? 'Hide' : 'Show'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-forest-light"
          >
            Save for this session
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-xl border border-forest/20 px-4 py-2.5 text-sm font-medium text-charcoal-soft transition-colors hover:border-forest/40 hover:text-charcoal"
          >
            Clear
          </button>
        </div>
      </form>
      <p className="mt-3 text-xs text-charcoal-soft">
        Don't have a key? Create one at{' '}
        <a
          href="https://console.anthropic.com/settings/keys"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-forest-light underline decoration-forest-light/40 underline-offset-2 hover:text-forest"
        >
          console.anthropic.com
        </a>
        .
      </p>
    </div>
  )
}
