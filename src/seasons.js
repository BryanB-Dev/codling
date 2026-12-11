// Works out how the tank is decorated on a given day.

const SEASONS_NORTH = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"];

export function seasonFor(date, hemisphere = "north") {
  const month = Number(date.slice(5, 7)) - 1;
  const shifted = hemisphere === "south" ? (month + 6) % 12 : month;
  return SEASONS_NORTH[shifted];
}

/** Holidays are the same everywhere; only the seasons flip. */
export function holidayFor(date) {
  const md = date.slice(5);
  if (md >= "12-31" || md <= "01-02") return "newyear";
  if (md >= "12-01" && md <= "12-26") return "christmas";
  return null;
}

function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** Birthdays: every 100 days, and each anniversary of the egg. */
export function birthdayFor(pet, date) {
  if (!pet.alive || pet.stage === "egg" || pet.ageDays <= 0) return null;
  const years = Number(date.slice(0, 4)) - Number(pet.born.slice(0, 4));
  if (pet.ageDays >= 365 && date.slice(5) === pet.born.slice(5) && years > 0) {
    return { greeting: `Happy ${ordinal(years)} birthday, ${pet.name}! 🎂` };
  }
  if (pet.ageDays % 100 === 0) return { greeting: `${pet.ageDays} days old today! 🎂` };
  return null;
}

/**
 * @returns {{season: string|null, holiday: string|null, hat: string|null,
 *   cake: boolean, greeting: string|null}}
 */
export function sceneFor(pet, { date, hemisphere = "north", seasons = true } = {}) {
  if (!seasons || !date) return { season: null, holiday: null, hat: null, cake: false, greeting: null };
  const season = seasonFor(date, hemisphere);
  const holiday = holidayFor(date);
  const birthday = birthdayFor(pet, date);
  const wearsHat = pet.alive && pet.stage !== "egg";

  let hat = null;
  let greeting = null;
  if (birthday) {
    hat = "party";
    greeting = birthday.greeting;
  } else if (holiday === "newyear") {
    hat = "party";
    greeting = "Happy New Year! 🎆";
  } else if (holiday === "christmas") {
    hat = "santa";
    greeting = "Merry Christmas! 🎄";
  }
  return { season, holiday, hat: wearsHat ? hat : null, cake: Boolean(birthday), greeting };
}
