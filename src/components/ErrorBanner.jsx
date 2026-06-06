export default function ErrorBanner({ message, onDismiss }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-clay/30 bg-clay/8 px-5 py-4 text-clay"
    >
      <span className="mt-0.5 text-xl" aria-hidden="true">⚠️</span>
      <div className="flex-1">
        <p className="font-medium">Couldn't extract that recipe</p>
        <p className="mt-0.5 text-sm leading-relaxed text-clay/90">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="rounded-full px-2 py-1 text-sm text-clay/70 transition-colors hover:bg-clay/10 hover:text-clay"
        >
          ✕
        </button>
      )}
    </div>
  )
}
