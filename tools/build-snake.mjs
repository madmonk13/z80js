#!/usr/bin/env node
// Build the built-in Snake ROM set (src/snake/snake.zip) for the Pac-Man board
// from src/snake/snake.asm: draw its tiles, colour PROMs, waveforms and its
// attract and board screens, assemble with z80asm (brew install z80asm), and
// write the chips (snake.6e-6j, 5e, 5f, 7f, 4a, 1m) into a zip.
//
//   node tools/build-snake.mjs

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FONT } from './snake-font.mjs';
import { decodeTiles, run } from '../src/emu/video.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'snake');

// ---------------------------------------------------------------- tiles
// Pens 1-3; the colour code picks what they show (see the LUT below).
const TOP = ['........', '........', '........', '########', '........', '........', '########', '........'];
const TL = ['........', '........', '........', '.....###', '....#...', '...#....', '...#..##', '...#..#.'];
const flipX = (t) => t.map((r) => [...r].reverse().join(''));
const flipY = (t) => [...t].reverse();
const LEFT = Array(8).fill('...#..#.');
const TILES = {
  0x02: ['.111111.', '12222221', '12332221', '12322221', '12222221', '12222221', '11222211', '.111111.'],   // body
  0x03: ['.111111.', '11111111', '12211221', '12311231', '11111111', '11111111', '11111111', '.111111.'],   // head: eyes
  0x04: ['....33..', '...3....', '.11.11..', '1221111.', '1211111.', '1111111.', '.11111..', '..1.1...'],   // apple
  0x10: TOP, 0x11: flipY(TOP), 0x12: LEFT, 0x13: flipX(LEFT),                                         // the maze wall
  0x14: TL, 0x15: flipX(TL), 0x16: flipY(TL), 0x17: flipX(flipY(TL)),
};
for (const k of [0x10, 0x11, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17]) TILES[k] = TILES[k].map((r) => r.replace(/#/g, '1'));
for (const [ch, rows] of Object.entries(FONT)) TILES[ch.charCodeAt(0)] = rows.map((r) => r.replace(/#/g, '3'));

// The board's packing: 16 bytes a tile, two planes at bits 0 and 4 of each byte, the right
// half of the tile in the first 8 bytes. Encoded to match the decoder, then checked with it.
const LAYOUT = { count: 256, width: 8, height: 8, planes: [0, 4], xs: [64, 65, 66, 67, 0, 1, 2, 3], ys: run(0, 8, 8), size: 128 };
const tiles = new Uint8Array(0x1000);
const pens = new Uint8Array(256 * 64);
// The monitor is turned on its side (the picture rotated a quarter turn clockwise), so each
// tile is stored turned the other way: its native pixel x, y is the drawing's row x, column 7 - y.
for (const [code, rows] of Object.entries(TILES)) {
  const at = (r, c) => (rows[r][c] === '.' || rows[r][c] === ' ' ? 0 : +rows[r][c]);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) pens[+code * 64 + y * 8 + x] = at(x, 7 - y);
}
for (let t = 0; t < 256; t++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
  const pen = pens[t * 64 + y * 8 + x];
  LAYOUT.planes.forEach((p, i) => {
    if (!((pen >> (LAYOUT.planes.length - 1 - i)) & 1)) return;
    const bit = t * LAYOUT.size + p + LAYOUT.ys[y] + LAYOUT.xs[x];
    tiles[bit >> 3] |= 0x80 >> (bit & 7);
  });
}
const check = decodeTiles(tiles, LAYOUT);
if (!check.every((v, i) => v === pens[i])) throw new Error('the tile encoding doesn\'t round-trip through the decoder');

// ---------------------------------------------------------------- colours
// The palette PROM: 3 bits red, 3 green, 2 blue (resistor weighted).
const PALETTE = [
  0x00,         // 0 black
  0xC9,         // 1 maze blue
  0x10,         // 2 dark green
  0x31,         // 3 green
  0x7A,         // 4 light green
  0xFF,         // 5 white
  0x07,         // 6 red
  0x3F,         // 7 yellow
  0xEF,         // 8 pink
  0xF8,         // 9 cyan
  0x6F,         // 10 orange
  0x16,         // 11 brown
];
const palette = new Uint8Array(32); palette.set(PALETTE);
// The LUT: 4 palette entries (pens 0-3) for each colour code.
const CODES = {
  1: [0, 1, 1, 1],          // the maze
  2: [0, 2, 3, 4],          // body: outline, fill, shine
  3: [0, 3, 5, 0],          // head: green, white eyes, black pupils
  4: [0, 6, 5, 3],          // apple: red, a shine, a green leaf
  5: [0, 0, 0, 5],          // text: white
  6: [0, 0, 0, 7],          //       yellow
  7: [0, 0, 0, 6],          //       red
  8: [0, 0, 0, 9],          //       cyan
  9: [0, 0, 0, 8],          //       pink
  10: [0, 0, 0, 10],        //       orange
};
const lut = new Uint8Array(256);
for (const [code, e] of Object.entries(CODES)) lut.set(e, +code * 4);

// ---------------------------------------------------------------- waveforms
// 8 of 32 4-bit samples: 0 sine, 1 square, 2 triangle, 3 saw, 4 rough noise.
const wave = new Uint8Array(256);
let seed = 0x5A;
for (let i = 0; i < 32; i++) {
  wave[i] = Math.round(7.5 + 7.5 * Math.sin((i / 32) * 2 * Math.PI));
  wave[32 + i] = i < 16 ? 15 : 0;
  wave[64 + i] = i < 16 ? i : 31 - i;
  wave[96 + i] = i >> 1;
  seed = (seed * 109 + 89) & 0xFF;
  wave[128 + i] = seed >> 4;
}
for (let i = 160; i < 256; i++) wave[i] = wave[i % 32];

// ---------------------------------------------------------------- screens
// Video RAM order (the screen is 28 across, 36 down on the vertical monitor):
// rows 0-1 at 43C0, 34-35 at 4000, the playfield column by column from 4040.
const addr = (x, y) => (y < 2 ? 0x3C0 + y * 32 + 29 - x : y >= 34 ? (y - 34) * 32 + 29 - x : 0x40 + (27 - x) * 32 + (y - 2));
function screen() {
  const v = new Uint8Array(0x800);
  const set = (x, y, tile, colour) => { v[addr(x, y)] = tile; v[0x400 + addr(x, y)] = colour; };
  const put = (x, y, s, colour) => { for (let i = 0; i < s.length; i++) set(x + i, y, s.charCodeAt(i) === 32 ? 0 : s.charCodeAt(i), colour); };
  put(3, 0, '1UP', 5);
  put(9, 0, 'HIGH SCORE', 5);
  put(2, 35, 'CREDIT', 5);
  return { v, set, put };
}
const board = screen();
for (let x = 1; x < 27; x++) { board.set(x, 3, 0x10, 1); board.set(x, 33, 0x11, 1); }
for (let y = 4; y < 33; y++) { board.set(0, y, 0x12, 1); board.set(27, y, 0x13, 1); }
board.set(0, 3, 0x14, 1); board.set(27, 3, 0x15, 1); board.set(0, 33, 0x16, 1); board.set(27, 33, 0x17, 1);

const attract = screen();
const LOGO = [
  '#### #  #  ##  #  # ####',
  '#    ## # #  # # #  #   ',
  '#### # ## #### ##   ### ',
  '   # #  # #  # # #  #   ',
  '#### #  # #  # #  # ####',
];
LOGO.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '#') attract.set(2 + x, 7 + y, 0x02, 2); });
attract.set(9, 15, 0x04, 4);
attract.put(11, 15, '10 PTS', 5);
attract.put(7, 18, 'EAT THE APPLES', 9);
attract.put(7, 20, 'MIND THE MAZE', 8);
attract.put(7, 31, '1 COIN 1 PLAY', 9);

fs.writeFileSync(path.join(dir, 'attract.vram'), attract.v);
fs.writeFileSync(path.join(dir, 'board.vram'), board.v);

// ---------------------------------------------------------------- assemble
try {
  execFileSync('z80asm', ['-o', 'snake.bin', 'snake.asm'], { cwd: dir, stdio: 'inherit' });
} finally {
  for (const f of ['attract.vram', 'board.vram']) fs.rmSync(path.join(dir, f), { force: true });
}
const code = fs.readFileSync(path.join(dir, 'snake.bin'));
fs.rmSync(path.join(dir, 'snake.bin'));
if (code.length > 0x4000) throw new Error(`the program is ${code.length} bytes: too big for 16K`);
const main = new Uint8Array(0x4000).fill(0xFF);
main.set(code);

// ---------------------------------------------------------------- the set
const chips = {
  'snake.6e': main.subarray(0x0000, 0x1000), 'snake.6f': main.subarray(0x1000, 0x2000),
  'snake.6h': main.subarray(0x2000, 0x3000), 'snake.6j': main.subarray(0x3000, 0x4000),
  'snake.5e': tiles, 'snake.5f': new Uint8Array(0x1000),
  'snake.7f': palette, 'snake.4a': lut, 'snake.1m': wave,
};
// A zip with the files stored (no compression).
const parts = [], central = [];
let offset = 0;
for (const [name, data] of Object.entries(chips)) {
  const n = Buffer.from(name), crc = zlib.crc32(data) >>> 0;
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034B50, 0); local.writeUInt16LE(10, 4);
  local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(n.length, 26);
  parts.push(local, n, Buffer.from(data));
  const c = Buffer.alloc(46); c.writeUInt32LE(0x02014B50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(10, 6);
  c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(offset, 42);
  central.push(c, n);
  offset += 30 + n.length + data.length;
}
const cd = Buffer.concat(central);
const end = Buffer.alloc(22); end.writeUInt32LE(0x06054B50, 0); end.writeUInt16LE(Object.keys(chips).length, 8); end.writeUInt16LE(Object.keys(chips).length, 10);
end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
fs.writeFileSync(path.join(dir, 'snake.zip'), Buffer.concat([...parts, cd, end]));
console.log(`wrote src/snake/snake.zip (program ${code.length} bytes)`);
