import { useState } from 'react'
import Header from './components/Header'
import UrlForm from './components/UrlForm'
import SkeletonCards from './components/SkeletonCards'
import ErrorBanner from './components/ErrorBanner'
import OverviewCard from './components/OverviewCard'
import IngredientsCard from './components/IngredientsCard'
import InstructionsCard from './components/InstructionsCard'
import VideoCard from './components/VideoCard'
import NutritionCard from './components/NutritionCard'
import { extractRecipe, ExtractionError } from './lib/extractRecipe'

export default function App() {
  // Held only in memory for this tab — never persisted to localStorage/cookies.
  const [apiKey, setApiKey] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)

  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleExtract(url) {
    if (!apiKey) {
      setError('Add your Anthropic API key first — click the lock icon in the top right.')
      setSettingsOpen(true)
      return
    }

    setLoading(true)
    setError(null)
    setRecipe(null)
    try {
      const result = await extractRecipe(url, apiKey)
      setRecipe(result)
    } catch (err) {
      const message = err instanceof ExtractionError ? err.friendly : 'Something went wrong while extracting that recipe. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <Header
        apiKey={apiKey}
        onChangeApiKey={setApiKey}
        settingsOpen={settingsOpen}
        setSettingsOpen={setSettingsOpen}
      />

      <main className="mx-auto max-w-3xl px-5 pb-20 pt-10 sm:px-8">
        <div className="mb-10 text-center">
          <h2 className="font-serif text-3xl font-semibold leading-tight text-charcoal sm:text-4xl">
            Paste a link. Get the recipe.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-charcoal-soft">
            No life stories, no pop-up ads, no twelve scrolls of preamble — just the
            ingredients and steps, organized into clean, collapsible cards.
          </p>
        </div>

        <UrlForm onSubmit={handleExtract} loading={loading} />

        <div className="mt-8 space-y-4">
          {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

          {loading && <SkeletonCards />}

          {!loading && recipe && (
            <div className="space-y-4">
              <OverviewCard recipe={recipe} defaultOpen={false} />
              <IngredientsCard recipe={recipe} defaultOpen={false} />
              <InstructionsCard recipe={recipe} defaultOpen={false} />
              <VideoCard recipe={recipe} defaultOpen={false} />
              <NutritionCard recipe={recipe} defaultOpen={false} />
            </div>
          )}

          {!loading && !recipe && !error && (
            <div className="rounded-2xl border border-dashed border-forest/20 px-6 py-12 text-center text-charcoal-soft">
              <span className="text-3xl" aria-hidden="true">🍽️</span>
              <p className="mt-3">Your extracted recipe will appear here as a set of cards.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-forest/10 py-6 text-center text-xs text-charcoal-soft">
        RecipeClear sends page content to Claude (claude-sonnet-4-20250514) using the API key you provide. Nothing is stored on a server.
      </footer>
    </div>
  )
}
