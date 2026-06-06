import { useState } from 'react'
import CollapsibleCard from './CollapsibleCard'

function TipBlock({ tip }) {
  if (!tip) return null
  return (
    <p className="mt-2 flex items-start gap-2 rounded-lg bg-forest-pale/70 px-3 py-2 text-sm text-forest">
      <span aria-hidden="true">💡</span>
      <span>{tip}</span>
    </p>
  )
}

function StepList({ steps, expanded, onToggle }) {
  return (
    <ol className="space-y-2">
      {steps.map((step, index) => {
        const isOpen = expanded.has(index)
        return (
          <li key={index} className="rounded-xl border border-forest/10 bg-cream/50">
            <button
              type="button"
              onClick={() => onToggle(index)}
              aria-expanded={isOpen}
              className="flex w-full items-start gap-3 px-4 py-3 text-left"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-forest font-serif text-sm font-medium text-cream">
                {step.step ?? index + 1}
              </span>
              <span className="flex-1 leading-relaxed text-charcoal">{step.text}</span>
              {step.tip && (
                <span
                  className={`mt-1 shrink-0 text-xs font-medium text-forest-light transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                >
                  💡
                </span>
              )}
            </button>
            {step.tip && (
              <div className={`grid transition-[grid-template-rows] duration-250 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  <div className="px-4 pb-3 pl-[2.75rem]">
                    <TipBlock tip={step.tip} />
                  </div>
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function CookingMode({ steps, activeIndex, onChangeIndex }) {
  const total = steps.length
  const step = steps[activeIndex]
  const isFirst = activeIndex === 0
  const isLast = activeIndex === total - 1

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm text-charcoal-soft">
        <span>
          Step {activeIndex + 1} of {total}
        </span>
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-forest/10">
          <div
            className="h-full rounded-full bg-forest-light transition-[width] duration-300 ease-out"
            style={{ width: `${((activeIndex + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-forest/15 bg-forest-pale/50 p-6 text-center sm:p-8">
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-forest font-serif text-lg font-medium text-cream">
          {step.step ?? activeIndex + 1}
        </span>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-charcoal sm:text-xl">{step.text}</p>
        {step.tip && (
          <p className="mx-auto mt-4 flex max-w-xl items-start justify-center gap-2 text-sm text-forest">
            <span aria-hidden="true">💡</span>
            <span>{step.tip}</span>
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onChangeIndex(activeIndex - 1)}
          disabled={isFirst}
          className="flex-1 rounded-xl border border-forest/20 px-4 py-2.5 text-sm font-medium text-charcoal transition-colors enabled:hover:border-forest/40 enabled:hover:bg-forest-pale disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Prev
        </button>
        <button
          type="button"
          onClick={() => onChangeIndex(activeIndex + 1)}
          disabled={isLast}
          className="flex-1 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-cream transition-colors enabled:hover:bg-forest-light disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </div>
  )
}

export default function InstructionsCard({ recipe, defaultOpen }) {
  const steps = recipe.instructions || []
  const [cookingMode, setCookingMode] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [expanded, setExpanded] = useState(() => new Set())

  function toggleStep(index) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  function handleToggleCookingMode() {
    setCookingMode((mode) => !mode)
    setActiveIndex(0)
  }

  function changeIndex(next) {
    setActiveIndex(Math.max(0, Math.min(steps.length - 1, next)))
  }

  if (!steps.length) {
    return (
      <CollapsibleCard icon="👨‍🍳" title="Instructions" defaultOpen={defaultOpen}>
        <p className="text-charcoal-soft">No instructions were found for this recipe.</p>
      </CollapsibleCard>
    )
  }

  return (
    <CollapsibleCard
      icon="👨‍🍳"
      title="Instructions"
      subtitle={`${steps.length} step${steps.length === 1 ? '' : 's'}`}
      defaultOpen={defaultOpen}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-charcoal-soft">
          {cookingMode ? 'Cooking mode — one step at a time' : 'Tap a step to reveal its tip'}
        </span>
        <button
          type="button"
          onClick={handleToggleCookingMode}
          aria-pressed={cookingMode}
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
            cookingMode
              ? 'border-forest-light/40 bg-forest text-cream'
              : 'border-forest/20 text-charcoal-soft hover:border-forest/40 hover:text-charcoal'
          }`}
        >
          <span aria-hidden="true">👨‍🍳</span>
          Cooking mode
        </button>
      </div>

      {cookingMode ? (
        <CookingMode steps={steps} activeIndex={activeIndex} onChangeIndex={changeIndex} />
      ) : (
        <StepList steps={steps} expanded={expanded} onToggle={toggleStep} />
      )}
    </CollapsibleCard>
  )
}
