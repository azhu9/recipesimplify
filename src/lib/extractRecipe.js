const CORS_PROXY = 'https://corsproxy.io/?url='
const ANTHROPIC_ENDPOINT = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-20250514'
const MAX_HTML_CHARS = 60000

export const RECIPE_SCHEMA_DESCRIPTION = `{
  "title": "string",
  "description": "string",
  "prep_time": "string",
  "cook_time": "string",
  "servings": "number",
  "difficulty": "easy | medium | hard",
  "ingredients": [
    { "name": "string", "quantity": "string", "unit": "string", "notes": "string" }
  ],
  "instructions": [
    { "step": "number", "text": "string", "tip": "string | null" }
  ],
  "video_url": "string | null",
  "nutrition": { "calories": "string", "protein": "string", "carbs": "string", "fat": "string" },
  "tags": ["string"]
}`

const SYSTEM_PROMPT = `You are a precise recipe-extraction engine. You will be given the raw HTML or text of a recipe webpage. Read through the noise (ads, life stories, comments, navigation) and extract the actual recipe into this exact JSON schema:

${RECIPE_SCHEMA_DESCRIPTION}

Rules:
- Return ONLY raw JSON. No markdown code fences, no commentary, no preamble, no trailing notes — your entire response must be a single parseable JSON object.
- "quantity" holds only the numeric/fractional amount (e.g. "1", "1 1/2", "2-3"). "unit" holds the unit of measure (e.g. "cup", "tbsp", "g", or "" if there is none, e.g. "2 eggs"). Extra context (e.g. "diced", "room temperature", "to taste") goes in "notes".
- "servings" must be a plain number (e.g. 4). If a range is given (e.g. "4-6"), pick the lower bound.
- "difficulty" must be exactly one of "easy", "medium", or "hard" — infer it from the recipe's complexity, technique, and total time if it is not stated.
- "video_url" should be a playable/embeddable URL (prefer a YouTube watch or embed URL) if the page links or embeds a video for this recipe, otherwise null.
- "tip" on an instruction step should be null when there is no extra tip, not an empty string.
- Use "" for missing string fields and [] for missing list fields. Never fabricate information that isn't present on the page.
- If the page clearly does not contain a recipe, return exactly {"error": "no_recipe_found"} and nothing else.`

export class ExtractionError extends Error {
  constructor(message, { cause, friendly } = {}) {
    super(message)
    this.name = 'ExtractionError'
    this.cause = cause
    this.friendly = friendly || message
  }
}

/** Fetches a page's HTML through a CORS proxy so it can be read from the browser. */
async function fetchPageHtml(url) {
  const proxied = `${CORS_PROXY}${encodeURIComponent(url)}`
  let response
  try {
    response = await fetch(proxied)
  } catch (err) {
    throw new ExtractionError('Network error while fetching the page', {
      cause: err,
      friendly:
        "Couldn't reach that page. Check the URL and your connection, or the site may be blocking automated access.",
    })
  }

  if (!response.ok) {
    throw new ExtractionError(`Proxy fetch failed with status ${response.status}`, {
      friendly:
        response.status === 403 || response.status === 401
          ? 'That site appears to be blocking scraping. Try a different recipe URL.'
          : `Couldn't load that page (status ${response.status}). It may be down or blocking requests.`,
    })
  }

  const html = await response.text()
  if (!html || html.trim().length < 50) {
    throw new ExtractionError('Empty response body from proxy', {
      friendly: 'That page came back empty. It may require a login or block automated browsers.',
    })
  }
  return html
}

/**
 * Strips script/style/svg noise from the document and returns a trimmed
 * chunk of HTML — small enough to stay well within the model's context
 * while still preserving the structure Claude needs to find the recipe.
 */
function condenseHtml(html) {
  let doc
  try {
    doc = new DOMParser().parseFromString(html, 'text/html')
  } catch {
    return html.slice(0, MAX_HTML_CHARS)
  }

  doc.querySelectorAll('script, style, noscript, svg, link, meta, template').forEach((el) => el.remove())

  const source = doc.body || doc.documentElement
  const condensed = source ? source.innerHTML : html
  return condensed.length > MAX_HTML_CHARS ? condensed.slice(0, MAX_HTML_CHARS) : condensed
}

/** Removes ```json fences or stray prose Claude might wrap the JSON in, despite instructions. */
function coerceToJson(text) {
  const trimmed = text.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fenced ? fenced[1].trim() : trimmed
  const start = candidate.indexOf('{')
  const end = candidate.lastIndexOf('}')
  const slice = start !== -1 && end !== -1 ? candidate.slice(start, end + 1) : candidate
  return JSON.parse(slice)
}

/** Sends condensed page content to Claude and returns the parsed recipe JSON. */
async function callClaude(pageHtml, sourceUrl, apiKey) {
  let response
  try {
    response = await fetch(ANTHROPIC_ENDPOINT, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: `Source URL: ${sourceUrl}\n\nPage content:\n${pageHtml}`,
          },
        ],
      }),
    })
  } catch (err) {
    throw new ExtractionError('Network error while calling Claude', {
      cause: err,
      friendly: "Couldn't reach the Claude API. Check your connection and try again.",
    })
  }

  if (!response.ok) {
    let detail = ''
    try {
      const body = await response.json()
      detail = body?.error?.message || ''
    } catch {
      /* response wasn't JSON */
    }

    if (response.status === 401) {
      throw new ExtractionError('Anthropic API rejected the key', {
        friendly: 'That API key was rejected. Double-check it in the settings panel.',
      })
    }
    if (response.status === 429) {
      throw new ExtractionError('Anthropic API rate limited the request', {
        friendly: "You've hit a rate limit on the Claude API. Wait a moment and try again.",
      })
    }
    throw new ExtractionError(`Anthropic API error ${response.status}: ${detail}`, {
      friendly: `Claude couldn't process that page (${response.status}). ${detail || 'Please try again.'}`,
    })
  }

  const data = await response.json()
  const text = data?.content?.find((block) => block.type === 'text')?.text
  if (!text) {
    throw new ExtractionError('Claude returned no text content', {
      friendly: 'Claude returned an empty response. Please try again.',
    })
  }

  let parsed
  try {
    parsed = coerceToJson(text)
  } catch (err) {
    throw new ExtractionError('Failed to parse JSON from Claude response', {
      cause: err,
      friendly: "Claude's response wasn't valid JSON. Try extracting again — this can happen occasionally.",
    })
  }

  if (parsed && parsed.error === 'no_recipe_found') {
    throw new ExtractionError('No recipe found on page', {
      friendly: "That page doesn't seem to contain a recipe. Double-check the URL and try again.",
    })
  }

  return parsed
}

/**
 * Full pipeline: fetch the page through a CORS proxy, condense it, then
 * ask Claude to extract a structured recipe. Throws ExtractionError with a
 * `.friendly` message suitable for display on any failure.
 */
export async function extractRecipe(url, apiKey) {
  if (!apiKey) {
    throw new ExtractionError('Missing API key', {
      friendly: 'Add your Anthropic API key first — click the lock icon in the top right.',
    })
  }

  let normalizedUrl
  try {
    normalizedUrl = new URL(url).toString()
  } catch {
    throw new ExtractionError('Invalid URL', {
      friendly: 'That doesn’t look like a valid URL. Make sure to include "https://".',
    })
  }

  const html = await fetchPageHtml(normalizedUrl)
  const condensed = condenseHtml(html)
  const recipe = await callClaude(condensed, normalizedUrl, apiKey)
  return { ...recipe, source_url: normalizedUrl }
}
