// node --test tests/logic.js : dates, totals, streaks and Claude's answers. Pure functions only.
const { test } = require('node:test'), A = require('assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../web/index.html'), 'utf8'), code = /<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1];
const L = new Function(code + ';return{ymd,add,weekOf,num,readFoods,foodsOf,sum,streaks,usual,prompt,mealAt}')();
const food = (name, protein, o = {}) => ({ name, portion: '', meal: 'Lunch', kcal: 100, protein, carbs: 0, fat: 0, est: false, at: 1, ...o });

test('dates cross months, years and clock changes', () => {
  A.equal(L.add('2026-12-31', 1), '2027-01-01'); A.equal(L.add('2026-03-29', 1), '2026-03-30');
  A.equal(L.weekOf('2026-12-31'), '2026-12-28'); A.equal(L.weekOf('2027-01-03'), '2026-12-28'); });
test('numbers: commas, units, junk and limits', () => {
  A.equal(L.num('3,5'), 3.5); A.equal(L.num('32 g'), 32); A.equal(L.num('1,200'), 1200); A.equal(L.num(''), 0); A.equal(L.num(-4), 0); A.equal(L.num('abc'), 0); A.equal(L.num(1e9), 9999); A.equal(L.num(12.345), 12.3); A.equal(L.num(null), 0); });
test('Claude’s answer is cleaned', () => {
  const r = L.readFoods({ foods: [{ name: ' Eggs ', portion: '2 large', kcal: '156', protein: 12.6, carbs: 1.1, fat: 10.6, unsure: true }, { name: '' }, null, { name: 'x'.repeat(200), kcal: -5 }] });
  A.equal(r.length, 2); A.deepEqual(r[0], { name: 'Eggs', portion: '2 large', kcal: 156, protein: 12.6, carbs: 1.1, fat: 10.6, unsure: true, est: true }); A.equal(r[1].name.length, 80); A.equal(r[1].kcal, 0); A.equal(r[1].unsure, true);
  for (const bad of [null, [], 'hi', { foods: 'no' }, { foods: [] }]) A.deepEqual(L.readFoods(bad), []); });
test('removed and broken foods are skipped, order is by time', () => {
  const l = L.foodsOf({ foods: { a: food('B', 2, { at: 2 }), b: null, c: food('A', 1), d: { name: '' }, e: { name: 'Odd', meal: 'Brunch' } } });
  A.deepEqual(l.map(f => f.name), ['Odd', 'A', 'B']); A.equal(l[0].meal, 'Snack'); A.equal(l[0].protein, 0); A.deepEqual(L.foodsOf(undefined), []); });
test('sums do not drift', () => A.equal(L.sum([food('a', 0.1), food('b', 0.2)]).protein, 0.3));
test('streak: today never breaks it before it is over', () => {
  const hit = new Set(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23']), h = d => hit.has(d), all = [...hit];
  A.deepEqual(L.streaks(all, '2026-12-31'), { cur: 3, best: 4 }); A.deepEqual(L.streaks([...all, '2026-12-31'], '2026-12-31'), { cur: 4, best: 4 });
  A.deepEqual(L.streaks(all, '2027-01-01'), { cur: 0, best: 4 }); A.deepEqual(L.streaks([], '2026-12-31'), { cur: 0, best: 0 }); });
test('add again: one row per food, latest numbers, most used first', () => {
  const days = { '2026-12-29': { foods: { a: food('Oats', 30), b: food('Wrap', 40) } }, '2026-12-30': { foods: { a: food('oats ', 32, { meal: 'Breakfast' }), z: null } } };
  const u = L.usual(days); A.deepEqual(u.map(f => [f.name.trim(), f.protein, f.n]), [['oats', 32, 2], ['Wrap', 40, 1]]); A.equal(u[0].meal, 'Breakfast'); });
test('meal by time of day', () => A.deepEqual([8, 12, 15, 19, 23, 2].map(L.mealAt), ['Breakfast', 'Lunch', 'Snack', 'Dinner', 'Snack', 'Snack']));
test('the prompt carries the words as data', () => { const p = L.prompt('2 eggs "ok"', true, [food('Oats', 32)]); A.match(p, /"2 eggs \\"ok\\""/); A.match(p, /photo/); A.match(p, /Oats/); });
