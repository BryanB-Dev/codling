/** Body colours per language (GitHub linguist colours, nudged when too dark). */
export const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572a5",
  Rust: "#dea584",
  Go: "#00add8",
  Java: "#b07219",
  Kotlin: "#a97bff",
  Swift: "#f05138",
  C: "#8a8f98",
  "C++": "#f34b7d",
  "C#": "#178600",
  PHP: "#4f5d95",
  Ruby: "#cc342d",
  Dart: "#00b4ab",
  HTML: "#e34c26",
  CSS: "#663399",
  SCSS: "#c6538c",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Shell: "#89e051",
  Lua: "#4a6cd4",
  Elixir: "#6e4a7e",
  Haskell: "#5e5086",
  Zig: "#ec915c",
  Scala: "#c22d40",
  Julia: "#a270ba",
  R: "#198ce7",
  Nix: "#7e7eff",
  OCaml: "#ef7a08",
  Jupyter: "#da5b0b",
  "Jupyter Notebook": "#da5b0b",
};

export const DEFAULT_COLOR = "#ff9f43";
export const SHINY_COLOR = "#ffd23f";

function parse(hex) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

function toHex(rgb) {
  return "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
}

export function mix(a, b, t) {
  const x = parse(a);
  const y = parse(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

function luminance(hex) {
  const [r, g, b] = parse(hex).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function isHexColor(value) {
  return typeof value === "string" && /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
}

/** Builds the sprite colours from one base colour. */
export function fishPalette(base, accent = "#ff8fab") {
  let body = base.startsWith("#") ? base : "#" + base;
  if (luminance(body) < 0.3) body = mix(body, "#ffffff", 0.3);
  return {
    o: mix(body, "#000000", 0.7), // outline
    b: body, // body
    d: mix(body, "#000000", 0.25), // fins & spots
    g: mix(body, "#000000", 0.12), // shaded back
    l: mix(body, "#ffffff", 0.6), // belly
    a: accent, // two-tone belly
    s: mix(body, "#ffffff", 0.85), // shine
    w: "#ffffff", // eye white
    e: "#1b1f24", // pupil
    c: "#ff8fa3", // cheek
  };
}

/** Pale body, pink cheeks, red eyes. */
export function albinoPalette() {
  return { ...fishPalette("#f3eee9"), o: "#9c8f86", d: "#e3d8cf", g: "#ebe3dc", l: "#ffffff", a: "#ffffff", e: "#e5383b", c: "#ffb3c1" };
}

/** Colours that change along the fish, one hue per column. */
export function rainbowPalette(width) {
  const hue = (x) => Math.round((x / Math.max(1, width - 1)) * 300);
  const hsl = (l, sat = 85) => (x) => `hsl(${hue(x)} ${sat}% ${l}%)`;
  return {
    ...fishPalette("#ff6b6b"),
    o: "#2d2a3e", b: hsl(62), d: hsl(48), g: hsl(55), l: hsl(84), a: hsl(84), s: hsl(92),
  };
}

export function colorFor(language, override) {
  if (override && isHexColor(override)) return override.startsWith("#") ? override : "#" + override;
  return LANGUAGE_COLORS[language] ?? DEFAULT_COLOR;
}
