import { DECOR, DECOR_COLORS, SPRITES, STONE, spriteSize } from "./sprites.js";
import { albinoPalette, fishPalette, rainbowPalette, SHINY_COLOR } from "./palette.js";
import { ACCENTS, DEFAULT_DNA, describe, spriteFor } from "./dna.js";
import { sceneFor } from "./seasons.js";
import { diffDays } from "./dates.js";

const W = 480;
const H = 190;
const TANK = { x: 16, y: 16, w: 180, h: 158 };
const SAND = 24;
export const PX = 5;

const THEMES = {
  light: {
    bg: "#ffffff", border: "#d0d7de", text: "#1f2328", muted: "#59636e",
    track: "#eaeef2", water: ["#8fdcff", "#2f86c9"], sand: "#f2d49b", sandDark: "#d9b46f",
  },
  dark: {
    bg: "#0d1117", border: "#30363d", text: "#e6edf3", muted: "#9198a1",
    track: "#21262d", water: ["#1f5f8f", "#0b2944"], sand: "#8a7350", sandDark: "#6b5739",
  },
};

const SEASON_WATER = {
  light: {
    winter: ["#c4e9ff", "#4a8fc4"], spring: ["#9be9dc", "#2f9cb5"],
    summer: ["#7fdcff", "#1f8ad4"], autumn: ["#b8dbe0", "#3d7f96"],
  },
  dark: {
    winter: ["#2a5f85", "#0f2b44"], spring: ["#1f6a6f", "#0b2f38"],
    summer: ["#1f5f8f", "#0b2944"], autumn: ["#2f5866", "#0f2730"],
  },
};

const FOOD = "#ff9f43";
const FLOOR = TANK.y + TANK.h - SAND;

const MOOD_TEXT = {
  egg: (p) => {
    const left = p.nextStage.xp - p.xp;
    return `Hatches in ${left} contribution${left === 1 ? "" : "s"}`;
  },
  happy: () => "Happy and well fed",
  thriving: (p) => `Thriving! ${p.recent} meals this week`,
  peckish: () => "A little peckish",
  hungry: (p) => `Hungry… last fed ${p.hunger} days ago`,
  starving: (p) => {
    const left = p.starveDays - p.hunger;
    return `Starving! ${left} day${left === 1 ? "" : "s"} left to feed me`;
  },
  dead: (p) => `Went belly-up on ${p.died}`,
  grave: () => "Commit something to lay a new egg",
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Turns a sprite into rects, merging runs of the same colour. */
export function pixels(rows, palette, { skip = "", px = PX } = {}) {
  let out = "";
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let run = 1;
      while (row[x + run] === ch) run++;
      if (ch !== "." && !skip.includes(ch) && palette[ch]) {
        const fill = palette[ch];
        if (typeof fill === "function") {
          // Colours that change per column (rainbow): one rect per pixel.
          for (let i = 0; i < run; i++) out += `<rect x="${(x + i) * px}" y="${y * px}" width="${px}" height="${px}" fill="${fill(x + i)}"/>`;
        } else {
          out += `<rect x="${x * px}" y="${y * px}" width="${run * px}" height="${px}" fill="${fill}"/>`;
        }
      }
      x += run;
    }
  });
  return out;
}

function bounds(rows, chars) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (chars.includes(ch)) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y);
        x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
    }),
  );
  return x1 < 0 ? null : { x: x0 * PX, y: y0 * PX, w: (x1 - x0 + 1) * PX, h: (y1 - y0 + 1) * PX };
}

const rect = (x, y, w, h, fill, cls = "") =>
  `<rect${cls ? ` class="${cls}"` : ""} x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

/** The fish itself: its sprite, then its eyes and mouth, drawn after its DNA. */
export function fish(pet, palette) {
  const dna = pet.dna ?? DEFAULT_DNA;
  const rows = spriteFor(pet.stage, dna);
  const eye = bounds(rows, "we");
  const ex = eye.x / PX;
  const ey = eye.y / PX;
  const body = typeof palette.b === "function" ? palette.b(ex) : palette.b;
  let svg = pixels(rows, palette, { skip: "we" });

  if (!pet.alive) {
    // X eyes.
    svg += rect(eye.x, eye.y, eye.w, eye.h, body);
    svg += `<path d="M${eye.x} ${eye.y}L${eye.x + eye.w} ${eye.y + eye.h}M${eye.x + eye.w} ${eye.y}L${eye.x} ${eye.y + eye.h}" stroke="${palette.e}" stroke-width="2"/>`;
  } else if (dna.eyes === "sparkly") {
    svg += rect(eye.x, eye.y, PX * 3, PX * 3, palette.e);
    svg += rect(eye.x, eye.y, PX, PX, palette.w);
    svg += rect(eye.x + PX * 2, eye.y + PX * 2, PX * 0.6, PX * 0.6, palette.w);
    svg += rect(eye.x, eye.y, PX * 3, PX * 3, body, "blink");
  } else if (dna.eyes === "sleepy") {
    // A closed, content eye: a line with the corners turned up.
    svg += rect(eye.x, eye.y, eye.w, eye.h, body);
    svg += rect(eye.x - 1, eye.y + PX, eye.w + 2, PX * 0.6, palette.e);
    svg += rect(eye.x - 2, eye.y + PX * 0.5, 2, PX * 0.6, palette.e);
    svg += rect(eye.x + eye.w, eye.y + PX * 0.5, 2, PX * 0.6, palette.e);
  } else {
    svg += pixels(rows.map((r) => r.replace(/[^we]/g, ".")), palette);
    if (dna.eyes === "lashes") {
      svg += rect(eye.x + PX * 0.8, eye.y - 4, 2, 4, palette.e);
      svg += rect(eye.x + PX * 1.6, eye.y - 3, 2, 3, palette.e);
      svg += rect(eye.x + eye.w, eye.y - 1, 2, 3, palette.e);
    }
    svg += rect(eye.x, eye.y, eye.w, eye.h, body, "blink");
  }

  // Mouth, at the front of the face, under the eye.
  if (dna.mouth === "smile") {
    const r = ey + 3;
    const front = rows[r].search(/[^.][.]*$/);
    svg += rect((front - 3) * PX, r * PX, PX, PX * 0.7, palette.o);
    svg += rect((front - 2) * PX, r * PX + PX * 0.6, PX * 1.4, PX * 0.7, palette.o);
    svg += rect((front - 0.6) * PX, r * PX, PX * 0.7, PX * 0.7, palette.o);
  } else if (dna.mouth === "pout") {
    const r = ey + 2;
    const front = rows[r].search(/[^.][.]*$/);
    svg += rect((front + 1) * PX, r * PX - PX * 0.2, PX * 0.9, PX * 1.4, "#ff5d8f");
  }
  return svg;
}

/** Body colours for a codling, from its rarity and its owner's top language. */
export function paletteFor(pet, color) {
  const dna = pet.dna ?? DEFAULT_DNA;
  if (dna.rarity === "rainbow") return rainbowPalette(Math.max(...spriteFor(pet.stage, dna).map((r) => r.length)));
  if (dna.rarity === "albino") return albinoPalette();
  return fishPalette(dna.rarity === "shiny" || pet.shiny ? SHINY_COLOR : color, ACCENTS[dna.accent]);
}

function bubbles() {
  const list = [
    [40, 4, 0], [128, 3, 1.6], [150, 5, 3.1], [62, 3, 4.4], [110, 4, 2.3],
  ];
  return list
    .map(([x, r, delay]) =>
      `<circle class="bubble" cx="${TANK.x + x}" cy="${TANK.y + TANK.h - SAND}" r="${r}" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.5" style="animation-delay:${delay}s"/>`,
    )
    .join("");
}

function seaweed(x, height, delay) {
  let rects = "";
  for (let i = 0; i < height; i++) {
    const dx = i % 4 === 1 ? PX : i % 4 === 3 ? -PX : 0;
    rects += `<rect x="${dx}" y="${-(i + 1) * PX}" width="${PX}" height="${PX}" fill="${i % 2 ? "#2ea44f" : "#3fb950"}"/>`;
  }
  return `<g transform="translate(${x} ${TANK.y + TANK.h - SAND + 4})"><g class="weed" style="animation-delay:${delay}s">${rects}</g></g>`;
}

function sand(t, scene) {
  const top = FLOOR;
  const pebbles = [[22, 8], [58, 14], [96, 6], [140, 12], [166, 7]]
    .map(([x, y]) => `<rect x="${TANK.x + x}" y="${top + y}" width="${PX * 2}" height="${PX}" fill="${t.sandDark}"/>`)
    .join("");
  let s = `<rect x="${TANK.x}" y="${top}" width="${TANK.w}" height="${SAND}" fill="${t.sand}"/>${pebbles}`;
  if (scene.season === "winter") {
    s += `<rect x="${TANK.x}" y="${top - 2}" width="${TANK.w}" height="7" fill="${t.snow}"/>`;
    s += [[30, 5], [74, 5], [118, 5], [150, 5]].map(([x, y]) => `<rect x="${TANK.x + x}" y="${top + y}" width="${PX * 3}" height="3" fill="${t.snow}"/>`).join("");
  } else if (scene.season === "summer") {
    s += decor("starfish", TANK.x + 112, top + 4, 3) + decor("shell", TANK.x + 66, top + 8, 3);
  } else if (scene.season === "spring") {
    s += decor("flower", TANK.x + 44, top - 10, 3) + decor("flower", TANK.x + 140, top - 8, 3);
  } else if (scene.season === "autumn") {
    s += [[40, 6, "#d9480f"], [96, 12, "#e67700"], [130, 4, "#a63c06"]]
      .map(([x, y, c]) => `<rect x="${TANK.x + x}" y="${top + y}" width="8" height="4" fill="${c}"/>`).join("");
  }
  return s;
}

function decor(name, x, y, px) {
  return `<g transform="translate(${x} ${y})">${pixels(DECOR[name], DECOR_COLORS[name], { px })}</g>`;
}

/** Falling snow, petals or leaves, and summer light rays. */
function particles(scene) {
  if (scene.season === "summer") {
    return [[30, 0], [90, 1.3], [150, 2.6]]
      .map(([x, d]) => `<polygon class="ray" style="animation-delay:${d}s" points="${TANK.x + x - 8},${TANK.y} ${TANK.x + x + 8},${TANK.y} ${TANK.x + x + 30},${FLOOR} ${TANK.x + x + 6},${FLOOR}" fill="#ffffff"/>`)
      .join("");
  }
  const kinds = {
    winter: { cls: "flake", colors: ["#ffffff"], w: 3, h: 3 },
    spring: { cls: "petal", colors: ["#ffb3c6", "#ffc8dd", "#ff8fab"], w: 5, h: 3 },
    autumn: { cls: "leaf", colors: ["#e67700", "#d9480f", "#f59f00", "#a63c06"], w: 6, h: 4 },
  };
  const k = kinds[scene.season];
  if (!k) return "";
  const spots = [[12, 0], [34, 3.1], [52, 1.4], [70, 5.2], [88, 2.2], [104, 6.3], [122, 0.7], [140, 4.1], [158, 2.9], [170, 5.8]];
  return spots
    .map(([x, d], i) => `<rect class="${k.cls}" style="animation-delay:-${d}s" x="${TANK.x + x}" y="${TANK.y - 6}" width="${k.w}" height="${k.h}" fill="${k.colors[i % k.colors.length]}"/>`)
    .join("");
}

/** Christmas lights, New Year fireworks, a tree or a birthday cake. */
function festivities(scene) {
  let s = "";
  if (scene.holiday === "christmas") {
    const colors = ["#e5383b", "#ffd23f", "#3fb950", "#4ea8de"];
    const y0 = TANK.y + 6;
    s += `<path d="M${TANK.x} ${y0}Q${TANK.x + TANK.w / 4} ${y0 + 22} ${TANK.x + TANK.w / 2} ${y0}Q${TANK.x + (3 * TANK.w) / 4} ${y0 + 22} ${TANK.x + TANK.w} ${y0}" fill="none" stroke="#1b4332" stroke-width="2"/>`;
    for (let i = 1; i < 12; i++) {
      const u = (i / 12) * 2;
      const local = u % 1;
      const x = TANK.x + (i / 12) * TANK.w;
      const y = y0 + 22 * 2 * local * (1 - local) + 3;
      s += `<circle class="bulb" style="animation-delay:${(i % 4) * 0.4}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${colors[i % 4]}"/>`;
    }
    s += decor("tree", TANK.x + TANK.w - 52, FLOOR - 52, 4);
  }
  if (scene.holiday === "newyear") {
    [[48, 40, "#ffd23f", 0], [130, 30, "#ff5d8f", 0.9], [92, 62, "#4ea8de", 1.7]].forEach(([x, y, c, d]) => {
      let dots = "";
      for (let a = 0; a < 8; a++) {
        const r = 14;
        const ang = (a / 8) * Math.PI * 2;
        dots += `<rect x="${(x + Math.cos(ang) * r - 1.5).toFixed(1)}" y="${(y + Math.sin(ang) * r - 1.5).toFixed(1)}" width="3" height="3" fill="${c}"/>`;
      }
      s += `<g class="burst" style="animation-delay:${d}s" transform="translate(${TANK.x} ${TANK.y})">${dots}</g>`;
    });
  }
  if (scene.cake) {
    s += `<g transform="translate(${TANK.x + 50} ${FLOOR - 26})">${pixels(DECOR.cake, DECOR_COLORS.cake, { px: 4 })}</g>`;
  }
  return s;
}

/** A hat that sits on the codling's head, above its eye. */
function hat(pet, kind) {
  const rows = spriteFor(pet.stage, pet.dna);
  const eye = bounds(rows, "we");
  const col = Math.floor((eye.x + eye.w / 2) / PX);
  let top = 0;
  while (top < rows.length && (rows[top][col] ?? ".") === ".") top++;
  const px = pet.stage === "fry" ? 3 : 4;
  const sprite = DECOR[kind];
  const { w, h } = spriteSize(sprite);
  const x = eye.x + eye.w / 2 - (w * px) / 2 - px;
  const y = top * PX - h * px + px;
  return `<g transform="translate(${x} ${y})">${pixels(sprite, DECOR_COLORS[kind], { px })}</g>`;
}

function creature(pet, palette, scene) {
  const cx = TANK.x + TANK.w / 2;
  const floor = TANK.y + TANK.h - SAND;

  if (pet.mood === "grave") {
    const rows = SPRITES.tombstone;
    const { w, h } = spriteSize(rows);
    const x = cx - (w * PX) / 2;
    const y = floor - h * PX + 6;
    return `<g transform="translate(${x} ${y})">${pixels(rows, STONE)}<text x="${(w * PX) / 2}" y="${h * PX * 0.5}" text-anchor="middle" class="rip">RIP</text></g>`;
  }

  const rows = spriteFor(pet.stage, pet.dna);
  const { w, h } = spriteSize(rows);
  const sw = w * PX;
  const sh = h * PX;

  if (pet.stage === "egg") {
    const x = cx - sw / 2;
    const y = floor - sh + 8;
    const speed = pet.progress > 0.5 ? "fast" : "";
    return `<g transform="translate(${x} ${y})"><g class="wobble ${speed}">${pixels(rows, palette)}</g></g>`;
  }

  if (!pet.alive) {
    // Belly-up near the surface.
    const x = cx - sw / 2;
    const y = TANK.y + 10;
    return `<g transform="translate(${x} ${y})"><g class="drift"><g transform="translate(0 ${sh}) scale(1 -1)">${fish(pet, palette)}</g></g></g>`;
  }

  const x = cx - sw / 2;
  const y = TANK.y + (TANK.h - SAND) / 2 - sh / 2 + 4;
  const pace = pet.mood === "thriving" ? "quick" : pet.mood === "starving" || pet.mood === "hungry" ? "slow" : "";
  let extra = "";
  if (pet.mood === "hungry" || pet.mood === "starving") {
    // Thought bubble with a food pellet.
    extra = `<g class="think"><circle cx="${sw + 2}" cy="-4" r="3" fill="#ffffff"/><circle cx="${sw + 10}" cy="-14" r="10" fill="#ffffff"/><rect x="${sw + 6}" y="-18" width="8" height="8" fill="${FOOD}"/></g>`;
  }
  const topper = scene.hat ? hat(pet, scene.hat) : "";
  return `<g transform="translate(${x} ${y})"><g class="swim ${pace}"><g class="bob ${pace}">${fish(pet, palette)}${topper}</g></g>${extra}</g>`;
}

function sparkles() {
  return [[30, 30, 0], [160, 50, 0.7], [140, 120, 1.4], [44, 110, 2.1]]
    .map(([x, y, d]) =>
      `<path class="sparkle" style="animation-delay:${d}s" d="M${TANK.x + x} ${TANK.y + y - 5}v10M${TANK.x + x - 5} ${TANK.y + y}h10" stroke="#fff6c2" stroke-width="2"/>`,
    )
    .join("");
}

const GREETABLE = ["happy", "thriving", "peckish"];

function panel(pet, t, scene) {
  const x = TANK.x + TANK.w + 20;
  const barW = W - x - 20;
  let s = "";

  const rarity = pet.dna?.rarity ?? (pet.shiny ? "shiny" : "common");
  const tag = rarity === "common" ? "" : `<tspan class="tag ${rarity}" dx="8">✦ ${rarity.toUpperCase()}</tspan>`;
  s += `<text x="${x}" y="40" class="name">${esc(pet.name)}${tag}</text>`;

  const age = `${pet.ageDays} day${pet.ageDays === 1 ? "" : "s"} old`;
  const sub = pet.mood === "grave" || pet.mood === "dead"
    ? `Gen ${pet.generation} · ${pet.stageLabel} · lived ${Math.max(0, pet.ageDays - pet.daysDead)} days`
    : `Gen ${pet.generation} · ${pet.stageLabel} · ${age}`;
  s += `<text x="${x}" y="58" class="muted">${esc(sub)}</text>`;
  if (pet.stage === "egg") s += `<text x="${x}" y="74" class="small">Its looks will be a surprise</text>`;
  else if (pet.dna) s += `<text x="${x}" y="74" class="small">${esc(describe(pet.dna, 40))}</text>`;

  // Fullness pips.
  s += `<text x="${x}" y="96" class="label">FULLNESS</text>`;
  for (let i = 0; i < 5; i++) {
    const filled = pet.stage !== "egg" && i < pet.fullness;
    s += `<rect x="${x + i * 18}" y="103" width="12" height="12" rx="2" fill="${filled ? FOOD : t.track}"/>`;
  }
  if (pet.stage === "egg") s += `<text x="${x + 96}" y="113" class="muted">eggs don't eat</text>`;

  // Growth bar.
  const label = pet.nextStage ? `${pet.xp} / ${pet.nextStage.xp} XP` : `${pet.xp} XP · fully grown`;
  s += `<text x="${x}" y="134" class="label">GROWTH</text>`;
  s += `<text x="${x + barW}" y="134" class="label" text-anchor="end">${esc(label)}</text>`;
  s += `<rect x="${x}" y="141" width="${barW}" height="8" rx="4" fill="${t.track}"/>`;
  const pw = Math.max(0, Math.min(1, pet.progress)) * barW;
  if (pw > 0) s += `<rect x="${x}" y="141" width="${pw.toFixed(1)}" height="8" rx="4" fill="#3fb950"/>`;

  const mood = scene.greeting && GREETABLE.includes(pet.mood) ? scene.greeting : MOOD_TEXT[pet.mood](pet);
  s += `<text x="${x}" y="172" class="mood">${esc(mood)}</text>`;
  return s;
}

const MEMORIAL_H = 58;

/** A row of little gravestones for the codlings that came before. */
function memorial(graves) {
  if (!graves.length) return "";
  const y = H + 2;
  let s = `<line x1="16" y1="${y - 4}" x2="${W - 16}" y2="${y - 4}" class="rule"/>`;
  s += `<text x="16" y="${y + 12}" class="label">IN MEMORY OF</text>`;
  const recent = [...graves].reverse();
  const shown = recent.length > 4 ? recent.slice(0, 3) : recent;
  shown.forEach((g, i) => {
    const cx = 16 + i * 112;
    const lived = diffDays(g.born, g.died);
    s += `<g transform="translate(${cx} ${y + 20})" shape-rendering="crispEdges">${pixels(SPRITES.tombstone, STONE, { px: 2 })}</g>`;
    s += `<text x="${cx + 30}" y="${y + 31}" class="gname">${esc(g.name)}</text>`;
    s += `<text x="${cx + 30}" y="${y + 44}" class="small">Gen ${g.generation} · ${lived}d</text>`;
  });
  if (recent.length > 4) s += `<text x="${16 + 3 * 112}" y="${y + 37}" class="muted">+${recent.length - 3} more</text>`;
  return s;
}

/**
 * @param {object} pet    result of simulate()
 * @param {object} opts
 * @param {"light"|"dark"} [opts.theme]
 * @param {string} [opts.color]  base body colour
 */
export function renderSVG(pet, { theme = "light", color = "#ff9f43", date, hemisphere = "north", seasons = true } = {}) {
  const t = { ...(THEMES[theme] ?? THEMES.light) };
  const scene = sceneFor(pet, { date, hemisphere, seasons });
  if (scene.season) t.water = SEASON_WATER[theme === "dark" ? "dark" : "light"][scene.season];
  t.snow = theme === "dark" ? "#c9d6e3" : "#f5f9ff";
  const graves = pet.graves ?? [];
  const height = graves.length ? H + MEMORIAL_H : H;
  const palette = paletteFor(pet, color);
  const title = `${pet.name}, ${pet.user}'s codling`;

  const css = `
    text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${t.text}}
    .name{font-size:20px;font-weight:700}
    .tag{font-size:11px;font-weight:700;fill:#d4a72c}
    .tag.albino{fill:#e5383b}
    .tag.rainbow{fill:#a371f7}
    .muted{font-size:12px;fill:${t.muted}}
    .label{font-size:10px;font-weight:700;letter-spacing:.08em;fill:${t.muted}}
    .mood{font-size:12px}
    .rip{font-size:11px;font-weight:700;fill:#2d333b}
    .gname{font-size:12px;font-weight:700}
    .small{font-size:10px;fill:${t.muted}}
    .rule{stroke:${t.border}}
    .swim,.bob,.wobble,.weed,.drift,.think{transform-box:fill-box;transform-origin:center}
    .weed{transform-origin:bottom center;animation:sway 3s ease-in-out infinite alternate}
    .swim{animation:swim 9s ease-in-out infinite}
    .swim.quick{animation-duration:5s}
    .swim.slow{animation-duration:16s}
    .bob{animation:bob 2.4s ease-in-out infinite}
    .bob.quick{animation-duration:1.2s}
    .bob.slow{animation-duration:4s}
    .wobble{transform-origin:bottom center;animation:wobble 2.6s ease-in-out infinite}
    .wobble.fast{animation-duration:1.1s}
    .drift{animation:drift 7s ease-in-out infinite alternate}
    .think{animation:think 2s ease-in-out infinite alternate}
    .blink{opacity:0;animation:blink 5s infinite}
    .bubble{opacity:0;animation:rise 5.5s linear infinite}
    .sparkle{opacity:0;animation:twinkle 2.8s ease-in-out infinite}
    .flake{animation:fall 9s linear infinite}
    .petal{transform-box:fill-box;transform-origin:center;animation:flutter 11s linear infinite}
    .leaf{transform-box:fill-box;transform-origin:center;animation:flutter 13s linear infinite}
    .ray{opacity:.06;animation:ray 4s ease-in-out infinite alternate}
    .bulb{animation:bulb 1.6s steps(1) infinite}
    .burst{transform-box:fill-box;transform-origin:center;opacity:0;animation:burst 2.6s ease-out infinite}
    @keyframes swim{0%{transform:translateX(-22px) scaleX(1)}45%{transform:translateX(22px) scaleX(1)}50%{transform:translateX(22px) scaleX(-1)}95%{transform:translateX(-22px) scaleX(-1)}100%{transform:translateX(-22px) scaleX(1)}}
    @keyframes bob{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}
    @keyframes wobble{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-8deg)}80%{transform:rotate(8deg)}90%{transform:rotate(-4deg)}}
    @keyframes drift{from{transform:translateX(-14px) rotate(-3deg)}to{transform:translateX(14px) rotate(3deg)}}
    @keyframes sway{from{transform:skewX(-8deg)}to{transform:skewX(8deg)}}
    @keyframes think{from{opacity:.6}to{opacity:1}}
    @keyframes blink{0%,94%,100%{opacity:0}96%{opacity:1}}
    @keyframes rise{0%{opacity:0;transform:translateY(0)}10%{opacity:1}85%{opacity:.8}100%{opacity:0;transform:translateY(-${TANK.h - SAND - 12}px)}}
    @keyframes twinkle{0%,100%{opacity:0}50%{opacity:1}}
    @keyframes fall{0%{transform:translate(0,0);opacity:0}8%{opacity:.9}50%{transform:translate(5px,${(TANK.h - SAND) / 2}px)}92%{opacity:.9}100%{transform:translate(-3px,${TANK.h - SAND + 4}px);opacity:0}}
    @keyframes flutter{0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}25%{transform:translate(8px,${(TANK.h - SAND) / 4}px) rotate(90deg)}50%{transform:translate(-6px,${(TANK.h - SAND) / 2}px) rotate(180deg)}75%{transform:translate(7px,${(3 * (TANK.h - SAND)) / 4}px) rotate(270deg)}92%{opacity:1}100%{transform:translate(0,${TANK.h - SAND + 2}px) rotate(360deg);opacity:0}}
    @keyframes ray{from{opacity:.04}to{opacity:.16}}
    @keyframes bulb{0%{opacity:1}50%{opacity:.35}}
    @keyframes burst{0%{transform:scale(.2);opacity:0}15%{opacity:1}70%{transform:scale(1.15);opacity:.9}100%{transform:scale(1.3);opacity:0}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}.blink,.bubble,.sparkle,.flake,.petal,.leaf,.burst{opacity:0}}
  `.replace(/\n\s*/g, "");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${css}</style>
<defs>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.water[0]}"/><stop offset="1" stop-color="${t.water[1]}"/></linearGradient>
<clipPath id="tank"><rect x="${TANK.x}" y="${TANK.y}" width="${TANK.w}" height="${TANK.h}" rx="10"/></clipPath>
</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${height - 1}" rx="12" fill="${t.bg}" stroke="${t.border}"/>
<g clip-path="url(#tank)">
<rect x="${TANK.x}" y="${TANK.y}" width="${TANK.w}" height="${TANK.h}" fill="url(#water)"/>
<rect x="${TANK.x}" y="${TANK.y}" width="${TANK.w}" height="6" fill="#ffffff" opacity=".18"/>
${particles(scene)}
${sand(t, scene)}
${seaweed(TANK.x + 18, 12, 0)}${seaweed(TANK.x + 32, 8, 0.8)}${scene.holiday === "christmas" ? "" : seaweed(TANK.x + TANK.w - 26, 10, 1.5)}
${pet.alive ? bubbles() : ""}
<g shape-rendering="crispEdges">${festivities(scene)}${creature(pet, palette, scene)}</g>
${pet.alive && (pet.dna?.rarity ?? (pet.shiny ? "shiny" : "common")) !== "common" ? sparkles() : ""}
</g>
<rect x="${TANK.x}" y="${TANK.y}" width="${TANK.w}" height="${TANK.h}" rx="10" fill="none" stroke="${t.border}" stroke-width="2"/>
${panel(pet, t, scene)}
${memorial(graves)}
</svg>
`;
}
