// Renders the README artwork: the hero banner and the species line-up.
// Usage: node scripts/banner.js
import { mkdirSync, writeFileSync } from "node:fs";
import { SPRITES, STONE, spriteSize } from "../src/sprites.js";
import { PX, pixels, fish, paletteFor } from "../src/render.js";
import { dnaFor, spriteFor, traitList } from "../src/dna.js";
import { fishPalette, LANGUAGE_COLORS } from "../src/palette.js";

const FONT = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

function swimKeyframes(name, range) {
  return `@keyframes ${name}{0%{transform:translateX(-${range}px) scaleX(1)}45%{transform:translateX(${range}px) scaleX(1)}50%{transform:translateX(${range}px) scaleX(-1)}95%{transform:translateX(-${range}px) scaleX(-1)}100%{transform:translateX(-${range}px) scaleX(1)}}`;
}

function seaweed(x, floor, height, delay) {
  let rects = "";
  for (let i = 0; i < height; i++) {
    const dx = i % 4 === 1 ? PX : i % 4 === 3 ? -PX : 0;
    rects += `<rect x="${dx}" y="${-(i + 1) * PX}" width="${PX}" height="${PX}" fill="${i % 2 ? "#2ea44f" : "#3fb950"}"/>`;
  }
  return `<g transform="translate(${x} ${floor + 4})"><g class="weed" style="animation-delay:${delay}s">${rects}</g></g>`;
}

function swimmer(stage, color, x, y, swimClass, delay) {
  const rows = SPRITES[stage];
  const { w, h } = spriteSize(rows);
  const body = fish({ stage, alive: true }, fishPalette(color));
  return `<g transform="translate(${x - (w * PX) / 2} ${y - (h * PX) / 2})"><g class="${swimClass}" style="animation-delay:${delay}s"><g class="bob" style="animation-delay:${delay}s">${body}</g></g></g>`;
}

/** `top` adds water above the scene (used for the 2:1 social preview). */
function banner(top = 0) {
  const W = 880;
  const H = 300;
  const rx = top ? 0 : 16;
  const ty = 70 - top / 2;
  const floor = H - 34;
  let bubbles = "";
  [[120, 4, 0], [260, 3, 1.2], [430, 5, 2.6], [610, 3, 0.6], [700, 4, 3.4], [820, 3, 1.9], [520, 4, 4.2]].forEach(([x, r, d]) => {
    bubbles += `<circle class="bubble" cx="${x}" cy="${floor}" r="${r}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.5" style="animation-delay:${d}s"/>`;
  });
  const pebbles = [[40, 10], [150, 18], [300, 8], [470, 16], [640, 10], [760, 20], [850, 9]]
    .map(([x, y]) => `<rect x="${x}" y="${floor + y}" width="10" height="5" fill="#d9b46f"/>`).join("");

  const egg = SPRITES.egg;
  const eggSize = spriteSize(egg);
  const tomb = SPRITES.tombstone;
  const tombSize = spriteSize(tomb);

  const css = `
    .swimA,.swimB,.swimC,.bob,.wobble,.weed{transform-box:fill-box;transform-origin:center}
    .swimA{animation:swimA 11s ease-in-out infinite}
    .swimB{animation:swimB 8s ease-in-out infinite}
    .swimC{animation:swimC 14s ease-in-out infinite}
    .bob{animation:bob 2.4s ease-in-out infinite}
    .wobble{transform-origin:bottom center;animation:wobble 2.2s ease-in-out infinite}
    .weed{transform-origin:bottom center;animation:sway 3s ease-in-out infinite alternate}
    .bubble{opacity:0;animation:rise 6s linear infinite}
    .blink{opacity:0;animation:blink 5s infinite}
    ${swimKeyframes("swimA", 60)}${swimKeyframes("swimB", 45)}${swimKeyframes("swimC", 70)}
    @keyframes bob{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}
    @keyframes wobble{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-8deg)}80%{transform:rotate(8deg)}90%{transform:rotate(-4deg)}}
    @keyframes sway{from{transform:skewX(-8deg)}to{transform:skewX(8deg)}}
    @keyframes rise{0%{opacity:0;transform:translateY(0)}10%{opacity:1}85%{opacity:.8}100%{opacity:0;transform:translateY(-${floor - 20}px)}}
    @keyframes blink{0%,94%,100%{opacity:0}96%{opacity:1}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}.blink,.bubble{opacity:0}}
  `.replace(/\n\s*/g, "");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H + top}" viewBox="0 ${-top} ${W} ${H + top}" role="img" aria-label="codling: a pixel fish that lives in your GitHub profile and eats your commits">
<title>codling</title>
<style>${css}</style>
<defs>
<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdcff"/><stop offset="1" stop-color="#2f86c9"/></linearGradient>
<clipPath id="c"><rect y="${-top}" width="${W}" height="${H + top}" rx="${rx}"/></clipPath>
</defs>
<g clip-path="url(#c)">
<rect y="${-top}" width="${W}" height="${H + top}" fill="url(#w)"/>
<rect y="${-top}" width="${W}" height="8" fill="#fff" opacity=".2"/>
<text x="${W / 2}" y="${ty}" text-anchor="middle" font-family="${FONT}" font-size="52" font-weight="800" fill="#0b2944" opacity=".25" dx="4" dy="4">codling</text>
<text x="${W / 2}" y="${ty}" text-anchor="middle" font-family="${FONT}" font-size="52" font-weight="800" fill="#ffffff">codling</text>
<text x="${W / 2}" y="${ty + 32}" text-anchor="middle" font-family="${FONT}" font-size="17" fill="#ffffff" opacity=".95">a pixel fish that lives in your GitHub profile and eats your commits</text>
<rect y="${floor}" width="${W}" height="${H - floor}" fill="#f2d49b"/>${pebbles}
${seaweed(30, floor, 14, 0)}${seaweed(48, floor, 9, 0.7)}${seaweed(372, floor, 7, 1.3)}${seaweed(828, floor, 13, 0.4)}${seaweed(846, floor, 8, 1.1)}
${bubbles}
<g shape-rendering="crispEdges">
<g transform="translate(${130 - (eggSize.w * PX) / 2} ${floor - eggSize.h * PX + 8})"><g class="wobble">${pixels(egg, fishPalette(LANGUAGE_COLORS.Python))}</g></g>
<g transform="translate(${760 - (tombSize.w * PX) / 2} ${floor - tombSize.h * PX + 6})">${pixels(tomb, STONE)}<text x="${(tombSize.w * PX) / 2}" y="${tombSize.h * PX * 0.5}" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="700" fill="#2d333b">RIP</text></g>
${swimmer("fry", LANGUAGE_COLORS.TypeScript, 270, 200, "swimB", 0)}
${swimmer("juvenile", LANGUAGE_COLORS.Rust, 640, 150, "swimA", -3)}
${swimmer("adult", LANGUAGE_COLORS.Go, 450, 200, "swimC", -6)}
</g>
</g>
</svg>
`;
}

function species() {
  const langs = ["JavaScript", "TypeScript", "Python", "Rust", "Go", "Java", "PHP", "Kotlin", "Swift", "C++", "Ruby", "Vue"];
  const cols = 6;
  const cellW = 140;
  const cellH = 104;
  const W = cols * cellW;
  const H = Math.ceil(langs.length / cols) * cellH;
  const rows = SPRITES.juvenile;
  const { w, h } = spriteSize(rows);
  let cells = "";
  langs.forEach((lang, i) => {
    const cx = (i % cols) * cellW + cellW / 2;
    const cy = Math.floor(i / cols) * cellH + 42;
    const body = fish({ stage: "juvenile", alive: true }, fishPalette(LANGUAGE_COLORS[lang]));
    cells += `<g transform="translate(${cx - (w * PX) / 2} ${cy - (h * PX) / 2})"><g class="bob" style="animation-delay:-${(i * 0.37).toFixed(2)}s">${body}</g></g>`;
    cells += `<text x="${cx}" y="${cy + 52}" text-anchor="middle">${lang}</text>`;
  });
  const css = `
    text{font-family:${FONT};font-size:13px;font-weight:700;fill:#59636e}
    @media (prefers-color-scheme:dark){text{fill:#9198a1}}
    .bob{transform-box:fill-box;transform-origin:center;animation:bob 2.4s ease-in-out infinite}
    .blink{opacity:0;animation:blink 5s infinite}
    @keyframes bob{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}
    @keyframes blink{0%,94%,100%{opacity:0}96%{opacity:1}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}.blink{opacity:0}}
  `.replace(/\n\s*/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Codlings coloured after JavaScript, TypeScript, Python, Rust, Go, Java, PHP, Kotlin, Swift, C++, Ruby and Vue">
<title>One codling per language</title>
<style>${css}</style>
<g shape-rendering="crispEdges">${cells}</g>
</svg>
`;
}

function lifecycle() {
  const W = 880;
  const H = 170;
  const stages = [
    ["egg", "Egg", "day 1"],
    ["fry", "Fry", "3 contributions"],
    ["juvenile", "Juvenile", "60 contributions"],
    ["adult", "Adult", "300 contributions"],
  ];
  const palette = fishPalette(LANGUAGE_COLORS.TypeScript);
  const cell = W / stages.length;
  const base = 100;
  let out = "";
  stages.forEach(([stage, label, hint], i) => {
    const rows = SPRITES[stage];
    const { w, h } = spriteSize(rows);
    const cx = cell * i + cell / 2;
    const art = stage === "egg" ? `<g class="wobble">${pixels(rows, palette)}</g>` : `<g class="bob" style="animation-delay:-${i * 0.6}s">${fish({ stage, alive: true }, palette)}</g>`;
    out += `<g transform="translate(${cx - (w * PX) / 2} ${base - h * PX})">${art}</g>`;
    out += `<text x="${cx}" y="${base + 30}" text-anchor="middle" class="t">${label}</text>`;
    out += `<text x="${cx}" y="${base + 50}" text-anchor="middle" class="h">${hint}</text>`;
    if (i < stages.length - 1) out += `<text x="${cell * (i + 1)}" y="${base - 30}" text-anchor="middle" class="a">→</text>`;
  });
  const css = `
    text{font-family:${FONT}}
    .t{font-size:16px;font-weight:800;fill:#1f2328}.h{font-size:12px;fill:#59636e}.a{font-size:28px;fill:#8c959f}
    @media (prefers-color-scheme:dark){.t{fill:#e6edf3}.h{fill:#9198a1}.a{fill:#6e7681}}
    .bob,.wobble{transform-box:fill-box;transform-origin:center}
    .bob{animation:bob 2.4s ease-in-out infinite}
    .wobble{transform-origin:bottom center;animation:wobble 2.2s ease-in-out infinite}
    .blink{opacity:0;animation:blink 5s infinite}
    @keyframes bob{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}
    @keyframes wobble{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-8deg)}80%{transform:rotate(8deg)}90%{transform:rotate(-4deg)}}
    @keyframes blink{0%,94%,100%{opacity:0}96%{opacity:1}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}.blink{opacity:0}}
  `.replace(/\n\s*/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Egg on day 1, fry at 3 contributions, juvenile at 60, adult at 300">
<title>How a codling grows</title>
<style>${css}</style>
<g shape-rendering="crispEdges">${out}</g>
</svg>
`;
}

function dnaGallery() {
  const langs = ["TypeScript", "Rust", "Python", "JavaScript", "Go", "Kotlin", "Swift", "PHP", "C++", "Ruby", "Vue", "Java"];
  const cols = 4;
  const cellW = 220;
  const cellH = 128;
  const W = cols * cellW;
  const H = Math.ceil(langs.length / cols) * cellH;
  let cells = "";
  langs.forEach((lang, i) => {
    const dna = dnaFor(`codling-${i * 7 + 3}`, "2026-12-01");
    if (i === 5) dna.rarity = "albino";
    else if (i === 10) dna.rarity = "rainbow";
    else if (dna.rarity !== "common") dna.rarity = "common";
    const stage = i % 3 === 0 ? "adult" : "juvenile";
    const pet = { stage, alive: true, dna };
    const rows = spriteFor(stage, dna);
    const { w, h } = spriteSize(rows);
    const cx = (i % cols) * cellW + cellW / 2;
    const cy = Math.floor(i / cols) * cellH + 46;
    const body = fish(pet, paletteFor(pet, LANGUAGE_COLORS[lang]));
    cells += `<g transform="translate(${cx - (w * PX) / 2} ${cy - (h * PX) / 2})"><g class="bob" style="animation-delay:-${(i * 0.37).toFixed(2)}s">${body}</g></g>`;
    // Two short lines: pattern and fins, then eyes and mouth.
    const parts = dna.rarity === "common" ? traitList(dna) : [`✦ ${dna.rarity.toUpperCase()}`];
    const lines = parts.length > 2 ? [parts.slice(0, 2).join(" · "), parts.slice(2).join(" · ")] : [parts.join(" · ") || "classic look"];
    lines.forEach((line, k) => {
      cells += `<text x="${cx}" y="${cy + 52 + k * 14}" text-anchor="middle" class="${dna.rarity}">${line}</text>`;
    });
  });
  const css = `
    text{font-family:${FONT};font-size:11px;font-weight:700;fill:#59636e}
    .albino{fill:#e5383b}.rainbow{fill:#a371f7}
    @media (prefers-color-scheme:dark){text{fill:#9198a1}}
    .bob{transform-box:fill-box;transform-origin:center;animation:bob 2.4s ease-in-out infinite}
    .blink{opacity:0;animation:blink 5s infinite}
    @keyframes bob{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}
    @keyframes blink{0%,94%,100%{opacity:0}96%{opacity:1}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}.blink{opacity:0}}
  `.replace(/\n\s*/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Twelve codlings, each with its own pattern, fins, eyes and mouth, including an albino and a rainbow one">
<title>Every codling is unique</title>
<style>${css}</style>
<g shape-rendering="crispEdges">${cells}</g>
</svg>
`;
}

mkdirSync("scripts/out", { recursive: true });
writeFileSync("examples/banner.svg", banner());
writeFileSync("examples/species.svg", species());
writeFileSync("examples/lifecycle.svg", lifecycle());
writeFileSync("examples/dna.svg", dnaGallery());
writeFileSync("scripts/out/social.svg", banner(140));
console.log("examples/banner.svg, examples/species.svg, examples/lifecycle.svg");
