const ROWS = [
  { icon: '📋', width: 'w-40' },
  { icon: '🥕', width: 'w-32' },
  { icon: '👨‍🍳', width: 'w-36' },
  { icon: '🥗', width: 'w-28' },
]

export default function SkeletonCards() {
  return (
    <div className="space-y-4" role="status" aria-label="Extracting recipe">
      {ROWS.map((row, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-2xl border border-forest/10 bg-paper shadow-[0_1px_3px_rgba(27,67,50,0.06)]"
          style={{ animationDelay: `${i * 90}ms` }}
        >
          <div className="flex items-center gap-3 px-5 py-4 sm:px-6">
            <span className="text-2xl opacity-30" aria-hidden="true">{row.icon}</span>
            <div className="flex-1 space-y-2">
              <div className={`h-3.5 rounded-full bg-forest/12 ${row.width}`} />
              <div className="h-2.5 w-24 rounded-full bg-forest/8" />
            </div>
            <div className="size-5 rounded-full bg-forest/10" />
          </div>
        </div>
      ))}
      <p className="pt-1 text-center text-sm text-charcoal-soft">
        Reading the page and asking Claude to untangle the recipe…
      </p>
    </div>
  )
}
