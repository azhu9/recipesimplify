import CollapsibleCard from './CollapsibleCard'

const NUTRIENTS = [
  { key: 'calories', label: 'Calories', icon: '🔥' },
  { key: 'protein', label: 'Protein', icon: '🥩' },
  { key: 'carbs', label: 'Carbs', icon: '🌾' },
  { key: 'fat', label: 'Fat', icon: '🥑' },
]

export default function NutritionCard({ recipe, defaultOpen }) {
  const nutrition = recipe.nutrition || {}
  const hasAny = NUTRIENTS.some(({ key }) => nutrition[key])

  if (!hasAny) {
    return (
      <CollapsibleCard icon="🥗" title="Nutrition" defaultOpen={defaultOpen}>
        <p className="text-charcoal-soft">No nutrition information was found for this recipe.</p>
      </CollapsibleCard>
    )
  }

  return (
    <CollapsibleCard icon="🥗" title="Nutrition" subtitle="Per serving (as reported by the source)" defaultOpen={defaultOpen}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {NUTRIENTS.map(({ key, label, icon }) => (
          <div key={key} className="rounded-xl border border-forest/12 bg-cream/60 px-3 py-4 text-center">
            <div className="text-2xl" aria-hidden="true">{icon}</div>
            <div className="mt-1.5 font-serif text-lg font-medium text-charcoal">{nutrition[key] || '—'}</div>
            <div className="text-xs uppercase tracking-wide text-charcoal-soft">{label}</div>
          </div>
        ))}
      </div>
    </CollapsibleCard>
  )
}
