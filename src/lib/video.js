const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'])

/** Returns a YouTube embed URL for the given video URL, or null if it isn't a recognizable YouTube link. */
export function getYoutubeEmbedUrl(videoUrl) {
  if (!videoUrl) return null
  let parsed
  try {
    parsed = new URL(videoUrl)
  } catch {
    return null
  }

  const host = parsed.hostname.toLowerCase()
  if (!YOUTUBE_HOSTS.has(host)) return null

  let id = null
  if (host === 'youtu.be') {
    id = parsed.pathname.slice(1)
  } else if (parsed.pathname.startsWith('/embed/')) {
    return videoUrl
  } else if (parsed.pathname === '/watch') {
    id = parsed.searchParams.get('v')
  } else if (parsed.pathname.startsWith('/shorts/')) {
    id = parsed.pathname.split('/')[2]
  }

  if (!id) return null
  return `https://www.youtube.com/embed/${id}`
}
