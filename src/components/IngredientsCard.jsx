import { useMemo, useState } from 'react'
import CollapsibleCard from './CollapsibleCard'
import { scaleQuantity } from '../lib/scaling'
import { amazonSearchUrl, amazonSearchUrlForList, openInNewTab } from '../lib/amazon'

const SCALE_OPTIONS = [1, 2, 3]

function CartIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
      <path
        d="M3 4h1.4l1.2 8.4A1.5 1.5 0 0 0 7.1 13.7h6.8a1.5 1.5 0 0 0 1.47-1.2L16.5 6.5H5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="16.5" r="1" fill="currentColor" />
      <circle cx="13.5" cy="16.5" r="1" fill="currentColor" />
    </svg>
  )
}

export default function IngredientsCard({ recipe, defaultOpen }) {
  const ingredients = useMemo(() => recipe.ingredients || [], [recipe.ingredients])
  const [scale, setScale] = useState(1)
  const [checked, setChecked] = useState(() => new Set())

  const scaled = useMemo(
    () =>
      ingredients.map((ing) => ({
        ...ing,
        quantity: scaleQuantity(ing.quantity, scale),
      })),
    [ingredients, scale],
  )

  function toggleChecked(index) {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  function ingredientLabel(ing) {
    return [ing.quantity, ing.unit, ing.name].filter(Boolean).join(' ').trim() || ing.name
  }

  function handleAddAllToAmazon() {
    const names = ingredients.map((ing) => ing.name).filter(Boolean)
    if (names.length) openInNewTab(amazonSearchUrlForList(names))
  }

  if (!ingredients.length) {
    return (
      <CollapsibleCard icon="🥕" title="Ingredients" defaultOpen={defaultOpen}>
        <p className="text-charcoal-soft">No ingredients were found for this recipe.</p>
      </CollapsibleCard>
    )
  }

  return (
    <CollapsibleCard
      icon="🥕"
      title="Ingredients"
      subtitle={`${ingredients.length} item${ingredients.length === 1 ? '' : 's'}${checked.size ? ` · ${checked.size} checked off` : ''}`}
      defaultOpen={defaultOpen}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-charcoal-soft">Scale servings</span>
          <div className="inline-flex overflow-hidden rounded-full border border-forest/20">
            {SCALE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setScale(option)}
                className={`px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  scale === option
                    ? 'bg-forest text-cream'
                    : 'bg-transparent text-charcoal-soft hover:bg-forest-pale hover:text-forest'
                }`}
              >
                {option}×
              </button>
            ))}
          </div>
        </div>
        {recipe.servings != null && recipe.servings !== '' && (
          <span className="text-sm text-charcoal-soft">
            Originally serves <span className="font-medium text-charcoal">{recipe.servings}</span>
            {scale !== 1 && (
              <>
                {' '}
                → now serves{' '}
                <span className="font-medium text-forest">
                  {Number.isFinite(Number(recipe.servings)) ? Number(recipe.servings) * scale : `${recipe.servings} × ${scale}`}
                </span>
              </>
            )}
          </span>
        )}
      </div>

      <ul className="divide-y divide-forest/10">
        {scaled.map((ing, index) => {
          const isChecked = checked.has(index)
          return (
            <li key={index} className="flex items-center gap-3 py-2.5">
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleChecked(index)}
                className="size-4 shrink-0 cursor-pointer rounded border-forest/40 text-forest accent-forest"
                aria-label={`Mark ${ing.name} as gathered`}
              />
              <div className={`min-w-0 flex-1 ${isChecked ? 'text-charcoal-soft line-through decoration-forest-light/60' : 'text-charcoal'}`}>
                <span className="font-medium">{[ing.quantity, ing.unit].filter(Boolean).join(' ')}</span>
                {ing.quantity || ing.unit ? ' ' : ''}
                <span>{ing.name}</span>
                {ing.notes && <span className="text-charcoal-soft"> — {ing.notes}</span>}
              </div>
              <button
                type="button"
                onClick={() => openInNewTab(amazonSearchUrl(ing.name || ingredientLabel(ing)))}
                title={`Search Amazon for "${ing.name}"`}
                aria-label={`Search Amazon for ${ing.name}`}
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-lg text-charcoal-soft transition-colors hover:bg-forest-pale hover:text-forest"
              >
                🛒
              </button>
            </li>
          )
        })}
      </ul>

      <button
        type="button"
        onClick={handleAddAllToAmazon}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-forest-light"
      >
        <CartIcon />
        Add all to Amazon
      </button>
    </CollapsibleCard>
  )
}
