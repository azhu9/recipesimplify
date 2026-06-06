import { useState } from 'react'

export default function UrlForm({ onSubmit, loading }) {
  const [url, setUrl] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = url.trim()
    if (trimmed) onSubmit(trimmed)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
      <label htmlFor="recipe-url" className="sr-only">
        Recipe URL
      </label>
      <input
        id="recipe-url"
        type="url"
        inputMode="url"
        required
        placeholder="Paste a recipe URL — e.g. https://www.example.com/best-banana-bread"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="w-full flex-1 rounded-xl border border-forest/20 bg-paper px-4 py-3 text-charcoal placeholder:text-charcoal-soft/60 focus:border-forest-light focus:outline-none focus:ring-2 focus:ring-forest-light/30"
      />
      <button
        type="submit"
        disabled={loading || !url.trim()}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-6 py-3 font-medium text-cream transition-colors enabled:hover:bg-forest-light disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-cream/40 border-t-cream" aria-hidden="true" />
            Extracting…
          </>
        ) : (
          <>
            <span aria-hidden="true">✨</span>
            Extract
          </>
        )}
      </button>
    </form>
  )
}
