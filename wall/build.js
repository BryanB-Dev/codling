// Builds the wall of codlings into site/, for GitHub Pages.
//
// Everyone on the wall opted in through an issue they opened themselves. For
// each of them the wall replays their codling's life from their public
// contribution calendar (see verify.js) and draws it with our own renderer: it never trusts the numbers
// in someone's state.json, and never hosts an SVG someone else made.
//
// Usage: GITHUB_TOKEN=... node wall/build.js
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { entryFromIssue, isUsername } from "./parse.js";
import { claimedStart, verify } from "./verify.js";
import { firstCodlingRunOn } from "./eggrun.js";
import { fetchContributions } from "../src/github.js";
import { renderSVG } from "../src/render.js";
import { colorFor, isHexColor } from "../src/palette.js";
import { describe } from "../src/dna.js";
import { diffDays, isDate, todayUTC } from "../src/dates.js";

const API = process.env.GITHUB_API_URL || "https://api.github.com";
const RAW = process.env.WALL_RAW_URL || "https://raw.githubusercontent.com";
const REPO = process.env.GITHUB_REPOSITORY || "BryanB-Dev/codling";
const TOKEN = process.env.GITHUB_TOKEN;
const REGISTRY = process.env.WALL_REGISTRY || "wall-data/registry.json";
const OUT = "site";
const TODAY = process.env.WALL_TODAY || todayUTC();

async function get(url, { json = true, auth = true } = {}) {
  const res = await fetch(url, {
    headers: {
      "user-agent": "codling-wall",
      accept: json ? "application/vnd.github+json" : "*/*",
      ...(auth && TOKEN ? { authorization: `bearer ${TOKEN}` } : {}),
    },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status} on ${url}`);
  return json ? res.json() : res.text();
}

/** Everyone who asked to be on the wall. */
async function requests() {
  const seed = JSON.parse(readFileSync(new URL("./seed.json", import.meta.url), "utf8"));
  const entries = seed.map((user) => ({ user, path: "codling", issue: null }));
  const refused = []; // issues opened for someone else: never on the wall
  for (let page = 1; page <= 10; page++) {
    const issues = await get(`${API}/repos/${REPO}/issues?state=all&per_page=100&page=${page}&direction=asc`);
    if (!issues?.length) break;
    for (const issue of issues) {
      const entry = entryFromIssue(issue);
      if (entry?.error) refused.push({ ...entry, final: true });
      else if (entry) entries.push(entry);
    }
    if (issues.length < 100) break;
  }
  // One spot per person: the latest request wins (it may fix the folder).
  const byUser = new Map();
  for (const e of entries) byUser.set(e.user.toLowerCase(), e);
  return { wanted: [...byUser.values()], refused };
}

function loadRegistry() {
  if (!existsSync(REGISTRY)) return {};
  try {
    return JSON.parse(readFileSync(REGISTRY, "utf8")).users ?? {};
  } catch {
    return {};
  }
}

/** The owner's GitHub Actions history, for firstCodlingRunOn. Only successful runs count. */
function actionsOf(login) {
  const base = `${API}/repos/${login}/${login}/actions`;
  return {
    workflows: async () => (await get(`${base}/workflows?per_page=100`))?.workflows ?? [],
    file: (path, ref) => get(`${RAW}/${login}/${login}/${ref}/${path}`, { auth: false, json: false }),
    runsBetween: async (id, from, to) =>
      (await get(`${base}/workflows/${id}/runs?status=success&created=${from}..${to}&per_page=100`))?.workflow_runs ?? [],
    lastRunBefore: async (id, before) =>
      (await get(`${base}/workflows/${id}/runs?status=success&created=%3C${before}&per_page=1`))?.workflow_runs?.[0] ?? null,
  };
}

const text = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");

async function visit({ user, path, issue }, registry) {
  const repo = await get(`${API}/repos/${user}/${user}`);
  if (!repo) return { user, issue, error: `no public profile repository ${user}/${user}` };
  const raw = await get(`${RAW}/${user}/${user}/${repo.default_branch}/${path}/state.json`, { auth: false, json: false });
  if (!raw) return { user, issue, error: `no ${path}/state.json in ${user}/${user}. Has the codling action run yet?` };
  let state;
  try {
    state = JSON.parse(raw);
  } catch {
    return { user, issue, error: `${path}/state.json isn't valid JSON` };
  }
  if (!state || typeof state !== "object") return { user, issue, error: `${path}/state.json is empty` };

  const login = isUsername(repo.owner?.login) ? repo.owner.login : user;
  const key = login.toLowerCase();
  const pinned = registry[key]?.start;
  const from = isDate(pinned) ? pinned : isDate(state.start) && diffDays(state.start, TODAY) >= 0 ? state.start : TODAY;
  // At first sight, a past egg date must match a real run of the action.
  const claimed = claimedStart(state);
  const eggDayConfirmed = !isDate(pinned) && claimed && diffDays(claimed, TODAY) > 0
    ? await firstCodlingRunOn(actionsOf(login), repo.default_branch, claimed)
    : false;
  const contributions = await fetchContributions(TOKEN, login, from, TODAY);
  const result = verify({ login, state, registry, contributions, today: TODAY, eggDayConfirmed });
  return { user: login, issue, state, ...result };
}

async function mapLimit(items, limit, fn) {
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]).catch((err) => ({ user: items[k].user, issue: items[k].issue, error: err.message }));
      }
    }),
  );
  return out;
}

async function main() {
  const registry = loadRegistry();
  const { wanted, refused } = await requests();
  console.log(`${wanted.length} codling owners asked to be on the wall.`);
  const results = [...(await mapLimit(wanted, 4, (w) => visit(w, registry))), ...refused];

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(`${OUT}/codlings`, { recursive: true });
  const codlings = [];
  for (const r of results) {
    if (r.error) {
      console.log(`  skip ${r.user}: ${r.error}`);
      continue;
    }
    const { pet, state } = r;
    if (r.isNew) registry[pet.user.toLowerCase()] = { start: r.start, firstSeen: TODAY };
    if (r.edited.length) console.log(`  ${pet.user}: edited (${r.edited.join(", ")})`);

    const color = isHexColor(state.color) ? state.color : colorFor(text(state.language, 40));
    const scene = { date: TODAY, hemisphere: state.hemisphere === "south" ? "south" : "north", seasons: state.seasons !== false };
    const file = pet.user.toLowerCase();
    writeFileSync(`${OUT}/codlings/${file}.svg`, renderSVG(pet, { theme: "light", color, ...scene }));
    writeFileSync(`${OUT}/codlings/${file}-dark.svg`, renderSVG(pet, { theme: "dark", color, ...scene }));
    const updated = isDate(state.updated) ? state.updated : null;
    codlings.push({
      user: pet.user,
      file,
      name: pet.name,
      generation: pet.generation,
      stage: pet.stage,
      xp: pet.xp,
      ageDays: pet.ageDays,
      alive: pet.alive,
      mood: pet.mood,
      rarity: pet.dna.rarity,
      looks: describe(pet.dna),
      language: text(state.language, 40) || null,
      graves: pet.graves.length,
      born: pet.born,
      updated,
      inactive: !updated || diffDays(updated, TODAY) > 3,
      edited: r.edited,
    });
  }

  const data = { built: new Date().toISOString(), repo: REPO, codlings };
  writeFileSync(`${OUT}/data.json`, JSON.stringify(data));
  copyFileSync(new URL("./index.html", import.meta.url), `${OUT}/index.html`);
  copyFileSync(new URL("../examples/banner.svg", import.meta.url), `${OUT}/banner.svg`);
  writeFileSync(`${OUT}/.nojekyll`, "");
  mkdirSync(dirname(REGISTRY), { recursive: true });
  writeFileSync(REGISTRY, JSON.stringify({ users: registry }, null, 2) + "\n");
  console.log(`The wall has ${codlings.length} codlings.`);

  // A note for the issue that triggered this build, if any.
  const number = Number(process.env.ISSUE_NUMBER);
  if (number) {
    const r = results.find((x) => x.issue === number);
    const site = `https://${REPO.split("/")[0].toLowerCase()}.github.io/${REPO.split("/")[1]}/`;
    let note = "";
    if (r?.pet) note = `🐟 **${r.pet.name}** has joined the [wall of codlings](${site})! It can take a few minutes to show up.`;
    else if (r?.final) note = `🙅 Couldn't add this codling: ${r.error}.`;
    else if (r?.error) note = `😢 Couldn't add your codling: ${r.error}.\n\nFix it and edit this issue (or comment), and the wall will try again.`;
    if (note) writeFileSync("wall-report.md", note + "\n");
    if (r) writeFileSync("wall-status", r.pet ? "ok" : "error");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
