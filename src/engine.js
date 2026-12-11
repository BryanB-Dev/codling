import { addDays, diffDays } from "./dates.js";
import { dynastyName, nameFor } from "./names.js";
import { dnaFor } from "./dna.js";

/** Growth stages, by contributions eaten since hatching. */
export const STAGES = [
  { id: "egg", label: "Egg", xp: 0 },
  { id: "fry", label: "Fry", xp: 3 },
  { id: "juvenile", label: "Juvenile", xp: 60 },
  { id: "adult", label: "Adult", xp: 300 },
];

/** Days a dead codling floats belly-up before it gets a gravestone. */
export const FLOAT_DAYS = 2;

export function stageFor(xp) {
  let stage = STAGES[0];
  for (const s of STAGES) if (xp >= s.xp) stage = s;
  return stage;
}

/**
 * Replays every day since `start` and works out where the codling is now.
 * The whole life is derived from the contribution history, so missed runs
 * never change the outcome.
 *
 * @param {object} opts
 * @param {string} opts.user
 * @param {string} opts.start      first day of the first egg (YYYY-MM-DD)
 * @param {string} opts.today      YYYY-MM-DD
 * @param {Record<string, number>} opts.contributions  date -> count
 * @param {number} [opts.starveDays=14]  days without food before it dies
 * @param {Record<string, string>} [opts.names]  generation -> name chosen by the user
 */
export function simulate({ user, start, today, contributions, starveDays = 14, names = {} }) {
  const graves = [];
  const bases = []; // base names of the generations that died
  const baseFor = (gen, bornOn) => names[gen] ?? nameFor(user, gen, bornOn);
  let generation = 1;
  let born = start;
  let xp = 0;
  let hunger = 0;
  let lastFed = null;
  let died = null;

  for (let day = start; diffDays(day, today) >= 0; day = addDays(day, 1)) {
    const count = contributions[day] ?? 0;

    if (died) {
      if (count > 0) {
        // Feeding the tank again lays a fresh egg.
        generation += 1;
        born = day;
        xp = count;
        hunger = 0;
        lastFed = day;
        died = null;
      }
      continue;
    }

    if (count > 0) {
      xp += count;
      hunger = 0;
      lastFed = day;
      continue;
    }

    // Eggs don't eat, so they can't starve.
    if (stageFor(xp).id === "egg") continue;
    if (day === today) continue; // the day isn't over yet
    hunger += 1;
    if (hunger >= starveDays) {
      died = day;
      const base = baseFor(generation, born);
      graves.push({
        generation,
        name: dynastyName(base, bases),
        born,
        died,
        xp,
        stage: stageFor(xp).id,
      });
      bases.push(base);
    }
  }

  const stage = stageFor(xp);
  const next = STAGES[STAGES.indexOf(stage) + 1] ?? null;
  let recent = 0;
  for (let i = 0; i < 7; i++) recent += contributions[addDays(today, -i)] ?? 0;

  const pet = {
    user,
    generation,
    name: died ? graves[graves.length - 1].name : dynastyName(baseFor(generation, born), bases),
    dna: dnaFor(user, born),
    shiny: dnaFor(user, born).rarity === "shiny",
    born,
    ageDays: diffDays(born, today),
    xp,
    stage: stage.id,
    stageLabel: stage.label,
    nextStage: next ? { id: next.id, label: next.label, xp: next.xp } : null,
    progress: next ? (xp - stage.xp) / (next.xp - stage.xp) : 1,
    hunger,
    starveDays,
    lastFed,
    recent,
    alive: !died,
    died,
    daysDead: died ? diffDays(died, today) : 0,
    graves,
  };
  pet.fullness = fullness(pet);
  pet.mood = mood(pet);
  return pet;
}

/** 0-5 food pips. */
export function fullness({ hunger, starveDays, alive }) {
  if (!alive) return 0;
  return Math.max(0, Math.min(5, Math.round(5 * (1 - hunger / starveDays))));
}

export function mood(pet) {
  if (!pet.alive) return pet.daysDead > FLOAT_DAYS ? "grave" : "dead";
  if (pet.stage === "egg") return "egg";
  if (pet.hunger >= pet.starveDays - 3) return "starving";
  if (pet.hunger >= 4) return "hungry";
  if (pet.recent >= 25) return "thriving";
  if (pet.hunger <= 1) return "happy";
  return "peckish";
}
