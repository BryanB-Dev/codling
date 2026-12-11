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
