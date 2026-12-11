import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanPath, cleanUsername, entryFromIssue, sections } from "../wall/parse.js";
import { petFromState } from "../wall/build.js";
import { renderSVG } from "../src/render.js";

const form = (user, path = "_No response_") =>
  `### Your GitHub username\n\n${user}\n\n### Folder (only if you changed \`path\`)\n\n${path}`;

test("issue form sections", () => {
  assert.deepEqual(sections(form("octocat")), { "your github username": "octocat", "folder (only if you changed `path`)": "" });
});

test("usernames are cleaned and checked", () => {
  assert.equal(cleanUsername("octocat"), "octocat");
  assert.equal(cleanUsername("@octocat "), "octocat");
  assert.equal(cleanUsername("https://github.com/octo-cat"), "octo-cat");
  assert.equal(cleanUsername("not a user"), null);
  assert.equal(cleanUsername("-bad"), null);
  assert.equal(cleanUsername("<script>"), null);
});

test("paths can't escape the profile repository", () => {
  assert.equal(cleanPath(""), "codling");
  assert.equal(cleanPath("assets/pet/"), "assets/pet");
  assert.equal(cleanPath("../secrets"), null);
  assert.equal(cleanPath("a/../../b"), null);
});

test("wall and show-off issues become entries, others don't", () => {
  assert.deepEqual(entryFromIssue({ number: 1, title: "Wall: @octocat", labels: [{ name: "wall" }], body: form("octocat") }), { user: "octocat", path: "codling", issue: 1 });
  assert.deepEqual(entryFromIssue({ number: 2, title: "Wall: @octocat", labels: [], body: form("@octocat", "pets") }), { user: "octocat", path: "pets", issue: 2 });
  assert.equal(entryFromIssue({ number: 3, title: "My codling: Bob", labels: [{ name: "show-off" }], body: "### Your GitHub profile\n\nhttps://github.com/bob" }).user, "bob");
  assert.equal(entryFromIssue({ number: 4, title: "Bug", labels: [{ name: "bug" }], body: form("octocat") }), null);
  assert.equal(entryFromIssue({ number: 5, title: "Wall: x", labels: [{ name: "wall" }, { name: "hidden" }], body: form("octocat") }), null);
});

test("a state.json is rebuilt with only the values we expect", () => {
  const pet = petFromState("octo", {
    born: "2026-11-01", xp: 80, generation: 2, name: "<img onerror=alert(1)>Bob the very long fish name",
    alive: true, hunger: 1, mood: "evil", dna: { pattern: "striped", fins: "laser", rarity: "mythic", accent: 99 },
    graveyard: [{ generation: 1, name: "Old", born: "2026-10-01", died: "2026-10-20", xp: 5 }, { born: "nope" }],
  });
  assert.equal(pet.stage, "juvenile");
  assert.equal(pet.name.length, 16);
  assert.equal(pet.mood, "happy");
  assert.equal(pet.dna.pattern, "striped");
  assert.equal(pet.dna.fins, "classic");
  assert.equal(pet.dna.rarity, "common");
  assert.equal(pet.dna.accent, 4);
  assert.equal(pet.graves.length, 1);
  const svg = renderSVG(pet, { date: "2026-12-11" });
  assert.doesNotMatch(svg, /<img|undefined|NaN/);
});

test("broken states are skipped", () => {
  assert.equal(petFromState("octo", null), null);
  assert.equal(petFromState("octo", { xp: 5 }), null);
  assert.equal(petFromState("octo", { born: "2026-01-01", alive: false }), null);
});
