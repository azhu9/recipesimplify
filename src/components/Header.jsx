import { useEffect, useRef } from 'react'
import LockIcon from './LockIcon'
import SettingsPanel from './SettingsPanel'

export default function Header({ apiKey, onChangeApiKey, settingsOpen, setSettingsOpen }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!settingsOpen) return undefined
    function handleClickAway(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setSettingsOpen(false)
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setSettingsOpen(false)
    }
    document.addEventListener('mousedown', handleClickAway)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickAway)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [settingsOpen, setSettingsOpen])

  return (
    <header className="relative z-20 border-b border-forest/10 bg-cream/80 backdrop-blur supports-[backdrop-filter]:bg-cream/60">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-forest text-cream shadow-sm" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="M7 9.5a5 5 0 0 1 10 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <rect x="5" y="9.5" width="14" height="9.5" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="M9 13.5v3M12 13.5v3M15 13.5v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </span>
          <div className="leading-tight">
            <h1 className="font-serif text-xl font-semibold tracking-tight text-charcoal sm:text-2xl">RecipeClear</h1>
            <p className="text-xs text-charcoal-soft sm:text-sm">Strip the noise. Keep the recipe.</p>
          </div>
        </div>

        <div ref={containerRef} className="relative">
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            aria-expanded={settingsOpen}
            aria-label="API key settings"
            title={apiKey ? 'API key set for this session' : 'Set your Anthropic API key'}
            className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
              apiKey
                ? 'border-forest-light/40 bg-forest-pale text-forest'
                : 'border-forest/20 text-charcoal-soft hover:border-forest/40 hover:text-charcoal'
            }`}
          >
            <LockIcon unlocked={Boolean(apiKey)} />
            <span className="hidden sm:inline">{apiKey ? 'Key set' : 'Set API key'}</span>
          </button>
          {settingsOpen && (
            <SettingsPanel
              apiKey={apiKey}
              onChangeApiKey={onChangeApiKey}
              onClose={() => setSettingsOpen(false)}
            />
          )}
        </div>
      </div>
    </header>
  )
}
