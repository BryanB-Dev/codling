import { test } from "node:test";
import assert from "node:assert/strict";
import { simulate, stageFor } from "../src/engine.js";
import { renderSVG } from "../src/render.js";
import { addDays } from "../src/dates.js";

const TODAY = "2026-06-30";
const START = "2026-01-01";

/** date -> count from a list of [daysAgo, count]. */
function contributions(entries) {
  return Object.fromEntries(entries.map(([ago, n]) => [addDays(TODAY, -ago), n]));
}

const run = (c, opts = {}) =>
  simulate({ user: "octo", start: START, today: TODAY, contributions: c, ...opts });

test("an egg with no food stays an egg and never starves", () => {
  const pet = run({});
  assert.equal(pet.stage, "egg");
  assert.equal(pet.alive, true);
  assert.equal(pet.mood, "egg");
});

test("it hatches after three contributions", () => {
  assert.equal(stageFor(2).id, "egg");
  assert.equal(stageFor(3).id, "fry");
  assert.equal(run(contributions([[0, 3]])).stage, "fry");
});

test("it grows through every stage", () => {
  assert.equal(stageFor(60).id, "juvenile");
  assert.equal(stageFor(300).id, "adult");
  const pet = run(contributions([[1, 400]]));
  assert.equal(pet.stage, "adult");
  assert.equal(pet.nextStage, null);
  assert.equal(pet.progress, 1);
});

test("hunger counts full days since the last contribution", () => {
  const pet = run(contributions([[5, 10]]));
  assert.equal(pet.hunger, 4); // 4 full days, today isn't over yet
  assert.equal(pet.mood, "hungry");
});

test("it dies after starve_days without food", () => {
  const pet = run(contributions([[30, 10]]), { starveDays: 14 });
  assert.equal(pet.alive, false);
  assert.equal(pet.died, addDays(TODAY, -16));
  assert.equal(pet.mood, "grave");
  assert.equal(pet.graves.length, 1);
});

test("it floats belly-up for a couple of days before the gravestone", () => {
  const pet = run(contributions([[16, 10]]), { starveDays: 14 });
  assert.equal(pet.alive, false);
  assert.equal(pet.mood, "dead");
});

test("contributing after a death lays a new egg", () => {
  const pet = run(contributions([[60, 10], [2, 1]]), { starveDays: 14 });
  assert.equal(pet.alive, true);
  assert.equal(pet.generation, 2);
  assert.equal(pet.born, addDays(TODAY, -2));
  assert.equal(pet.stage, "egg");
  assert.equal(pet.graves[0].generation, 1);
});

test("the same history always gives the same codling", () => {
  const c = contributions([[10, 5], [3, 2]]);
  assert.deepEqual(run(c), run(c));
});

test("every mood renders to well-formed SVG", () => {
  const cases = [{}, contributions([[0, 30]]), contributions([[0, 400]]), contributions([[6, 50]]), contributions([[16, 50]]), contributions([[40, 50]])];
  for (const c of cases) {
    for (const theme of ["light", "dark"]) {
      const svg = renderSVG(run(c), { theme });
      assert.match(svg, /^<svg[\s\S]*<\/svg>\n$/);
      assert.doesNotMatch(svg, /undefined|NaN/);
    }
  }
});

test("names are escaped in the SVG", () => {
  const svg = renderSVG({ ...run({}), name: "<b>&" });
  assert.ok(svg.includes("&#60;b&#62;&#38;"));
});
