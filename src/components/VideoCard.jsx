import CollapsibleCard from './CollapsibleCard'
import { getYoutubeEmbedUrl } from '../lib/video'

export default function VideoCard({ recipe, defaultOpen }) {
  const url = recipe.video_url
  if (!url) return null

  const embedUrl = getYoutubeEmbedUrl(url)

  return (
    <CollapsibleCard icon="🎬" title="Video" defaultOpen={defaultOpen}>
      {embedUrl ? (
        <div className="overflow-hidden rounded-xl border border-forest/10 bg-charcoal" style={{ aspectRatio: '16 / 9' }}>
          <iframe
            src={embedUrl}
            title={`${recipe.title || 'Recipe'} video`}
            className="size-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-forest/20 px-4 py-2.5 text-sm font-medium text-forest transition-colors hover:border-forest/40 hover:bg-forest-pale"
        >
          <span aria-hidden="true">▶️</span>
          Watch the video
        </a>
      )}
    </CollapsibleCard>
  )
}
