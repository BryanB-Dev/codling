import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanPath, cleanUsername, entryFromIssue, sections } from "../wall/parse.js";
import { verify } from "../wall/verify.js";
import { firstCodlingRunOn } from "../wall/eggrun.js";
import { dnaFor } from "../src/dna.js";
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

test("only you can put your codling on the wall", () => {
  const issue = { number: 6, title: "Wall: @octocat", labels: [{ name: "wall" }], body: form("octocat") };
  const prank = entryFromIssue({ ...issue, ...by("mallory") });
  assert.equal(prank.user, "octocat");
  assert.match(prank.error, /only @octocat/);
  assert.equal(entryFromIssue({ ...issue }).error !== undefined, true);
  // The maintainers can add someone for them.
  assert.equal(entryFromIssue({ ...issue, ...by("BryanB-Dev", "OWNER") }).error, undefined);
});

test("paths can't escape the profile repository", () => {
  assert.equal(cleanPath(""), "codling");
  assert.equal(cleanPath("assets/pet/"), "assets/pet");
  assert.equal(cleanPath("../secrets"), null);
  assert.equal(cleanPath("a/../../b"), null);
});

const by = (login, author_association = "NONE") => ({ user: { login }, author_association });

test("wall and show-off issues become entries, others don't", () => {
  assert.deepEqual(entryFromIssue({ number: 1, title: "Wall: @octocat", labels: [{ name: "wall" }], body: form("octocat"), ...by("octocat") }), { user: "octocat", path: "codling", issue: 1 });
  assert.deepEqual(entryFromIssue({ number: 2, title: "Wall: @octocat", labels: [], body: form("@octocat", "pets"), ...by("Octocat") }), { user: "octocat", path: "pets", issue: 2 });
  assert.equal(entryFromIssue({ number: 3, title: "My codling: Bob", labels: [{ name: "show-off" }], body: "### Your GitHub profile\n\nhttps://github.com/bob", ...by("bob") }).user, "bob");
  assert.equal(entryFromIssue({ number: 4, title: "Bug", labels: [{ name: "bug" }], body: form("octocat") }), null);
  assert.equal(entryFromIssue({ number: 5, title: "Wall: x", labels: [{ name: "wall" }, { name: "hidden" }], body: form("octocat") }), null);
});

test("the wall replays the codling instead of trusting state.json", () => {
  const today = "2026-12-11";
  const contributions = { "2026-12-01": 5, "2026-12-10": 2 };
  const honest = verify({ login: "octo", state: { start: "2026-12-01" }, registry: {}, contributions, today, eggDayConfirmed: true });
  assert.equal(honest.pet.xp, 7);
  assert.equal(honest.start, "2026-12-01");
  assert.equal(honest.isNew, true);
  assert.deepEqual(honest.edited, []);

  const liar = verify({
    login: "octo", registry: {}, contributions, today, eggDayConfirmed: true,
    state: { start: "2026-12-01", born: "2026-12-01", generation: 1, xp: 9999, dna: { pattern: "plain", fins: "classic", eyes: "classic", mouth: "classic", accent: 0, rarity: "rainbow" } },
  });
  assert.equal(liar.pet.xp, 7);
  assert.deepEqual(liar.pet.dna, dnaFor("octo", "2026-12-01"));
  assert.ok(liar.edited.includes("more XP than contributions"));
  assert.ok(liar.edited.includes("looks don't match its egg"));
});

test("the egg date is pinned at first sight", () => {
  const today = "2026-12-11";
  const registry = { octo: { start: "2026-12-01" } };
  const rerolled = verify({ login: "Octo", state: { start: "2026-12-05" }, registry, contributions: {}, today });
  assert.equal(rerolled.start, "2026-12-01");
  assert.equal(rerolled.isNew, false);
  assert.equal(rerolled.pet.born, "2026-12-01");
  assert.ok(rerolled.edited.includes("egg date changed"));
});

test("a past egg date with no run of the action is refused at first sight", () => {
  const today = "2026-12-11";
  // A date picked by hand because it hatches a rainbow codling.
  const state = { start: "2026-05-25" };
  assert.equal(dnaFor("octocat", state.start).rarity, "rainbow");
  const cheat = verify({ login: "octocat", state, registry: {}, contributions: { "2026-06-01": 3 }, today });
  assert.equal(cheat.start, today);
  assert.equal(cheat.isNew, true);
  assert.notEqual(cheat.pet.dna.rarity, "rainbow");
  assert.deepEqual(cheat.edited, ["egg date isn't its first run"]);

  const honest = verify({ login: "octocat", state, registry: {}, contributions: { "2026-06-01": 3 }, today, eggDayConfirmed: true });
  assert.equal(honest.start, "2026-05-25");
  assert.deepEqual(honest.edited, []);
});

test("an egg laid today needs no check, and a pinned date is kept without one", () => {
  const today = "2026-12-11";
  const fresh = verify({ login: "octo", state: { start: today }, registry: {}, contributions: {}, today });
  assert.equal(fresh.start, today);
  assert.deepEqual(fresh.edited, []);
  const pinned = verify({ login: "octo", state: { start: "2026-12-01" }, registry: { octo: { start: "2026-12-01" } }, contributions: {}, today });
  assert.equal(pinned.start, "2026-12-01");
  assert.deepEqual(pinned.edited, []);
});

test("an egg date in the future is refused", () => {
  const r = verify({ login: "octo", state: { start: "2030-01-01" }, registry: {}, contributions: {}, today: "2026-12-11" });
  assert.equal(r.start, "2026-12-11");
});

test("bad names and starve_days from state.json are ignored or clamped", () => {
  const r = verify({
    login: "octo", registry: {}, contributions: { "2026-12-10": 4 }, today: "2026-12-11", eggDayConfirmed: true,
    state: { start: "2026-12-10", names: { 1: "<script>alert(1)</script>" }, starveDays: -5 },
  });
  assert.doesNotMatch(r.pet.name, /</);
  assert.equal(r.pet.starveDays, 3);
  assert.doesNotMatch(renderSVG(r.pet, { date: "2026-12-11" }), /<script|undefined|NaN/);
});

// A fake GitHub Actions history: runs are [date, sha], files are { sha: yml }.
function actions({ runs, files, path = ".github/workflows/codling.yml" }) {
  return {
    workflows: async () => [{ id: 1, path }],
    file: async (_, ref) => files[ref] ?? null,
    runsBetween: async (_, from, to) =>
      runs.filter(([d]) => d >= from && d <= to).map(([d, head_sha]) => ({ created_at: d, head_sha })),
    lastRunBefore: async (_, before) => {
      const earlier = runs.filter(([d]) => d < before);
      return earlier.length ? { head_sha: earlier[earlier.length - 1][1] } : null;
    },
  };
}
const CODLING = "steps:\n  - uses: BryanB-Dev/codling@v1\n";
const OTHER = "steps:\n  - run: echo stats\n";

test("the egg date must be the first day the action ran", async () => {
  const runs = [["2026-03-01", "a"], ["2026-05-24", "b"], ["2026-05-25", "c"], ["2026-12-10", "d"]];
  const files = { main: CODLING, a: CODLING, b: CODLING, c: CODLING, d: CODLING };
  assert.equal(await firstCodlingRunOn(actions({ runs, files }), "main", "2026-03-01"), true);
  // A later day it ran is not its egg date, however lucky.
  assert.equal(await firstCodlingRunOn(actions({ runs, files }), "main", "2026-05-25"), false);
  // A day it didn't run at all.
  assert.equal(await firstCodlingRunOn(actions({ runs, files }), "main", "2026-04-01"), false);
  // A run queued just before midnight counts for the next day.
  assert.equal(await firstCodlingRunOn(actions({ runs: [["2026-03-01", "a"]], files }), "main", "2026-03-02"), true);
});

test("adding the action to an old workflow doesn't backdate the egg", async () => {
  // A stats workflow that ran for months, then got the codling step on 12-10.
  const runs = [["2026-01-01", "a"], ["2026-05-25", "b"], ["2026-12-10", "c"]];
  const files = { main: CODLING, a: OTHER, b: OTHER, c: CODLING };
  assert.equal(await firstCodlingRunOn(actions({ runs, files }), "main", "2026-05-25"), false);
  assert.equal(await firstCodlingRunOn(actions({ runs, files }), "main", "2026-12-10"), true);
});

test("a workflow that no longer runs the action is ignored", async () => {
  const runs = [["2026-03-01", "a"]];
  assert.equal(await firstCodlingRunOn(actions({ runs, files: { main: OTHER, a: CODLING } }), "main", "2026-03-01"), false);
});
