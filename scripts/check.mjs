// Checks every chart file before it reaches the page: run `node scripts/check.mjs`. GitHub runs it on every push.
import { readdirSync, readFileSync } from "node:fs";

const DATE = /^\d{4}(-\d{2}(-\d{2})?)?$/, URL = /^https?:\/\/\S+$/;
const problems = [], ids = new Set();
const say = (file, what) => problems.push(`${file}: ${what}`);
const dated = (file, where, list, key) => {
  let last = "";
  list.forEach((p, i) => {
    const at = `${where} #${i + 1}${p.label || p.title ? ` (${p.label || p.title})` : ""}`;
    if (!DATE.test(p.date ?? "")) say(file, `${at}: date must be YYYY-MM-DD, YYYY-MM or YYYY`);
    else if (p.date < last) say(file, `${at}: out of date order`);
    else last = p.date;
    if (!URL.test(p.source ?? "")) say(file, `${at}: needs a source link`);
    if (key === "value" && (typeof p.value !== "number" || !Number.isFinite(p.value))) say(file, `${at}: value must be a number`);
    if (key === "title" && !p.title) say(file, `${at}: needs a title`);
  });
};

const files = readdirSync("charts").filter((f) => f.endsWith(".json"));
for (const file of files) {
  let c;
  try { c = JSON.parse(readFileSync(`charts/${file}`, "utf8")); } catch (e) { say(file, `not valid JSON: ${e.message}`); continue; }
  if (`${c.id}.json` !== file) say(file, `id must match the file name ("${file.replace(/\.json$/, "")}")`);
  if (ids.has(c.order)) say(file, `order ${c.order} is used twice`);
  ids.add(c.order);
  for (const k of ["title", "about"]) if (typeof c[k] !== "string" || !c[k]) say(file, `needs ${k}`);
  if (c.short !== undefined && (typeof c.short !== "string" || c.short.length > 30)) say(file, "short must be a few words");
  if (!["series", "events", "bars"].includes(c.kind)) say(file, "kind must be series, events or bars");
  if (!["doubling", "halving", "none"].includes(c.headline)) say(file, "headline must be doubling, halving or none");
  for (const s of c.sources ?? []) if (!s.name || !URL.test(s.url ?? "")) say(file, "each source needs a name and a link");
  if (c.kind === "events") { if (!Array.isArray(c.events)) say(file, "needs events"); else dated(file, "event", c.events, "title"); continue; }
  if (!["log", "linear"].includes(c.scale)) say(file, "scale must be log or linear");
  if (!c.unit) say(file, "needs a unit");
  if (!Array.isArray(c.series) || !c.series.length) { say(file, "needs at least one series"); continue; }
  for (const s of c.series) {
    if (!s.name) say(file, "each series needs a name");
    if (s.human !== undefined && (typeof s.human !== "number" || !URL.test(s.human_source ?? ""))) say(file, `${s.name}: human must be a number with a human_source link`);
    if (s.human_label !== undefined && (typeof s.human_label !== "string" || !s.human_label)) say(file, `${s.name}: human_label must be text`);
    if (s.hue !== undefined && !(Number.isInteger(s.hue) && s.hue >= 0 && s.hue < 6)) say(file, `${s.name}: hue must be a whole number from 0 to 5`);
    if (s.better !== undefined && !["higher", "lower"].includes(s.better)) say(file, `${s.name}: better must be higher or lower`);
    if (s.style !== undefined && !["line", "dots"].includes(s.style)) say(file, `${s.name}: style must be line or dots`);
    if (Array.isArray(s.points)) s.points.forEach((p, i) => { if (p.highlight !== undefined && typeof p.highlight !== "boolean") say(file, `${s.name} #${i + 1}: highlight must be true or false`); });
    if (!Array.isArray(s.points)) say(file, `${s.name}: needs points`);
    else {
      dated(file, s.name, s.points, "value");
      if (c.scale === "log") s.points.forEach((p, i) => { if (p.value <= 0) say(file, `${s.name} #${i + 1}: a log chart needs values above zero`); });
    }
  }
}
if (problems.length) { console.log(problems.join("\n")); console.log(`\n${problems.length} problem${problems.length === 1 ? "" : "s"}`); process.exit(1); }
console.log(`${files.length} charts checked, all fine`);
