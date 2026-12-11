import { test } from "node:test";
import assert from "node:assert/strict";
import { birthdayFor, holidayFor, sceneFor, seasonFor } from "../src/seasons.js";
import { renderSVG } from "../src/render.js";
import { simulate } from "../src/engine.js";
import { addDays } from "../src/dates.js";

const pet = (over = {}) => ({
  alive: true, stage: "juvenile", ageDays: 40, born: "2026-01-01", name: "Pickle", ...over,
});

test("seasons follow the hemisphere", () => {
  assert.equal(seasonFor("2026-01-15"), "winter");
  assert.equal(seasonFor("2026-04-15"), "spring");
  assert.equal(seasonFor("2026-07-15"), "summer");
  assert.equal(seasonFor("2026-10-15"), "autumn");
  assert.equal(seasonFor("2026-01-15", "south"), "summer");
  assert.equal(seasonFor("2026-07-15", "south"), "winter");
});

test("holidays", () => {
  assert.equal(holidayFor("2026-11-30"), null);
  assert.equal(holidayFor("2026-12-01"), "christmas");
  assert.equal(holidayFor("2026-12-26"), "christmas");
  assert.equal(holidayFor("2026-12-28"), null);
  assert.equal(holidayFor("2026-12-31"), "newyear");
  assert.equal(holidayFor("2027-01-02"), "newyear");
  assert.equal(holidayFor("2027-01-03"), null);
});

test("birthdays every 100 days and every year", () => {
  assert.equal(birthdayFor(pet({ ageDays: 99 }), "2026-04-10"), null);
  assert.match(birthdayFor(pet({ ageDays: 100 }), "2026-04-11").greeting, /100 days old/);
  assert.match(birthdayFor(pet({ ageDays: 365 }), "2027-01-01").greeting, /1st birthday, Pickle/);
  assert.equal(birthdayFor(pet({ ageDays: 100, alive: false }), "2026-04-11"), null);
});

test("hats: birthday beats the holidays, eggs and the dead go bare", () => {
  assert.equal(sceneFor(pet(), { date: "2026-12-10" }).hat, "santa");
  assert.equal(sceneFor(pet(), { date: "2027-01-01" }).hat, "party");
  assert.equal(sceneFor(pet({ ageDays: 200 }), { date: "2026-12-10" }).hat, "party");
  assert.equal(sceneFor(pet({ stage: "egg" }), { date: "2026-12-10" }).hat, null);
  assert.equal(sceneFor(pet({ alive: false }), { date: "2026-12-10" }).hat, null);
});

test("seasons: false gives a plain tank", () => {
  const scene = sceneFor(pet(), { date: "2026-12-10", seasons: false });
  assert.deepEqual(scene, { season: null, holiday: null, hat: null, cake: false, greeting: null });
});

test("every scene renders, with and without a memorial", () => {
  const today = "2026-12-11";
  const fed = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [addDays(today, -i), 3]));
  const reborn = { ...fed };
  for (let i = 30; i < 80; i++) reborn[addDays(today, -i)] = i > 60 ? 2 : 0;
  for (const c of [fed, reborn]) {
    const p = simulate({ user: "octo", start: addDays(today, -80), today, contributions: c });
    for (const date of ["2026-02-01", "2026-05-01", "2026-08-01", "2026-10-01", "2026-12-11", "2027-01-01"]) {
      for (const hemisphere of ["north", "south"]) {
        const svg = renderSVG(p, { date, hemisphere, theme: "dark" });
        assert.doesNotMatch(svg, /undefined|NaN/);
      }
    }
  }
  const p = simulate({ user: "octo", start: addDays(today, -80), today, contributions: reborn });
  assert.ok(p.graves.length > 0);
  assert.match(renderSVG(p, { date: today }), /IN MEMORY OF/);
});
