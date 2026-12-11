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
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

const BOT = ["-c", "user.name=github-actions[bot]", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com"];

/**
 * Pushes the tank. If the branch moved during the run (you pushed to your
 * profile meanwhile), replays the tank's commit on top and tries again. On a
 * clash in the tank's own files, the tank just drawn wins.
 */
function push(tries = 3) {
  for (let attempt = 1; ; attempt++) {
    try {
      git("push");
      return;
    } catch (err) {
      if (attempt >= tries) throw new Error(`Couldn't push the tank: ${err.stderr?.trim() || err.message}`);
      console.log("The branch moved during the run. Catching up and trying again.");
      git(...BOT, "pull", "--rebase", "-X", "theirs");
    }
  }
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
  if (!Number.isInteger(starveDays) || starveDays < 3 || starveDays > 365) throw new Error("starve_days must be a whole number from 3 to 365.");
  if (!["north", "south"].includes(hemisphere)) throw new Error('hemisphere must be "north" or "south".');

  const statePath = join(dir, "state.json");
  const today = todayUTC();
  let state = {};
  if (existsSync(statePath)) {
    try {
      state = JSON.parse(readFileSync(statePath, "utf8"));
    } catch (err) {
      throw new Error(`${statePath} isn't valid JSON (${err.message}). Fix it, or restore it from an earlier commit: the codling's life is in there.`);
    }
    if (!state || typeof state !== "object" || Array.isArray(state)) throw new Error(`${statePath} should hold a JSON object.`);
  }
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
  git(...BOT, "commit", "-m", `codling: ${pet.name} is ${pet.mood}`);
  push();
}

main().catch((err) => {
  console.log(`::error::${err.message}`);
  process.exit(1);
});
