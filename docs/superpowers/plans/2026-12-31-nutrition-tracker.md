# Nutrition tracker implementation plan

**Goal:** the Claude page from the design, private to its owner.
**Architecture:** one file, `web/index.html`. `<script id="logic">` holds pure functions (tested in Node); a second script holds the page. Data lives in the artifact's `db`, estimates come from `sample`.
**Tech stack:** plain HTML, CSS and JavaScript; Playwright for tests.
**Spec:** `docs/superpowers/specs/2026-12-31-nutrition-tracker-design.md`

## Global constraints
- Same tokens, type and parts as My shifts (`--bg:#0b0c0e`, `--acc:#ff6b4f`, Inter, 16px panels). Dark in both themes.
- Storage rules: read and write `owner`.
- `days/<YYYY-MM-DD>` = `{date, foods:{<id>: food|null}}`; a removed food is `null`. food = `{name, portion, meal, kcal, protein, carbs, fat, est, at}`. Writes merge one food at a time, so two devices never overwrite each other.
- `settings/goals` = `{protein, kcal}`.

## Review focus
1. Two devices log on the same day: both foods stay.
2. Claude is refused, limited or missing: numbers can still be typed.
3. Claude's answer is odd (text numbers, negatives, no food): cleaned or refused, never saved unseen.
4. The page stays open past midnight: "today" moves on.
5. Food names with markup are shown as text.

## Task 1: logic
Test `tests/logic.js`, then `ymd, add, weekOf, num, readFoods, foodsOf, sum, streaks, usual, prompt`.

## Task 2: page
Test `tests/page.js` against a mock `window.claude`: log by text, by photo, by hand; edit, remove, undo; add again; past days; goals; streak; the review-focus cases; 360 px without sideways scroll. Then `web/index.html`.

## Task 3: publish
Publish privately, declare `db` (owner only) and `sample` with images, check the declaration and rules.
