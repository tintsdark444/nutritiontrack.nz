// Nutrition tracker: protein still to go today. The dinner plate's rim fills in coral as you eat. Same look as the page: near-black, coral, off-white.
const GROUND = "#0B0C0E", WELL = "#18191D", KEY = "#212329", LINE = "#2F3238", INKC = "#F3F4F6", CORAL = "#FF6B4F", RIM = "#FF6B4F33";
// Common foods with typical numbers for the amount named: [name, amount, grams of protein, calories]. Meat and fish are cooked weights.
const FOODS = [
  ["Chicken", "4 oz", 35, 187], ["Egg", "each", 6, 72], ["Shake", "scoop", 24, 120], ["Yogurt", "6 oz", 17, 100],
  ["Milk", "1 cup", 8, 122], ["Tuna", "1 can", 22, 100], ["Beef", "4 oz", 29, 287], ["Salmon", "4 oz", 25, 233],
  ["Rice", "1 cup", 4, 205], ["Oats", "½ cup", 5, 150], ["Bread", "slice", 3, 80], ["Banana", "each", 1, 105],
];

// dates and counts, from start.js as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };

// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const { t, second, main, quiet, root } = system({ ground: GROUND, well: WELL, ink: INKC, gray: "#F3F4F6B3", accent: CORAL, muted: "#F3F4F68C" });

const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));

// state.log: { day: [protein, calories] }. state.steps: today's taps, so that each can be undone.
function facts(ctx) {
  const { dailyGoal: goal, quickAddAmount: quick } = settingsOf(ctx), today = dayOf(ctx.now, ctx.timeZone), log = ctx.state.log;
  const at = d => log[d] ?? [0, 0], [p, k] = at(today), hit = d => at(d)[0] >= goal;
  return { goal, quick, today, at, p, k, hit, done: p >= goal, left: Math.max(0, goal - p), streak: streak(d => hit(d) || undefined, today), canUndo: ctx.state.day === today && ctx.state.steps.length > 0 };
}
function log(ctx, protein, calories) {
  const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), [p, k] = s.log[today] ?? [0, 0];
  if (s.day !== today) { s.day = today; s.steps = []; }
  const p2 = Math.min(999, p + protein), k2 = Math.min(9999, k + calories);
  if (p2 === p && k2 === k) return;
  s.steps = [...s.steps, [p2 - p, k2 - k]].slice(-40);
  s.log = Object.fromEntries([...Object.entries(s.log).filter(([d]) => +d !== today && +d > today - 800), [today, [p2, k2]]]);
}

// The plate from above: a disc, the rim that fills, the edge of its well, and the grams to go in the middle.
function plate(f, d) {
  const w = Math.round(d * 0.1), r = d - w, share = Math.min(1, f.p / f.goal);
  return ZStack({ width: d, height: d },
    Circle({ fill: WELL, width: d, height: d }), Circle({ stroke: RIM, lineWidth: w, width: r, height: r }),
    share > 0 ? Circle({ trim: [0, share], stroke: CORAL, lineWidth: w, lineCap: "round", rotation: -90, width: r, height: r, accentable: true }) : null,
    d >= 120 ? Circle({ stroke: LINE, lineWidth: 1.5, width: d - w * 2 - 8, height: d - w * 2 - 8 }) : null,
    VStack({ spacing: 0 },
      t(f.done ? f.p : f.left, d >= 160 ? 48 : d >= 120 ? 34 : 28, "bold", { contentTransition: "numericText", accentable: true, ...(d < 100 ? { width: 54, minScale: 0.7 } : {}) }),
      second(f.done ? (d >= 100 ? "g, done" : "done") : "g to go", d >= 100 ? 15 : 13)));
}
const undo = f => Button({ action: "undo", hidden: !f.canUndo }, Icon("arrow-bend-up-left", { label: "Undo", font: 17, weight: "semibold", color: INKC, width: 32, height: 32, border: { color: "#F3F4F633", width: 1 }, clip: "circle" }));
const add = (f, o) => main("+" + f.quick + " g protein", "quick", {}, { maxWidth: "infinity", padding: 0, ...o });
const key = ([name, amount, p, k], o = {}) => Button({ action: "food", args: { p, k } }, VStack({ spacing: 1, maxWidth: "infinity", height: 40, background: KEY, cornerRadius: 12, ...o },
  t(name, 13, "semibold"), second(o.short ? p + " g" : amount + " · " + p + " g", 13)));
const keys = (n, columns, o) => Array.from({ length: n / columns }, (_, r) => HStack({ spacing: 8, maxWidth: "infinity" }, FOODS.slice(r * columns, r * columns + columns).map(x => key(x, o))));

// This week, Monday to Sunday: a full bar is a day that reached the goal, a dot is a day with nothing logged.
function week(ctx, f, h) {
  return HStack({ spacing: 0, maxWidth: "infinity" }, weekOf(f.today, 1).map((d, i) => {
    const v = f.at(d)[0], w = 10, now = d === f.today;
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: 32 },
      ZStack({ align: "bottom", width: w, height: h, frameAlign: "bottom" }, Capsule({ fill: v > 0 ? (f.hit(d) ? CORAL : "#FF6B4F99") : d > f.today ? "#F3F4F61F" : "#F3F4F640", width: w, height: Math.max(w, Math.min(1, v / f.goal) * h) })),
      (now ? t : second)(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, ...(now ? ["semibold"] : []), { label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + v + " grams", fixedSize: true }))];
  }));
}
// The last 8 weeks, read like text: 2 weeks (Monday to Sunday) in a row, newest at the bottom right.
function weeks(f, width) {
  const first = weekOf(f.today, 1)[0] - 49, days = daysFrom(first, 56), n = days.filter(f.hit).length;
  return VStack({ spacing: 8, align: "leading", maxWidth: "infinity" },
    HStack({ spacing: 8, maxWidth: "infinity" }, t("Last 8 weeks", 15, "semibold"), Spacer({ minLength: 0 }), second(count(n, "goal day"))),
    Dots({ data: days.map(d => d > f.today ? "#F3F4F60F" : f.hit(d) ? 1 : f.at(d)[0] > 0 ? 0.4 : 0), columns: 14, gap: 0.35, shape: "rounded", color: CORAL, today: f.today - first, width, height: Math.round(width / 14 * 4), label: count(n, "goal day") + " in 8 weeks" }));
}
const say = f => VStack({ spacing: 6, align: "leading", ...FULL, frameAlign: "topLeading" },
  HStack({ spacing: 8, maxWidth: "infinity", height: 28 }, t("Protein", 17, "semibold", { maxWidth: "infinity", frameAlign: "leading" }), undo(f)),
  second(f.p + " of " + f.goal + " g", 15, { contentTransition: "numericText" }),
  second(f.k.toLocaleString("en-US") + " calories", 15, { contentTransition: "numericText" }),
  second(count(f.streak, "day") + " in a row", 15, { hidden: f.streak === 0 }));
const buttons = f => HStack({ spacing: 8, maxWidth: "infinity" }, add(f), quiet("+100 cal", "calories", {}, { height: 40, width: 104, padding: 0 }));

widget = {
  layout: 2,
  settings: {
    dailyGoal: { title: "Daily goal", type: "number", min: 10, max: 500, step: 5, default: 160 },
    quickAddAmount: { title: "Quick add amount", type: "number", min: 1, max: 100, step: 1, default: 10 },
  },
  initialState: { log: {}, day: 0, steps: [] },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); }, // the plate is empty again at midnight, with no tap
  leftOut: { small: ["food", "calories"], medium: ["calories"] },
  actions: {
    quick(ctx) { log(ctx, settingsOf(ctx).quickAddAmount, 0); },
    food(ctx, a) { log(ctx, a.p, a.k); },
    calories(ctx) { log(ctx, 0, 100); },
    undo(ctx) {
      const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), last = s.day === today ? s.steps.at(-1) : null;
      if (!last) return;
      const [p, k] = s.log[today] ?? [0, 0];
      s.steps = s.steps.slice(0, -1); s.log = { ...s.log, [today]: [Math.max(0, p - last[0]), Math.max(0, k - last[1])] };
    },
  },
  render(ctx) {
    const f = facts(ctx), W = ctx.width, H = ctx.height, card = { ...root, spacing: 0, align: "leading" }, gap = Spacer({ minLength: 8 }), out = { margin: { horizontal: -4 } };
    if (ctx.family === "small") return VStack(card,
      HStack({ spacing: 0, align: "top", maxWidth: "infinity", margin: { top: -4, horizontal: -4 } }, plate(f, 84), Spacer({ minLength: 0 }),
        VStack({ spacing: 0, height: 84 }, undo(f), Spacer({ minLength: 0 }), HStack({ spacing: 2, padding: { trailing: 4 }, hidden: f.streak === 0, label: count(f.streak, "day") + " in a row" }, Icon("fire", { font: 17, style: "fill", color: CORAL }), t(f.streak, 13, "semibold")))),
      gap, HStack({ maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, add(f, { height: 36 })));
    if (ctx.family === "medium") return HStack({ ...card, spacing: 16, align: "center" },
      HStack({ margin: { vertical: -4, leading: -4 } }, plate(f, H - 32)),
      VStack({ spacing: 8, ...FULL, margin: { vertical: -4, trailing: -4 } }, HStack({ spacing: 8, maxWidth: "infinity" }, add(f, { height: 36 }), undo(f)), keys(4, 2, { short: true, height: 38 })));
    if (ctx.family === "extraWide") { const w = (W - 40 - 32) / 2; return HStack({ ...card, spacing: 32 },
      VStack({ spacing: 0, width: w, maxHeight: "infinity" }, HStack({ spacing: 20, height: 170, margin: { top: -4, leading: -4 } }, plate(f, 170), say(f)), gap, week(ctx, f, 52), gap, HStack({ maxWidth: "infinity", margin: { leading: -4, bottom: -4 } }, buttons(f))),
      VStack({ spacing: 0, width: w, maxHeight: "infinity" }, VStack({ spacing: 8, maxWidth: "infinity", margin: { top: -4, trailing: -4 } }, keys(12, 3)), gap, weeks(f, w))); }
    const big = ctx.family === "extraLarge";
    return VStack(card,
      HStack({ spacing: 16, height: 104, margin: { top: -4, leading: -4 } }, plate(f, 104), say(f)), gap,
      week(ctx, f, 44), gap,
      big ? [weeks(f, W - 40), gap] : null,
      VStack({ spacing: 8, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, keys(big ? 9 : 6, 3), buttons(f)));
  },
  lockScreen: {
    circular: ctx => { const f = facts(ctx); return Gauge({ value: Math.min(f.p, f.goal), max: f.goal, valueLabel: String(f.p), label: "Grams of protein", style: "circularCapacity" }); },
    rectangular: ctx => { const f = facts(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon("fork-knife", { font: 14, style: "fill" }), Text("Protein", { font: 15, weight: "semibold", lineLimit: 1 })),
      Text(f.done ? f.p + " g, done" : f.left + " g to go", { font: 15, lineLimit: 1 }), Progress({ value: Math.min(f.p, f.goal), total: f.goal })); },
    inline: ctx => { const f = facts(ctx); return Text(f.done ? "Protein done, " + f.p + " g" : f.left + " g protein to go"); },
  },
  extraWide: ctx => widget.render(ctx),
  control: ctx => { const f = facts(ctx); return { title: "Add protein", value: f.p + " of " + f.goal + " g", icon: "fork-knife", action: "quick" }; },
};
