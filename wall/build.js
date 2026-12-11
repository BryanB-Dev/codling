// Builds the wall of codlings into site/, for GitHub Pages.
//
// Everyone on the wall opted in through an issue. For each of them we read
// the public state.json their action writes, and draw their codling again
// with our own renderer: we never host an SVG someone else made.
//
// Usage: GITHUB_TOKEN=... node wall/build.js
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { entryFromIssue, isUsername } from "./parse.js";
import { fullness, STAGES, stageFor } from "../src/engine.js";
import { renderSVG } from "../src/render.js";
import { colorFor, isHexColor } from "../src/palette.js";
import { ACCENTS, DEFAULT_DNA, describe, TRAITS } from "../src/dna.js";
import { diffDays, isDate, todayUTC } from "../src/dates.js";

const API = process.env.GITHUB_API_URL || "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";
const REPO = process.env.GITHUB_REPOSITORY || "BryanB-Dev/codling";
const TOKEN = process.env.GITHUB_TOKEN;
const OUT = "site";
const TODAY = todayUTC();
const MOODS = ["egg", "happy", "thriving", "peckish", "hungry", "starving", "dead", "grave"];
const RARITIES = ["common", "shiny", "albino", "rainbow"];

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

/** Everyone who asked to be on the wall, oldest request first. */
async function requests() {
  const seed = JSON.parse(readFileSync(new URL("./seed.json", import.meta.url), "utf8"));
  const entries = seed.map((user) => ({ user, path: "codling", issue: null }));
  for (let page = 1; page <= 10; page++) {
    const issues = await get(`${API}/repos/${REPO}/issues?state=all&per_page=100&page=${page}&direction=asc`);
    if (!issues?.length) break;
    for (const issue of issues) {
      const entry = entryFromIssue(issue);
      if (entry) entries.push(entry);
    }
    if (issues.length < 100) break;
  }
  // One spot per person: the latest request wins (it may fix the folder).
  const byUser = new Map();
  for (const e of entries) byUser.set(e.user.toLowerCase(), e);
  return [...byUser.values()];
}

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const text = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
const date = (v) => (isDate(v) ? v : null);

/** Rebuilds a codling from someone's state.json, keeping only values we expect. */
export function petFromState(user, st) {
  if (!st || typeof st !== "object") return null;
  const xp = Math.max(0, Math.floor(num(st.xp)));
  const stage = stageFor(xp);
  const next = STAGES[STAGES.indexOf(stage) + 1] ?? null;
  const born = date(st.born) ?? date(st.start);
  if (!born) return null;
  const dna = { ...DEFAULT_DNA };
  for (const [key, values] of Object.entries(TRAITS)) if (values.includes(st.dna?.[key])) dna[key] = st.dna[key];
  dna.accent = Math.min(ACCENTS.length - 1, Math.max(0, Math.floor(num(st.dna?.accent))));
  dna.rarity = RARITIES.includes(st.dna?.rarity) ? st.dna.rarity : st.shiny === true ? "shiny" : "common";

  const alive = st.alive !== false;
  const starveDays = Math.max(3, Math.floor(num(st.starveDays, 14)));
  const pet = {
    user,
    generation: Math.max(1, Math.floor(num(st.generation, 1))),
    name: text(st.name, 16) || "Codling",
    born,
    ageDays: Math.max(0, Math.floor(num(st.ageDays))),
    xp,
    stage: stage.id,
    stageLabel: stage.label,
    nextStage: next ? { id: next.id, label: next.label, xp: next.xp } : null,
    progress: next ? (xp - stage.xp) / (next.xp - stage.xp) : 1,
    hunger: Math.max(0, Math.floor(num(st.hunger))),
    starveDays,
    recent: Math.max(0, Math.floor(num(st.recent))),
    alive,
    died: alive ? null : date(st.died),
    daysDead: alive ? 0 : Math.max(0, Math.floor(num(st.daysDead))),
    dna,
    shiny: dna.rarity === "shiny",
    graves: (Array.isArray(st.graveyard) ? st.graveyard : []).slice(-50).flatMap((g) => {
      const gBorn = date(g?.born);
      const gDied = date(g?.died);
      if (!gBorn || !gDied) return [];
      return [{ generation: Math.max(1, Math.floor(num(g.generation, 1))), name: text(g.name, 16) || "Codling", born: gBorn, died: gDied, xp: Math.max(0, Math.floor(num(g.xp))) }];
    }),
  };
  if (!alive && !pet.died) return null;
  pet.fullness = fullness(pet);
  pet.mood = MOODS.includes(st.mood) ? st.mood : alive ? "happy" : "dead";
  if (pet.mood === "egg" && pet.stage !== "egg") pet.mood = "happy";
  return pet;
}

async function visit({ user, path, issue }) {
  const repo = await get(`${API}/repos/${user}/${user}`);
  if (!repo) return { user, issue, error: `no public profile repository ${user}/${user}` };
  const state = await get(`${RAW}/${user}/${user}/${repo.default_branch}/${path}/state.json`, { auth: false, json: false });
  if (!state) return { user, issue, error: `no ${path}/state.json in ${user}/${user}. Has the codling action run yet?` };
  let parsed;
  try {
    parsed = JSON.parse(state);
  } catch {
    return { user, issue, error: `${path}/state.json isn't valid JSON` };
  }
  const login = repo.owner?.login && isUsername(repo.owner.login) ? repo.owner.login : user;
  const pet = petFromState(login, parsed);
  if (!pet) return { user, issue, error: `couldn't read the codling in ${path}/state.json` };
  return { user: login, issue, pet, state: parsed };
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
  const wanted = await requests();
  console.log(`${wanted.length} codling owners asked to be on the wall.`);
  const results = await mapLimit(wanted, 6, visit);

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(`${OUT}/codlings`, { recursive: true });
  const codlings = [];
  for (const r of results) {
    if (r.error) {
      console.log(`  skip ${r.user}: ${r.error}`);
      continue;
    }
    const { pet, state } = r;
    const color = isHexColor(state.color) ? state.color : colorFor(text(state.language, 40));
    const scene = {
      date: TODAY,
      hemisphere: state.hemisphere === "south" ? "south" : "north",
      seasons: state.seasons !== false,
    };
    const file = pet.user.toLowerCase();
    writeFileSync(`${OUT}/codlings/${file}.svg`, renderSVG(pet, { theme: "light", color, ...scene }));
    writeFileSync(`${OUT}/codlings/${file}-dark.svg`, renderSVG(pet, { theme: "dark", color, ...scene }));
    const updated = date(state.updated);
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
    });
  }

  const data = { built: new Date().toISOString(), repo: REPO, codlings };
  writeFileSync(`${OUT}/data.json`, JSON.stringify(data));
  copyFileSync(new URL("./index.html", import.meta.url), `${OUT}/index.html`);
  copyFileSync(new URL("../examples/banner.svg", import.meta.url), `${OUT}/banner.svg`);
  writeFileSync(`${OUT}/.nojekyll`, "");
  console.log(`The wall has ${codlings.length} codlings.`);

  // A note for the issue that triggered this build, if any.
  const number = Number(process.env.ISSUE_NUMBER);
  if (number) {
    const r = results.find((x) => x.issue === number);
    const site = `https://${REPO.split("/")[0].toLowerCase()}.github.io/${REPO.split("/")[1]}/`;
    let note = "";
    if (r?.pet) note = `🐟 **${r.pet.name}** has joined the [wall of codlings](${site})! It can take a few minutes to show up.`;
    else if (r?.error) note = `😢 Couldn't add your codling: ${r.error}.\n\nFix it and edit this issue (or comment), and the wall will try again.`;
    if (note) writeFileSync("wall-report.md", note + "\n");
    if (r) writeFileSync("wall-status", r.pet ? "ok" : "error");
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
