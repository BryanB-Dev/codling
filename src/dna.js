// Every codling hatches with its own looks, drawn from its owner and the
// day its egg was laid. They never change during its life.
import { hash, isShiny } from "./names.js";
import { SPRITES } from "./sprites.js";

export const TRAITS = {
  pattern: ["plain", "striped", "spotted", "shaded", "two-tone"],
  fins: ["classic", "forked", "spiky", "round"],
  eyes: ["classic", "sparkly", "sleepy", "lashes"],
  mouth: ["classic", "smile", "pout"],
};

/** Belly colours for two-tone codlings. */
export const ACCENTS = ["#ff8fab", "#7bdff2", "#b8f2a0", "#ffd6a5", "#cdb4db"];

export const DEFAULT_DNA = {
  pattern: "plain", fins: "classic", eyes: "classic", mouth: "classic", accent: 0, rarity: "common",
};

/** Scrambles the bits of a 32-bit hash (MurmurHash3 finaliser) so small moduli spread evenly. */
function mix(h) {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

export function dnaFor(user, born) {
  const roll = (key, n) => mix(hash(`${key}:${user.toLowerCase()}:${born}`)) % n;
  const pick = (key) => TRAITS[key][roll(key, TRAITS[key].length)];
  const r = roll("rarity", 512);
  const rarity = r === 0 ? "rainbow" : r <= 2 ? "albino" : isShiny(user, born) ? "shiny" : "common";
  return {
    pattern: pick("pattern"),
    fins: pick("fins"),
    eyes: pick("eyes"),
    mouth: pick("mouth"),
    accent: roll("accent", ACCENTS.length),
    rarity,
  };
}

/** The traits that stand out, e.g. ["striped", "forked fins", "smile"]. */
export function traitList(dna, { compact = false } = {}) {
  const parts = [];
  if (dna.pattern !== "plain") parts.push(dna.pattern);
  if (dna.fins !== "classic") parts.push(compact ? dna.fins : `${dna.fins} fins`);
  if (dna.eyes !== "classic") parts.push(compact ? dna.eyes : `${dna.eyes} eyes`);
  if (dna.mouth !== "classic") parts.push(dna.mouth);
  return parts;
}

const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

/**
 * "Striped · forked fins · smile", or "Classic look" when nothing stands out.
 * Longer than maxLength, it drops the words "fins" and "eyes".
 */
export function describe(dna, maxLength = Infinity) {
  let parts = traitList(dna);
  if (!parts.length) return "Classic look";
  if (parts.join(" · ").length > maxLength) parts = traitList(dna, { compact: true });
  return capitalize(parts.join(" · "));
}

const TAIL = 3; // the tail lives in the first three columns of every fish

function tailRows(rows) {
  const idx = [];
  rows.forEach((r, y) => {
    if (/[^.]/.test(r.slice(0, TAIL))) idx.push(y);
  });
  return idx;
}

function applyPattern(rows, dna) {
  const top = rows.findIndex((r) => r.includes("b"));
  const bottom = rows.length - 1 - [...rows].reverse().findIndex((r) => r.includes("b"));
  const third = top + Math.max(1, Math.round((bottom - top) / 3));
  return rows.map((row, y) =>
    [...row]
      .map((ch, x) => {
        if (dna.pattern === "two-tone" && ch === "l") return "a";
        if (ch !== "b" || x <= TAIL) return ch;
        if (dna.pattern === "striped" && x % 4 === 1) return "d";
        if (dna.pattern === "spotted" && (x * 7 + y * 13 + dna.accent) % 11 === 0) return "d";
        if (dna.pattern === "shaded" && y <= third) return "g";
        return ch;
      })
      .join(""),
  );
}

function applyFins(rows, dna) {
  if (dna.fins === "forked" || dna.fins === "round") {
    // Redraw the tail, wider: a deep swallow fork, or a round fan.
    const t = tailRows(rows);
    const t0 = t[0];
    const t1 = t[t.length - 1];
    const mid = (t0 + t1) / 2;
    const half = Math.max(1, (t1 - t0) / 2);
    const L = dna.fins === "forked" ? 6 : 5;
    return rows.map((r, y) => {
      const rest = r.slice(TAIL);
      if (y < t0 || y > t1) return ".".repeat(L) + rest;
      const d = Math.abs(y - mid) / half; // 0 in the middle, 1 at the tips
      const w = dna.fins === "forked"
        ? Math.max(2, Math.round(2 + (L - 2) * d))
        : Math.max(2, Math.round(L * Math.sqrt(Math.max(0, 1 - d ** 2))));
      const edge = y === t0 || y === t1;
      const fan = ".".repeat(L - w) + "o" + (edge ? "o" : "d").repeat(w - 1);
      const join = rest[0] === "." ? "o" + rest.slice(1) : rest;
      return fan + join;
    });
  }
  if (dna.fins === "spiky") {
    // Spikes along the back.
    const top = rows.findIndex((r) => /[^.]/.test(r.slice(TAIL)));
    const spikes = [...rows[top]].map((c, x) => (x > TAIL + 1 && c === "o" && x % 2 === 0 ? "o" : ".")).join("");
    return [...rows.slice(0, top), spikes, ...rows.slice(top)];
  }
  return rows;
}

/** The sprite for a codling, with its pattern and fins. */
export function spriteFor(stage, dna = DEFAULT_DNA) {
  const rows = SPRITES[stage];
  if (stage === "egg" || stage === "tombstone") return rows;
  return applyFins(applyPattern(rows, dna), dna);
}
