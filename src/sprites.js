// Pixel art, one character per pixel. Fish face right.
// o outline · b body · d fins/spots · l belly · w eye white · e pupil · c cheek · s shine
// Tombstone: o outline · h light stone · g stone · k dark stone

export const SPRITES = {
  egg: [
    "...oooo...",
    "..osslllo.",
    ".osslllllo",
    ".olllldllo",
    "olldllllllo",
    "ollllllldlo",
    "olllldllllo",
    "oldllllllo.",
    "olllllldllo",
    ".ollllllllo",
    "..olllllo..",
    "...ooooo...",
  ],
  fry: [
    "......ooooo.....",
    "....oobbbbboo...",
    "...obbbbbbbbbo..",
    "o..obbbbbbbwebo.",
    "oo.obbbbbbbeebbo",
    "odoobbddbbbbccbo",
    "odooblllllllllo.",
    "oo.oollllllllo..",
    "o....oolllloo...",
    ".......oooo.....",
  ],
  juvenile: [
    "........ooo.........",
    "......oodddoooo.....",
    ".....obbbbbbbbbboo..",
    "o...obbbbbbbbbbbbbo.",
    "oo.obbbbbbbbbbwebbbo",
    "odoobbbbbbbbbbeebbbo",
    "oddobbbbddbbbbccbboo",
    "oddoblllldllllllllo.",
    "oo.oolllllllllllllo.",
    "o...oolllllllllloo..",
    "......oolllllloo....",
    "........odooodo.....",
  ],
  adult: [
    "......ooo.ooo.ooo.......",
    ".....oodddodddodddoo....",
    "....obbbbbbbbbbbbbbbbo..",
    "o..obbbdbbbbbbbbbbbbbbo.",
    "oo.obbbbbbbdbbbbbbwebbbo",
    "odoobbdbbbbbbbbbbbeebbbo",
    "oddobbbbbbbbddbbbbccbboo",
    "oddobbbbbbbbbddbbbbbbbbo",
    "oddoblllllllllllllllllo.",
    "oo.oolllllllllllllllloo.",
    "o...ollllllllllllllloo..",
    ".....oolllllllllllloo.o.",
    ".......oodooooodoo...o..",
    "........odo....odo......",
    ".........o......o.......",
  ],
  tombstone: [
    "...oooooo...",
    ".oohhhhhhoo.",
    ".ohggggggko.",
    "ohggggggggko",
    "ohggggggggko",
    "ohggggggggko",
    "ohggggggggko",
    "ohggggggggko",
    "ohggggggggko",
    "ohggggggggko",
    "ohggggggggko",
    "oooooooooooo",
  ],
};

export const STONE = { o: "#2d333b", h: "#d0d7de", g: "#9aa4b2", k: "#6e7781" };

/** Width of the widest row (rows may be ragged by one pixel). */
export function spriteSize(rows) {
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length };
}

// Decorations. Each has its own palette below.
export const DECOR = {
  santa: [
    "ww........",
    "wwrr......",
    "..rrrr....",
    "..rrrrrr..",
    ".rrrrrrrr.",
    "wwwwwwwwww",
    "wwwwwwwwww",
  ],
  party: [
    "...y...",
    "...p...",
    "..ppp..",
    "..yyy..",
    ".ppppp.",
    ".yyyyy.",
    "ppppppp",
  ],
  cake: [
    "....f.....",
    "....k.....",
    ".oooooooo.",
    ".owpwwpwo.",
    ".obbbbbbo.",
    ".owwwwwwo.",
    ".obbbbbbo.",
    ".oooooooo.",
  ],
  tree: [
    ".....y.....",
    "....ggg....",
    "...ggrgg...",
    "....ggg....",
    "...ggggg...",
    "..ggbgggg..",
    "...ggggg...",
    "..gggggyg..",
    ".ggrgggggg.",
    "..ggggggg..",
    ".gggggggbg.",
    "ggggggggggg",
    ".....t.....",
    ".....t.....",
  ],
  starfish: [
    "...s...",
    "...s...",
    "sssssss",
    ".sssss.",
    "..s.s..",
    ".s...s.",
  ],
  shell: [
    "..ppp..",
    ".ppqpp.",
    "ppqpqpp",
    "pqpqpqp",
    ".ppppp.",
  ],
  flower: [
    ".p.p.",
    "ppypp",
    ".ppp.",
    "..g..",
  ],
};

export const DECOR_COLORS = {
  santa: { r: "#e5383b", w: "#f8f9fa" },
  party: { p: "#ff5d8f", y: "#ffd23f" },
  cake: { o: "#5c3a21", w: "#fff4f8", p: "#ff5d8f", b: "#c47b48", k: "#4ea8de", f: "#ffd23f" },
  tree: { g: "#2b9348", y: "#ffd23f", r: "#e5383b", b: "#4ea8de", t: "#7f5539" },
  starfish: { s: "#ff8c69" },
  shell: { p: "#ffd1dc", q: "#f4a3b5" },
  flower: { p: "#ff8fab", y: "#ffd23f", g: "#3fb950" },
};
