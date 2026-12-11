const NAMES = [
  "Bubbles", "Finn", "Gillbert", "Nibbles", "Sardine", "Pickle", "Splash", "Fizz",
  "Mochi", "Biscuit", "Noodle", "Pebble", "Kelpie", "Wobble", "Ripple", "Squiggle",
  "Tofu", "Marlo", "Scampi", "Dory", "Pixel", "Byte", "Kernel", "Patch",
  "Cosmo", "Waffle", "Gizmo", "Puddle", "Sprout", "Taco", "Ziggy", "Codsworth",
  "Barnaby", "Snorkel", "Fishsticks", "Lint", "Sushi", "Bloop", "Jellybean", "Neptune",
];

/** Small deterministic string hash (FNV-1a, 32-bit). */
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function nameFor(user, generation, born) {
  return NAMES[hash(`${user.toLowerCase()}:${generation}:${born}`) % NAMES.length];
}

/** Roughly one codling in 64 hatches shiny. */
export function isShiny(user, born) {
  return hash(`shiny:${user.toLowerCase()}:${born}`) % 64 === 0;
}

export const MAX_NAME_LENGTH = 12;

/** Checks a name given by the user. Returns the cleaned name, or throws. */
export function validateName(raw) {
  const name = String(raw).trim().replace(/\s+/g, " ");
  if (!name) throw new Error("name can't be empty.");
  if ([...name].length > MAX_NAME_LENGTH) throw new Error(`name must be ${MAX_NAME_LENGTH} characters or fewer, so it fits on the card.`);
  if (!/^[\p{L}\p{N} '\-_.]+$/u.test(name)) throw new Error("name can only use letters, numbers, spaces and - _ ' .");
  return name;
}

function roman(n) {
  const table = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of table) while (n >= v) { out += s; n -= v; }
  return out;
}

/** "Bob", then "Bob II", "Bob III"… when earlier generations already used the name. */
export function dynastyName(base, previous) {
  const same = previous.filter((p) => p.toLowerCase() === base.toLowerCase()).length;
  return same ? `${base} ${roman(same + 1)}` : base;
}
