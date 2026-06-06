/** Builds an Amazon search URL for a single ingredient name. */
export function amazonSearchUrl(query) {
  return `https://www.amazon.com/s?k=${encodeURIComponent(query)}`
}

/** Builds an Amazon search URL for a comma-separated list of ingredient names. */
export function amazonSearchUrlForList(names) {
  return amazonSearchUrl(names.join(', '))
}

export function openInNewTab(url) {
  window.open(url, '_blank', 'noopener,noreferrer')
}
