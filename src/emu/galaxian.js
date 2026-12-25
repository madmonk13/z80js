// Namco Galaxian (1979) board: one Z80, a 32x32 tile layer whose columns each
// scroll and take their own color, 8 sprites built from the same graphics,
// 8 bullets drawn by hardware, the star generator and an analog sound board.
// 3.072 MHz, 264 lines of 192 cycles, 60.606 Hz; the picture is 256x224 on a
// vertical monitor.

import { Z80 } from './z80.js';
import { GalaxianSound } from './galaxian-sound.js';
import { AY8910 } from './ay8910.js';
import { SoundMix } from './mixer.js';
import { decodeTiles, promPalette, rgba, rotate90, rotate270, run } from './video.js';
import { defaultSwitches } from './pacman.js';
import { capture, apply } from './state.js';

export const NATIVE_W = 256, NATIVE_H = 224;
export const TOP = 16;                              // first visible line of the 256-line raster
const LINES = 264, LINE_CYCLES = 192, VBLANK_LINE = 240;
const SHELL = rgba(0xEF, 0xEF, 0xEF), MISSILE = rgba(0xEF, 0xEF, 0x00);

// The star generator: a 17-bit shift register clocked once per pixel over a
// 512-wide, 256-line field. A star shows where the register's low byte is all
// ones (and its top bit clear), in the color given by the next six bits.
// Computed once; each frame the field is offset by a scroll counter.
function generateStars() {
  const stars = [];
  let gen = 0;
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 512; x++) {
      const bit = ((~gen >> 16) & 1) ^ ((gen >> 4) & 1);
      gen = ((gen << 1) | bit) & 0x1FFFF;
      if (((~gen >> 16) & 1) && (gen & 0xFF) === 0xFF) {
        const color = ~(gen >> 8) & 0x3F;
        if (color) stars.push(x, y, color);
      }
    }
  }
  return stars;
}
const STARS = generateStars();
const STAR_LEVEL = [0x00, 0x88, 0xCC, 0xFF];
const STAR_COLORS = Array.from({ length: 64 }, (_, i) => rgba(STAR_LEVEL[i & 3], STAR_LEVEL[(i >> 2) & 3], STAR_LEVEL[(i >> 4) & 3]));

const GALAXIAN_STATE = ['ram', 'vram', 'obj', 'nmiEnable', 'starsOn', 'starScroll', 'in0', 'in1', 'cpu', 'sound'];

export class Galaxian {
  // Save states: everything that changes while running (not ROM-derived data).
  saveState() { return capture(this, GALAXIAN_STATE); }
  loadState(s) { apply(this, GALAXIAN_STATE, s); }

  // roms: { main (up to 16K), gfx 4K (two 2K bitplanes), palette 32 }
  constructor(roms) {
    this.width = NATIVE_H;
    this.height = NATIVE_W;
    this.refresh = 60.606;
    this.controls = 'two-way';
    this.buttons = 1;
    this.roms = roms;
    this.ram = new Uint8Array(0x800);          // 4000-47FF
    this.vram = new Uint8Array(0x400);         // 5000-53FF
    this.obj = new Uint8Array(0x100);          // 5800-58FF: column attributes, sprites, bullets
    this.sound = new GalaxianSound();
    this.cpu = new Z80({ read: (a) => this.read(a), write: (a, v) => this.write(a, v) });
    this.in0 = 0; this.in1 = 0;
    this.applySwitches(defaultSwitches(this.constructor.switches));
    this.frame = new Uint32Array(this.width * this.height);
    this.native = new Uint32Array(NATIVE_W * 256);

    // Tiles and sprites share one ROM pair: plane 0 in the first half, plane 1
    // in the second. A sprite is four tiles: 16x16.
    const half = roms.gfx.length * 4;           // bits per plane
    this.tilePix = decodeTiles(roms.gfx, {
      count: roms.gfx.length / 16, width: 8, height: 8, planes: [0, half], xs: run(0, 8), ys: run(0, 8, 8), size: 64,
    });
    this.spritePix = decodeTiles(roms.gfx, {
      count: roms.gfx.length / 64, width: 16, height: 16, planes: [0, half],
      xs: [...run(0, 8), ...run(64, 8)], ys: [...run(0, 8, 8), ...run(128, 8, 8)], size: 256,
    });
    this.palette = promPalette(roms.palette, 32, [0x4F, 0xA8]);
    this.bullets = true;
    this.reset();
  }

  reset() {
    this.ram.fill(0); this.vram.fill(0); this.obj.fill(0);
    this.cpu.reset();
    this.nmiEnable = false;
    this.starsOn = false;
    this.starScroll = 0;
    this.sound.reset();
  }

  // ---------------------------------------------------------------- bus

  read(a) {
    if (a < 0x4000) return a < this.roms.main.length ? this.roms.main[a] : 0;
    if (a < 0x4800) return this.ram[a - 0x4000];
    if (a >= 0x5000 && a < 0x5800) return this.vram[a & 0x3FF];
    if (a >= 0x5800 && a < 0x5900) return this.obj[a & 0xFF];
    if (a === 0x6000) return this.in0;
    if (a === 0x6800) return this.in1;
    if (a === 0x7000) return this.dsw;
    return 0;
  }

  write(a, v) {
    if (a < 0x4000) return;
    if (a < 0x4800) { this.ram[a - 0x4000] = v; return; }
    if (a >= 0x5000 && a < 0x5400) { this.vram[a & 0x3FF] = v; return; }
    if (a >= 0x5800 && a < 0x5900) { this.obj[a & 0xFF] = v; return; }
    const snd = this.sound;
    switch (a) {
      // 6000-6003: lamps, coin lockout, coin counter
      case 0x6004: case 0x6005: case 0x6006: case 0x6007: snd.write('lfo' + (a & 3), v); return;
      case 0x6800: case 0x6801: case 0x6802: snd.write('hum' + (a & 3), v); return;
      case 0x6803: snd.write('noise', v); return;
      case 0x6805: snd.write('shoot', v); return;
      case 0x6806: snd.write('vol0', v); return;
      case 0x6807: snd.write('vol1', v); return;
      case 0x7001: this.nmiEnable = !!(v & 1); return;
      case 0x7004: this.starsOn = !!(v & 1); if (!this.starsOn) this.starScroll = 0; return;
      // 7006/7007 flip screen (cocktail)
      case 0x7800: snd.write('pitch', v); return;
    }
  }

  // ---------------------------------------------------------------- inputs

  // IN0: coin 1, coin 2, left, right, fire (active high). IN1: start 1,
  // start 2, player 2 controls; bits 6-7 are coinage (00 = 1 coin 1 credit).
  setInputs(s) {
    this.in0 = (s.coin ? 0x01 : 0) | (s.left ? 0x04 : 0) | (s.right ? 0x08 : 0) | (s.fire ? 0x10 : 0);
    this.in1 = (s.start1 ? 0x01 : 0) | (s.start2 ? 0x02 : 0);
  }

  applySwitches(v) {
    this.dsw = v.bonus | v.lives;
  }

  // ---------------------------------------------------------------- frame

  runFrame() {
    for (let line = 0; line < LINES; line++) {
      if (line === VBLANK_LINE) {
        if (this.nmiEnable) this.cpu.nmi();
        if (!this.skipVideo) this.render();
        if (this.starsOn) this.starScroll = (this.starScroll + 1) & 0x1FFFF;
      }
      this.cpu.run(LINE_CYCLES);
      this.sound.line();
    }
  }

  render() {
    const out = this.native, obj = this.obj, pal = this.palette;
    this.background(out);

    if (this.starsOn) {
      for (let i = 0; i < STARS.length; i += 3) {
        const sx = STARS[i], sy = STARS[i + 1];
        const x = ((sx + this.starScroll) & 0x1FF) >> 1;
        const y = (sy + ((this.starScroll + sx) >> 9)) & 0xFF;
        // The circuit only lets alternate stars through, in a checkerboard.
        if (((y & 1) ^ ((x >> 3) & 1)) && y >= TOP && y < TOP + NATIVE_H) out[y * NATIVE_W + x] = STAR_COLORS[STARS[i + 2]];
      }
    }

    // Tiles: each column scrolls vertically and has its own color.
    for (let col = 0; col < 32; col++) {
      const scroll = this.mapY(obj[col * 2]), color = this.mapColor(obj[col * 2 + 1] & 7) * 4;
      for (let y = TOP; y < TOP + NATIVE_H; y++) {
        const ty = (y + scroll) & 0xFF;
        const pix = this.charCode(this.vram[(ty >> 3) * 32 + col]) * 64 + (ty & 7) * 8;
        let o = y * NATIVE_W + col * 8;
        for (let x = 0; x < 8; x++, o++) {
          const pen = this.tilePix[pix + x];
          if (pen) out[o] = pal[color + pen];
        }
      }
    }

    if (this.bullets) this.drawBullets(out);

    // Sprites, last to first so sprite 0 ends up on top.
    for (let s = 7; s >= 0; s--) {
      const o = 0x40 + s * 4;
      const attr = obj[o + 1], color = this.mapColor(obj[o + 2] & 7) * 4;
      const sx = (obj[o + 3] + 1) & 0xFF;
      const sy = ((240 - this.mapY(obj[o])) & 0xFF) + (s < 3 ? 1 : 0);
      this.drawSprite(this.spriteCode(attr & 0x3F), color, attr & 0x40, attr & 0x80, sx, sy);
    }

    // Crop to the visible lines and rotate for the vertical monitor.
    (this.constructor.rotation === 270 ? rotate270 : rotate90)(out.subarray(TOP * NATIVE_W, (TOP + NATIVE_H) * NATIVE_W), NATIVE_W, NATIVE_H, this.frame);
  }

  // Hooks for boards built on this one (Frogger, Scramble): the background
  // behind the tiles, the bullets, how color codes and vertical positions are wired.
  background(out) { out.fill(0xFF000000); }

  // Bullets: 4-pixel dashes; the last one is the player's yellow missile.
  drawBullets(out) {
    const obj = this.obj;
    for (let b = 0; b < 8; b++) {
      const y = 255 - obj[0x61 + b * 4], x = 255 - obj[0x63 + b * 4];
      if (y < TOP || y >= TOP + NATIVE_H) continue;
      for (let i = 1; i <= 4; i++) if (x - i >= 0) out[y * NATIVE_W + x - i] = b === 7 ? MISSILE : SHELL;
    }
  }
  mapColor(c) { return c; }
  mapY(v) { return v; }
  charCode(c) { return c; }                    // graphics banking (Moon Cresta)
  spriteCode(c) { return c; }

  drawSprite(code, color, flipX, flipY, sx, sy) {
    const out = this.native, pix = code * 256;
    for (let y = 0; y < 16; y++) {
      const py = sy + y;
      if (py < TOP || py >= TOP + NATIVE_H) continue;
      const srcY = flipY ? 15 - y : y;
      for (let x = 0; x < 16; x++) {
        const px = sx + x;
        if (px < 17 || px >= NATIVE_W) continue;
        const pen = this.spritePix[pix + srcY * 16 + (flipX ? 15 - x : x)];
        if (pen) out[py * NATIVE_W + px] = this.palette[color + pen];
      }
    }
  }
}

Galaxian.id = 'galaxian';
Galaxian.title = 'Galaxian';
Galaxian.switches = [
  { id: 'lives', label: 'Lives', options: [['2', 0x00], ['3', 0x04]], default: 0x04 },
  { id: 'bonus', label: 'Bonus life', options: [['7K', 0x00], ['10K', 0x01], ['12K', 0x02], ['20K', 0x03]], default: 0x00 },
];

// Nichibutsu Moon Cresta (1980): the Galaxian board with twice the graphics,
// three latches that bank-switch part of the tile and sprite set, and the
// memory map moved. The program ROMs are lightly encrypted (bits swapped and
// flipped per byte), undone at load.
export class MoonCresta extends Galaxian {
  constructor(roms) {
    super({ ...roms, main: new.target.plain ? roms.main : MoonCresta.decrypt(roms.main) });
    this.gfxBank = [0, 0, 0];
  }

  static decrypt(rom) {
    return rom.map((d, a) => {
      let r = d;
      if (d & 0x02) r ^= 0x40;
      if (d & 0x20) r ^= 0x04;
      if (!(a & 1)) r = (r & 0xBB) | (((r >> 6) & 1) << 2) | (((r >> 2) & 1) << 6);   // swap bits 2 and 6
      return r;
    });
  }

  saveState() { return { ...super.saveState(), gfxBank: this.gfxBank.slice() }; }
  loadState(s) { super.loadState(s); this.gfxBank = s.gfxBank ? s.gfxBank.slice() : [0, 0, 0]; }

  // Same devices as Galaxian at new addresses: inputs at A000/A800/B000,
  // sound at A004-A807, interrupt and stars at B000/B004, pitch at B800.
  read(a) {
    if (a < 0x4000) return this.roms.main[a] ?? 0xFF;
    if (a >= 0x8000 && a < 0x8800) return this.ram[a - 0x8000];
    if (a >= 0x9000 && a < 0x9800) return this.vram[a & 0x3FF];
    if (a >= 0x9800 && a < 0x9900) return this.obj[a & 0xFF];
    if (a === 0xA000) return this.in0;
    if (a === 0xA800) return this.in1 | this.dip1;
    if (a === 0xB000) return 0;                // coinage: 1 coin 1 credit
    return 0xFF;
  }

  write(a, v) {
    if (a >= 0x8000 && a < 0x8800) { this.ram[a - 0x8000] = v; return; }
    if (a >= 0x9000 && a < 0x9400) { this.vram[a & 0x3FF] = v; return; }
    if (a >= 0x9800 && a < 0x9900) { this.obj[a & 0xFF] = v; return; }
    if (a >= 0xA000 && a <= 0xA002) { this.gfxBank[a & 3] = v & 1; return; }
    if (a >= 0xA004 && a <= 0xA007) super.write(0x6000 | (a & 7), v);
    else if (a >= 0xA800 && a <= 0xA807) super.write(0x6800 | (a & 7), v);
    else if (a === 0xB000) super.write(0x7001, v);
    else if (a === 0xB004) super.write(0x7004, v);
    else if (a === 0xB800) super.write(0x7800, v);
  }

  applySwitches(v) { this.dip1 = v.bonus | v.language; }

  // With bank switching on (latch 2), codes 80-BF (tiles) and 20-2F
  // (sprites) come from the bank picked by latches 0 and 1.
  charCode(c) {
    const b = this.gfxBank;
    return b[2] && (c & 0xC0) === 0x80 ? (c & 0x3F) | (b[0] << 6) | (b[1] << 7) | 0x100 : c;
  }
  spriteCode(c) {
    const b = this.gfxBank;
    return b[2] && (c & 0x30) === 0x20 ? (c & 0x0F) | (b[0] << 4) | (b[1] << 5) | 0x40 : c;
  }
}
MoonCresta.id = 'mooncrst';
MoonCresta.title = 'Moon Cresta';
MoonCresta.switches = [
  { id: 'bonus', label: 'Bonus life', options: [['30K', 0x00], ['50K', 0x40]], default: 0x00 },
  { id: 'language', label: 'Language', options: [['English', 0x80], ['Japanese', 0x00]], default: 0x80 },
];

// Eagle (1980): Centuri's Moon Cresta with new graphics, unencrypted.
export class Eagle extends MoonCresta {}
Eagle.plain = true;
Eagle.id = 'eagle';
Eagle.title = 'Eagle';
Eagle.switches = MoonCresta.switches;

// ---------------------------------------------------------------- other games on the Galaxian board
//
// Clones and new games on unmodified Galaxian boards (1980-82). They differ
// in their switches, a few in their controls (an 8-way stick), and Pisces / UniWar S in a graphics bank latch
// (6002) that doubles the tiles and sprites.

export class GalaxianBoardGame extends Galaxian {
  constructor(roms) {
    super(roms);
    if (this.constructor.eightWay) this.controls = 'eight-way';
    this.gfxBank = 0;
  }
  saveState() { return { ...super.saveState(), gfxBank: this.gfxBank }; }
  loadState(s) { super.loadState(s); this.gfxBank = s.gfxBank ?? 0; }
  reset() { super.reset(); this.gfxBank = 0; }
  write(a, v) {
    if (a === 0x6002 && this.constructor.gfxBanks) { this.gfxBank = v & 1; return; }
    super.write(a, v);
  }
  charCode(c) { return c | (this.gfxBank << 8); }
  spriteCode(c) { return c | (this.gfxBank << 6); }
  setInputs(s) {
    super.setInputs(s);
    const k = this.constructor;
    if (k.eightWay) this.in0 |= (s.up ? 0x80 : 0) | (s.down ? 0x40 : 0);
    this.in0 |= k.in0 || 0;
    this.in1 |= k.in1 || 0;
  }
  applySwitches() { this.dsw = this.constructor.dsw; }
}

const galaxianGame = (cls, id, title, extra) => { Object.assign(cls, { id, title, switches: [] }, extra); return cls; };
export const UniWarS = galaxianGame(class UniWarS extends GalaxianBoardGame {}, 'uniwars', 'UniWar S', { gfxBanks: true, dsw: 0x01 });
export const Pisces = galaxianGame(class Pisces extends GalaxianBoardGame {}, 'pisces', 'Pisces', { gfxBanks: true, dsw: 0x00 });
export const BlackHole = galaxianGame(class BlackHole extends GalaxianBoardGame {}, 'blkhole', 'Black Hole', { dsw: 0x02 });
export const Swarm = galaxianGame(class Swarm extends GalaxianBoardGame {}, 'swarm', 'Swarm', { dsw: 0x00 });
export const RedUFO = galaxianGame(class RedUFO extends GalaxianBoardGame {}, 'redufo', 'Defend the Terra Attack on the Red UFO', { dsw: 0x01 });
export const MoonAlien = galaxianGame(class MoonAlien extends GalaxianBoardGame {}, 'moonaln', 'Moon Alien', { dsw: 0x01 });
export const WarOfTheBugs = galaxianGame(class WarOfTheBugs extends GalaxianBoardGame {}, 'warofbug', 'War of the Bugs', { eightWay: true, dsw: 0x0A });
// Azurian Attack (1982): its own input layout. IN0: down, up, right, left, coin, fire.
// IN1: starts, and in bit 6 half of the difficulty setting (Normal; the other half is DSW
// bit 2); 3 lives. DSW: 1 coin 1 credit, bonus at 5000, upright.
export const Azurian = galaxianGame(class Azurian extends GalaxianBoardGame {
  setInputs(s) {
    this.in0 = (s.down ? 0x01 : 0) | (s.up ? 0x02 : 0) | (s.right ? 0x04 : 0) | (s.left ? 0x08 : 0) | (s.coin ? 0x10 : 0) | (s.fire ? 0x20 : 0);
    this.in1 = (s.start1 ? 0x01 : 0) | (s.start2 ? 0x02 : 0) | 0x40;
  }
}, 'azurian', 'Azurian Attack', { eightWay: true, dsw: 0x00 });

// ---------------------------------------------------------------- Moon Cresta boards with a sound CPU
//
// Check Man and King & Balloon add a second Z80 for sound beside the
// Galaxian sound circuits: its output is mixed with theirs.

// The Galaxian sound circuits make their own samples a line at a time; this
// mix takes each one as it's made and adds the sound CPU's chips to it.
class BoardSoundMix extends SoundMix {
  constructor(gal, chips, gain = 1) {
    const tap = { out: 0, reset: () => gal.reset(), sample() {}, saveState: () => gal.saveState(), loadState: (s) => gal.loadState(s) };
    super([tap, ...chips], gain);
    this.gal = gal; this.tap = tap;
  }
  write(reg, v) { this.gal.write(reg, v); }
  line() {
    const g = this.gal, buf = g.buffer, mask = buf.length - 1;
    g.line();
    while (g.readPos !== g.writePos) { this.tap.out = buf[g.readPos]; g.readPos = (g.readPos + 1) & mask; this.sample(); }
  }
}

// A 4-bit DAC (King & Balloon's voice).
class DAC4 {
  constructor(gain) { this.gain = gain; this.reset(); }
  reset() { this.value = 0; this.out = 0; }
  saveState() { return { value: this.value }; }
  loadState(s) { this.value = s.value; }
  sample() { this.out = (this.value / 15) * this.gain; }
}

class MoonCrestaSoundBoard extends MoonCresta {
  // chips: the sound CPU's sound chips; soundClock: its clock.
  constructor(roms) {
    super(roms);
    this.soundRam = new Uint8Array(0x400);
    this.latch = 0;
    this.cpu = new Z80({ read: (a) => this.read(a), write: (a, v) => this.write(a, v), output: (p, v) => this.portOut(p & 0xFF, v) });
    this.sndCpu = new Z80({
      read: (a) => this.soundRead(a), write: (a, v) => this.soundWrite(a, v),
      input: (p) => this.soundIn(p & 0xFF), output: (p, v) => this.soundOut(p & 0xFF, v),
    });
    this.sndCpu.onIrqAck = () => { this.sndCpu.irq = false; };
    this.sound = new BoardSoundMix(new GalaxianSound(), this.soundChips(), 1);
    this.sndCarry = 0;
    this.reset();
  }
  saveState() { return { ...super.saveState(), soundRam: this.soundRam.slice(), latch: this.latch, sndCpu: this.sndCpu.saveState(), sndCarry: this.sndCarry }; }
  loadState(s) { super.loadState(s); this.soundRam.set(s.soundRam); this.latch = s.latch; this.sndCpu.loadState(s.sndCpu); this.sndCarry = s.sndCarry; }
  reset() {
    super.reset();
    if (!this.sndCpu) return;
    this.soundRam.fill(0); this.latch = 0; this.sndCpu.reset(); this.sndCarry = 0;
  }
  portOut() {}

  runFrame() {
    const perLine = this.constructor.soundClock / this.refresh / 264;
    for (let line = 0; line < 264; line++) {
      if (line === 240) {
        if (this.nmiEnable) this.cpu.nmi();
        this.soundVblank();
        if (!this.skipVideo) this.render();
        if (this.starsOn) this.starScroll = (this.starScroll + 1) & 0x1FFFF;
      }
      this.cpu.run(192);
      this.sndCarry += perLine;
      const n = Math.floor(this.sndCarry);
      this.sndCarry -= this.sndCpu.run(n);
      this.sound.line();
    }
  }
  soundVblank() {}
}

// Check Man (Zilec-Zenitone, 1982): the program is encrypted (in each group
// of eight bytes, the address picks two pairs of bits; the second of each
// pair is XORed with the first), the interrupt enable moved to B001, and
// sound commands go out on I/O port 0 to a Z80 with an AY-3-8910, which takes
// them on NMI. The player pushes the tiles left and right with two buttons.
const CHECKMAN_XOR = [[6, 0, 6, 0], [5, 1, 5, 1], [4, 2, 6, 1], [2, 4, 5, 0], [4, 6, 1, 5], [0, 6, 2, 5], [0, 2, 0, 2], [1, 4, 1, 4]];
export class CheckMan extends MoonCrestaSoundBoard {
  constructor(roms) {
    const main = roms.main.map((d, a) => { const t = CHECKMAN_XOR[a & 7]; return d ^ ((((d >> t[0]) & 1) << t[1]) | (((d >> t[2]) & 1) << t[3])); });
    super({ ...roms, main });
    this.controls = 'four-way';
    this.buttons = 2;
    this.fireName = 'Tiles left';
    this.button2 = 'Tiles right';
  }
  soundChips() { this.ay = new AY8910(1789750, () => 0xFF, 2); return [this.ay]; }
  write(a, v) {
    if (a === 0xB000) return;
    if (a === 0xB001) { this.nmiEnable = !!(v & 1); return; }
    super.write(a, v);
  }
  portOut(p, v) { if (p === 0) { this.latch = v; this.sndCpu.nmi(); } }
  soundRead(a) {
    if (a < 0x1000) return this.roms.sound[a] ?? 0xFF;
    if (a >= 0x2000 && a < 0x2400) return this.soundRam[a & 0x3FF];
    return 0xFF;
  }
  soundWrite(a, v) { if (a >= 0x2000 && a < 0x2400) this.soundRam[a & 0x3FF] = v; }
  soundIn(p) { return p === 3 ? this.latch : p === 6 ? this.ay.read() : 0xFF; }
  soundOut(p, v) { if (p === 4) this.ay.select(v); else if (p === 5) this.ay.write(v); }
  soundVblank() { this.sndCpu.irq = true; }
  // IN0: coin, left, right, tiles right, down, up. IN1: start 1 (also tiles left), start 2. IN2: switches.
  setInputs(s) {
    this.in0 = (s.coin ? 0x02 : 0) | (s.left ? 0x04 : 0) | (s.right ? 0x08 : 0) | (s.down ? 0x20 : 0) | (s.up ? 0x80 : 0);
    this.in1 = (s.start1 || s.fire ? 0x01 : 0) | (s.start2 || s.fire2 ? 0x02 : 0);
  }
  read(a) { return a === 0xB000 ? this.dsw : super.read(a); }
  applySwitches(v) { this.dip1 = 0; this.dsw = v.lives; }
}
CheckMan.soundClock = 1620000;
CheckMan.plain = true;
CheckMan.id = 'checkman';
CheckMan.title = 'Check Man';
CheckMan.switches = [
  { id: 'lives', label: 'Lives', options: [['3', 0x00], ['4', 0x01], ['5', 0x02], ['6', 0x03]], default: 0x00 },
];

// King & Balloon (Namco, 1980): Moon Cresta's map with the sound latches at
// B000/B002 (two bits of command for the voice CPU) and a speech switch at
// B003; the voice is a Z80 feeding a 4-bit DAC. The guns and explosions are
// the Galaxian sound circuits.
export class KingAndBalloon extends MoonCrestaSoundBoard {
  constructor(roms) {
    super(roms);
    this.speechDip = 0;
    this.cmd = 0;
  }
  soundChips() { this.dac = new DAC4(0.5); return [this.dac]; }
  // Only 256 tiles and 64 sprites: no graphics banking.
  charCode(c) { return c; }
  spriteCode(c) { return c; }
  saveState() { return { ...super.saveState(), speechDip: this.speechDip, cmd: this.cmd }; }
  loadState(s) { super.loadState(s); this.speechDip = s.speechDip; this.cmd = s.cmd; }
  reset() { super.reset(); this.speechDip = 0; this.cmd = 0; }
  write(a, v) {
    if (a >= 0xB000 && a < 0xB800) {
      switch (a & 7) {
        case 0: this.cmd = ((this.cmd & ~1) | v) & 0xFF; return;
        case 1: this.nmiEnable = !!(v & 1); return;
        case 2: this.cmd = ((this.cmd & ~2) | (v << 1)) & 0xFF; this.latch = this.cmd | 0xF0; return;
        case 3: this.speechDip = v & 1; return;
        case 4: return;                          // no stars
      }
    }
    super.write(a, v);
  }
  // The voice CPU: ROM at 0000-1FFF (its 1K of RAM shares the space; writes go to the RAM).
  soundRead(a) {
    a &= 0x3FFF;
    if (a < 0x2000) return this.roms.sound[a] ?? 0xFF;
    return this.soundRam[a & 0x3FF];
  }
  soundWrite(a, v) { this.soundRam[a & 0x3FF] = v; }
  soundIn() { return this.latch; }
  soundOut(p, v) { this.dac.value = v >> 4; }
  // IN0 bit 6: the speech switch, read while B003 is set (otherwise the service switch). IN1 bit 5: the noise line.
  setInputs(s) {
    this.in0 = (s.coin ? 0x01 : 0) | (s.left ? 0x04 : 0) | (s.right ? 0x08 : 0) | (s.fire ? 0x10 : 0);
    this.in1 = (s.start1 ? 0x01 : 0) | (s.start2 ? 0x02 : 0);
  }
  read(a) {
    if (a === 0xA000) return this.in0 | (this.speechDip ? this.speech : 0);
    if (a === 0xA800) return this.in1 | (Math.random() < 0.5 ? 0x20 : 0) | 0x40;   // 1 coin 1 credit
    if (a === 0xB000) return this.dsw;
    return super.read(a);
  }
  applySwitches(v) { this.dip1 = 0; this.dsw = v.bonus | 0x04; this.speech = v.speech; }
}
KingAndBalloon.soundClock = 2500000;
KingAndBalloon.plain = true;
KingAndBalloon.id = 'kingball';
KingAndBalloon.title = 'King & Balloon';
KingAndBalloon.switches = [
  { id: 'bonus', label: 'Bonus life', options: [['10K', 0x00], ['12K', 0x01], ['15K', 0x02], ['None', 0x03]], default: 0x00 },
  { id: 'speech', label: 'Speech', options: [['On', 0x40], ['Off', 0x00]], default: 0x40 },
];
