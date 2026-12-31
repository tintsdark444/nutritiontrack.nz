# Nutrition tracker

Describe a meal or add a photo, check Claude's estimate, and follow your protein, calories, carbs and fat. Same dark look as the gym tracker and My shifts.

- `web/index.html`: the page, one file with no build step. It runs as a Claude artifact; food is saved in the owner's private artifact storage.
- `tests/`: `node --test tests/logic.js` and `node tests/page.js` (needs Playwright with Chromium).
- `docs/`: the design and the plan.

A day counts towards the streak when it reaches the protein goal that is set now. Photos are sent to Claude for the estimate and are not saved by the page.
