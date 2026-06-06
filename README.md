# RecipeClear

Paste a recipe URL, get a clean, structured recipe — no life stories, no
pop-up ads, no twelve scrolls of preamble. RecipeClear fetches the page,
hands it to Claude, and renders the result as a set of collapsible cards:
overview, ingredients (with serving scaling and one-click Amazon search),
instructions (with a step-by-step Cooking Mode), video, and nutrition.

It's a fully client-side single-page app — no backend, no database, no
accounts.

## Running it

```bash
npm install
npm run dev
```

Open the printed local URL, click the lock icon in the header, and paste
in an [Anthropic API key](https://console.anthropic.com/settings/keys).
Then drop a recipe URL into the input and hit **Extract**.

## How it works

1. **Fetch** — the page is fetched through the [corsproxy.io](https://corsproxy.io)
   public CORS proxy, since most recipe sites don't send the headers needed
   to fetch them directly from a browser.
2. **Extract** — the condensed page HTML is sent straight from your browser
   to the Anthropic Messages API (`claude-sonnet-4-20250514`) with a system
   prompt instructing Claude to return only structured JSON matching
   RecipeClear's recipe schema (title, times, ingredients, steps, nutrition,
   tags, video, etc).
3. **Render** — the JSON is rendered as collapsible cards with checkboxes,
   serving-size scaling, a cooking-mode walkthrough, an embedded video (when
   one is found), and Amazon search shortcuts for each ingredient.

## About the API key

Your Anthropic API key lives **only in memory**, in this browser tab's React
state. It is never written to localStorage, sessionStorage, or cookies, and
it is never sent anywhere except directly to `api.anthropic.com` (using the
`anthropic-dangerous-direct-browser-access` header that Anthropic provides
for browser-based prototyping). Reloading the page clears it — there's
nothing to leak and nothing committed to the repo.

## Tech

- React 19 + Vite
- Tailwind CSS v4 (warm off-white / forest green / charcoal "cookbook"
  palette, defined in `src/index.css`)
- No backend — `src/lib/extractRecipe.js` does the proxy fetch + Claude call
  directly from the browser
