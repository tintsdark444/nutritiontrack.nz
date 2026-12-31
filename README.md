# Nutrition tracker

Log what you eat and follow your protein, calories, carbs and fat. Same dark look as the gym tracker and My shifts.

**Website:** https://tintsdark444.github.io/nutritiontrack.nz/ (no account needed).

## What's here

| Path | What it is |
| --- | --- |
| `web/index.html` | The page, one HTML file with no build step. It works as a website and as a Claude artifact. |
| `web/icon.png`, `web/manifest.webmanifest` | For adding the website to a phone's Home Screen. |
| `index.html` | Forwards to `web/`. |
| `widget/widget.js`, `widget/widget.json` | The iPhone Home Screen / Lock Screen widget for the Claude app. |
| `tests/` | Tests. |
| `docs/` | The design and the plan. |

## How it works

- **As a website,** you type the numbers, or pick a food you logged before. Food is saved in the browser's `localStorage`, on that device only.
- **As a Claude artifact,** you can also describe a meal or add a photo, and Claude estimates the numbers for you to check. Food is saved in the owner's private artifact storage; photos are not saved by the page. The two do not share food.
- A day counts towards the streak when it reaches the protein goal that is set now. Today never breaks the streak before it is over. Weeks run Monday to Sunday.

## iPhone widget

Built for the Claude app's widget runtime (iOS 26.4 or later). It keeps its own log on the phone, separate from the website and the Claude artifact. A plate fills as you eat, with the grams of protein still to go in the middle. Sizes: small, medium, large and extra large, plus Lock Screen and Control Center versions.

- One tap adds a common food at a typical amount (its protein and calories), or a set number of grams. **Undo** takes back today's taps one at a time.
- Large and extra large add calories, the streak and this week against the goal; extra large also shows the last 8 weeks.
- The daily goal (160 g) and the quick add amount (10 g) are set per widget in Edit Widget.
- It logs today only, and can't take typed food: use the website or the artifact for exact numbers.

## Tests

Requires Node.js and Playwright with Chromium.

```sh
npm install playwright
npx playwright install chromium
node --test tests/logic.js   # dates, totals, streaks, Claude's answers
node tests/page.js           # as a Claude artifact, with stand-ins for Claude and its storage
node tests/site.js           # as a website, on a phone-sized screen
```
