import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_DNA, describe, dnaFor, spriteFor, TRAITS } from "../src/dna.js";
import { fish, paletteFor } from "../src/render.js";

test("the same egg always gets the same DNA", () => {
  assert.deepEqual(dnaFor("octo", "2026-01-01"), dnaFor("Octo", "2026-01-01"));
});

test("different eggs get different looks", () => {
  const looks = new Set();
  for (let i = 0; i < 200; i++) {
    const d = dnaFor(`user${i}`, "2026-01-01");
    looks.add(`${d.pattern}/${d.fins}/${d.eyes}/${d.mouth}`);
  }
  assert.ok(looks.size > 100, `only ${looks.size} different looks`);
});

test("rarities are rare", () => {
  const count = { common: 0, shiny: 0, albino: 0, rainbow: 0 };
  for (let i = 0; i < 20000; i++) count[dnaFor(`u${i}`, "2026-03-04").rarity]++;
  assert.ok(count.shiny > 150 && count.shiny < 500, `shiny ${count.shiny}`);
  assert.ok(count.albino > 30 && count.albino < 140, `albino ${count.albino}`);
  assert.ok(count.rainbow > 10 && count.rainbow < 90, `rainbow ${count.rainbow}`);
});

test("describe lists only what stands out", () => {
  assert.equal(describe(DEFAULT_DNA), "Classic look");
  assert.equal(describe({ ...DEFAULT_DNA, pattern: "striped", fins: "forked", mouth: "smile" }), "Striped · forked fins · smile");
  assert.equal(describe({ ...DEFAULT_DNA, eyes: "sleepy" }), "Sleepy eyes");
});

test("every trait draws on every stage, in every rarity", () => {
  for (const stage of ["fry", "juvenile", "adult"]) {
    for (const [key, values] of Object.entries(TRAITS)) {
      for (const value of values) {
        for (const rarity of ["common", "shiny", "albino", "rainbow"]) {
          const dna = { ...DEFAULT_DNA, [key]: value, rarity };
          const rows = spriteFor(stage, dna);
          assert.ok(rows.some((r) => r.includes("w")), `${stage} ${key}:${value} lost its eye`);
          for (const alive of [true, false]) {
            const pet = { stage, alive, dna };
            const svg = fish(pet, paletteFor(pet, "#3178c6"));
            assert.doesNotMatch(svg, /undefined|NaN/, `${stage} ${key}:${value} ${rarity}`);
          }
        }
      }
    }
  }
});
