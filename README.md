# Nutrition tracker

Log what you eat and follow your protein, calories, carbs and fat. Same dark look as the gym tracker and My shifts.

**Website:** https://tintsdark444.github.io/nutritiontrack.nz/ (needs GitHub Pages turned on for this repository; no account needed).

## What's here

| Path | What it is |
| --- | --- |
| `web/index.html` | The page, one HTML file with no build step. It works as a website and as a Claude artifact. |
| `web/icon.png`, `web/manifest.webmanifest` | For adding the website to a phone's Home Screen. |
| `index.html` | Forwards to `web/`. |
| `tests/` | Tests. |
| `docs/` | The design and the plan. |

## How it works

- **As a website,** you type the numbers, or pick a food you logged before. Food is saved in the browser's `localStorage`, on that device only.
- **As a Claude artifact,** you can also describe a meal or add a photo, and Claude estimates the numbers for you to check. Food is saved in the owner's private artifact storage; photos are not saved by the page. The two do not share food.
- A day counts towards the streak when it reaches the protein goal that is set now. Today never breaks the streak before it is over. Weeks run Monday to Sunday.

## Tests

Requires Node.js and Playwright with Chromium.

```sh
npm install playwright
npx playwright install chromium
node --test tests/logic.js   # dates, totals, streaks, Claude's answers
node tests/page.js           # as a Claude artifact, with stand-ins for Claude and its storage
node tests/site.js           # as a website, on a phone-sized screen
```
