import { SPRITES, STONE, spriteSize } from "./sprites.js";
import { fishPalette, SHINY_COLOR } from "./palette.js";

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

const FOOD = "#ff9f43";

const MOOD_TEXT = {
  egg: (p) => {
    const left = p.nextStage.xp - p.xp;
    return `Hatches in ${left} contribution${left === 1 ? "" : "s"}`;
  },
  happy: () => "Happy and well fed",
  thriving: (p) => `Thriving! ${p.recent} contributions this week`,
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
export function pixels(rows, palette, { skip = "" } = {}) {
  let out = "";
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let run = 1;
      while (row[x + run] === ch) run++;
      if (ch !== "." && !skip.includes(ch) && palette[ch]) {
        out += `<rect x="${x * PX}" y="${y * PX}" width="${run * PX}" height="${PX}" fill="${palette[ch]}"/>`;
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

export function fish(pet, palette) {
  const rows = SPRITES[pet.stage];
  const dead = !pet.alive;
  let svg = pixels(rows, palette, { skip: "we" });
  const eye = bounds(rows, "we");
  if (dead) {
    // X eyes.
    svg += `<rect x="${eye.x}" y="${eye.y}" width="${eye.w}" height="${eye.h}" fill="${palette.b}"/>`;
    svg += `<path d="M${eye.x} ${eye.y}L${eye.x + eye.w} ${eye.y + eye.h}M${eye.x + eye.w} ${eye.y}L${eye.x} ${eye.y + eye.h}" stroke="${palette.e}" stroke-width="2"/>`;
  } else {
    svg += pixels(rows.map((r) => r.replace(/[^we]/g, ".")), palette);
    svg += `<rect class="blink" x="${eye.x}" y="${eye.y}" width="${eye.w}" height="${eye.h}" fill="${palette.b}"/>`;
  }
  return svg;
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

function sand(t) {
  const top = TANK.y + TANK.h - SAND;
  const pebbles = [[22, 8], [58, 14], [96, 6], [140, 12], [166, 7]]
    .map(([x, y]) => `<rect x="${TANK.x + x}" y="${top + y}" width="${PX * 2}" height="${PX}" fill="${t.sandDark}"/>`)
    .join("");
  return `<rect x="${TANK.x}" y="${top}" width="${TANK.w}" height="${SAND}" fill="${t.sand}"/>${pebbles}`;
}

function creature(pet, palette) {
  const cx = TANK.x + TANK.w / 2;
  const floor = TANK.y + TANK.h - SAND;

  if (pet.mood === "grave") {
    const rows = SPRITES.tombstone;
    const { w, h } = spriteSize(rows);
    const x = cx - (w * PX) / 2;
    const y = floor - h * PX + 6;
    return `<g transform="translate(${x} ${y})">${pixels(rows, STONE)}<text x="${(w * PX) / 2}" y="${h * PX * 0.5}" text-anchor="middle" class="rip">RIP</text></g>`;
  }

  const rows = SPRITES[pet.stage];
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
  return `<g transform="translate(${x} ${y})"><g class="swim ${pace}"><g class="bob ${pace}">${fish(pet, palette)}</g></g>${extra}</g>`;
}

function sparkles() {
  return [[30, 30, 0], [160, 50, 0.7], [140, 120, 1.4], [44, 110, 2.1]]
    .map(([x, y, d]) =>
      `<path class="sparkle" style="animation-delay:${d}s" d="M${TANK.x + x} ${TANK.y + y - 5}v10M${TANK.x + x - 5} ${TANK.y + y}h10" stroke="#fff6c2" stroke-width="2"/>`,
    )
    .join("");
}

function panel(pet, t) {
  const x = TANK.x + TANK.w + 20;
  const barW = W - x - 20;
  let s = "";

  const shiny = pet.shiny ? `<tspan class="tag" dx="8">✦ SHINY</tspan>` : "";
  s += `<text x="${x}" y="44" class="name">${esc(pet.name)}${shiny}</text>`;

  const age = `${pet.ageDays} day${pet.ageDays === 1 ? "" : "s"} old`;
  const sub = pet.mood === "grave" || pet.mood === "dead"
    ? `Gen ${pet.generation} · ${pet.stageLabel} · lived ${Math.max(0, pet.ageDays - pet.daysDead)} days`
    : `Gen ${pet.generation} · ${pet.stageLabel} · ${age}`;
  s += `<text x="${x}" y="64" class="muted">${esc(sub)}</text>`;

  // Fullness pips.
  s += `<text x="${x}" y="94" class="label">FULLNESS</text>`;
  for (let i = 0; i < 5; i++) {
    const filled = pet.stage !== "egg" && i < pet.fullness;
    s += `<rect x="${x + i * 18}" y="102" width="12" height="12" rx="2" fill="${filled ? FOOD : t.track}"/>`;
  }
  if (pet.stage === "egg") s += `<text x="${x + 96}" y="112" class="muted">eggs don't eat</text>`;

  // Growth bar.
  const label = pet.nextStage ? `${pet.xp} / ${pet.nextStage.xp} XP` : `${pet.xp} XP · fully grown`;
  s += `<text x="${x}" y="134" class="label">GROWTH</text>`;
  s += `<text x="${x + barW}" y="134" class="label" text-anchor="end">${esc(label)}</text>`;
  s += `<rect x="${x}" y="141" width="${barW}" height="8" rx="4" fill="${t.track}"/>`;
  const pw = Math.max(0, Math.min(1, pet.progress)) * barW;
  if (pw > 0) s += `<rect x="${x}" y="141" width="${pw.toFixed(1)}" height="8" rx="4" fill="#3fb950"/>`;

  s += `<text x="${x}" y="172" class="mood">${esc(MOOD_TEXT[pet.mood](pet))}</text>`;
  return s;
}

/**
 * @param {object} pet    result of simulate()
 * @param {object} opts
 * @param {"light"|"dark"} [opts.theme]
 * @param {string} [opts.color]  base body colour
 */
export function renderSVG(pet, { theme = "light", color = "#ff9f43" } = {}) {
  const t = THEMES[theme] ?? THEMES.light;
  const palette = fishPalette(pet.shiny ? SHINY_COLOR : color);
  const title = `${pet.name}, ${pet.user}'s codling`;

  const css = `
    text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${t.text}}
    .name{font-size:20px;font-weight:700}
    .tag{font-size:11px;font-weight:700;fill:#d4a72c}
    .muted{font-size:12px;fill:${t.muted}}
    .label{font-size:10px;font-weight:700;letter-spacing:.08em;fill:${t.muted}}
    .mood{font-size:12px}
    .rip{font-size:11px;font-weight:700;fill:#2d333b}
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
    @keyframes swim{0%{transform:translateX(-22px) scaleX(1)}45%{transform:translateX(22px) scaleX(1)}50%{transform:translateX(22px) scaleX(-1)}95%{transform:translateX(-22px) scaleX(-1)}100%{transform:translateX(-22px) scaleX(1)}}
    @keyframes bob{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}
    @keyframes wobble{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-8deg)}80%{transform:rotate(8deg)}90%{transform:rotate(-4deg)}}
    @keyframes drift{from{transform:translateX(-14px) rotate(-3deg)}to{transform:translateX(14px) rotate(3deg)}}
    @keyframes sway{from{transform:skewX(-8deg)}to{transform:skewX(8deg)}}
    @keyframes think{from{opacity:.6}to{opacity:1}}
    @keyframes blink{0%,94%,100%{opacity:0}96%{opacity:1}}
    @keyframes rise{0%{opacity:0;transform:translateY(0)}10%{opacity:1}85%{opacity:.8}100%{opacity:0;transform:translateY(-${TANK.h - SAND - 12}px)}}
    @keyframes twinkle{0%,100%{opacity:0}50%{opacity:1}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}.blink,.bubble,.sparkle{opacity:0}}
  `.replace(/\n\s*/g, "");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${css}</style>
<defs>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.water[0]}"/><stop offset="1" stop-color="${t.water[1]}"/></linearGradient>
<clipPath id="tank"><rect x="${TANK.x}" y="${TANK.y}" width="${TANK.w}" height="${TANK.h}" rx="10"/></clipPath>
</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.bg}" stroke="${t.border}"/>
<g clip-path="url(#tank)">
<rect x="${TANK.x}" y="${TANK.y}" width="${TANK.w}" height="${TANK.h}" fill="url(#water)"/>
<rect x="${TANK.x}" y="${TANK.y}" width="${TANK.w}" height="6" fill="#ffffff" opacity=".18"/>
${sand(t)}
${seaweed(TANK.x + 18, 12, 0)}${seaweed(TANK.x + 32, 8, 0.8)}${seaweed(TANK.x + TANK.w - 26, 10, 1.5)}
${pet.alive ? bubbles() : ""}
<g shape-rendering="crispEdges">${creature(pet, palette)}</g>
${pet.shiny && pet.alive ? sparkles() : ""}
</g>
<rect x="${TANK.x}" y="${TANK.y}" width="${TANK.w}" height="${TANK.h}" rx="10" fill="none" stroke="${t.border}" stroke-width="2"/>
${panel(pet, t)}
</svg>
`;
}
