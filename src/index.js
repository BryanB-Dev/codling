// GitHub Action entry point: feeds the codling and draws its tank.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { simulate } from "./engine.js";
import { renderSVG } from "./render.js";
import { fetchContributions, fetchTopLanguage } from "./github.js";
import { colorFor } from "./palette.js";
import { validateName } from "./names.js";
import { isDate, todayUTC } from "./dates.js";

function input(name, fallback = "") {
  const value = process.env[`INPUT_${name.toUpperCase()}`];
  return value === undefined || value.trim() === "" ? fallback : value.trim();
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

async function main() {
  const user = input("github_user", process.env.GITHUB_REPOSITORY_OWNER);
  const token = input("github_token", process.env.GITHUB_TOKEN);
  const dir = input("path", "codling");
  const starveDays = Number(input("starve_days", "14"));
  const commit = input("commit", "true") === "true";
  const seasons = input("seasons", "true") === "true";
  const hemisphere = input("hemisphere", "north").toLowerCase();
  const chosen = input("name") ? validateName(input("name")) : null;

  if (!user) throw new Error("No GitHub user: set the github_user input.");
  if (!token) throw new Error("No token: set the github_token input.");
  if (!Number.isInteger(starveDays) || starveDays < 3) throw new Error("starve_days must be a whole number of at least 3.");
  if (!["north", "south"].includes(hemisphere)) throw new Error('hemisphere must be "north" or "south".');

  const statePath = join(dir, "state.json");
  const today = todayUTC();
  let state = {};
  if (existsSync(statePath)) state = JSON.parse(readFileSync(statePath, "utf8"));
  // The first egg is laid the first time the action runs.
  const start = isDate(state.start) ? state.start : today;

  const contributions = await fetchContributions(token, user, start, today);
  const names = { ...(state.names ?? {}) };
  const life = { user, start, today, contributions, starveDays };
  let pet = simulate({ ...life, names });
  // A chosen name goes to the codling alive today; the dead keep theirs.
  if (chosen && pet.alive) {
    if (names[pet.generation] !== chosen) {
      names[pet.generation] = chosen;
      pet = simulate({ ...life, names });
    }
  }

  let language = null;
  try {
    language = await fetchTopLanguage(token, user);
  } catch (err) {
    console.warn(`Could not read languages, using the default colour: ${err.message}`);
  }
  const color = colorFor(language, input("color"));

  mkdirSync(dir, { recursive: true });
  const scene = { date: today, hemisphere, seasons };
  writeFileSync(join(dir, "codling.svg"), renderSVG(pet, { theme: "light", color, ...scene }));
  writeFileSync(join(dir, "codling-dark.svg"), renderSVG(pet, { theme: "dark", color, ...scene }));
  const { graves, ...summary } = pet;
  writeFileSync(statePath, JSON.stringify({ start, names, updated: today, language, color, hemisphere, seasons, ...summary, graveyard: graves }, null, 2) + "\n");

  console.log(`${pet.name} (gen ${pet.generation}) is a ${pet.stageLabel.toLowerCase()}, mood: ${pet.mood}, xp: ${pet.xp}.`);

  if (!commit) return;
  git("add", dir);
  if (!git("status", "--porcelain", "--", dir)) {
    console.log("Nothing changed in the tank.");
    return;
  }
  git(
    "-c", "user.name=github-actions[bot]",
    "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com",
    "commit", "-m", `codling: ${pet.name} is ${pet.mood}`,
  );
  git("push");
}

main().catch((err) => {
  console.log(`::error::${err.message}`);
  process.exit(1);
});
