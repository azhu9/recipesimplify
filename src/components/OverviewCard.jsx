import CollapsibleCard from './CollapsibleCard'

const DIFFICULTY_STYLES = {
  easy: 'bg-forest-pale text-forest border-forest-light/30',
  medium: 'bg-clay/10 text-clay border-clay/30',
  hard: 'bg-charcoal/10 text-charcoal border-charcoal/30',
}

function DifficultyBadge({ difficulty }) {
  if (!difficulty) return null
  const key = String(difficulty).toLowerCase()
  const style = DIFFICULTY_STYLES[key] || DIFFICULTY_STYLES.medium
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}>
      {key}
    </span>
  )
}

function StatPill({ label, value }) {
  if (!value && value !== 0) return null
  return (
    <div className="rounded-xl border border-forest/12 bg-cream/60 px-3.5 py-2.5 text-center">
      <div className="text-[0.7rem] uppercase tracking-wide text-charcoal-soft">{label}</div>
      <div className="mt-0.5 font-serif text-base font-medium text-charcoal">{value}</div>
    </div>
  )
}

export default function OverviewCard({ recipe, defaultOpen }) {
  const { title, description, prep_time, cook_time, servings, difficulty, tags } = recipe

  return (
    <CollapsibleCard icon="📋" title="Overview" subtitle={title} defaultOpen={defaultOpen}>
      <div className="space-y-5">
        <div>
          <h3 className="font-serif text-2xl font-semibold leading-snug text-charcoal">{title || 'Untitled recipe'}</h3>
          {description && <p className="mt-2 leading-relaxed text-charcoal-soft">{description}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={difficulty} />
          {tags?.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full bg-forest-pale px-2.5 py-0.5 text-xs font-medium text-forest"
            >
              #{tag}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatPill label="Prep" value={prep_time} />
          <StatPill label="Cook" value={cook_time} />
          <StatPill label="Servings" value={servings} />
          <StatPill label="Difficulty" value={difficulty ? difficulty[0].toUpperCase() + difficulty.slice(1) : null} />
        </div>
      </div>
    </CollapsibleCard>
  )
}
