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
