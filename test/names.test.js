import { test } from "node:test";
import assert from "node:assert/strict";
import { dynastyName, validateName } from "../src/names.js";
import { simulate } from "../src/engine.js";
import { addDays } from "../src/dates.js";

const TODAY = "2026-06-30";
const START = "2026-01-01";
const fed = (entries) => Object.fromEntries(entries.map(([ago, n]) => [addDays(TODAY, -ago), n]));

test("validateName cleans and checks names", () => {
  assert.equal(validateName("  Bob   the  Fish "), "Bob the Fish");
  assert.equal(validateName("Méduse"), "Méduse");
  assert.throws(() => validateName("   "));
  assert.throws(() => validateName("A name far too long"));
  assert.throws(() => validateName("<script>"));
});

test("dynastyName numbers repeated names", () => {
  assert.equal(dynastyName("Bob", []), "Bob");
  assert.equal(dynastyName("Bob", ["Bob"]), "Bob II");
  assert.equal(dynastyName("bob", ["Bob", "Finn", "BOB"]), "bob III");
});

test("a chosen name goes to its generation only", () => {
  // Gen 1 dies, gen 2 is alive.
  const c = fed([[100, 10], [2, 5]]);
  const pet = simulate({ user: "octo", start: START, today: TODAY, contributions: c, names: { 2: "Bob" } });
  assert.equal(pet.generation, 2);
  assert.equal(pet.name, "Bob");
  assert.notEqual(pet.graves[0].name, "Bob");
});

test("reusing a name makes a dynasty", () => {
  const c = fed([[100, 10], [2, 5]]);
  const pet = simulate({ user: "octo", start: START, today: TODAY, contributions: c, names: { 1: "Bob", 2: "Bob" } });
  assert.equal(pet.graves[0].name, "Bob");
  assert.equal(pet.name, "Bob II");
});

test("a dead codling keeps the name on its grave", () => {
  const pet = simulate({ user: "octo", start: START, today: TODAY, contributions: fed([[100, 10]]), names: { 1: "Bob" } });
  assert.equal(pet.alive, false);
  assert.equal(pet.name, "Bob");
  assert.equal(pet.graves[0].name, "Bob");
});
