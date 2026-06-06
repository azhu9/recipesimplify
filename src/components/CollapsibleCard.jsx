import { useId, useState } from 'react'

function ChevronIcon({ open }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={`size-5 shrink-0 text-forest-light transition-transform duration-300 ease-out ${open ? 'rotate-180' : 'rotate-0'}`}
      aria-hidden="true"
    >
      <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Card with a clickable header that expands/collapses its body.
 * Uses the grid-template-rows 0fr/1fr trick so height animates smoothly
 * without knowing the content's height ahead of time.
 */
export default function CollapsibleCard({
  icon,
  title,
  subtitle,
  defaultOpen = false,
  headerExtra,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()

  return (
    <section className="overflow-hidden rounded-2xl border border-forest/15 bg-paper shadow-[0_1px_3px_rgba(27,67,50,0.06)]">
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full cursor-pointer items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-forest-pale/40 sm:px-6"
        >
          <span className="text-2xl leading-none" aria-hidden="true">{icon}</span>
          <span className="flex-1 min-w-0">
            <span className="block font-serif text-lg font-medium text-charcoal sm:text-xl">{title}</span>
            {subtitle && <span className="block truncate text-sm text-charcoal-soft">{subtitle}</span>}
          </span>
          {headerExtra}
          <ChevronIcon open={open} />
        </button>
      </h2>
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-forest/10 px-5 py-5 sm:px-6">{children}</div>
        </div>
      </div>
    </section>
  )
}
