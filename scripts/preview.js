// Renders example codlings into examples/ from made-up contribution histories.
// Usage: node scripts/preview.js
import { mkdirSync, writeFileSync } from "node:fs";
import { simulate } from "../src/engine.js";
import { renderSVG } from "../src/render.js";
import { addDays } from "../src/dates.js";
import { LANGUAGE_COLORS } from "../src/palette.js";

const TODAY = "2026-12-11";

/** Builds a history: `pattern(i)` gives the count for the day i days before today. */
function history(days, pattern) {
  const c = {};
  for (let i = 0; i < days; i++) c[addDays(TODAY, -i)] = pattern(i);
  return c;
}

const scenarios = {
  egg: { start: addDays(TODAY, -1), c: history(2, (i) => (i === 0 ? 1 : 0)), lang: "Python" },
  fry: { start: addDays(TODAY, -6), c: history(7, () => 4), lang: "TypeScript" },
  juvenile: { start: addDays(TODAY, -40), c: history(41, (i) => (i % 3 ? 3 : 0)), lang: "Rust" },
  adult: { start: addDays(TODAY, -200), c: history(201, (i) => (i % 2 ? 2 : 3)), lang: "Go" },
  thriving: { start: addDays(TODAY, -90), c: history(91, () => 6), lang: "JavaScript" },
  hungry: { start: addDays(TODAY, -60), c: history(61, (i) => (i < 6 ? 0 : 3)), lang: "Kotlin" },
  starving: { start: addDays(TODAY, -60), c: history(61, (i) => (i < 12 ? 0 : 3)), lang: "Swift" },
  dead: { start: addDays(TODAY, -80), c: history(81, (i) => (i < 15 ? 0 : 3)), lang: "PHP" },
  grave: { start: addDays(TODAY, -120), c: history(121, (i) => (i < 40 ? 0 : 2)), lang: "Java" },
};

mkdirSync("examples", { recursive: true });
let gallery = "<body style='margin:0;padding:16px;display:grid;grid-template-columns:repeat(2,480px);gap:16px;background:#f6f8fa'>";

for (const [id, s] of Object.entries(scenarios)) {
  const pet = simulate({ user: "octo", start: s.start, today: TODAY, contributions: s.c });
  const color = LANGUAGE_COLORS[s.lang];
  for (const theme of ["light", "dark"]) {
    const svg = renderSVG(pet, { theme, color });
    const file = `examples/${id}${theme === "dark" ? "-dark" : ""}.svg`;
    writeFileSync(file, svg);
    gallery += `<img src="../../${file}">`;
  }
  console.log(`${id.padEnd(9)} → ${pet.name}, ${pet.stage}, mood ${pet.mood}, xp ${pet.xp}, hunger ${pet.hunger}`);
}

// A shiny one, forced for the showcase.
const shiny = { ...simulate({ user: "octo", start: addDays(TODAY, -90), today: TODAY, contributions: history(91, () => 3) }), shiny: true };
writeFileSync("examples/shiny.svg", renderSVG(shiny, { theme: "light" }));
writeFileSync("examples/shiny-dark.svg", renderSVG(shiny, { theme: "dark" }));
gallery += `<img src="../../examples/shiny.svg"><img src="../../examples/shiny-dark.svg"></body>`;

mkdirSync("scripts/out", { recursive: true });
writeFileSync("scripts/out/gallery.html", gallery);

// Seasons and holidays, on the same juvenile.
const seasonal = simulate({ user: "octo", start: addDays(TODAY, -40), today: TODAY, contributions: history(41, (i) => (i % 3 ? 3 : 0)) });
const scenes = {
  winter: "2027-02-10",
  spring: "2027-04-20",
  summer: "2027-07-15",
  autumn: "2027-10-20",
  christmas: "2026-12-11",
  newyear: "2027-01-01",
};
let seasonsGallery = gallery.replace(/<img[\s\S]*$/, "");
for (const [id, date] of Object.entries(scenes)) {
  for (const theme of ["light", "dark"]) {
    const file = `examples/season-${id}${theme === "dark" ? "-dark" : ""}.svg`;
    writeFileSync(file, renderSVG(seasonal, { theme, color: LANGUAGE_COLORS.Rust, date }));
    seasonsGallery += `<img src="../../${file}">`;
  }
}

// A 100-day birthday, and a codling with a few ancestors in the memorial.
const bday = simulate({ user: "octo", start: addDays(TODAY, -100), today: TODAY, contributions: history(101, () => 3) });
writeFileSync("examples/birthday.svg", renderSVG(bday, { color: LANGUAGE_COLORS.Python, date: "2027-03-15" }));
const reborn = simulate({
  user: "octo", start: addDays(TODAY, -200), today: TODAY,
  contributions: history(201, (i) => (i > 170 ? 3 : i > 150 ? 0 : i > 110 ? 2 : i > 90 ? 0 : i > 40 ? 3 : i > 20 ? 0 : 4)),
});
writeFileSync("examples/memorial.svg", renderSVG(reborn, { color: LANGUAGE_COLORS.Go, date: "2027-05-02" }));
writeFileSync("examples/memorial-dark.svg", renderSVG(reborn, { theme: "dark", color: LANGUAGE_COLORS.Go, date: "2027-05-02" }));
seasonsGallery += `<img src="../../examples/birthday.svg"><img src="../../examples/memorial.svg"><img src="../../examples/memorial-dark.svg"></body>`;
writeFileSync("scripts/out/seasons.html", seasonsGallery);
console.log(`birthday  → ${bday.name}, ${bday.ageDays} days`);
console.log(`memorial  → ${reborn.name}, gen ${reborn.generation}, ${reborn.graves.length} graves`);
