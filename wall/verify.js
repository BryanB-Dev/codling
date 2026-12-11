// The wall never takes a state.json at its word. It replays each codling's
// life from the owner's public contribution calendar, from an egg date it
// pinned the first time it saw them, and flags states that don't add up.
import { simulate } from "../src/engine.js";
import { dnaFor } from "../src/dna.js";
import { validateName } from "../src/names.js";
import { diffDays, isDate } from "../src/dates.js";

/** The egg date state.json claims, if any. */
export function claimedStart(state) {
  return isDate(state?.start) ? state.start : isDate(state?.born) ? state.born : null;
}

/**
 * The egg date the wall uses: pinned at first sight, never moved after.
 * At first sight, a past egg date is only taken if the codling action first
 * ran that day (`eggDayConfirmed`, checked against the owner's workflow runs).
 * Otherwise anyone could pick the date that hatches a rare codling.
 */
export function pinStart(registry, login, state, today, { eggDayConfirmed = false } = {}) {
  const key = login.toLowerCase();
  const pinned = registry[key]?.start;
  if (isDate(pinned)) return { start: pinned, isNew: false, confirmed: true };
  const claimed = claimedStart(state) ?? today;
  // An egg can't be laid in the future.
  if (diffDays(claimed, today) <= 0) return { start: today, isNew: true, confirmed: true };
  if (!eggDayConfirmed) return { start: today, isNew: true, confirmed: false };
  return { start: claimed, isNew: true, confirmed: true };
}

/** Names the owner gave, per generation, if they are valid names. */
function namesFrom(state) {
  const out = {};
  for (const [gen, name] of Object.entries(state?.names ?? {})) {
    if (!/^\d{1,4}$/.test(gen)) continue;
    try {
      out[gen] = validateName(name);
    } catch {
      // Ignore names the action itself would refuse.
    }
  }
  return out;
}

const sameDna = (a, b) =>
  !!a && ["pattern", "fins", "eyes", "mouth", "rarity", "accent"].every((k) => a[k] === b[k]);

/**
 * @param {object} opts
 * @param {boolean} [opts.eggDayConfirmed] the codling action first ran on the claimed egg date (see eggrun.js)
 * @returns {{pet: object, start: string, isNew: boolean, edited: string[]}}
 *   edited lists why the owner's state.json doesn't match the replay.
 */
export function verify({ login, state, registry, contributions, today, eggDayConfirmed = false }) {
  const { start, isNew, confirmed } = pinStart(registry, login, state, today, { eggDayConfirmed });
  const starveDays = Math.max(3, Math.min(365, Math.floor(Number(state?.starveDays) || 14)));
  const pet = simulate({ user: login, start, today, contributions, starveDays, names: namesFrom(state) });

  const edited = [];
  if (!confirmed) edited.push("egg date isn't its first run");
  else if (isDate(state?.start) && state.start !== start) edited.push("egg date changed");
  if (isDate(state?.born) && state.dna && !sameDna(state.dna, dnaFor(login, state.born))) edited.push("looks don't match its egg");
  if (Number(state?.generation) === pet.generation && Number(state?.xp) > pet.xp) edited.push("more XP than contributions");
  if (Number(state?.generation) > pet.generation) edited.push("more generations than its history");
  return { pet, start, isNew, edited };
}
