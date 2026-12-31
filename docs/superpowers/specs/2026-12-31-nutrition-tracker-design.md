# Nutrition tracker: design

Status: approved in conversation, 2026-12-31. Claude page first.

## Intent
A third personal tracker beside Gym tracker and My shifts, with the same look. It answers "how much protein do I still need today?" and makes logging food quick. Protein leads because the owner trains (our reading; the owner accepted it).

## Goals
- Log food by describing it or adding a photo. Claude estimates calories, protein, carbs and fat. Nothing is saved until the owner checks it.
- Numbers from Claude are marked as estimates. Typing numbers by hand always works, also when Claude is unavailable.
- Foods logged before are one tap to add again.
- Today by meal (Breakfast, Lunch, Dinner, Snack), with day navigation; past days can be edited; every change can be undone.
- Big figures: protein, calories, carbs, fat, streak.
- This week: protein per day against the goal. Consistency: goal days over 24 weeks. Owner sets protein and calorie goals.

## Non-goals (now)
Website version, iPhone widget, barcode scanning, food database, sync with the other trackers, diet advice.

## Anti-goals
Looks like a different app. Presents guesses as facts. Scolds about eating.

## Rules
- Streak: consecutive days that reached the protein goal, using the goal set now. Today counts once reached and never breaks the streak before it is over.
- Weeks run Monday to Sunday, local dates. No logging in the future.
- Photos are not stored.

## Approaches
1. **Claude page, one HTML file, private artifact storage (picked).** Same shape as the other two; Claude can read photos and text. Works on claude.ai only.
2. Website first. Public link, but no estimates: numbers typed by hand.
3. iPhone widget first. Closest to hand, but too small for checking estimates.

## Left to the builder
Storage layout, estimate prompt, wording, default goals (proposed: 160 g protein, 2,200 kcal, both plainly editable).

## Website version (approved 2026-12-31)
- Same `web/index.html`. Without `window.claude` it is a website: food is kept in the browser's `localStorage`, on that device only. It does not share food with the Claude page.
- No estimates and no photos. "Log food" opens straight on the number fields, with foods logged before underneath, filtered by the name being typed. Tapping one adds it; if numbers were already typed, it fills the current food instead so nothing is lost.
- The page says where food is kept, and says so if the browser blocks storage.
- Can be added to a phone's Home Screen (icon and manifest). The root page forwards to `web/`.
- Approaches: one page for both (picked, as in My shifts); a separate website file (two copies to keep in step); accounts and a server (sync, but costs and other people's data to look after).
- Not now: backup file, food database, sync, custom domain setup in the repository until the domain is ready.
