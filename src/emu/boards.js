// The boards z80js emulates, and how to recognize each one's ROM set.
//
// A ROM set is a zip of the board's individual chips. Sets have been dumped
// under several naming schemes over the years, so each chip is recognized by
// any of its known names (board location or part number) and its size.
//
// Every board class exposes the same interface:
//   width, height        picture size as displayed (rotated for vertical monitors)
//   aspect               (optional) display width / height, for pixels that aren't square
//   frame                Uint32Array of RGBA pixels, updated each frame
//   refresh              frames per second
//   controls             'two-way' (left/right), 'four-way' or 'eight-way'
//   buttons              number of fire buttons (0-3; button2 and button3 name the second and third)
//   dialControl          true if the game has a spinner (read as `spin`); dialHint
//                        optionally names it for the touch hint [title, text]
//   startLabels          optional [label1, label2, ...] (up to 4): show a start button per label (each picks a side)
//   startsCoin           with startLabels: each start button also drops that player's coin (no Coin button)
//   sound                sample source: buffer/readPos/writePos/available()/pull(), rate
//   runFrame(), reset()
//   setInputs({ left, right, up, down, fire, fire2, fire3, spin, coin, start1, start2, start3, start4 })
//   applySwitches({ id: value }) with the options listed in Board.switches
//   Board.stateVersion   (optional) bumped when older saved states no longer restore correctly

import { Galaga } from './galaga.js';
import { PacMan, Snake, MsPacMan, JrPacMan, Piranha, CrushRoller, PuckMan, PacManPlus, Eyes, MrTNT, LizardWizard, Ponpoko, JumpShot, MakeTrax, MagicBrush, DreamShopper, VanVanCar } from './pacman.js';
import { Galaxian, MoonCresta, Eagle, CheckMan, KingAndBalloon, UniWarS, Pisces, BlackHole, Swarm, RedUFO, MoonAlien, WarOfTheBugs, Azurian } from './galaxian.js';
import { DonkeyKong, DonkeyKongJr, DonkeyKong3 } from './dkong.js';
import { Frogger } from './frogger.js';
import { Scramble, Amidar, SuperCobra, ArmoredCar, TazzMania, Anteater, TheEnd, Atlantis, LostTomb } from './scramble.js';
import { DigDug } from './digdug.js';
import { TimePilot, Pooyan } from './timeplt.js';
import { MrDo } from './mrdo.js';
import { SatansHollow, Tron, Tapper, Kick, DominoMan, Timber, SolarFox, Wacko, Journey, DiscsOfTron, TwoTigers } from './mcr.js';
import { Rampage, Sarge, SpyHunter, CraterRaider, DemolitionDerby } from './mcr3.js';
import { ElevatorAction, JungleKing, FrontLine, AlpineSki, WildWestern, TimeTunnel, WaterSki, BioAttack, SeaFighterPoseidon, SpaceCruiser, TinStar, HighWayRace } from './taitosj.js';
import { Bosconian, Xevious, SuperXevious } from './bosco.js';
import { Berzerk, Frenzy } from './berzerk.js';
import { RallyX, NewRallyX } from './rallyx.js';
import { WarpWarp } from './warpwarp.js';
import { Mappy, DigDug2, Motos, Druaga, SuperPacMan, PacAndPal, Grobda } from './mappy.js';
import { Centipede, Millipede, Warlords } from './centiped.js';
import { Phoenix, Pleiads } from './phoenix.js';
import { SpaceInvaders, SpaceInvadersPartII, SpaceInvadersCV, LunarRescue, GalaxyWars, OzmaWars } from './invaders.js';
import { LadyBug, CosmicAvenger, SnapJack } from './ladybug.js';
import { C1942 } from './c1942.js';
import { DoCastle, DoRunRun, DoWildRide, KickRider, JumpingJack } from './docastle.js';
import { Popeye, SkySkipper } from './popeye.js';
import { Pengo } from './pengo.js';
import { BombJack } from './bombjack.js';
import { MarioBros } from './mario.js';
import { MoonPatrol } from './mpatrol.js';
import { Zaxxon, CongoBongo } from './zaxxon.js';
import { GhostsNGoblins } from './gng.js';
import { Asteroids, AsteroidsDeluxe, LunarLander } from './asteroids.js';
import { Tempest } from './tempest.js';
import { Battlezone, RedBaron } from './bzone.js';
import { BlackWidow, Gravitar, SpaceDuel } from './bwidow.js';
import { StarWars, EmpireStrikesBack } from './starwars.js';
import { ReturnOfTheJedi } from './jedi.js';
import { Kangaroo } from './kangaroo.js';
import { TailGunner } from './tailg.js';
import { Silkworm, Rygar, GeminiWing } from './tecmo.js';
import { RoboCop, HeavyBarrel } from './dec0.js';
import { Aliens, Ajax, CrimeFighters, SuperContra, GangBusters, BottomOfTheNinth } from './konamik.js';
import { TMNT, MissingInAction } from './tmnt.js';
import { Parodius } from './parodius.js';
import { Simpsons } from './simpsons.js';
import { Splatterhouse, Galaga88, PacMania } from './namcos1.js';
import { Gauntlet } from './gauntlet.js';
import { SpaceOdyssey } from './segag80r.js';
import { StarCastle, RipOff, ArmorAttack, SolarQuest } from './cinemat.js';
import { RushNAttack, GreenBeretJ, MrGoemon } from './gberet.js';
import { YieArKungFu } from './yiear.js';
import { Qbert, MadPlanets, Krull, QbertsQubes, SuperQbert } from './gottlieb.js';
import { LegendOfKage } from './lkage.js';
import { Shinobi, AlienSyndrome, AlteredBeast, GoldenAxe } from './segas16b.js';
import { Tutankham, JunoFirst } from './tutankhm.js';
import { RocNRope } from './rocnrope.js';
import { ShaolinsRoad, Kicker } from './shaolins.js';
import { TimePilot84 } from './tp84.js';
import { BurgerTime } from './btime.js';
import { Gyruss } from './gyruss.js';
import { Qix, ZooKeeper } from './qix.js';
import { CrazyClimber, CrazyKong } from './cclimber.js';
import { PunchOut } from './punchout.js';
import { DoubleDragon } from './ddragon.js';
import { Salamander } from './nemesis.js';
import { BladesOfSteel } from './bladestl.js';
import { MarvelSuperHeroes } from './cps2.js';
import { CaptainAmerica } from './captaven.js';
import { deco56Decrypt } from './decocrypt.js';
import { RollingThunder, WonderMomo, Genpei, ReturnOfIshtar, HoppingMappy, SkyKidDeluxe } from './namcos86.js';
import { SmashTV, TotalCarnage, MortalKombat, Trog, Narc } from './midyunit.js';
import { RType, RType2, HammerinHarry, MajorTitle, BattleChopper, NinjaSpirit, ImageFight, HeroTonma, XMultiply, DragonBreed, AirDuel, Gallop } from './m72.js';
import { MetalSlug, MetalSlug2, MetalSlugX, NEO_CARTS } from './neogeo.js';
import { Strider, Mercs, FinalFight, StreetFighter2, GhoulsNGhosts, ForgottenWorlds, Game1941, Knights, CaptainCommando, CPS1_MORE } from './cps1.js';
import { Gorf, WizardOfWor, RobbyRoto, SpaceZap, ExtraBases, SeaWolf2 } from './astrocade.js';
import { Robotron, Joust, Bubbles, Splat, Stargate, Defender, Sinistar, Colony7, Mayday, AlienArena } from './williams.js';

const BOARDS = [
  // ---- Taito SJ
  {
    Board: ElevatorAction,
    chips: [
      ...['69', '68', '67', '66', '65', '64', '55', '54', '70', '71', '1', '2', '3', '4', '5', '6', '7', '8'].map((n) => [`ic${n}`, 0x1000, [new RegExp(`^ea-ic${n}\\.`)]]),
      ['mcu', 0x800, [/^ba3\.11/]], ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, [[0, c.ic69], [0x1000, c.ic68], [0x2000, c.ic67], [0x3000, c.ic66], [0x4000, c.ic65], [0x5000, c.ic64], [0x6000, c.ic55], [0x7000, c.ic54]]),
      sound: cat(c.ic70, c.ic71), gfx: cat(c.ic1, c.ic2, c.ic3, c.ic4, c.ic5, c.ic6, c.ic7, c.ic8), mcu: c.mcu, prom: c.prom,
    }),
  },
  {
    Board: AlpineSki,
    chips: [
      ...['16.069', '17.068', '18.067', '19.066', '20.065', '21.064', '22.055', '23.054', '13.070', '24.001', '25.002', '26.003', '27.004']
        .map((n) => [`rh${n}`, 0x1000, [new RegExp(`^rh${n.replace('.', '\\.')}$`)]]),
      ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, ['16.069', '17.068', '18.067', '19.066', '20.065', '21.064', '22.055', '23.054'].map((n, i) => [i * 0x1000, c[`rh${n}`]])),
      sound: c['rh13.070'], gfx: cat(c['rh24.001'], c['rh25.002'], c['rh26.003'], c['rh27.004']), prom: c.prom,
    }),
  },
  {
    Board: WildWestern,
    chips: [
      ...[['01', ''], ['02', 'd'], ['03', 'd'], ['04', 'd'], ['05', 'd'], ['06', 'd'], ['07', ''], ['08', ''], ['09', ''], ['10', ''], ['11', ''], ['12', ''], ['13', ''], ['14', '']]
        .map(([n, r]) => [`ww${n}`, 0x1000, [new RegExp(`^ww${n}${r}(\\.bin)?$`)]]),
      ['prom', 0x100, [/^ww17/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, ['01', '02', '03', '04', '05', '06', '07'].map((n, i) => [i * 0x1000, c[`ww${n}`]])),
      sound: c.ww14, gfx: cat(c.ww08, c.ww09, c.ww10, c.ww11, c.ww12, c.ww13), prom: c.prom,
    }),
  },
  {
    Board: SpaceCruiser,
    chips: [
      ...['01.69', '02.68', '03.67', '04.66', '05.65', '06.64', '07.55', '08.54', '09.53', '10.52', '11.1', '12.2', '13.3', '14.4', '15.5', '16.6', '17.70', '18.71', '19.72']
        .map((n) => [`cg${n}`, 0x1000, [new RegExp(`^cg${n.replace('.', '\\.')}$`)]]),
      ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, [...['01.69', '02.68', '03.67', '04.66', '05.65', '06.64', '07.55', '08.54'].map((n, i) => [i * 0x1000, c[`cg${n}`]]),
        [0x10000, c['cg09.53']], [0x11000, c['cg10.52']]]),
      sound: cat(c['cg17.70'], c['cg18.71'], c['cg19.72']), gfx: cat(...['11.1', '12.2', '13.3', '14.4', '15.5', '16.6'].map((n) => c[`cg${n}`])), prom: c.prom,
    }),
  },
  {
    Board: TinStar,
    chips: [
      ...['69', '68', '67', '66', '65', '64', '55', '54', '70', '71', '72', '1', '2', '3', '4', '5', '6', '7', '8'].map((n) => [`ts${n}`, 0x1000, [new RegExp(`^ts\\.${n}$`)]]),
      ['mcu', 0x800, [/^a10-12/]], ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, ['69', '68', '67', '66', '65', '64', '55', '54'].map((n, i) => [i * 0x1000, c[`ts${n}`]])),
      sound: cat(c.ts70, c.ts71, c.ts72), gfx: cat(...['1', '2', '3', '4', '5', '6', '7', '8'].map((n) => c[`ts${n}`])), mcu: c.mcu, prom: c.prom,
    }),
  },
  {
    Board: HighWayRace,
    chips: [
      ...Array.from({ length: 18 }, (_, i) => String(i + 1).padStart(2, '0')).map((n) => [`hw${n}`, 0x1000, [new RegExp(`^hw_race\\.${n}$`)]]),
      ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, ['01', '02', '03', '04', '05', '06', '07', '08'].map((n, i) => [i * 0x1000, c[`hw${n}`]])),
      sound: cat(c.hw17, c.hw18), gfx: cat(...['09', '10', '11', '12', '13', '14', '15', '16'].map((n) => c[`hw${n}`])), prom: c.prom,
    }),
  },
  {
    Board: TimeTunnel,
    chips: [
      ...['01.69', '02.68', '03.67', '04.66', '05.65', '06.64', '07.55', '08.54', '09.53', '10.52', '11.1', '12.2', '13.3', '14.4', '15.5', '16.6', '17.7', '18.8', '19.70']
        .map((n) => [`un${n}`, 0x1000, [new RegExp(`^un${n.replace('.', '\\.')}$`)]]),
      ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, [...['01.69', '02.68', '03.67', '04.66', '05.65', '06.64', '07.55', '08.54'].map((n, i) => [i * 0x1000, c[`un${n}`]]),
        [0x10000, c['un09.53']], [0x11000, c['un10.52']]]),
      sound: c['un19.70'], gfx: cat(...['11.1', '12.2', '13.3', '14.4', '15.5', '16.6', '17.7', '18.8'].map((n) => c[`un${n}`])), prom: c.prom,
    }),
  },
  {
    Board: WaterSki,
    chips: [
      ...['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'].map((n) => [`a${n}`, 0x1000, [new RegExp(`^a03-${n}$`)]]),
      ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, ['01', '02', '03', '04', '05', '06', '07'].map((n, i) => [i * 0x1000, c[`a${n}`]])),
      sound: cat(c.a13, c.a14), gfx: cat(c.a08, c.a09, c.a10, c.a11, c.a12), prom: c.prom,
    }),
  },
  {
    Board: BioAttack,
    chips: [
      ...['01.69', '02.68', '03.67', '04.66', '05.65', '06.64', '07.55', '08.54', '09.1', '10.2', '11.3', '12.4', '13.5', '14.6', '15.7', '16.8', '17.70']
        .map((n) => [`aa8${n}`, 0x1000, [new RegExp(`^aa8-${n.replace('.', '\\.')}$`)]]),
      ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, ['01.69', '02.68', '03.67', '04.66', '05.65', '06.64', '07.55', '08.54'].map((n, i) => [i * 0x1000, c[`aa8${n}`]])),
      sound: c['aa817.70'], gfx: cat(...['09.1', '10.2', '11.3', '12.4', '13.5', '14.6', '15.7', '16.8'].map((n) => c[`aa8${n}`])), prom: c.prom,
    }),
  },
  {
    Board: SeaFighterPoseidon,
    chips: [
      ...['01.1', '02.2', '03.3', '04.6', '05.7', '06.4', '07.5', '08.9', '09.10'].map((n) => [`a${n}`, 0x2000, [new RegExp(`^a14-${n.replace('.', '\\.')}$`)]]),
      ['s1', 0x1000, [/^a14-10\.70$/]], ['s2', 0x1000, [/^a14-11\.71$/]], ['mcu', 0x800, [/^a14-12/]], ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, [[0, c['a01.1']], [0x2000, c['a02.2']], [0x4000, c['a03.3']], [0x6000, c['a04.6']], [0x10000, c['a05.7']]]),
      sound: cat(c.s1, c.s2), gfx: cat(c['a06.4'], c['a07.5'], c['a08.9'], c['a09.10']), mcu: c.mcu, prom: c.prom,
    }),
  },
  {
    Board: JungleKing,
    chips: [
      ...['21-1', '22-1', '43', '24', '25', '46', '47', '28', '60', '37', '38', '59-1', '29', '30', '51', '52', '53', '34', '55', '56']
        .map((n) => [`kn${n}`, 0x1000, [new RegExp(`^kn${n}\\.`)]]),
      ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, [[0, c['kn21-1']], [0x1000, c['kn22-1']], [0x2000, c.kn43], [0x3000, c.kn24], [0x4000, c.kn25], [0x5000, c.kn46],
        [0x6000, c.kn47], [0x7000, c.kn28], [0x11000, c.kn60]]),
      sound: cat(c.kn37, c.kn38, c['kn59-1']), gfx: cat(c.kn29, c.kn30, c.kn51, c.kn52, c.kn53, c.kn34, c.kn55, c.kn56), prom: c.prom,
    }),
  },
  {
    Board: FrontLine,
    chips: [
      ...['69', '68', '67', '66', '65', '64', '55', '54', '53', '52', '70', '71', '1', '2', '3', '4', '5', '6', '7', '8']
        .map((n) => [`fl${n}`, 0x1000, [new RegExp(`^fl${n}\\.u${n}$`)]]),
      ['e000', 0x1000, [/^aa1_10\.8/]], ['mcu', 0x800, [/^aa1\.13/]], ['prom', 0x100, [/^eb16\.22/]],
    ],
    assemble: (c) => ({
      main: placeAt(0x12000, [[0, c.fl69], [0x1000, c.fl68], [0x2000, c.fl67], [0x3000, c.fl66], [0x4000, c.fl65], [0x5000, c.fl64],
        [0x6000, c.fl55], [0x7000, c.fl54], [0xE000, c.e000], [0x10000, c.fl53], [0x11000, c.fl52]]),
      sound: cat(c.fl70, c.fl71), gfx: cat(c.fl1, c.fl2, c.fl3, c.fl4, c.fl5, c.fl6, c.fl7, c.fl8), mcu: c.mcu, prom: c.prom,
    }),
  },
  // ---- Bally Midway MCR-3 and late MCR-2
  {
    Board: Rampage,
    chips: [
      ['pro0', 0x8000, [/^pro0rev3/]], ['pro1', 0x8000, [/^pro1rev3/]],
      ['u7', 0x8000, [/^ramp_u7/]], ['u17', 0x8000, [/^ramp_u17/]], ['u8', 0x8000, [/^ramp_u8/]], ['u18', 0x8000, [/^ramp_u18/]],
      ['bg0', 0x4000, [/^bg-0/]], ['bg1', 0x4000, [/^bg-1/]],
      ...[0, 1, 2, 3].map((n) => [`fg${n}`, 0x10000, [new RegExp(`^fg-${n}`)]]),
    ],
    // The background ROMs are read inverted.
    assemble: (c) => ({
      main: cat(c.pro0, c.pro1), squeak: cat(interleave(c.u7, c.u17), interleave(c.u8, c.u18)),
      bg: cat(c.bg0, c.bg1).map((v) => v ^ 0xFF), fg: cat(c.fg0, c.fg1, c.fg2, c.fg3),
    }),
  },
  {
    Board: Sarge,
    chips: [
      ['p0', 0x8000, [/^cpu_3b/]], ['p1', 0x8000, [/^cpu_5b/]], ['u5', 0x2000, [/^tcs_u5/]], ['u4', 0x2000, [/^tcs_u4/]],
      ['bg0', 0x2000, [/^til_15a/]], ['bg1', 0x2000, [/^til_14b/]],
      ['fg0', 0x8000, [/^spr_8e/]], ['fg1', 0x8000, [/^spr_6e/]], ['fg2', 0x8000, [/^spr_5e/]], ['fg3', 0x8000, [/^spr_4e/]],
    ],
    assemble: (c) => ({
      main: cat(c.p0, c.p1), squeak: cat(c.u5, c.u4),
      bg: cat(c.bg0, c.bg1).map((v) => v ^ 0xFF), fg: cat(c.fg0, c.fg1, c.fg2, c.fg3),
    }),
  },
  {
    Board: DemolitionDerby,
    chips: [
      ['p0', 0x8000, [/^pro0\.3b/]], ['p1', 0x8000, [/^pro1\.5b/]], ['u5', 0x2000, [/^tcs_u5/]], ['u4', 0x2000, [/^tcs_u4/]],
      ['bg0', 0x2000, [/^bg0\.15a/]], ['bg1', 0x2000, [/^bg1\.14b/]],
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [`fg${n}`, 0x4000, [new RegExp(`^dd_fg-${n}`)]]),
    ],
    assemble: (c) => ({
      main: cat(c.p0, c.p1), squeak: cat(c.u5, c.u4),
      bg: cat(c.bg0, c.bg1).map((v) => v ^ 0xFF), fg: cat(c.fg0, c.fg4, c.fg1, c.fg5, c.fg2, c.fg6, c.fg3, c.fg7),
    }),
  },
  {
    Board: SpyHunter,
    chips: [
      ...[0, 1, 2, 3, 4].map((n) => [`p${n}`, 0x2000, [new RegExp(`^cpu_pg${n}`)]]), ['p5', 0x4000, [/^cpu_pg5/]],
      ['s0', 0x1000, [/^snd_0sd/]], ['s1', 0x1000, [/^snd_1sd/]],
      ['u7', 0x2000, [/^csd_u7a/]], ['u17', 0x2000, [/^csd_u17b/]], ['u8', 0x2000, [/^csd_u8c/]], ['u18', 0x2000, [/^csd_u18d/]],
      ...[0, 1, 2, 3].map((n) => [`bg${n}`, 0x2000, [new RegExp(`^cpu_bg${n}`)]]),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [`fg${n}`, 0x4000, [new RegExp(`^vid_${n}fg`)]]),
      ['alpha', 0x1000, [/^cpu_alph/]], ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.p0, c.p1, c.p2, c.p3, c.p4, c.p5), sound: cat(c.s0, c.s1),
      squeak: cat(interleave(c.u7, c.u17), interleave(c.u8, c.u18)),
      bg: cat(c.bg0, c.bg1, c.bg2, c.bg3), fg: cat(c.fg1, c.fg0, c.fg3, c.fg2, c.fg5, c.fg4, c.fg7, c.fg6),
      alpha: c.alpha, prom: c.prom,
    }),
  },
  {
    Board: CraterRaider,
    chips: [
      ...['6d', '7d', '8d', '9d', '10d'].map((n) => [`p${n}`, 0x2000, [new RegExp(`^crcpu\\.${n}$`)]]),
      ['s4', 0x1000, [/^crsnd4/]], ['s1', 0x1000, [/^crsnd1/]], ['s2', 0x1000, [/^crsnd2/]], ['s3', 0x1000, [/^crsnd3/]],
      ...['3a', '4a', '5a', '6a'].map((n) => [`bg${n}`, 0x2000, [new RegExp(`^crcpu\\.${n}$`)]]),
      ...['a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10'].map((n) => [`fg${n}`, 0x4000, [new RegExp(`^crvid\\.${n}$`)]]),
      ['alpha', 0x1000, [/^crcpu\.10g$/]], ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.p6d, c.p7d, c.p8d, c.p9d, c.p10d), sound: cat(c.s4, c.s1, c.s2, c.s3),
      bg: cat(c.bg3a, c.bg4a, c.bg5a, c.bg6a), fg: cat(c.fga4, c.fga3, c.fga6, c.fga5, c.fga8, c.fga7, c.fga10, c.fga9),
      alpha: c.alpha, prom: c.prom,
    }),
  },
  {
    Board: Journey,
    chips: [
      ...['d2', 'd3', 'd4', 'd5', 'd6'].map((n) => [n, 0x2000, [new RegExp(`^${n}$`)]]),
      ...['a', 'b', 'c', 'd'].map((n) => [`s${n}`, 0x1000, [new RegExp(`^${n}$`)]]),
      ['g3', 0x2000, [/^g3$/]], ['g4', 0x2000, [/^g4$/]],
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`a${n}`, 0x2000, [new RegExp(`^a${n}$`)]]),
      ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.d2, c.d3, c.d4, c.d5, c.d6), sound: cat(c.sa, c.sb, c.sc, c.sd),
      bg: cat(c.g3, c.g4), fg: cat(c.a7, c.a8, c.a5, c.a6, c.a3, c.a4, c.a1, c.a2), prom: c.prom,
    }),
  },
  {
    Board: DiscsOfTron,
    chips: [
      ['p0', 0x4000, [/^loc-pg0/]], ['p1', 0x4000, [/^loc-pg1\.2c/]], ['p2', 0x4000, [/^loc-pg2/]], ['p3', 0x2000, [/^loc-pg1\.4c/]],
      ...[0, 1, 2, 3].map((n) => [`s${n}`, 0x1000, [new RegExp(`^sound${n}`)]]),
      ['bg2', 0x2000, [/^loc-bg2/]], ['bg1', 0x2000, [/^loc-bg1/]],
      ...['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((n) => [`fg${n}`, 0x2000, [new RegExp(`^loc-${n}\\.`)]]),
      ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.p0, c.p1, c.p2, c.p3), sound: cat(c.s0, c.s1, c.s2, c.s3),
      bg: cat(c.bg2, c.bg1), fg: cat(c.fgg, c.fgh, c.fge, c.fgf, c.fgc, c.fgd, c.fga, c.fgb), prom: c.prom,
    }),
  },
  {
    Board: Galaga,
    chips: [
      ['main0', 0x1000, [/^04m_g01/, /^gg1[-_]1(b|\.|$)/, /^3200a/, /^mk2-1/]],
      ['main1', 0x1000, [/^04k_g02/, /^gg1[-_]2(b|\.|$)/, /^3300b/, /^mk2-2/, /^gallag\.2/]],
      ['main2', 0x1000, [/^04j_g03/, /^gg1[-_]3(b|\.|$)/, /^3400c/]],
      ['main3', 0x1000, [/^04h_g04/, /^gg1[-_]4(b|\.|$)/, /^3500d/, /^mk2-4/]],
      ['sub', 0x1000, [/^04e_g05/, /^gg1[-_]5(b|\.|$)/, /^3600e/, /^3600fast/]],
      ['sound', 0x1000, [/^04d_g06/, /^gg1[-_]7(b|\.|$)/, /^3700g/]],
      ['chars', 0x1000, [/^07m_g08/, /^gg1[-_]9(\.|$)/, /^gallag\.8/]],
      ['sprites0', 0x1000, [/^07e_g10/, /^gg1[-_]11/]],
      ['sprites1', 0x1000, [/^07h_g09/, /^gg1[-_]10/]],
      ['palette', 0x20, [/^5n\./, /prom-5\.5n/, /\.5n$/]],
      ['charLut', 0x100, [/^2n\./, /prom-4\.2n/, /\.2n$/]],
      ['spriteLut', 0x100, [/^1c\./, /prom-3\.1c/, /\.1c$/]],
      ['wave', 0x100, [/^1d\./, /prom-1\.1d/, /\.1d$/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sub: c.sub, sound: c.sound, chars: c.chars,
      sprites: cat(c.sprites0, c.sprites1), palette: c.palette, charLut: c.charLut, spriteLut: c.spriteLut, wave: c.wave,
    }),
  },
  {
    // Snake, z80js's built-in game (src/snake): a homebrew set for the Pac-Man board.
    Board: Snake,
    chips: [
      ['main0', 0x1000, [/^snake\.6e$/]],
      ['main1', 0x1000, [/^snake\.6f$/]],
      ['main2', 0x1000, [/^snake\.6h$/]],
      ['main3', 0x1000, [/^snake\.6j$/]],
      ['tiles', 0x1000, [/^snake\.5e$/]],
      ['sprites', 0x1000, [/^snake\.5f$/]],
      ['palette', 0x20, [/^snake\.7f$/]],
      ['lut', 0x100, [/^snake\.4a$/]],
      ['wave', 0x100, [/^snake\.1m$/]],
    ],
    assemble: (c) => ({ main: cat(c.main0, c.main1, c.main2, c.main3), tiles: c.tiles, sprites: c.sprites, palette: c.palette, lut: c.lut, wave: c.wave }),
  },
  {
    Board: PacMan,
    chips: [
      ['main0', 0x1000, [/^pacman\.6e/]],
      ['main1', 0x1000, [/^pacman\.6f/]],
      ['main2', 0x1000, [/^pacman\.6h/]],
      ['main3', 0x1000, [/^pacman\.6j/]],
      ['tiles', 0x1000, [/^pacman\.5e/]],
      ['sprites', 0x1000, [/^pacman\.5f/]],
      ['palette', 0x20, [/^82s123\.7f/, /^pm1-1\.7f/]],
      ['lut', 0x100, [/^82s126\.4a/, /^pm1-4\.4a/]],
      ['wave', 0x100, [/^82s126\.1m/, /^pm1-3\.1m/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), tiles: c.tiles, sprites: c.sprites,
      palette: c.palette, lut: c.lut, wave: c.wave,
    }),
  },
  {
    Board: JrPacMan,
    chips: [
      ['p8d', 0x2000, [/^jrp8d/]],
      ['p8e', 0x2000, [/^jrp8e/]],
      ['p8h', 0x2000, [/^jrp8h/]],
      ['p8j', 0x2000, [/^jrp8j/]],
      ['p8k', 0x2000, [/^jrp8k/]],
      ['tiles', 0x2000, [/^jrp2c/]],
      ['sprites', 0x2000, [/^jrp2e/]],
      ['palLow', 0x100, [/^jrprom\.9e/]],
      ['palHigh', 0x100, [/^jrprom\.9f/]],
      ['lut', 0x100, [/^jrprom\.9p/]],
      ['wave', 0x100, [/^jrprom\.7p/]],
    ],
    // The palette is two 4-bit PROMs side by side; 4000-7FFF is RAM and I/O.
    assemble: (c) => ({
      main: cat(c.p8d, c.p8e, new Uint8Array(0x4000), c.p8h, c.p8j, c.p8k), tiles: c.tiles, sprites: c.sprites,
      palette: Uint8Array.from({ length: 32 }, (_, i) => (c.palLow[i] & 0x0F) | ((c.palHigh[i] & 0x0F) << 4)),
      lut: c.lut, wave: c.wave,
    }),
  },
  ...[
    // Pac-Man board games: [Board, main [file, offset]..., ext (8000-BFFF) [file, offset]..., gfx [file, offset]... (8K: tiles then sprites), palette, lut]
    [Eyes, [['d7', 0], ['e7', 0x1000], ['f7', 0x2000], ['h7', 0x3000]], [], [['d5', 0], ['e5', 0x1000]], '82s123\\.7f', '82s129\\.4a'],
    [MrTNT, [['tnt\\.1', 0], ['tnt\\.2', 0x1000], ['tnt\\.3', 0x2000], ['tnt\\.4', 0x3000]], [], [['tnt\\.5', 0], ['tnt\\.6', 0x1000]], '82s123\\.7f', '82s126\\.4a'],
    [LizardWizard, [['6e\\.cpu', 0], ['6f\\.cpu', 0x1000], ['6h\\.cpu', 0x2000], ['6j\\.cpu', 0x3000]], [['wiza', 0], ['wizb', 0x1000]], [['5e\\.cpu', 0], ['5f\\.cpu', 0x1000]], '7f\\.cpu', '4a\\.cpu'],
    [Ponpoko, [['ppokoj1\\.bin', 0], ['ppokoj2\\.bin', 0x1000], ['ppokoj3\\.bin', 0x2000], ['ppokoj4\\.bin', 0x3000]],
      [['ppoko5\\.bin', 0], ['ppoko6\\.bin', 0x1000], ['ppoko7\\.bin', 0x2000], ['ppokoj8\\.bin', 0x3000]], [['ppoko9\\.bin', 0], ['ppoko10\\.bin', 0x1000]], '82s123\\.7f', '82s126\\.4a'],
    [JumpShot, [['6e', 0], ['6f', 0x1000], ['6h', 0x2000], ['6j', 0x3000]], [], [['5e', 0], ['5f', 0x1000]], 'prom\\.7f', 'prom\\.4a'],
    [MakeTrax, [['maketrax\\.6e', 0], ['maketrax\\.6f', 0x1000], ['maketrax\\.6h', 0x2000], ['maketrax\\.6j', 0x3000]], [], [['maketrax\\.5e', 0], ['maketrax\\.5f', 0x1000]], '82s123\\.7f', '2s140\\.4a'],
    [MagicBrush, [['mbrush\\.6e', 0], ['mbrush\\.6f', 0x1000], ['mbrush\\.6h', 0x2000], ['mbrush\\.6j', 0x3000]], [],
      [['tpa', 0], ['mbrush\\.5h', 0x800], ['mbrush\\.5f', 0x1000], ['tpd', 0x1800]], '82s123\\.7f', '2s140\\.4a'],
  ].map(([Board, main, ext, gfx, palette, lut]) => {
    const re = (p) => [new RegExp(`^${p}$`)];
    return {
      Board,
      chips: [...main.map(([p], i) => [`m${i}`, null, re(p)]), ...ext.map(([p], i) => [`x${i}`, null, re(p)]), ...gfx.map(([p], i) => [`g${i}`, null, re(p)]),
        ['palette', 0x20, re(palette)], ['lut', 0x100, re(lut)], ['wave', 0x100, re('82s126\\.1m|pr\\.1k')]],
      assemble: (c) => {
        const mainRom = new Uint8Array(0x4000), gfxRom = new Uint8Array(0x2000);
        main.forEach(([, at], i) => mainRom.set(c[`m${i}`], at));
        gfx.forEach(([, at], i) => gfxRom.set(c[`g${i}`], at));
        let extRom = null;
        if (ext.length) { extRom = new Uint8Array(0x4000); ext.forEach(([, at], i) => extRom.set(c[`x${i}`], at)); }
        return { main: mainRom, ext: extRom, tiles: gfxRom.slice(0, 0x1000), sprites: gfxRom.slice(0x1000), palette: c.palette, lut: c.lut, wave: c.wave };
      },
    };
  }),
  {
    Board: VanVanCar,
    chips: [
      ...['1\\.50', '2\\.51', '3\\.52', '4\\.53', '5\\.39'].map((n, i) => [`m${i}`, 0x1000, [new RegExp(`^van-${n}$`)]]),
      ['tiles', 0x1000, [/^van-20\.18$/]], ['sprites', 0x1000, [/^van-21\.19$/]],
      ['palette', 0x20, [/^6331-1\.6$/]], ['lut', 0x100, [/^6301-1\.37$/]],
    ],
    assemble: (c) => {
      const ext = new Uint8Array(0x4000).fill(0xFF);
      ext.set(c.m4, 0);
      return { main: cat(c.m0, c.m1, c.m2, c.m3), ext, tiles: c.tiles, sprites: c.sprites, palette: c.palette, lut: c.lut, wave: new Uint8Array(0x100) };
    },
  },
  {
    Board: DreamShopper,
    chips: [
      ...['1\\.50', '2\\.51', '3\\.52', '4\\.53', '5\\.39', '6\\.40', '7\\.41'].map((n, i) => [`m${i}`, 0x1000, [new RegExp(`^red_${n}$`)]]),
      ['tiles', 0x1000, [/^red-20\.18$/]],
      ['sprites', 0x1000, [/^red-21\.19$/]],
      ['palette', 0x20, [/^6331-1\.6$/]],
      ['lut', 0x100, [/^6301-1\.37$/]],
    ],
    assemble: (c) => {
      const ext = new Uint8Array(0x4000).fill(0xFF);
      ext.set(cat(c.m4, c.m5, c.m6), 0);
      return { main: cat(c.m0, c.m1, c.m2, c.m3), ext, tiles: c.tiles, sprites: c.sprites, palette: c.palette, lut: c.lut, wave: new Uint8Array(0x100) };
    },
  },
  {
    Board: Piranha,
    chips: [
      ...[1, 5, 2, 6, 3, 7, 4, 8].map((n, i) => [`main${i}`, 0x800, [new RegExp(`^pir${n}\\.bin$`)]]),
      ['t0', 0x800, [/^pir9\.bin$/]],
      ['t1', 0x800, [/^pir11\.bin$/]],
      ['s0', 0x800, [/^pir10\.bin$/]],
      ['s1', 0x800, [/^pir12\.bin$/]],
      ['palette', 0x20, [/^82s123\.7f$/]],
      ['lut', 0x100, [/^piranha\.4a$/]],
      ['wave', 0x100, [/^82s126\.1m$/]],
    ],
    assemble: (c) => ({
      main: cat(...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => c[`main${n}`])), tiles: cat(c.t0, c.t1), sprites: cat(c.s0, c.s1),
      palette: c.palette, lut: c.lut, wave: c.wave,
    }),
  },
  {
    Board: CrushRoller,
    chips: [
      ['main0', 0x1000, [/^crushkrl\.6e$/]],
      ['main1', 0x1000, [/^crushkrl\.6f$/]],
      ['main2', 0x1000, [/^crushkrl\.6h$/]],
      ['main3', 0x1000, [/^crushkrl\.6j$/]],
      ['tiles', 0x1000, [/^maketrax\.5e$/]],
      ['sprites', 0x1000, [/^maketrax\.5f$/]],
      ['palette', 0x20, [/^82s123\.7f$/]],
      ['lut', 0x100, [/^2s140\.4a$/]],
      ['wave', 0x100, [/^82s126\.1m$/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), tiles: c.tiles, sprites: c.sprites, palette: c.palette, lut: c.lut, wave: c.wave,
    }),
  },
  {
    Board: PuckMan,
    chips: [
      ['main0', 0x1000, [/^namcopac\.6e$/]],
      ['main1', 0x1000, [/^namcopac\.6f$/]],
      ['main2', 0x1000, [/^namcopac\.6h$/]],
      ['main3', 0x1000, [/^namcopac\.6j$/]],
      ['tiles', 0x1000, [/^pacman\.5e$/]],
      ['sprites', 0x1000, [/^pacman\.5f$/]],
      ['palette', 0x20, [/^82s123\.7f$/]],
      ['lut', 0x100, [/^82s126\.4a$/]],
      ['wave', 0x100, [/^82s126\.1m$/]],
    ],
    assemble: (c) => ({ main: cat(c.main0, c.main1, c.main2, c.main3), tiles: c.tiles, sprites: c.sprites, palette: c.palette, lut: c.lut, wave: c.wave }),
  },
  {
    Board: PacManPlus,
    chips: [
      ['main0', 0x1000, [/^pacplus\.6e$/]],
      ['main1', 0x1000, [/^pacplus\.6f$/]],
      ['main2', 0x1000, [/^pacplus\.6h$/]],
      ['main3', 0x1000, [/^pacplus\.6j$/]],
      ['tiles', 0x1000, [/^pacplus\.5e$/]],
      ['sprites', 0x1000, [/^pacplus\.5f$/]],
      ['palette', 0x20, [/^pacplus\.7f$/]],
      ['lut', 0x100, [/^pacplus\.4a$/]],
      ['wave', 0x100, [/^82s126\.1m$/]],
    ],
    assemble: (c) => ({ main: cat(c.main0, c.main1, c.main2, c.main3), tiles: c.tiles, sprites: c.sprites, palette: c.palette, lut: c.lut, wave: c.wave }),
  },
  {
    Board: SpaceInvaders,
    chips: [
      ['h', 0x800, [/^invaders\.h$/]],
      ['g', 0x800, [/^invaders\.g$/]],
      ['f', 0x800, [/^invaders\.f$/]],
      ['e', 0x800, [/^invaders\.e$/]],
    ],
    assemble: (c) => ({ main: cat(c.h, c.g, c.f, c.e) }),
  },
  // Invaders-board games: [Board, ROMs at 0000 up, ROMs at 4000 up, color PROMs]
  ...[
    [SpaceInvadersPartII, ['pv\\.?01', 'pv\\.?02', 'pv\\.?03', 'pv\\.?04'], ['pv\\.?05'], ['pv\\.?06', 'pv\\.?07']],
    [SpaceInvadersCV, ['cv17\\.bin', 'cv18\\.bin', 'cv19\\.bin', 'cv20\\.bin'], [], ['cv01', 'cv02']],
    [LunarRescue, ['lrescue\\.1', 'lrescue\\.2', 'lrescue\\.3', 'lrescue\\.4'], ['lrescue\\.5', 'lrescue\\.6'], ['7643-1\\.cpu']],
    [GalaxyWars, ['univgw3\\.0', 'univgw4\\.1', 'univgw5\\.2', 'univgw6\\.3'], ['univgw1\\.4', 'univgw2\\.5'], []],
    [OzmaWars, ['mw01', 'mw02', 'mw03', 'mw04'], ['mw05', 'mw06'], []],
  ].map(([Board, lo, hi, proms]) => ({
    Board,
    chips: [
      ...lo.map((n, i) => [`lo${i}`, null, [new RegExp(`^${n}`)]]),
      ...hi.map((n, i) => [`hi${i}`, null, [new RegExp(`^${n}`)]]),
      ...proms.map((n, i) => [`c${i}`, 0x400, [new RegExp(`^${n}`)]]),
    ],
    assemble: (c) => {
      const main = new Uint8Array(0x5000);
      const place = (arr, at) => { for (const r of arr) { main.set(r, at); at += r.length; } };
      place(lo.map((_, i) => c[`lo${i}`]), 0);
      place(hi.map((_, i) => c[`hi${i}`]), 0x4000);
      const colors = proms.length ? cat(c.c0, c.c1 || c.c0) : null;
      return colors ? { main, colors } : { main };
    },
  })),
  ...[
    [SnapJack, ['sj2a\\.bin', 'sj2b\\.bin', 'sj2c\\.bin', 'sj2d\\.bin', 'sj2e\\.bin', 'sj2f\\.bin'], ['sj2i\\.bin', 'sj2j\\.bin'], ['sj2h\\.bin', 'sj2g\\.bin'], 'sj8t\\.bin', 'sj9k\\.bin'],
    [CosmicAvenger, ['1', '2', '3', '4', '5', '6'], ['9', '0'], ['8'], 't8\\.bpr', 'k9\\.bpr'],
  ].map(([Board, main, chars, sprites, palette, lut]) => {
    const re = (p) => [new RegExp(`^${p}$`)];
    return {
      Board,
      chips: [...main.map((p, i) => [`m${i}`, 0x1000, re(p)]), ...chars.map((p, i) => [`c${i}`, 0x1000, re(p)]), ...sprites.map((p, i) => [`s${i}`, 0x1000, re(p)]),
        ['palette', 0x20, re(palette)], ['lut', 0x20, re(lut)]],
      assemble: (c) => {
        const spr = new Uint8Array(0x2000);
        sprites.forEach((_, i) => spr.set(c[`s${i}`], i * 0x1000));
        return { main: cat(...main.map((_, i) => c[`m${i}`])), chars: cat(...chars.map((_, i) => c[`c${i}`])), sprites: spr, palette: c.palette, spriteLut: c.lut };
      },
    };
  }),
  {
    Board: LadyBug,
    chips: [
      ...[1, 2, 3, 4, 5, 6].map((n) => [`main${n}`, 0x1000, [new RegExp(`^lb${n}\\.cpu$`)]]),
      ['chars0', 0x1000, [/^lb9\.vid$/]],
      ['chars1', 0x1000, [/^lb10\.vid$/]],
      ['sprites0', 0x1000, [/^lb8\.cpu$/]],
      ['sprites1', 0x1000, [/^lb7\.cpu$/]],
      ['palette', 0x20, [/^10-2\.vid$/]],
      ['spriteLut', 0x20, [/^10-1\.vid$/]],
    ],
    assemble: (c) => ({
      main: cat(c.main1, c.main2, c.main3, c.main4, c.main5, c.main6),
      chars: cat(c.chars0, c.chars1), sprites: cat(c.sprites0, c.sprites1), palette: c.palette, spriteLut: c.spriteLut,
    }),
  },
  {
    Board: C1942,
    chips: [
      ['n3', 0x4000, [/^1-n3a?\.bin$/]],
      ['n4', 0x4000, [/^1-n4\.bin$/]],
      ['n5', 0x4000, [/^1-n5\.bin$/]],
      ['n6', 0x2000, [/^1-n6\.bin$/]],
      ['n7', 0x4000, [/^1-n7\.bin$/]],
      ['sound', 0x4000, [/^1-c11\.bin$/]],
      ['chars', 0x2000, [/^1-f2\.bin$/]],
      ...[1, 2, 3, 4, 5, 6].map((n) => [`a${n}`, 0x2000, [new RegExp(`^2-a${n}\\.bin$`)]]),
      ['l1', 0x4000, [/^2-l1\.bin$/]],
      ['l2', 0x4000, [/^2-l2\.bin$/]],
      ['n1', 0x4000, [/^2-n1\.bin$/]],
      ['n2', 0x4000, [/^2-n2\.bin$/]],
      ['red', 0x100, [/^08e_sb-5\.bin$/]],
      ['green', 0x100, [/^09e_sb-6\.bin$/]],
      ['blue', 0x100, [/^10e_sb-7\.bin$/]],
      ['charLut', 0x100, [/^f01_sb-0\.bin$/]],
      ['tileLut', 0x100, [/^06d_sb-4\.bin$/]],
      ['spriteLut', 0x100, [/^03k_sb-8\.bin$/]],
    ],
    assemble: (c) => ({
      main: cat(c.n3, c.n4), banks: cat(c.n5, c.n6, new Uint8Array(0x2000).fill(0xFF), c.n7), sound: c.sound, chars: c.chars,
      tiles: cat(c.a1, c.a2, c.a3, c.a4, c.a5, c.a6), sprites: cat(c.l1, c.l2, c.n1, c.n2),
      red: c.red, green: c.green, blue: c.blue, charLut: c.charLut, tileLut: c.tileLut, spriteLut: c.spriteLut,
    }),
  },
  {
    Board: DoCastle,
    chips: [
      ['a1', 0x2000, [/^01p_a1\.bin$/]],
      ['a2', 0x2000, [/^01n_a2\.bin$/]],
      ['a3', 0x2000, [/^01l_a3\.bin$/]],
      ['a4', 0x2000, [/^01k_a4\.bin$/]],
      ['sub', 0x4000, [/^07n_a0\.bin$/]],
      ['chars', 0x4000, [/^03a_a5\.bin$/]],
      ['a6', 0x2000, [/^04m_a6\.bin$/]],
      ['a7', 0x2000, [/^04l_a7\.bin$/]],
      ['a8', 0x2000, [/^04j_a8\.bin$/]],
      ['a9', 0x2000, [/^04h_a9\.bin$/]],
      ['palette', 0x200, [/^09c\.bin$/]],
    ],
    assemble: (c) => ({
      main: cat(c.a1, c.a2, c.a3, c.a4), sub: c.sub, chars: c.chars, sprites: cat(c.a6, c.a7, c.a8, c.a9), palette: c.palette.subarray(0, 0x100),
    }),
  },
  {
    Board: DoRunRun,
    chips: [
      ['p1', 0x2000, [/^2764\.p1$/]],
      ['l1', 0x2000, [/^2764\.l1$/]],
      ['k1', 0x2000, [/^2764\.k1$/]],
      ['n1', 0x2000, [/^2764\.n1$/]],
      ['sub', 0x4000, [/^27128\.p7$/]],
      ['chars', 0x4000, [/^27128\.a3$/]],
      ['m4', 0x2000, [/^2764\.m4$/]],
      ['l4', 0x2000, [/^2764\.l4$/]],
      ['j4', 0x2000, [/^2764\.j4$/]],
      ['h4', 0x2000, [/^2764\.h4$/]],
      ['palette', 0x100, [/^dorunrun\.clr$/]],
    ],
    assemble: (c) => {
      const main = new Uint8Array(0xA000);         // 0000-1FFF and 4000-9FFF
      main.set(c.p1, 0); main.set(c.l1, 0x4000); main.set(c.k1, 0x6000); main.set(c.n1, 0x8000);
      return { main, sub: c.sub, chars: c.chars, sprites: cat(c.m4, c.l4, c.j4, c.h4), palette: c.palette };
    },
  },
  {
    Board: JumpingJack,
    chips: [
      ...['j1', 'j3', 'j4', 'j2', 'j6', 'j7', 'j8', 'j9'].map((n) => [n, 0x2000, [new RegExp(`^${n}\\.bin$`)]]),
      ['sub', 0x4000, [/^j0\.bin$/]], ['chars', 0x4000, [/^j5\.bin$/]], ['palette', 0x200, [/^bprom1\.bin$/]],
    ],
    assemble: (c) => {
      const main = new Uint8Array(0xA000);         // 0000-1FFF and 4000-9FFF
      main.set(c.j1, 0); main.set(c.j3, 0x4000); main.set(c.j4, 0x6000); main.set(c.j2, 0x8000);
      return { main, sub: c.sub, chars: c.chars, sprites: cat(c.j6, c.j7, c.j8, c.j9), palette: c.palette.subarray(0, 0x100) };
    },
  },
  {
    Board: KickRider,
    chips: [
      ...['k1', 'k3', 'k4', 'k2', 'k6', 'k7', 'k8', 'k9'].map((n) => [n, 0x2000, [new RegExp(`^${n}$`)]]),
      ['sub', 0x4000, [/^k10$/]],
      ['chars', 0x4000, [/^k5$/]],
      ['palette', 0x100, [/^kickridr\.clr$/]],
    ],
    assemble: (c) => {
      const main = new Uint8Array(0xA000);         // 0000-1FFF and 4000-9FFF
      main.set(c.k1, 0); main.set(c.k3, 0x4000); main.set(c.k4, 0x6000); main.set(c.k2, 0x8000);
      return { main, sub: c.sub, chars: c.chars, sprites: cat(c.k6, c.k7, c.k8, c.k9), palette: c.palette };
    },
  },
  {
    Board: DoWildRide,
    chips: [
      ...['w1', 'w3', 'w4', 'w2', 'w6', 'w7', 'w8', 'w9'].map((n) => [n, 0x2000, [new RegExp(`^${n}$`)]]),
      ['sub', 0x4000, [/^w10$/]],
      ['chars', 0x4000, [/^w5$/]],
      ['palette', 0x100, [/^dowild\.clr$/]],
    ],
    assemble: (c) => {
      const main = new Uint8Array(0xA000);         // 0000-1FFF and 4000-9FFF
      main.set(c.w1, 0); main.set(c.w3, 0x4000); main.set(c.w4, 0x6000); main.set(c.w2, 0x8000);
      return { main, sub: c.sub, chars: c.chars, sprites: cat(c.w6, c.w7, c.w8, c.w9), palette: c.palette };
    },
  },
  {
    Board: SkySkipper,
    chips: [
      ...['2a', '2b', '2c', '2d', '2e', '2f', '2g'].map((n) => [`c${n}`, 0x1000, [new RegExp(`^tnx1-c\\.${n}$`)]]),
      ['chars', 0x800, [/^tnx1-v\.3h$/]],
      ...['1e', '2e', '3e', '5e'].map((n) => [`t${n}`, 0x1000, [new RegExp(`^tnx1-t\\.${n}$`)]]),
      ['bgPal', 0x20, [/^tnx1-t\.4a$/]], ['charPal', 0x20, [/^tnx1-t\.1a$/]],
      ['spriteLo', 0x100, [/^tnx1-t\.3a$/]], ['spriteHi', 0x100, [/^tnx1-t\.2a$/]],
    ],
    assemble: (c) => ({
      main: cat(c.c2a, c.c2b, c.c2c, c.c2d, c.c2e, c.c2f, c.c2g, new Uint8Array(0x1000).fill(0xFF)), chars: c.chars,
      sprites: cat(c.t1e, c.t2e, c.t3e, c.t5e), bgPal: c.bgPal, charPal: c.charPal, spriteLo: c.spriteLo, spriteHi: c.spriteHi,
    }),
  },
  {
    Board: Popeye,
    chips: [
      ['a', 0x2000, [/^c-7a$/]],
      ['b', 0x2000, [/^c-7b$/]],
      ['c', 0x2000, [/^c-7c$/]],
      ['e', 0x2000, [/^c-7e$/]],
      ['chars', 0x1000, [/^v-5n$/]],
      ['s1e', 0x2000, [/^v-1e$/]],
      ['s1f', 0x2000, [/^v-1f$/]],
      ['s1j', 0x2000, [/^v-1j$/]],
      ['s1k', 0x2000, [/^v-1k$/]],
      ['bgPal', 0x20, [/^prom-cpu\.4a$/]],
      ['charPal', 0x20, [/^prom-cpu\.3a$/]],
      ['spriteLo', 0x100, [/^prom-cpu\.5b$/]],
      ['spriteHi', 0x100, [/^prom-cpu\.5a$/]],
    ],
    assemble: (c) => ({
      main: cat(c.a, c.b, c.c, c.e), chars: c.chars.subarray(0x800), sprites: cat(c.s1e, c.s1f, c.s1j, c.s1k),
      bgPal: c.bgPal, charPal: c.charPal, spriteLo: c.spriteLo, spriteHi: c.spriteHi,
    }),
  },
  {
    Board: Pengo,
    chips: [
      ...['ep1689c.8', 'ep1690b.7', 'ep1691b.15', 'ep1692b.14', 'ep1693b.21', 'ep1694b.20', 'ep5118b.32', 'ep5119c.31']
        .map((n, i) => [`main${i}`, 0x1000, [new RegExp(`^${n.replace('.', '\\.')}$`)]]),
      ['gfx0', 0x2000, [/^ep1640\.92$/]],
      ['gfx1', 0x2000, [/^ep1695\.105$/]],
      ['palette', 0x20, [/^pr1633\.78$/]],
      ['lut', 0x400, [/^pr1634\.88$/]],
      ['wave', 0x100, [/^pr1635\.51$/]],
    ],
    assemble: (c) => ({
      main: cat(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => c[`main${i}`])),
      // Each graphics ROM holds a bank of tiles, then a bank of sprites.
      tiles: cat(c.gfx0.subarray(0, 0x1000), c.gfx1.subarray(0, 0x1000)),
      sprites: cat(c.gfx0.subarray(0x1000), c.gfx1.subarray(0x1000)),
      palette: c.palette, lut: c.lut, wave: c.wave,
    }),
  },
  {
    Board: BombJack,
    chips: [
      ['m09', 0x2000, [/^09_j01b\.bin$/]],
      ['m10', 0x2000, [/^10_l01b\.bin$/]],
      ['m11', 0x2000, [/^11_m01b\.bin$/]],
      ['m12', 0x2000, [/^12_n01b\.bin$/]],
      ['m13', 0x2000, [/^13\.1r$/, /^13_r01b\.bin$/]],
      ['sound', 0x2000, [/^01_h03t\.bin$/]],
      ['c03', 0x1000, [/^03_e08t\.bin$/]],
      ['c04', 0x1000, [/^04_h08t\.bin$/]],
      ['c05', 0x1000, [/^05_k08t\.bin$/]],
      ['t06', 0x2000, [/^06_l08t\.bin$/]],
      ['t07', 0x2000, [/^07_n08t\.bin$/]],
      ['t08', 0x2000, [/^08_r08t\.bin$/]],
      ['s16', 0x2000, [/^16_m07b\.bin$/]],
      ['s15', 0x2000, [/^15_l07b\.bin$/]],
      ['s14', 0x2000, [/^14_j07b\.bin$/]],
      ['map', 0x1000, [/^02_p04t\.bin$/]],
    ],
    assemble: (c) => ({
      main: cat(c.m09, c.m10, c.m11, c.m12, c.m13), sound: c.sound, chars: cat(c.c03, c.c04, c.c05),
      tiles: cat(c.t06, c.t07, c.t08), sprites: cat(c.s16, c.s15, c.s14), map: c.map,
    }),
  },
  {
    Board: MarioBros,
    chips: [
      ['f', 0x2000, [/^mario\.7f$/, /^tma1-c\.7f/]],
      ['e', 0x2000, [/^mario\.7e$/, /^tma1-c\.7e/]],
      ['d', 0x2000, [/^mario\.7d$/, /^tma1-c\.7d/]],
      ['c', 0x1000, [/^mario\.7c$/, /^tma1-c\.7c/]],
      ['sound', 0x1000, [/^tma1c-a\.6k$/]],
      ['c3f', 0x1000, [/^mario\.3f$/]],
      ['c3j', 0x1000, [/^mario\.3j$/]],
      ...['7m', '7n', '7p', '7s', '7t', '7u'].map((n) => [`s${n}`, 0x1000, [new RegExp(`^(mario|tma1-v)\\.${n}$`)]]),
      ['palette', 0x200, [/^mario\.4p$/]],
    ],
    assemble: (c) => ({
      main: cat(c.f, c.e, c.d, new Uint8Array(0x3000), c.c), sound: c.sound, chars: cat(c.c3f, c.c3j),
      sprites: cat(c.s7m, c.s7n, c.s7p, c.s7s, c.s7t, c.s7u), palette: c.palette,
    }),
  },
  {
    Board: MoonPatrol,
    chips: [
      ['m', 0x1000, [/^mp-?a-?1?\.3m$/, /^mpa-1\.3m$/]],
      ['l', 0x1000, [/^mp-?a-?2?\.3l$/, /^mpa-2\.3l$/]],
      ['k', 0x1000, [/^mp-?a-?3?\.3k$/, /^mpa-3\.3k$/]],
      ['j', 0x1000, [/^mp-?a-?4?\.3j$/, /^mpa-4\.3j$/]],
      ['sound', 0x1000, [/^mp-snd\.1a$/, /^mp-s1\.1a$/]],
      ['c3e', 0x1000, [/^mp-?e-?5?\.3e$/]],
      ['c3f', 0x1000, [/^mp-?e-?4?\.3f$/]],
      ['s3m', 0x1000, [/^mp-?b-?2?\.3m$/]],
      ['s3n', 0x1000, [/^mp-?b-?1?\.3n$/]],
      ['bg3l', 0x1000, [/^mp-?e-?1?\.3l$/]],
      ['bg3k', 0x1000, [/^mp-?e-?2?\.3k$/]],
      ['bg3h', 0x1000, [/^mp-?e-?3?\.3h$/]],
      ['charPal', 0x100, [/^2a$/, /^mpc-4\.2a$/]],
      ['bgPal', 0x20, [/^1m$/, /^mpc-3\.1m$/]],
      ['spritePal', 0x20, [/^1c1j$/, /^mpc-1\.1f$/]],
      ['spriteLut', 0x100, [/^2hx$/, /^mpc-2\.2h$/]],
    ],
    assemble: (c) => ({
      main: cat(c.m, c.l, c.k, c.j), sound: c.sound, chars: cat(c.c3e, c.c3f), sprites: cat(c.s3m, c.s3n),
      mountains: c.bg3l, hills: c.bg3k, city: c.bg3h,
      charPal: c.charPal, bgPal: c.bgPal, spritePal: c.spritePal, spriteLut: c.spriteLut,
    }),
  },
  {
    // No sound ROM: a stand-in that idles (a branch to itself, every vector pointing at it or at an RTI).
    Board: AlienArena,
    chips: Array.from({ length: 12 }, (_, i) => [`r${i + 1}`, 0x1000, [new RegExp(`^aarom${String(i + 1).padStart(2, '0')}$`)]]),
    assemble: (c) => {
      const sound = new Uint8Array(0x1000).fill(0x3B);
      sound[0] = 0x20; sound[1] = 0xFE;
      for (const v of [0xFF8, 0xFFA, 0xFFC]) { sound[v] = 0xF0; sound[v + 1] = 0x02; }
      sound[0xFFE] = 0xF0; sound[0xFFF] = 0x00;
      return { main: cat(c.r10, c.r11, c.r12), sound, banked: cat(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => c[`r${n}`])) };
    },
  },
  {
    Board: Joust,
    chips: [
      ...['a', 'b', 'c'].map((n) => [`top${n}`, 0x1000, [new RegExp(`^joust\\.wg${n}$`)]]),
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`bank${n}`, 0x1000, [new RegExp(`^joust\\.wg${n}$`)]]),
      ['sound', 0x1000, [/^joust\.snd$/]],
    ],
    assemble: (c) => ({
      main: cat(c.topa, c.topb, c.topc), sound: c.sound,
      banked: cat(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => c[`bank${n}`])),
    }),
  },
  {
    Board: Robotron,
    chips: [
      ...['a', 'b', 'c'].map((n) => [`top${n}`, 0x1000, [new RegExp(`^robotron\\.sb${n}$`)]]),
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`bank${n}`, 0x1000, [new RegExp(`^robotron\\.sb${n}$`)]]),
      ['sound', 0x1000, [/^robotron\.snd$/]],
    ],
    assemble: (c) => ({
      main: cat(c.topa, c.topb, c.topc), sound: c.sound,
      banked: cat(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => c[`bank${n}`])),
    }),
  },
  {
    Board: Bubbles,
    chips: [
      ...['10', '11', '12'].map((n, i) => [`top${i}`, 0x1000, [new RegExp(`^bubbles\\.${n}b$`)]]),
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`bank${n}`, 0x1000, [new RegExp(`^bubbles\\.${n}b$`)]]),
      ['sound', 0x1000, [/^bubbles\.snd$/]],
    ],
    assemble: (c) => ({
      main: cat(c.top0, c.top1, c.top2), sound: c.sound,
      banked: cat(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => c[`bank${n}`])),
    }),
  },
  {
    Board: Splat,
    chips: [
      ...['10', '11', '12'].map((n, i) => [`top${i}`, 0x1000, [new RegExp(`^splat\\.${n}$`)]]),
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`bank${n}`, 0x1000, [new RegExp(`^splat\\.0${n}$`)]]),
      ['sound', 0x1000, [/^splat\.snd$/]],
    ],
    assemble: (c) => ({
      main: cat(c.top0, c.top1, c.top2), sound: c.sound,
      banked: cat(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => c[`bank${n}`])),
    }),
  },
  {
    Board: Stargate,
    chips: [
      ...['10', '11', '12'].map((n, i) => [`top${i}`, 0x1000, [new RegExp(`^${n}$`)]]),
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`bank${n}`, 0x1000, [new RegExp(`^0${n}$`)]]),
      ['sound', 0x800, [/^sg\.snd$/]],
    ],
    assemble: (c) => ({
      main: cat(c.top0, c.top1, c.top2), sound: cat(c.sound, c.sound),
      banked: cat(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => c[`bank${n}`])),
    }),
  },
  {
    Board: Defender,
    chips: [
      ...[1, 4, 2, 3, 9, 12, 8, 11, 7, 10, 6].map((n) => [`d${n}`, n === 2 || n === 3 ? 0x1000 : 0x800, [new RegExp(`^defend\\.${n}$`)]]),
      ['sound', 0x800, [/^defend\.snd$/]],
    ],
    assemble: (c) => {
      const banked = new Uint8Array(0x9000).fill(0xFF);
      [[9, 0], [12, 0x800], [8, 0x1000], [11, 0x1800], [7, 0x2000], [10, 0x2800], [6, 0x6000]].forEach(([n, o]) => banked.set(c[`d${n}`], o));
      return { main: cat(c.d1, c.d4, c.d2, c.d3), sound: cat(c.sound, c.sound), banked };
    },
  },
  {
    Board: Colony7,
    chips: [
      ...[3, 2, 1].map((n) => [`m${n}`, 0x1000, [new RegExp(`^cs0${n}\\.bin$`)]]),
      ...[6, 4, 7, 5, 8].map((n) => [`b${n}`, 0x800, [new RegExp(`^cs0${n}\\.bin$`)]]),
      ['sound', 0x800, [/^cs11\.bin$/]],
    ],
    assemble: (c) => {
      const banked = new Uint8Array(0x9000).fill(0xFF);
      [[6, 0], [4, 0x800], [7, 0x1000], [5, 0x1800], [8, 0x2000], [8, 0x2800]].forEach(([n, o]) => banked.set(c[`b${n}`], o));
      return { main: cat(c.m3, c.m2, c.m1), sound: cat(c.sound, c.sound), banked };
    },
  },
  {
    Board: Mayday,
    chips: [
      ...['03-3', '02-2', '01-1', '04-4', '05-5', '06-6', '07-7d'].map((n) => [n, 0x1000, [new RegExp(`^ic${n}\\.bin$`)]]),
      ['sound', 0x800, [/^ic28-8\.bin$/]],
    ],
    assemble: (c) => {
      const banked = new Uint8Array(0x9000).fill(0xFF);
      [['04-4', 0], ['05-5', 0x1000], ['06-6', 0x2000], ['07-7d', 0x6000]].forEach(([n, o]) => banked.set(c[n], o));
      return { main: cat(c['03-3'], c['02-2'], c['01-1']), sound: cat(c.sound, c.sound), banked };
    },
  },
  {
    Board: Sinistar,
    chips: [
      ['top10', 0x1000, [/^sinistar\.10$/]],
      ['top11', 0x1000, [/^sinistar\.11$/]],
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`bank${n}`, 0x1000, [new RegExp(`^sinistar\\.0${n}$`)]]),
      ['ic7', 0x1000, [/^speech\.ic7$/]],
      ['ic5', 0x1000, [/^speech\.ic5$/]],
      ['ic6', 0x1000, [/^speech\.ic6$/]],
      ['ic4', 0x1000, [/^speech\.ic4$/]],
      ['snd', 0x1000, [/^sinistar\.snd$/]],
    ],
    assemble: (c) => ({
      main: cat(new Uint8Array(0x1000), c.top10, c.top11),
      banked: cat(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => c[`bank${n}`])),
      sound: cat(c.ic7, c.ic5, c.ic6, c.ic4, c.snd),          // B000-FFFF
    }),
  },
  {
    // Chips are named congoN.bin (older dumps) or tip_top_rom_N.
    Board: CongoBongo,
    chips: [
      ...[[1, 0x2000], [2, 0x2000], [3, 0x2000], [4, 0x2000], [5, 0x1000], [6, 0x2000], [7, 0x2000], [8, 0x2000], [9, 0x2000],
        [10, 0x2000], [11, 0x2000], [12, 0x2000], [13, 0x2000], [14, 0x2000], [15, 0x2000], [16, 0x2000], [17, 0x2000]]
        .map(([n, size]) => [`c${n}`, size, [new RegExp(`^congo${n}\\.bin$`), new RegExp(`^tip_top_rom_${n}\\.`), new RegExp(`^congo_rev_c_rom${n}a?\\.`)]]),
      ['palette', 0x100, [/^congo\.u68$/, /^mr019\.u87$/]],
    ],
    assemble: (c) => ({
      main: cat(c.c1, c.c2, c.c3, c.c4), sound: c.c17, chars: c.c5, tiles: cat(c.c8, c.c9, c.c10),
      sprites: cat(c.c12, c.c13, c.c11, c.c14, c.c16, c.c15), map: cat(c.c6, c.c7), palette: c.palette,
    }),
  },
  {
    Board: Zaxxon,
    chips: [
      ...[[3, 0x2000], [2, 0x2000], [1, 0x1000], [14, 0x800], [15, 0x800], [6, 0x2000], [5, 0x2000], [4, 0x2000],
        [11, 0x2000], [12, 0x2000], [13, 0x2000], [8, 0x2000], [7, 0x2000], [10, 0x2000], [9, 0x2000]]
        .map(([n, size]) => [`z${n}`, size, [new RegExp(`^zaxxon\\.${n}$`), new RegExp(`^zaxxon${n}\\.u`)]]),
      ['palette', 0x100, [/^zaxxon\.u98$/]],
      ['colors', 0x100, [/^zaxxon\.u72$/]],
    ],
    assemble: (c) => ({
      main: cat(c.z3, c.z2, c.z1), chars: cat(c.z14, c.z15), tiles: cat(c.z6, c.z5, c.z4),
      sprites: cat(c.z11, c.z12, c.z13), map: cat(c.z8, c.z7, c.z10, c.z9), palette: c.palette, colors: c.colors,
    }),
  },
  {
    Board: GhostsNGoblins,
    chips: [
      ['gg4', 0x4000, [/^gg4\.bin$/]],
      ['gg3', 0x8000, [/^gg3\.bin$/]],
      ['gg5', 0x8000, [/^gg5\.bin$/]],
      ['sound', 0x8000, [/^gg2\.bin$/]],
      ['chars', 0x4000, [/^gg1\.bin$/]],
      ...[11, 10, 9, 8, 7, 6, 17, 16, 15, 14, 13, 12].map((n) => [`gg${n}`, 0x4000, [new RegExp(`^gg${n}\\.bin$`)]]),
    ],
    assemble: (c) => {
      const main = new Uint8Array(0x18000);
      main.set(c.gg4, 0x4000); main.set(c.gg3, 0x8000); main.set(c.gg5, 0x10000);
      const ff = new Uint8Array(0x4000).fill(0xFF);
      return {
        main, sound: c.sound, chars: c.chars, tiles: cat(c.gg11, c.gg10, c.gg9, c.gg8, c.gg7, c.gg6),
        sprites: cat(c.gg17, c.gg16, c.gg15, ff, c.gg14, c.gg13, c.gg12, ff),
      };
    },
  },
  ...[
    // Stern on the Super Cobra board: [Board, main ROMs..., sound ROMs..., gfx ROMs (first half, second), palette]
    [ArmoredCar, ['cpu\\.2c', 'cpu\\.2e', 'cpu\\.2f', 'cpu\\.2h', 'cpu\\.2j'], ['sound\\.5c', 'sound\\.5d'], ['cpu\\.5f', 'cpu\\.5h'], '82s123\\.6e'],
    [TazzMania, ['2c\\.cpu', '2e\\.cpu', '2f\\.cpu', '2h\\.cpu', '2j\\.cpu', '2k\\.cpu'], ['rom0\\.snd'], ['5f\\.cpu', '5h\\.cpu'], 'colr6f\\.cpu'],
    [Anteater, ['ra1-2c', 'ra1-2e', 'ra1-2f', 'ra1-2h'], ['ra4-5c', 'ra4-5d'], ['ra6-5f', 'ra6-5h'], 'colr6f\\.cpu'],
  ].map(([Board, main, sound, gfx, palette]) => {
    const re = (p) => [new RegExp(`^${p}$`)];
    return {
      Board,
      chips: [...main.map((p, i) => [`m${i}`, 0x1000, re(p)]), ...sound.map((p, i) => [`s${i}`, 0x800, re(p)]), ...gfx.map((p, i) => [`g${i}`, 0x800, re(p)]), ['palette', 0x20, re(palette)]],
      assemble: (c) => ({ main: cat(...main.map((_, i) => c[`m${i}`])), sound: cat(...sound.map((_, i) => c[`s${i}`])), gfx: cat(c.g0, c.g1), palette: c.palette }),
    };
  }),
  {
    Board: SuperCobra,
    chips: [
      ['main0', 0x1000, [/^epr1265\.2c$/, /^scobra2c/]],
      ['main1', 0x1000, [/^2e$/, /^scobra2e/]],
      ['main2', 0x1000, [/^epr1267\.2f$/, /^scobra2f/]],
      ['main3', 0x1000, [/^2h$/, /^scobra2h/]],
      ['main4', 0x1000, [/^epr1269\.2j$/, /^scobra2j/]],
      ['main5', 0x1000, [/^2l$/, /^scobra2l/]],
      ['sound0', 0x800, [/^5c$/]],
      ['sound1', 0x800, [/^5d$/]],
      ['sound2', 0x800, [/^5e$/]],
      ['gfx0', 0x800, [/^epr1274\.5h$/]],
      ['gfx1', 0x800, [/^epr1273\.5f$/]],
      ['palette', 0x20, [/^82s123\.6e$/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3, c.main4, c.main5), sound: cat(c.sound0, c.sound1, c.sound2),
      gfx: cat(c.gfx0, c.gfx1), palette: c.palette,
    }),
  },
  ...[
    // Galaxian-board games: [Board, main ROMs (2K each, or [file, address, size]), gfx ROMs (plane 0 first), palette]
    [UniWarS, ['f07_1a\\.bin', 'h07_2a\\.bin', 'k07_3a\\.bin', 'm07_4a\\.bin', 'd08p_5a\\.bin', 'gg6', 'm08p_7a\\.bin', 'n08p_8a\\.bin'], ['egg10', 'h01_2\\.bin', 'egg9', 'k01_2\\.bin'], 'uniwars\\.clr'],
    [Pisces, ['p1\\.bin', 'p2\\.bin', 'p3\\.bin', 'p4\\.bin', 'p5\\.bin', 'p6\\.bin'], ['g09\\.bin', 'g11\\.bin', 'g10\\.bin', 'g12\\.bin'], 'colour\\.bin'],
    [BlackHole, ['bh1', 'bh2', 'bh3', 'bh4', 'bh5', 'bh6'], ['bh7', 'bh8'], '6l\\.bpr'],
    [Swarm, ['swarm1\\.bin', 'swarm2\\.bin', 'swarm3\\.bin', 'swarm4\\.bin', 'swarm5\\.bin'], ['swarma\\.bin', 'swarmb\\.bin'], '6l\\.bpr'],
    [RedUFO, ['ru1a', 'ru2a', 'ru3a', 'ru4a', 'ru5a', 'ru6a'], ['ruhja', 'rukla'], '6l\\.bpr'],
    [MoonAlien, ['galx\\.u', 'prg2\\.bin', 'prg3\\.bin', 'superg\\.y', 'prg5\\.bin'], ['ca1\\.bin', 'ca2\\.bin'], '6l\\.bpr'],
    [Azurian, [['pgm\\.1', 0, 0x1000], ['pgm\\.2', 0x1000, 0x1000], ['pgm\\.3', 0x2000, 0x1000]], ['gfx\\.1', 'gfx\\.2'], 'l06_prom\\.bin'],
    [WarOfTheBugs, ['warofbug\\.u', 'warofbug\\.v', 'warofbug\\.w', 'warofbug\\.y', 'warofbug\\.z'], ['warofbug\\.1k', 'warofbug\\.1j'], 'warofbug\\.clr'],
  ].map(([Board, main, gfx, palette]) => {
    const re = (p) => [new RegExp(`^${p}$`)];
    const parts = main.map((m, i) => (Array.isArray(m) ? m : [m, i * 0x800, 0x800]));
    return {
      Board,
      chips: [...parts.map(([p, , size], i) => [`m${i}`, size, re(p)]), ...gfx.map((p, i) => [`g${i}`, 0x800, re(p)]), ['palette', 0x20, re(palette)]],
      assemble: (c) => {
        const mainRom = new Uint8Array(Math.max(...parts.map(([, at, size]) => at + size)));
        parts.forEach(([, at], i) => mainRom.set(c[`m${i}`], at));
        return { main: mainRom, gfx: cat(...gfx.map((_, i) => c[`g${i}`])), palette: c.palette };
      },
    };
  }),
  {
    Board: Galaxian,
    chips: [
      ['main0', 0x800, [/\.u$/, /^galmidw\.u/, /^galaxian\.u/]],
      ['main1', 0x800, [/\.v$/, /^galmidw\.v/, /^galaxian\.v/]],
      ['main2', 0x800, [/\.w$/, /^galmidw\.w/, /^galaxian\.w/]],
      ['main3', 0x800, [/\.y$/, /^galmidw\.y/, /^galaxian\.y/]],
      ['main4', 0x800, [/^7l(\.|$)/]],
      ['gfx0', 0x800, [/^1h(\.|$)/]],
      ['gfx1', 0x800, [/^1k(\.|$)/]],
      ['palette', 0x20, [/^6l(\.|$)/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3, c.main4), gfx: cat(c.gfx0, c.gfx1), palette: c.palette,
    }),
  },
  {
    Board: DonkeyKong,
    chips: [
      ['main0', 0x1000, [/^c_5et/]],
      ['main1', 0x1000, [/^c_5ct/]],
      ['main2', 0x1000, [/^c_5bt/]],
      ['main3', 0x1000, [/^c_5at/]],
      ['sound0', 0x800, [/^s_3i/]],
      ['sound1', 0x800, [/^s_3j/]],
      ['tiles0', 0x800, [/^v_5h/]],
      ['tiles1', 0x800, [/^v_3p/]],
      ['sprites0', 0x800, [/^l_4m/]],
      ['sprites1', 0x800, [/^l_4n/]],
      ['sprites2', 0x800, [/^l_4r/]],
      ['sprites3', 0x800, [/^l_4s/]],
      ['palLow', 0x100, [/^c-2k/, /^dkong\.2k/]],
      ['palHigh', 0x100, [/^c-2j/, /^dkong\.2j/]],
      ['colors', 0x100, [/^v-5e/, /^dkong\.5f/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sound: cat(c.sound0, c.sound1),
      tiles: cat(c.tiles0, c.tiles1), sprites: cat(c.sprites0, c.sprites1, c.sprites2, c.sprites3),
      palLow: c.palLow, palHigh: c.palHigh, colors: c.colors,
    }),
  },
  {
    Board: MsPacMan,
    chips: [
      ['main0', 0x1000, [/^pacman\.6e/, /^boot1/]],
      ['main1', 0x1000, [/^pacman\.6f/, /^boot2/]],
      ['main2', 0x1000, [/^pacman\.6h/, /^boot3/]],
      ['main3', 0x1000, [/^pacman\.6j/, /^boot4/]],
      ['u5', 0x800, [/^u5(\.|$)/]],
      ['u6', 0x1000, [/^u6(\.|$)/]],
      ['u7', 0x1000, [/^u7(\.|$)/]],
      ['tiles', 0x1000, [/^5e(\.|$)/]],
      ['sprites', 0x1000, [/^5f(\.|$)/]],
      ['palette', 0x20, [/^82s123\.7f/]],
      ['lut', 0x100, [/^82s126\.4a/]],
      ['wave', 0x100, [/^82s126\.1m/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), u5: c.u5, u6: c.u6, u7: c.u7,
      tiles: c.tiles, sprites: c.sprites, palette: c.palette, lut: c.lut, wave: c.wave,
    }),
  },
  {
    // Double Dragon (Japan): program 21j-1-5 at 8000 and three more 32K banks, the sprite MCU, the sound
    // program, text tiles, sprites 21j-a-h, background tiles 21j-8/9/i/j and the two ADPCM ROMs.
    Board: DoubleDragon,
    chips: [...['0-1', '1-5', '2-3', '3', '4-1', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']
      .map((n) => [`r${n.replace('-', '_')}`, null, [new RegExp(`^21j-${n}$`)]]), ['mcu', 0x4000, [/^63701\.bin$/]]],
    assemble: (c) => ({
      main: placeAt(0x28000, [[0x8000, c.r1_5], [0x10000, c.r2_3], [0x18000, c.r3], [0x20000, c.r4_1]]),
      sub: c.mcu, sound: c.r0_1, chars: c.r5,
      sprites: cat(c.ra, c.rb, c.rc, c.rd, c.re, c.rf, c.rg, c.rh), tiles: cat(c.r8, c.r9, c.ri, c.rj), adpcm: cat(c.r6, c.r7),
    }),
  },
  {
    // Punch-Out!! (US): program chp1-c.8l-8f, the 2A03's 8K, both screens' tiles, the two big sprites' tiles
    // (gaps where the board has empty sockets read as FF), the six palette PROMs and the speech ROM.
    Board: PunchOut,
    chips: [...['c.8l', 'c.8k', 'c.8j', 'c.8h', 'c.8f', 'c.4k', 'c.6p', 'b.4a', 'b.4b', 'b.4c', 'b.4d', 'b.6e', 'b.7e', 'b.6f', 'b.8e', 'b.7f', 'b.8f',
      'v.2r', 'v.2t', 'v.2u', 'v.2v', 'v.3r', 'v.3t', 'v.3u', 'v.3v', 'v.4r', 'v.4t', 'v.4u', 'v.6p', 'v.6n', 'v.8p', 'v.8n']
      .map((n) => [n.replace('.', ''), null, [new RegExp(`^chp1-${n.replace('.', '\\.')}$`)]])],
    assemble: (c) => ({
      main: cat(c.c8l, c.c8k, c.c8j, c.c8h, c.c8f), sound: c.c4k, speech: c.c6p,
      top: cat(c.b4c, c.b4d), bottom: cat(c.b4a, c.b4b),
      bs1: placeAt(0x30000, [[0, c.v2r], [0x4000, c.v2t], [0x8000, c.v2u], [0xC000, c.v2v], [0x10000, c.v3r], [0x14000, c.v3t],
        [0x18000, c.v3u], [0x1C000, c.v3v], [0x20000, c.v4r], [0x24000, c.v4t], [0x28000, c.v4u]]),
      bs2: placeAt(0x10000, [[0, c.v6p], [0x2000, c.v6n], [0x8000, c.v8p], [0xA000, c.v8n]]),
      red: cat(c.b6e, c.b7e), green: cat(c.b6f, c.b8e), blue: cat(c.b7f, c.b8f),
    }),
  },
  {
    // Donkey Kong 3 (US): program dk3c.7b-7d at 0000 and 7e at 8000, the two 2A03 programs, tiles, sprites,
    // the palette PROMs (red/green, blue) and the tile colors.
    Board: DonkeyKong3,
    chips: [...['7b', '7c', '7d', '7e', '5l', '6h'].map((n) => [`c${n}`, 0x2000, [new RegExp(`^dk3c\\.${n}$`)]]),
      ...['3n', '3p', '7c', '7d', '7e', '7f'].map((n) => [`v${n}`, 0x1000, [new RegExp(`^dk3v\\.${n}$`)]]),
      ['palRG', 0x200, [/^dkc1-c\.1d$/]], ['palB', 0x200, [/^dkc1-c\.1c$/]], ['colors', 0x100, [/^dkc1-v\.2n$/]]],
    assemble: (c) => ({
      main: placeAt(0xA000, [[0, c.c7b], [0x2000, c.c7c], [0x4000, c.c7d], [0x8000, c.c7e]]), snd1: c.c5l, snd2: c.c6h,
      tiles: cat(c.v3n, c.v3p), sprites: cat(c.v7c, c.v7d, c.v7e, c.v7f), palRG: c.palRG, palB: c.palB, colors: c.colors,
    }),
  },
  {
    Board: DonkeyKongJr,
    chips: [
      ['p5b', 0x2000, [/^dkj\.5b/]],
      ['p5c', 0x2000, [/^dkj\.5c/]],
      ['p5e', 0x2000, [/^dkj\.5e/]],
      ['sound', 0x1000, [/^c_3h/]],
      ['tiles0', 0x1000, [/^dkj\.3n/]],
      ['tiles1', 0x1000, [/^dkj\.3p/]],
      ['sprites0', 0x800, [/^v_7c/]],
      ['sprites1', 0x800, [/^v_7d/]],
      ['sprites2', 0x800, [/^v_7e/]],
      ['sprites3', 0x800, [/^v_7f/]],
      ['palLow', 0x100, [/^c-2e/]],
      ['palHigh', 0x100, [/^c-2f/]],
      ['colors', 0x100, [/^v-2n/]],
    ],
    // The 8K program chips are wired in 2K and 4K pieces scattered across 0000-5FFF.
    assemble: (c) => {
      const main = new Uint8Array(0x6000);
      const place = (rom, pieces) => pieces.forEach(([to, size], i) => {
        const from = pieces.slice(0, i).reduce((n, [, s]) => n + s, 0);
        main.set(rom.subarray(from, from + size), to);
      });
      place(c.p5b, [[0x0000, 0x1000], [0x3000, 0x1000]]);
      place(c.p5c, [[0x2000, 0x800], [0x4800, 0x800], [0x1000, 0x800], [0x5800, 0x800]]);
      place(c.p5e, [[0x4000, 0x800], [0x2800, 0x800], [0x5000, 0x800], [0x1800, 0x800]]);
      return {
        main, sound: c.sound, tiles: cat(c.tiles0, c.tiles1),
        sprites: cat(c.sprites0, c.sprites1, c.sprites2, c.sprites3),
        palLow: c.palLow, palHigh: c.palHigh, colors: c.colors,
      };
    },
  },
  {
    Board: Frogger,
    chips: [
      ['main0', 0x1000, [/^frogger\.26/]],
      ['main1', 0x1000, [/^frogger\.27/]],
      ['main2', 0x1000, [/^frsm3\.7/]],
      ['sound0', 0x800, [/^frogger\.608/]],
      ['sound1', 0x800, [/^frogger\.609/]],
      ['sound2', 0x800, [/^frogger\.610/]],
      ['gfx0', 0x800, [/^frogger\.607/]],
      ['gfx1', 0x800, [/^frogger\.606/]],
      ['palette', 0x20, [/^pr-91\.6l/]],
    ],
    // Two chips are wired with data lines 0 and 1 swapped: the first sound
    // ROM and the second graphics ROM.
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2),
      sound: cat(swap01(c.sound0), c.sound1, c.sound2),
      gfx: cat(c.gfx0, swap01(c.gfx1)),
      palette: c.palette,
    }),
  },
  {
    Board: Scramble,
    chips: [
      ...['2d', '2e', '2f', '2h', '2j', '2l', '2m', '2p'].map((l, n) => [`main${n}`, 0x800, [new RegExp(`^${l}\\.k$`), new RegExp(`^s${n + 1}\\.${l}$`)]]),
      ['sound0', 0x800, [/^5c$/, /^ot1\.5c$/]],
      ['sound1', 0x800, [/^5d$/, /^ot2\.5d$/]],
      ['sound2', 0x800, [/^5e$/, /^ot3\.5e$/]],
      ['gfx0', 0x800, [/^5f\.k$/, /^c2\.5f$/]],
      ['gfx1', 0x800, [/^5h\.k$/, /^c1\.5h$/]],
      ['palette', 0x20, [/^82s123\.6e$/, /^c01s\.6e$/]],
    ],
    assemble: (c) => ({
      main: cat(...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => c[`main${n}`])), sound: cat(c.sound0, c.sound1, c.sound2),
      gfx: cat(c.gfx0, c.gfx1), palette: c.palette,
    }),
  },
  {
    Board: TheEnd,
    chips: [
      ...['13_1t', '14_2t', '15_3t', '16_4t', '17_5t', '18_6t'].map((n, i) => [`main${i}`, 0x800, [new RegExp(`^ic${n}\\.bin$`)]]),
      ['sound0', 0x800, [/^ic56_1\.bin$/]], ['sound1', 0x800, [/^ic55_2\.bin$/]],
      ['gfx0', 0x800, [/^ic30_2c\.bin$/]], ['gfx1', 0x800, [/^ic31_1c\.bin$/]], ['palette', 0x20, [/^6331-1j\.86$/]],
    ],
    assemble: (c) => ({ main: cat(...[0, 1, 2, 3, 4, 5].map((n) => c[`main${n}`])), sound: cat(c.sound0, c.sound1), gfx: cat(c.gfx0, c.gfx1), palette: c.palette }),
  },
  {
    Board: Atlantis,
    chips: [
      ...['2c', '2e', '2f', '2h', '2j', '2l'].map((n, i) => [`main${i}`, 0x800, [new RegExp(`^${n}$`)]]),
      ['sound0', 0x800, [/^ot1\.5c$/]], ['sound1', 0x800, [/^ot2\.5d$/]], ['sound2', 0x800, [/^ot3\.5e$/]],
      ['gfx0', 0x800, [/^5f$/]], ['gfx1', 0x800, [/^5h$/]], ['palette', 0x20, [/^c01s\.6e$/]],
    ],
    assemble: (c) => ({ main: cat(...[0, 1, 2, 3, 4, 5].map((n) => c[`main${n}`])), sound: cat(c.sound0, c.sound1, c.sound2), gfx: cat(c.gfx0, c.gfx1), palette: c.palette }),
  },
  {
    Board: LostTomb,
    chips: [
      ...[['2c'], ['2e'], ['2f'], ['2h', '2h-easy'], ['2j'], ['2l'], ['2m']].map((ns, i) => [`main${i}`, 0x1000, ns.map((n) => new RegExp(`^${n}$`))]),
      ['sound0', 0x800, [/^5c$/]], ['sound1', 0x800, [/^5d$/]], ['gfx0', 0x800, [/^5f$/]], ['gfx1', 0x800, [/^5h$/]], ['palette', 0x20, [/^ltprom$/]],
    ],
    assemble: (c) => ({ main: cat(...[0, 1, 2, 3, 4, 5, 6].map((n) => c[`main${n}`])), sound: cat(c.sound0, c.sound1), gfx: cat(c.gfx0, c.gfx1), palette: c.palette }),
  },
  {
    Board: Amidar,
    chips: [
      ['main0', 0x1000, [/^amidar\.2c$/]],
      ['main1', 0x1000, [/^amidar\.2e$/]],
      ['main2', 0x1000, [/^amidar\.2f$/]],
      ['main3', 0x1000, [/^amidar\.2h$/]],
      ['sound0', 0x1000, [/^amidar\.5c$/]],
      ['sound1', 0x1000, [/^amidar\.5d$/]],
      ['gfx0', 0x800, [/^amidar\.5f$/]],
      ['gfx1', 0x800, [/^amidar\.5h$/]],
      ['palette', 0x20, [/^amidar\.clr$/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sound: cat(c.sound0, c.sound1),
      gfx: cat(c.gfx0, c.gfx1), palette: c.palette,
    }),
  },
  {
    Board: Eagle,
    chips: [
      ...['e1', 'e2', 'f03\\.bin', 'f04\\.bin', 'e5', 'e6', 'e7', 'e8'].map((n, i) => [`main${i}`, 0x800, [new RegExp(`^${n}$`)]]),
      ['e10', 0x800, [/^e10$/]], ['e12', null, [/^e12$/]], ['e9', 0x800, [/^e9$/]], ['e11', null, [/^e11$/]],
      ['palette', 0x20, [/^l06_prom\.bin$/]],
    ],
    assemble: (c) => {
      const gfx = new Uint8Array(0x2000);
      gfx.set(c.e10, 0); gfx.set(c.e12.subarray(0, 0x800), 0x800); gfx.set(c.e9, 0x1000); gfx.set(c.e11.subarray(0, 0x800), 0x1800);
      return { main: cat(...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => c[`main${n}`])), gfx, palette: c.palette };
    },
  },
  {
    Board: MoonCresta,
    chips: [
      ...['mc1', 'mc2', 'mc3', 'mc4', 'mc5\\.7r', 'mc6\\.8d', 'mc7\\.8e', 'mc8'].map((n, i) => [`main${i}`, 0x800, [new RegExp(`^${n}$`)]]),
      ['gfxB', 0x800, [/^mcs_b$/]],
      ['gfxD', 0x800, [/^mcs_d$/]],
      ['gfxA', 0x800, [/^mcs_a$/]],
      ['gfxC', 0x800, [/^mcs_c$/]],
      ['palette', 0x20, [/^l06_prom\.bin$/, /^mmi6331\.6l$/]],
    ],
    assemble: (c) => ({
      main: cat(...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => c[`main${n}`])), gfx: cat(c.gfxB, c.gfxD, c.gfxA, c.gfxC), palette: c.palette,
    }),
  },
  {
    Board: CheckMan,
    chips: [
      ...[1, 2, 3, 4, 5].map((n) => [`main${n}`, 0x800, [new RegExp(`^cm${n}$`)]]),
      ['snd0', 0x800, [/^cm13$/]], ['snd1', 0x800, [/^cm14$/]],
      ['gfx0', 0x800, [/^cm11$/]], ['gfx1', 0x800, [/^cm9$/]],
      ['palette', 0x20, [/^checkman\.clr$/]],
    ],
    assemble: (c) => ({
      main: cat(c.main1, c.main2, c.main3, c.main4, c.main5), sound: cat(c.snd0, c.snd1),
      gfx: cat(c.gfx0, c.gfx0, c.gfx1, c.gfx1), palette: c.palette,
    }),
  },
  {
    Board: KingAndBalloon,
    chips: [
      ['main0', 0x1000, [/^prg1\.7f$/]], ['main1', 0x1000, [/^prg2\.7j$/]], ['main2', 0x800, [/^prg3\.7l$/]],
      ['snd0', 0x800, [/^kbe1\.ic4$/]], ['snd1', 0x800, [/^kbe2\.ic5$/]], ['snd2', 0x800, [/^kbe3\.ic6$/]], ['snd3', 0x800, [/^kbe2\.ic7$/]],
      ['gfx0', 0x800, [/^chg1\.1h$/]], ['gfx1', 0x800, [/^chg2\.1k$/]],
      ['palette', 0x20, [/^kb2-1$/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2), sound: cat(c.snd0, c.snd1, c.snd2, c.snd3),
      gfx: cat(c.gfx0, c.gfx0, c.gfx1, c.gfx1), palette: c.palette,
    }),
  },
  {
    Board: DigDug,
    chips: [
      ['main0', 0x1000, [/^136007\.101/, /^dd1a\.1$/, /^136007\.201/]],
      ['main1', 0x1000, [/^136007\.102/, /^dd1a\.2$/, /^136007\.202/]],
      ['main2', 0x1000, [/^136007\.103/, /^dd1a\.3$/, /^136007\.203/]],
      ['main3', 0x1000, [/^dd1\.4b/, /^dd1a\.4$/, /^136007\.104/, /^136007\.204/]],
      ['sub0', 0x1000, [/^dd1\.5b/, /^dd1a\.5$/, /^136007\.105/, /^136007\.205/]],
      ['sub1', 0x1000, [/^dd1\.6b/, /^dd1a\.6$/, /^136007\.106/, /^136007\.206/]],
      ['sound', 0x1000, [/^136007\.107/]],
      ['chars', 0x800, [/^dd1\.9$/, /^136007\.108/]],
      ['sprites0', 0x1000, [/^136007\.116/]],
      ['sprites1', 0x1000, [/^dd1\.14/, /^136007\.117/]],
      ['sprites2', 0x1000, [/^136007\.118/]],
      ['sprites3', 0x1000, [/^136007\.119/]],
      ['bgTiles', 0x1000, [/^dd1\.11/, /^136007\.115/]],
      ['bgMap', 0x1000, [/^dd1\.10b/, /^136007\.114/]],
      ['palette', 0x20, [/^digdug\.5n/, /^136007\.113/]],
      ['spriteLut', 0x100, [/^digdug\.1c/, /^136007\.111/]],
      ['bgLut', 0x100, [/^digdug\.2n/, /^136007\.112/]],
      ['wave', 0x100, [/^digdug\.spr/, /^136007\.110/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sub: cat(c.sub0, c.sub1), sound: c.sound,
      chars: c.chars, sprites: cat(c.sprites0, c.sprites1, c.sprites2, c.sprites3),
      bgTiles: c.bgTiles, bgMap: c.bgMap, palette: c.palette, spriteLut: c.spriteLut, bgLut: c.bgLut, wave: c.wave,
    }),
  },
  {
    Board: TimePilot,
    chips: [
      ['main0', 0x2000, [/^tm1$/, /^cd1y/, /^cd_e1/]],
      ['main1', 0x2000, [/^tm2$/, /^cd2y/, /^cd_e2/]],
      ['main2', 0x2000, [/^tm3$/, /^cd3y/, /^cd_e3/]],
      ['sound', 0x1000, [/^tm7$/]],
      ['chars', 0x2000, [/^tm6$/]],
      ['sprites0', 0x2000, [/^tm4$/]],
      ['sprites1', 0x2000, [/^tm5$/]],
      ['palLo', 0x20, [/^timeplt\.b4/]],
      ['palHi', 0x20, [/^timeplt\.b5/]],
      ['spriteLut', 0x100, [/^timeplt\.e9/]],
      ['charLut', 0x100, [/^timeplt\.e12/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2), sound: c.sound, chars: c.chars, sprites: cat(c.sprites0, c.sprites1),
      palLo: c.palLo, palHi: c.palHi, spriteLut: c.spriteLut, charLut: c.charLut,
    }),
  },
  {
    Board: Pooyan,
    chips: [
      ['main0', 0x2000, [/^1\.4a$/, /^ic22_a4/]],
      ['main1', 0x2000, [/^2\.5a$/, /^ic23_a5/]],
      ['main2', 0x2000, [/^3\.6a$/, /^ic24_a6/]],
      ['main3', 0x2000, [/^4\.7a$/, /^ic25_a7/]],
      ['sound0', 0x1000, [/^xx\.7a$/]],
      ['sound1', 0x1000, [/^xx\.8a$/]],
      ['chars0', 0x1000, [/^8\.10g$/]],
      ['chars1', 0x1000, [/^7\.9g$/]],
      ['sprites0', 0x1000, [/^6\.9a$/]],
      ['sprites1', 0x1000, [/^5\.8a$/]],
      ['palette', 0x20, [/^pooyan\.pr1/]],
      ['spriteLut', 0x100, [/^pooyan\.pr2/]],
      ['charLut', 0x100, [/^pooyan\.pr3/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sound: cat(c.sound0, c.sound1),
      chars: cat(c.chars0, c.chars1), sprites: cat(c.sprites0, c.sprites1),
      palette: c.palette, spriteLut: c.spriteLut, charLut: c.charLut,
    }),
  },
  {
    Board: MrDo,
    chips: [
      ['main0', 0x2000, [/^a4-01/, /^d1$/]],
      ['main1', 0x2000, [/^c4-02/, /^d2$/]],
      ['main2', 0x2000, [/^e4-03/, /^d3$/]],
      ['main3', 0x2000, [/^f4-04/, /^d4$/]],
      ['fg0', 0x1000, [/^s8-09/, /^d9$/]],
      ['fg1', 0x1000, [/^u8-10/, /^d10$/]],
      ['bg0', 0x1000, [/^r8-08/]],
      ['bg1', 0x1000, [/^n8-07/]],
      ['sprites0', 0x1000, [/^h5-05/]],
      ['sprites1', 0x1000, [/^k5-06/]],
      ['palHi', 0x20, [/^u02--2/]],
      ['palLo', 0x20, [/^t02--3/]],
      ['spriteLut', 0x20, [/^f10--1/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), fg: cat(c.fg0, c.fg1), bg: cat(c.bg0, c.bg1),
      sprites: cat(c.sprites0, c.sprites1), palHi: c.palHi, palLo: c.palLo, spriteLut: c.spriteLut,
    }),
  },
  {
    Board: Bosconian,
    chips: [
      ['main0', 0x1000, [/^bos3_1/, /^bos1_1/, /^bos2_1/]],
      ['main1', 0x1000, [/^bos1_2/]],
      ['main2', 0x1000, [/^bos1_3/]],
      ['main3', 0x1000, [/^bos1_4/]],
      ['sub0', 0x1000, [/^bos1_5/]],
      ['sub1', 0x1000, [/^bos3_6/, /^bos1_6/]],
      ['sound', 0x1000, [/^2900\.3e/]],
      ['chars', 0x1000, [/^5300\.5d/]],
      ['sprites', 0x1000, [/^5200\.5e/]],
      ['dots', 0x100, [/^prom\.2d/]],
      ['palette', 0x20, [/^bosco\.6b/]],
      ['charLut', 0x100, [/^bosco\.4m/]],
      ['wave', 0x100, [/^prom\.1d/, /^bosco\.spr/]],
      ['speech0', 0x1000, [/^4900\.5n/]],
      ['speech1', 0x1000, [/^5000\.5m/]],
      ['speech2', 0x1000, [/^5100\.5l/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sub: cat(c.sub0, c.sub1), sound: c.sound,
      chars: c.chars, sprites: c.sprites, dots: c.dots, palette: c.palette, charLut: c.charLut, spriteLut: c.charLut,
      wave: c.wave, speech: cat(c.speech0, c.speech1, c.speech2),
    }),
  },
  {
    Board: SuperXevious,
    chips: [
      ['main0', 0x1000, [/^cpu_3p\.rom$/]],
      ['main1', 0x1000, [/^cpu_3m\.rom$/]],
      ['main2', 0x1000, [/^cpu_2m\.rom$/]],
      ['main3', 0x1000, [/^cpu_2l\.rom$/]],
      ['sub0', 0x1000, [/^cpu_3f\.rom$/]],
      ['sub1', 0x1000, [/^cpu_3j\.rom$/]],
      ['sound', 0x1000, [/^xvi_7\.2c/]],
      ['fg', 0x1000, [/^xvi_12\.3b/]],
      ['bg0', 0x1000, [/^xvi_13\.3c/]],
      ['bg1', 0x1000, [/^xvi_14\.3d/]],
      ['sp15', 0x2000, [/^xvi_15\.4m/]],
      ['sp17', 0x2000, [/^xvi_17\.4p/]],
      ['sp16', 0x1000, [/^xvi_16\.4n/]],
      ['sp18', 0x2000, [/^xvi_18\.4r/]],
      ['map2a', 0x1000, [/^xvi_9\.2a/]],
      ['map2b', 0x2000, [/^xvi_10\.2b/]],
      ['map2c', 0x1000, [/^xvi_11\.2c/]],
      ['red', 0x100, [/^xvi_8bpr\.6a/]],
      ['green', 0x100, [/^xvi_9bpr\.6d/]],
      ['blue', 0x100, [/^xvi10bpr\.6e/]],
      ['bgLutLo', 0x200, [/^xvi_7bpr\.4h/]],
      ['bgLutHi', 0x200, [/^xvi_6bpr\.4f/]],
      ['spLutLo', 0x200, [/^xvi_4bpr\.3l/]],
      ['spLutHi', 0x200, [/^xvi_5bpr\.3m/]],
      ['wave', 0x100, [/^xvi_2bpr\.7n/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sub: cat(c.sub0, c.sub1), sound: c.sound,
      fg: c.fg, bg: cat(c.bg0, c.bg1), sp15: c.sp15, sp17: c.sp17, sp16: c.sp16, sp18: c.sp18,
      bgMap: cat(c.map2a, c.map2b, c.map2c), red: c.red, green: c.green, blue: c.blue,
      bgLutLo: c.bgLutLo, bgLutHi: c.bgLutHi, spLutLo: c.spLutLo, spLutHi: c.spLutHi, wave: c.wave,
    }),
  },
  {
    Board: Xevious,
    chips: [
      ['main0', 0x1000, [/^xvi_1\.3p/]],
      ['main1', 0x1000, [/^xvi_2\.3m/]],
      ['main2', 0x1000, [/^xvi_3\.2m/]],
      ['main3', 0x1000, [/^xvi_4\.2l/]],
      ['sub0', 0x1000, [/^xvi_5\.3f/]],
      ['sub1', 0x1000, [/^xvi_6\.3j/]],
      ['sound', 0x1000, [/^xvi_7\.2c/]],
      ['fg', 0x1000, [/^xvi_12\.3b/]],
      ['bg0', 0x1000, [/^xvi_13\.3c/]],
      ['bg1', 0x1000, [/^xvi_14\.3d/]],
      ['sp15', 0x2000, [/^xvi_15\.4m/]],
      ['sp17', 0x2000, [/^xvi_17\.4p/]],
      ['sp16', 0x1000, [/^xvi_16\.4n/]],
      ['sp18', 0x2000, [/^xvi_18\.4r/]],
      ['map2a', 0x1000, [/^xvi_9\.2a/]],
      ['map2b', 0x2000, [/^xvi_10\.2b/]],
      ['map2c', 0x1000, [/^xvi_11\.2c/]],
      ['red', 0x100, [/^xvi_8bpr\.6a/]],
      ['green', 0x100, [/^xvi_9bpr\.6d/]],
      ['blue', 0x100, [/^xvi10bpr\.6e/]],
      ['bgLutLo', 0x200, [/^xvi_7bpr\.4h/]],
      ['bgLutHi', 0x200, [/^xvi_6bpr\.4f/]],
      ['spLutLo', 0x200, [/^xvi_4bpr\.3l/]],
      ['spLutHi', 0x200, [/^xvi_5bpr\.3m/]],
      ['wave', 0x100, [/^xvi_2bpr\.7n/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sub: cat(c.sub0, c.sub1), sound: c.sound,
      fg: c.fg, bg: cat(c.bg0, c.bg1), sp15: c.sp15, sp17: c.sp17, sp16: c.sp16, sp18: c.sp18,
      bgMap: cat(c.map2a, c.map2b, c.map2c), red: c.red, green: c.green, blue: c.blue,
      bgLutLo: c.bgLutLo, bgLutHi: c.bgLutHi, spLutLo: c.spLutLo, spLutHi: c.spLutHi, wave: c.wave,
    }),
  },
  {
    Board: RallyX,
    chips: [
      ['main0', 0x1000, [/^1b$/]],
      ['main1', 0x1000, [/^rallyxn\.1e$/, /^1e$/]],
      ['main2', 0x1000, [/^rallyxn\.1h$/, /^1h$/]],
      ['main3', 0x1000, [/^rallyxn\.1k$/, /^1k$/]],
      ['gfx', 0x1000, [/^8e$/]],
      ['dots', 0x100, [/^im5623\.8m$/, /^rx1-6\.8m$/]],
      ['palette', 0x20, [/^m3-7603\.11n$/, /^rx1-1\.11n$/]],
      ['lut', 0x100, [/^im5623\.8p$/, /^rx1-7\.8p$/]],
      ['wave', 0x100, [/^im5623\.3p$/, /^rx1-5\.3p$/]],
    ],
    assemble: (c) => ({ main: cat(c.main0, c.main1, c.main2, c.main3), gfx: c.gfx, dots: c.dots, palette: c.palette, lut: c.lut, wave: c.wave }),
  },
  {
    Board: NewRallyX,
    chips: [
      ['main0', 0x1000, [/^nrallyx\.1b$/, /^nrx_prg1\.1d$/]],
      ['main1', 0x1000, [/^nrallyx\.1e$/]],
      ['main2', 0x1000, [/^nrallyx\.1h$/]],
      ['main3', 0x1000, [/^nrallyx\.1k$/]],
      ['gfx', 0x1000, [/^nrallyx\.8e$/]],
      ['dots', 0x100, [/^im5623\.8m$/, /^rx1-6\.8m$/]],
      ['palette', 0x20, [/^nrallyx\.pr1$/, /^nrx1-1\.11n$/]],
      ['lut', 0x100, [/^nrallyx\.pr2$/, /^nrx1-7\.8p$/]],
      ['wave', 0x100, [/^nrallyx\.spr$/, /^rx1-5\.3p$/]],
    ],
    assemble: (c) => ({ main: cat(c.main0, c.main1, c.main2, c.main3), gfx: c.gfx, dots: c.dots, palette: c.palette, lut: c.lut, wave: c.wave }),
  },
  {
    Board: WarpWarp,
    chips: [
      ['r0', 0x1000, [/^g-n9601n\.2r$/, /^g-09601\.2r$/]],
      ['r1', 0x1000, [/^g-09602n\.2m$/, /^g-09602\.2m$/]],
      ['r2', 0x1000, [/^g-09603n\.1p$/, /^g-09603\.1p$/]],
      ['r3', 0x800, [/^g-09613n\.1t$/, /^g-09613\.1t$/]],
      ['chars', 0x800, [/^g-9611n\.4c$/, /^g-09611\.4c$/]],
    ],
    assemble: (c) => ({ main: cat(c.r0, c.r1, c.r2, c.r3), chars: c.chars }),
  },
  ...[
    // Super Pac-Man board: [Board, main ROMs (low to high), sub, chars, sprites..., palette, char LUT, sprite LUT, wave]
    [SuperPacMan, ['sp1-2\\.1c', 'sp1-1\\.1b'], 'spc-3\\.1k', 'sp1-6\\.3c', ['spv-2\\.3f'], 'superpac\\.4c', 'superpac\\.4e', 'superpac\\.3l', 'superpac\\.3m'],
    [PacAndPal, ['(pap13b\\.1d|pap1-3b\\.1d)', '(pap12b\\.1c|pap1-2b\\.1c)', '(pap1\\.1b|pap3-1\\.1b)'], '(pap14\\.1k|pap1-4\\.1k)', '(pap16\\.3c|pap1-6\\.3c)', ['(pap15\\.3f|pap1-5\\.3f)'],
      '(papi6\\.4c|pap1-6\\.4c)', '(papi5\\.4e|pap1-5\\.4e)', '(papi4\\.3l|pap1-4\\.3l)', '(papi3\\.3m|pap1-3\\.3m)'],
    [Grobda, ['gr2-3\\.1d', 'gr2-2\\.1c', 'gr2-1\\.1b'], 'gr1-4\\.1k', 'gr1-7\\.3c', ['gr1-5\\.3f', 'gr1-6\\.3e'], 'gr1-6\\.4c', 'gr1-5\\.4e', 'gr1-4\\.3l', 'gr1-3\\.3m'],
  ].map(([Board, main, sub, chars, sprites, palette, charLut, spriteLut, wave]) => {
    const re = (p) => [new RegExp(`^${p}$`)];
    return {
      Board,
      chips: [...main.map((p, i) => [`m${i}`, null, re(p)]), ['sub', null, re(sub)], ['chars', 0x1000, re(chars)], ...sprites.map((p, i) => [`s${i}`, 0x2000, re(p)]),
        ['palette', 0x20, re(palette)], ['charLut', 0x100, re(charLut)], ['spriteLut', 0x100, re(spriteLut)], ['wave', 0x100, re(wave)]],
      assemble: (c) => {
        const subRom = new Uint8Array(0x2000).fill(0xFF);
        subRom.set(c.sub, 0x2000 - c.sub.length);
        return { main: cat(...main.map((_, i) => c[`m${i}`])), sub: subRom, chars: c.chars, sprites: cat(...sprites.map((_, i) => c[`s${i}`])),
          palette: c.palette, charLut: c.charLut, spriteLut: c.spriteLut, wave: c.wave };
      },
    };
  }),
  {
    Board: Mappy,
    chips: [
      ['m3', 0x2000, [/^mpx_3\.1d$/, /^mp1_3\.1d$/]],
      ['m2', 0x2000, [/^mp1_2\.1c$/]],
      ['m1', 0x2000, [/^mpx_1\.1b$/, /^mp1_1\.1b$/]],
      ['sub', 0x2000, [/^mp1_4\.1k$/]],
      ['chars', 0x1000, [/^mp1_5\.3b$/]],
      ['s0', 0x2000, [/^mp1_6\.3m$/]],
      ['s1', 0x2000, [/^mp1_7\.3n$/]],
      ['palette', 0x20, [/^mp1-5\.5b$/]],
      ['charLut', 0x100, [/^mp1-6\.4c$/]],
      ['spriteLut', 0x100, [/^mp1-7\.5k$/]],
      ['wave', 0x100, [/^mp1-3\.3m$/]],
    ],
    assemble: (c) => ({
      main: cat(c.m3, c.m2, c.m1), sub: c.sub, chars: c.chars, sprites: cat(c.s0, c.s1),
      palette: c.palette, charLut: c.charLut, spriteLut: c.spriteLut, wave: c.wave,
    }),
  },
  {
    Board: DigDug2,
    chips: [
      ['m3', 0x4000, [/^d23_3\.1d$/]],
      ['m1', 0x4000, [/^d23_1\.1b$/]],
      ['sub', 0x2000, [/^d21_4\.1k$/]],
      ['chars', 0x1000, [/^d21_5\.3b$/]],
      ['s0', null, [/^d21_6\.3m$/]],
      ['s1', null, [/^d21_7\.3n$/]],
      ['palette', 0x20, [/^d21-5\.5b$/]],
      ['charLut', 0x100, [/^d21-6\.4c$/]],
      ['spriteLut', 0x100, [/^d21-7\.5k$/]],
      ['wave', 0x100, [/^d21-3\.3m$/]],
    ],
    assemble: (c) => ({
      main: cat(c.m3, c.m1), sub: c.sub, chars: c.chars, sprites: cat(c.s0, c.s1),
      palette: c.palette, charLut: c.charLut, spriteLut: c.spriteLut, wave: c.wave,
    }),
  },
  {
    Board: Motos,
    chips: [
      ['m3', 0x4000, [/^mo1_3\.1d$/]],
      ['m1', 0x4000, [/^mo1_1\.1b$/]],
      ['sub', 0x2000, [/^mo1_4\.1k$/]],
      ['chars', 0x1000, [/^mo1_5\.3b$/]],
      ['s0', null, [/^mo1_6\.3m$/]],
      ['s1', null, [/^mo1_7\.3n$/]],
      ['palette', 0x20, [/^mo1-5\.5b$/]],
      ['charLut', 0x100, [/^mo1-6\.4c$/]],
      ['spriteLut', 0x100, [/^mo1-7\.5k$/]],
      ['wave', 0x100, [/^mo1-3\.3m$/]],
    ],
    assemble: (c) => ({
      main: cat(c.m3, c.m1), sub: c.sub, chars: c.chars, sprites: cat(c.s0, c.s1),
      palette: c.palette, charLut: c.charLut, spriteLut: c.spriteLut, wave: c.wave,
    }),
  },
  {
    Board: Druaga,
    chips: [
      ['m3', 0x4000, [/^td2_3\.1d$/]],
      ['m1', 0x4000, [/^td2_1\.1b$/]],
      ['sub', 0x2000, [/^td1_4\.1k$/]],
      ['chars', 0x1000, [/^td1_5\.3b$/]],
      ['s0', null, [/^td1_6\.3m$/]],
      ['s1', null, [/^td1_7\.3n$/]],
      ['palette', 0x20, [/^td1-5\.5b$/]],
      ['charLut', 0x100, [/^td1-6\.4c$/]],
      ['spriteLut', 0x400, [/^td1-7\.5k$/]],
      ['wave', 0x100, [/^td1-3\.3m$/]],
    ],
    assemble: (c) => ({
      main: cat(c.m3, c.m1), sub: c.sub, chars: c.chars, sprites: cat(c.s0, c.s1),
      palette: c.palette, charLut: c.charLut, spriteLut: c.spriteLut, wave: c.wave,
    }),
  },
  {
    Board: Centipede,
    chips: [
      ['p0', 0x800, [/^centiped\.307$/, /^136001-307/]],
      ['p1', 0x800, [/^centiped\.308$/, /^136001-308/]],
      ['p2', 0x800, [/^centiped\.309$/, /^136001-309/]],
      ['p3', 0x800, [/^centiped\.310$/, /^136001-310/]],
      ['g0', 0x800, [/^centiped\.211$/, /^136001-211/, /^136001-201/]],
      ['g1', 0x800, [/^centiped\.212$/, /^136001-212/, /^136001-202/]],
    ],
    assemble: (c) => ({ main: cat(c.p0, c.p1, c.p2, c.p3), gfx: cat(c.g0, c.g1) }),
  },
  {
    Board: Warlords,
    chips: [
      ...[154, 153, 158, 157, 156, 155].map((n, i) => [`p${i}`, 0x800, [new RegExp(`^037${n}`)]]),
      ['gfx', 0x800, [/^037159/]],
      ['prom', 0x100, [/^warlord\.clr$/]],
    ],
    assemble: (c) => ({ main: cat(c.p0, c.p1, c.p2, c.p3, c.p4, c.p5), gfx: c.gfx, prom: c.prom }),
  },
  {
    Board: Millipede,
    chips: [
      ...[104, 103, 102, 101].map((n, i) => [`p${i}`, 0x1000, [new RegExp(`^(milliped|136013)[.-]${n}`)]]),
      ['g0', 0x800, [/^(milliped|136013)[.-]107/]],
      ['g1', 0x800, [/^(milliped|136013)[.-]106/]],
    ],
    assemble: (c) => ({ main: cat(c.p0, c.p1, c.p2, c.p3), gfx: cat(c.g0, c.g1) }),
  },
  {
    Board: Pleiads,
    chips: [
      ...['ic47.r1', 'ic48.r2', 'ic47.bin', 'ic48.bin', 'ic51.r5', 'ic50.bin', 'ic53.r7', 'ic52.bin'].map((n, i) => [`main${i}`, 0x800, [new RegExp(`^${n.replace('.', '\\.')}$`)]]),
      ['bg0', 0x800, [/^ic23\.bin$/]],
      ['bg1', 0x800, [/^ic24\.bin$/]],
      ['fg0', 0x800, [/^ic39\.bin$/]],
      ['fg1', 0x800, [/^ic40\.bin$/]],
      ['palLo', 0x100, [/^7611-5\.26$/]],
      ['palHi', 0x100, [/^7611-5\.33$/]],
    ],
    assemble: (c) => ({
      main: cat(...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => c[`main${n}`])), bg: cat(c.bg0, c.bg1), fg: cat(c.fg0, c.fg1),
      palLo: c.palLo, palHi: c.palHi,
    }),
  },
  {
    Board: Phoenix,
    chips: [
      ...[45, 46, 47, 48, 49, 50, 51, 52].map((n, i) => [`main${i}`, 0x800, [new RegExp(`^(h\\d-)?ic${n}(\\.\\d?a)?$`)]]),
      ['bg0', 0x800, [/^ic23(\.3d)?$/]],
      ['bg1', 0x800, [/^ic24(\.4d)?$/]],
      ['fg0', 0x800, [/^(b1-)?ic39(\.3b)?$/]],
      ['fg1', 0x800, [/^(b2-)?ic40(\.4b)?$/]],
      ['palLo', 0x100, [/^ic40_b\.bin$/, /^mmi6301\.ic40$/]],
      ['palHi', 0x100, [/^ic41_a\.bin$/, /^mmi6301\.ic41$/]],
    ],
    assemble: (c) => ({
      main: cat(...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => c[`main${n}`])), bg: cat(c.bg0, c.bg1), fg: cat(c.fg0, c.fg1),
      palLo: c.palLo, palHi: c.palHi,
    }),
  },
  {
    Board: Berzerk,
    chips: [
      ['r0', 0x800, [/^1c-0/, /^rom0\.1c/]],
      ['r1', 0x800, [/^1d-1/, /^rom1\.1d/]],
      ['r2', 0x800, [/^3d-2/, /^rom2\.3d/]],
      ['r3', 0x800, [/^5d-3/, /^rom3\.5d/]],
      ['r4', 0x800, [/^6d-4/, /^rom4\.6d/]],
      ['r5', 0x800, [/^5c-5/, /^rom5\.5c/]],
    ],
    // 0800-0FFF is RAM; the program sits at 0000-07FF and 1000-37FF.
    assemble: (c) => ({ main: cat(c.r0, new Uint8Array(0x800), c.r1, c.r2, c.r3, c.r4, c.r5, new Uint8Array(0x800).fill(0xFF)) }),
  },
  {
    Board: Frenzy,
    chips: [
      ['r0', 0x1000, [/^1c-0/]],
      ['r1', 0x1000, [/^1d-1/]],
      ['r2', 0x1000, [/^3d-2/]],
      ['r3', 0x1000, [/^5d-3/]],
      ['r4', 0x1000, [/^6d-4/]],
    ],
    assemble: (c) => ({ main: cat(c.r0, c.r1, c.r2, c.r3), high: c.r4 }),
  },
  {
    Board: Timber,
    chips: [
      ...[0, 1, 2, 3].map((n) => [`main${n}`, null, [new RegExp(`^timpg${n}\\.bin$`)]]),
      ...[7, 8, 9].map((n) => [`sound${n}`, 0x1000, [new RegExp(`^tima${n}\\.bin$`)]]),
      ['bg0', 0x4000, [/^timbg0\.bin$/]],
      ['bg1', 0x4000, [/^timbg1\.bin$/]],
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [`fg${n}`, 0x4000, [new RegExp(`^timfg${n}\\.bin$`)]]),
      ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sound: cat(c.sound7, c.sound8, c.sound9),
      bg: cat(c.bg1, c.bg0), fg: cat(c.fg1, c.fg0, c.fg3, c.fg2, c.fg5, c.fg4, c.fg7, c.fg6), prom: c.prom,
    }),
  },
  {
    Board: SolarFox,
    chips: [
      ...['3b', '4b', '5b', '4d', '5d', '6d', '7d'].map((n, i) => [`main${i}`, 0x1000, [new RegExp(`^sfcpu\\.${n}$`)]]),
      ...['7a', '8a', '9a'].map((n, i) => [`sound${i}`, 0x1000, [new RegExp(`^sfsnd\\.${n}$`)]]),
      ['bg0', 0x1000, [/^sfcpu\.4g$/]],
      ['bg1', 0x1000, [/^sfcpu\.5g$/]],
      ...['1a', '1b', '1d', '1e'].map((n, i) => [`fg${i}`, 0x2000, [new RegExp(`^sfvid\\.${n}$`)]]),
      ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(...[0, 1, 2, 3, 4, 5, 6].map((n) => c[`main${n}`])), sound: cat(c.sound0, c.sound1, c.sound2),
      bg: cat(c.bg0, c.bg1), fg: cat(c.fg0, c.fg1, c.fg2, c.fg3), prom: c.prom,
    }),
  },
  {
    Board: Wacko,
    chips: [
      ...['2d', '3d', '4d', '5d'].map((n, i) => [`main${i}`, 0x2000, [new RegExp(`^wackocpu\\.${n}$`)]]),
      ...['7a', '8a', '9a'].map((n, i) => [`sound${i}`, 0x1000, [new RegExp(`^wackosnd\\.${n}$`)]]),
      ['bg0', 0x2000, [/^wackocpu\.3g$/]],
      ['bg1', 0x2000, [/^wackocpu\.4g$/]],
      ...['1e', '1d', '1b', '1a'].map((n, i) => [`fg${i}`, 0x2000, [new RegExp(`^wackovid\\.${n}$`)]]),
      ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sound: cat(c.sound0, c.sound1, c.sound2),
      bg: cat(c.bg0, c.bg1), fg: cat(c.fg0, c.fg1, c.fg2, c.fg3), prom: c.prom,
    }),
  },
  {
    Board: Kick,
    chips: [
      ...['1200a', '1300b', '1400c', '1500d', '1600e', '1700f'].map((n, i) => [`main${i}`, 0x1000, [new RegExp(`^${n}`)]]),
      ...['4200-a', '4300-b', '4400-c', '4500-d'].map((n, i) => [`sound${i}`, 0x1000, [new RegExp(`^${n}`)]]),
      ['bg0', 0x1000, [/^1800g/]],
      ['bg1', 0x1000, [/^1900h/]],
      ...['2600a', '2700b', '2800c', '2900d'].map((n, i) => [`fg${i}`, 0x2000, [new RegExp(`^${n}`)]]),
      ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3, c.main4, c.main5), sound: cat(c.sound0, c.sound1, c.sound2, c.sound3),
      bg: cat(c.bg0, c.bg1), fg: cat(c.fg0, c.fg1, c.fg2, c.fg3), prom: c.prom,
    }),
  },
  {
    Board: SatansHollow,
    chips: [
      ...[0, 1, 2, 3, 4, 5].map((n) => [`main${n}`, 0x2000, [new RegExp(`^sh-pro\\.0${n}`)]]),
      ['sound0', 0x1000, [/^sh-snd\.01/, /^snd-0\.a7/]],
      ['sound1', 0x1000, [/^sh-snd\.02/, /^snd-1\.a8/]],
      ['sound2', 0x1000, [/^sh-snd\.03/, /^snd-2\.a9/]],
      ['bg0', 0x2000, [/^sh-bg\.00/]],
      ['bg1', 0x2000, [/^sh-bg\.01/]],
      ...[0, 1, 2, 3].map((n) => [`fg${n}`, 0x2000, [new RegExp(`^sh-fg\\.0${n}`)]]),
      ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3, c.main4, c.main5), sound: cat(c.sound0, c.sound1, c.sound2),
      bg: cat(c.bg0, c.bg1), fg: cat(c.fg0, c.fg1, c.fg2, c.fg3), prom: c.prom,
    }),
  },
  {
    Board: TwoTigers,
    chips: [
      ...[2, 3, 4, 5].map((n) => [`main${n}`, 0x2000, [new RegExp(`^cpu_d${n}`)]]),
      ...[7, 8, 9].map((n) => [`sound${n}`, 0x1000, [new RegExp(`^ssio_a${n}`)]]),
      ['bg0', 0x2000, [/^2tgrbg0/]], ['bg1', 0x2000, [/^2tgrbg1/]],
      ...['d', 'c', 'b', 'a'].map((n) => [`fg${n}`, 0x2000, [new RegExp(`^vid_${n}1`)]]),
    ],
    assemble: (c) => ({
      main: cat(c.main2, c.main3, c.main4, c.main5), sound: cat(c.sound7, c.sound8, c.sound9),
      bg: cat(c.bg0, c.bg1), fg: cat(c.fgd, c.fgc, c.fgb, c.fga),
    }),
  },
  {
    Board: Tron,
    chips: [
      ...['a', 'b', 'c', 'd', 'e', 'f'].map((n) => [`main_${n}`, 0x2000, [new RegExp(`^scpu_pg${n}`)]]),
      ['sound0', 0x1000, [/^ssi_0a/]],
      ['sound1', 0x1000, [/^ssi_0b/]],
      ['sound2', 0x1000, [/^ssi_0c/]],
      ['bg0', 0x2000, [/^scpu_bgg/]],
      ['bg1', 0x2000, [/^scpu_bgh/]],
      ...[3, 2, 1, 0].map((n) => [`fg${n}`, 0x2000, [new RegExp(`^vg_${n}\\.`)]]),
      ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.main_a, c.main_b, c.main_c, c.main_d, c.main_e, c.main_f), sound: cat(c.sound0, c.sound1, c.sound2),
      bg: cat(c.bg0, c.bg1), fg: cat(c.fg3, c.fg2, c.fg1, c.fg0), prom: c.prom,
    }),
  },
  {
    Board: DominoMan,
    chips: [
      ...[0, 1, 2, 3].map((n) => [`main${n}`, 0x2000, [new RegExp(`^dmanpg${n}\\.bin$`)]]),
      ...[7, 8, 9, 10].map((n) => [`sound${n}`, 0x1000, [new RegExp(`^dm-a${n}\\.snd$`)]]),
      ['bg0', 0x2000, [/^dmanbg0\.bin$/]],
      ['bg1', 0x2000, [/^dmanbg1\.bin$/]],
      ...[0, 1, 2, 3].map((n) => [`fg${n}`, 0x2000, [new RegExp(`^dmanfg${n}\\.bin$`)]]),
      ['prom', 0x20, [/^82s123/]],
    ],
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sound: cat(c.sound7, c.sound8, c.sound9, c.sound10),
      bg: cat(c.bg0, c.bg1), fg: cat(c.fg0, c.fg1, c.fg2, c.fg3), prom: c.prom,
    }),
  },
  {
    Board: Tapper,
    chips: [
      ['main0', 0x4000, [/^tappg0/]],
      ['main1', 0x4000, [/^tappg1/]],
      ['main2', 0x4000, [/^tappg2/]],
      ['main3', 0x2000, [/^tappg3/]],
      ['sound0', 0x1000, [/^tapsnda7/]],
      ['sound1', 0x1000, [/^tapsnda8/]],
      ['sound2', 0x1000, [/^tapsnda9/]],
      ['sound3', 0x1000, [/^tapsda10/]],
      ['bg0', 0x4000, [/^tapbg0/]],
      ['bg1', 0x4000, [/^tapbg1/]],
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [`fg${n}`, 0x4000, [new RegExp(`^tapfg${n}`)]]),
      ['prom', 0x20, [/^5784$/, /^82s123/]],
    ],
    // The graphics chips are wired in pairs, the odd-numbered one first.
    assemble: (c) => ({
      main: cat(c.main0, c.main1, c.main2, c.main3), sound: cat(c.sound0, c.sound1, c.sound2, c.sound3),
      bg: cat(c.bg1, c.bg0), fg: cat(c.fg1, c.fg0, c.fg3, c.fg2, c.fg5, c.fg4, c.fg7, c.fg6), prom: c.prom,
    }),
  },
  {
    Board: AsteroidsDeluxe,
    chips: [['p0', 0x800, [/^036430\./]], ['p1', 0x800, [/^036431\./]], ['p2', 0x800, [/^036432\./]], ['p3', 0x800, [/^036433\./]],
      ['v0', 0x800, [/^036800\./]], ['v1', 0x800, [/^036799\./]]],
    assemble: (c) => ({ main: cat(c.p0, c.p1, c.p2, c.p3), vector: cat(c.v0, c.v1) }),
  },
  {
    Board: LunarLander,
    chips: [['p0', 0x800, [/^034572\./]], ['p1', 0x800, [/^034571\./]], ['p2', 0x800, [/^034570\./]], ['p3', 0x800, [/^034569\./]],
      ['v0', 0x800, [/^034599\./]], ['v1', 0x800, [/^034598\./]]],
    assemble: (c) => ({ main: cat(c.p0, c.p1, c.p2, c.p3), vector: cat(c.v0, c.v1) }),
  },
  {
    Board: Asteroids,
    chips: [
      ['p0', 0x800, [/^035145\.02$/]],
      ['p1', 0x800, [/^035144\.02$/]],
      ['p2', 0x800, [/^035143\.02$/]],
      ['vector', 0x800, [/^035127\.02$/]],
    ],
    assemble: (c) => ({ main: cat(c.p0, c.p1, c.p2), vector: c.vector }),
  },
  {
    Board: Tempest,
    chips: [
      ...['113', '114', '115', '316', '217', '118', '119', '120', '121', '222', '123', '124']
        .map((n) => [`t${n}`, 0x800, [new RegExp(`^136002[.-]${n}`)]]),
    ],
    assemble: (c) => ({
      main: cat(...['113', '114', '115', '316', '217', '118', '119', '120', '121', '222'].map((n) => c[`t${n}`])),
      vector: cat(c.t123, c.t124),
    }),
  },
  {
    Board: RedBaron,
    chips: [['p0', 0x1000, [/^037587\./]], ['p1', 0x800, [/^037000\./]], ...['036998', '036997', '036996', '036995'].map((n) => [n, 0x800, [new RegExp(`^${n}\\.`)]]),
      ['v0', 0x800, [/^037006\./]], ['v1', 0x800, [/^037007\./]]],
    assemble: (c) => {
      const main = new Uint8Array(0x3800);                   // 4800-7FFF
      main.set(c.p0.subarray(0, 0x800), 0); main.set(c.p1, 0x800); main.set(c.p0.subarray(0x800), 0x1000);
      ['036998', '036997', '036996', '036995'].forEach((n, k) => main.set(c[n], 0x1800 + k * 0x800));
      return { main, vector: cat(c.v0, c.v1) };
    },
  },
  ...[
    // Atari color vector games: [Board, set prefix, [file, address]...] (the top ROM repeats up to FFFF).
    [BlackWidow, '136017', [['107', 0x2800], ['108', 0x3000], ['109', 0x4000], ['110', 0x5000], ['101', 0x9000], ['102', 0xA000], ['103', 0xB000], ['104', 0xC000], ['105', 0xD000], ['106', 0xE000]]],
    [Gravitar, '136010', [['210', 0x2800], ['207', 0x3000], ['208', 0x4000], ['309', 0x5000], ['301', 0x9000], ['302', 0xA000], ['303', 0xB000], ['304', 0xC000], ['305', 0xD000], ['306', 0xE000]]],
    [SpaceDuel, '136006', [['106', 0x2800], ['107', 0x3000], ['201', 0x4000], ['102', 0x5000], ['103', 0x6000], ['104', 0x7000], ['105', 0x8000]]],
  ].map(([Board, prefix, parts]) => ({
    Board,
    chips: parts.map(([n]) => [n, null, [new RegExp(`^${prefix}\\.${n}$`)]]),
    assemble: (c) => {
      const mem = new Uint8Array(0x10000);
      for (const [n, at] of parts) mem.set(c[n], at);
      const last = parts[parts.length - 1];
      for (let a = last[1] + 0x1000; a < 0x10000; a += 0x1000) mem.set(c[last[0]], a);
      return { mem };
    },
  })),
  {
    Board: Battlezone,
    chips: ['414', '413', '412', '411', '410', '409', '422', '421']
      .map((n) => [`b${n}`, 0x800, [new RegExp(`^036${n}[.-]01`)]]),
    assemble: (c) => ({
      main: cat(...['414', '413', '412', '411', '410', '409'].map((n) => c[`b${n}`])),
      vector: cat(c.b422, c.b421),
    }),
  },
  {
    // Kangaroo (Sun Electronics): program tvg_75-80, sound tvg_81, the bitmap pictures tvg_83-86 (v0 v2 | v1 v3).
    // tvg_82 is the MB8841 microcontroller, not emulated.
    Board: Kangaroo,
    chips: ['75', '76', '77', '78', '79', '80', '81', '83', '84', '85', '86'].map((n) => [`k${n}`, 0x1000, [new RegExp(`^tvg_${n}\\.`)]]),
    assemble: (c) => ({
      main: cat(c.k75, c.k76, c.k77, c.k78, c.k79, c.k80), sound: c.k81, gfx: cat(c.k83, c.k85, c.k84, c.k86),
    }),
  },
  {
    // Return of the Jedi: program 14f/13f, the banked 13d/13b/13a, sound 01c/01a, text 11t, background 06r/06n,
    // motion objects 01h/01f/01m/01k and the two smoothing PROMs. (Named by board position, as in this ROM set.)
    Board: ReturnOfTheJedi,
    chips: ['14f', '13f', '13d', '13b', '13a', '01c', '01a', '11t', '06r', '06n', '01h', '01f', '01m', '01k']
      .map((n) => [`j${n}`, null, [new RegExp(`^(136030-\\d+\\.)?${n}(_\\d+\\.bin)?$`)]])
      .concat([['p117', 0x400, [/^136030[.-]117/]], ['p118', 0x400, [/^136030[.-]118/]]]),
    assemble: (c) => ({
      main: cat(c.j14f, c.j13f), banks: cat(c.j13d, c.j13b, c.j13a), sound: cat(c.j01c, c.j01a),
      chars: c.j11t, tiles: cat(c.j06r, c.j06n), sprites: cat(c.j01h, c.j01f, c.j01m, c.j01k), smooth: cat(c.p117, c.p118),
    }),
  },
  {
    // The Empire Strikes Back: each 16K program chip holds two 8K pages; 105/106 are the slapstic's four pages.
    Board: EmpireStrikesBack,
    chips: ['101', '102', '203', '104', '105', '106', '107', '108', '109', '110', '111', '112', '113']
      .map((n) => [`e${n}`, null, [new RegExp(`^136031[.-]${n}`)]]),
    assemble: (c) => {
      const lo = (r) => r.subarray(0, 0x2000), hi = (r) => r.subarray(0x2000, 0x4000);
      return {
        banked: c.e101, slap: cat(c.e105, c.e106), vector: c.e111,
        hi: cat(lo(c.e102), lo(c.e203), lo(c.e104), hi(c.e102), hi(c.e203), hi(c.e104)),
        sound: cat(lo(c.e113), lo(c.e112)), soundHi: cat(hi(c.e113), hi(c.e112)),
        prom: cat(c.e110, c.e109, c.e108, c.e107),
      };
    },
  },
  {
    Board: StarWars,
    chips: [['105', 0x1000], ['214', 0x4000], ['102', 0x2000], ['203', 0x2000], ['104', 0x2000], ['206', 0x2000],
      ['107', 0x2000], ['208', 0x2000], ['110', 0x400], ['111', 0x400], ['112', 0x400], ['113', 0x400]]
      .map(([n, size]) => [`s${n}`, size, [new RegExp(`^136021[.-]${n}`)]]),
    assemble: (c) => ({
      main: cat(c.s102, c.s203, c.s104, c.s206), banked: c.s214, vector: c.s105,
      sound: cat(c.s107, c.s208), prom: cat(c.s110, c.s111, c.s112, c.s113),
    }),
  },
  // Cinematronics: [Board, [even, odd] ROM pairs per bank]
  ...[
    [StarCastle, [['starcas3\\.t7', 'starcas3\\.p7'], ['starcas3\\.u7', 'starcas3\\.r7']]],
    [RipOff, [['ripoff\\.t7', 'ripoff\\.p7'], ['ripoff\\.u7', 'ripoff\\.r7']]],
    [ArmorAttack, [['ar414le\\.t6', 'ar414lo\\.p6'], ['ar414ue\\.u6', 'ar414uo\\.r6']]],
    [SolarQuest, [['solar\\.6t', 'solar\\.6p'], ['solar\\.6u', 'solar\\.6r']]],
  ].map(([Board, banks]) => ({
    Board,
    chips: banks.flatMap(([e, o], i) => [[`e${i}`, null, [new RegExp(`^${e}$`)]], [`o${i}`, null, [new RegExp(`^${o}$`)]]]),
    assemble: (c) => ({ main: cat(...banks.map((_, i) => interleave(c[`e${i}`], c[`o${i}`]))) }),
  })),
  {
    Board: Ajax,
    chips: [
      ['n11', 0x10000, [/^770_[mlk]01\.n11$/]], ['n12', 0x10000, [/^770_[lk]02\.n12$/]],
      ['i16', 0x8000, [/^770_[lk]05\.i16$/]], ['g16', 0x10000, [/^770_f04\.g16$/]], ['sound', 0x8000, [/^770_h03\.f16$/]],
      ['c13', 0x40000, [/^770c13/]], ['c12', 0x40000, [/^770c12/]], ['c09', 0x80000, [/^770c09/]], ['c08', 0x80000, [/^770c08/]],
      ['c06', 0x40000, [/^770c06/]], ['c07', 0x40000, [/^770c07/]], ['c10', 0x40000, [/^770c10/]], ['c11', 0x80000, [/^770c11/]],
    ],
    assemble: (c) => {
      const main = new Uint8Array(0x28000);
      main.set(c.n11.subarray(0, 0x8000), 0x10000); main.set(c.n11.subarray(0x8000), 0x8000); main.set(c.n12, 0x18000);
      const sub = new Uint8Array(0x22000);
      sub.set(c.i16.subarray(0, 0x2000), 0x20000); sub.set(c.i16.subarray(0x2000), 0xA000); sub.set(c.g16, 0x10000);
      return { main, sub, sound: c.sound, tiles: cat(c.c13, c.c12), sprites: cat(c.c09, c.c08), zoom: cat(c.c06, c.c07),
        samples1: c.c10, samples2: c.c11 };
    },
  },
  {
    Board: CrimeFighters,
    chips: [
      ['f24', 0x20000, [/^821l02\.f24$/]], ['sound', 0x8000, [/^821l01\.h4$/]],
      ['t0', 0x40000, [/^821k06\.k13$/]], ['t1', 0x40000, [/^821k07\.k19$/]], ['s0', 0x80000, [/^821k04\.k2$/]], ['s1', 0x80000, [/^821k05\.k8$/]],
      ['samples', 0x40000, [/^821k03\.e5$/]],
    ],
    assemble: (c) => {
      const main = new Uint8Array(0x28000);
      main.set(c.f24.subarray(0, 0x18000), 0x10000); main.set(c.f24.subarray(0x18000), 0x8000);
      return { main, sound: c.sound, tiles: cat(c.t0, c.t1), sprites: cat(c.s0, c.s1), samples: c.samples };
    },
  },
  {
    Board: SuperContra,
    chips: [
      ['k11', 0x10000, [/e02\.k11$/]], ['k13', 0x10000, [/e03\.k13$/]], ['sound', 0x8000, [/^775-c01\.bin$/]],
      ...['a07a', 'a07e', 'f07c', 'f07g', 'f07d', 'f07h', 'a08a', 'a08e', 'f08c', 'f08g', 'f08d', 'f08h',
        'a05a', 'a05e', 'a05b', 'a05f', 'f05c', 'f05g', 'f05d', 'f05h', 'a06a', 'a06e', 'a06b', 'a06f', 'f06c', 'f06g', 'f06d', 'f06h',
        'a04a', 'a04b', 'a04c', 'a04d', 'f04e', 'f04f', 'f04g', 'f04h'].map((n) => [n, null, [new RegExp(`^775-${n}\\.bin$`)]]),
    ],
    assemble: (c) => {
      const main = new Uint8Array(0x30800);
      main.set(c.k11.subarray(0, 0x8000), 0x10000); main.set(c.k11.subarray(0x8000), 0x8000); main.set(c.k13, 0x20000);
      // 16-bit ROM pairs: [even, odd, offset]
      const build = (size, pairs) => { const r = new Uint8Array(size); for (const [e, o, at] of pairs) { const ev = c[e], od = c[o]; for (let i = 0; i < ev.length; i++) { r[at + i * 2] = ev[i]; r[at + i * 2 + 1] = od[i]; } } return r; };
      const tiles = build(0x100000, [['a07a', 'a07e', 0], ['f07c', 'f07g', 0x40000], ['f07d', 'f07h', 0x60000],
        ['a08a', 'a08e', 0x80000], ['f08c', 'f08g', 0xC0000], ['f08d', 'f08h', 0xE0000]]);
      const sprites = build(0x100000, [['a05a', 'a05e', 0], ['a05b', 'a05f', 0x20000], ['f05c', 'f05g', 0x40000], ['f05d', 'f05h', 0x60000],
        ['a06a', 'a06e', 0x80000], ['a06b', 'a06f', 0xA0000], ['f06c', 'f06g', 0xC0000], ['f06d', 'f06h', 0xE0000]]);
      return { main, sound: c.sound, tiles, sprites, samples: cat(c.a04a, c.a04b, c.a04c, c.a04d, c.f04e, c.f04f, c.f04g, c.f04h) };
    },
  },
  {
    Board: GangBusters,
    chips: [
      ['k13', 0x10000, [/^878n02/]], ['k15', 0x10000, [/^878j03/]], ['sound', 0x8000, [/^878h01/]],
      ['t0', 0x40000, [/^878c07/]], ['t1', 0x40000, [/^878c08/]], ['s0', 0x40000, [/^878c05/]], ['s1', 0x40000, [/^878c06/]], ['samples', 0x40000, [/^878c04/]],
    ],
    assemble: (c) => {
      const main = new Uint8Array(0x30800);
      main.set(c.k13.subarray(0, 0x8000), 0x10000); main.set(c.k13.subarray(0, 0x8000), 0x18000);   // banked, and mirrored
      main.set(c.k13.subarray(0x8000), 0x8000); main.set(c.k15, 0x20000);
      return { main, sound: c.sound, tiles: cat(c.t0, c.t1), sprites: cat(c.s0, c.s1), samples: c.samples };
    },
  },
  {
    Board: BottomOfTheNinth,
    chips: [
      ['k17', 0x10000, [/^891n03\.k17$/]], ['k15', 0x10000, [/^891-t02\.k15$/]], ['sound', 0x8000, [/^891j01\.g8$/]],
      ...['10c', '10a', '10d', '10b', '09c', '09a', '09d', '09b', '06e', '06a', '06f', '06b', '06g', '06c', '06h', '06d',
        '05e', '05a', '05f', '05b', '05g', '05c', '05h', '05d', '07a', '07b', '08a', '08b', '08c', '08d', '04a', '04b', '04c', '04d']
        .map((n) => [`e${n}`, 0x10000, [new RegExp(`^891e${n}$`)]]),
    ],
    assemble: (c) => {
      const main = new Uint8Array(0x28000);
      main.set(c.k17, 0x10000); main.set(c.k15.subarray(0, 0x8000), 0x20000); main.set(c.k15.subarray(0x8000), 0x8000);
      const pairs = (names) => { const r = new Uint8Array(names.length * 0x10000); for (let k = 0; k < names.length; k += 2) { const ev = c[`e${names[k]}`], od = c[`e${names[k + 1]}`]; for (let i = 0; i < 0x10000; i++) { r[k * 0x10000 + i * 2] = ev[i]; r[k * 0x10000 + i * 2 + 1] = od[i]; } } return r; };
      return {
        main, sound: c.sound,
        tiles: pairs(['10c', '10a', '10d', '10b', '09c', '09a', '09d', '09b']),
        sprites: pairs(['06e', '06a', '06f', '06b', '06g', '06c', '06h', '06d', '05e', '05a', '05f', '05b', '05g', '05c', '05h', '05d']),
        zoom: cat(c.e07a, c.e07b), samples1: cat(c.e08a, c.e08b, c.e08c, c.e08d), samples2: cat(c.e04a, c.e04b, c.e04c, c.e04d),
      };
    },
  },
  {
    Board: TMNT,
    chips: [
      ['x23', 0x20000, [/^963-x23/]], ['x24', 0x20000, [/^963-x24/]], ['x21', 0x10000, [/^963-x21/]], ['x22', 0x10000, [/^963-x22/]],
      ['sound', 0x8000, [/^963-?e20/]], ['a28', 0x80000, [/^963-?a28/]], ['a29', 0x80000, [/^963-?a29/]],
      ['a17', 0x80000, [/^963-?a17/]], ['a18', 0x80000, [/^963-?a18/]], ['a15', 0x80000, [/^963-?a15/]], ['a16', 0x80000, [/^963-?a16/]],
      ['prom', 0x100, [/^963-?a30/]], ['a26', 0x20000, [/^963-?a26/]], ['a27', 0x20000, [/^963-?a27/]], ['a25', 0x80000, [/^963-?a25/]],
    ],
    assemble: (c) => ({
      main: cat(interleave(c.x23, c.x24), interleave(c.x21, c.x22)), sound: c.sound,
      tiles: cat(c.a28, c.a29), sprites: cat(c.a17, c.a18, c.a15, c.a16), prom: c.prom,
      samples: c.a26, speech: c.a27, title: c.a25,
    }),
  },
  {
    Board: MissingInAction,
    chips: [
      ['t20', 0x20000, [/^808t20/]], ['t21', 0x20000, [/^808t21/]], ['sound', 0x8000, [/^808e03/]],
      ['e12', 0x10000, [/^808e12/]], ['e13', 0x10000, [/^808e13/]], ['e22', 0x10000, [/^808e22/]], ['e23', 0x10000, [/^808e23/]],
      ['d17', 0x80000, [/^808d17/]], ['d15', 0x80000, [/^808d15/]], ['samples', 0x20000, [/^808d01/]],
    ],
    assemble: (c) => ({
      main: interleave(c.t20, c.t21), sound: c.sound,
      tiles: cat(interleave(c.e12, c.e13), interleave(c.e22, c.e23)), sprites: cat(c.d17, c.d15), samples: c.samples,
    }),
  },
  {
    Board: Aliens,
    chips: [
      ['e24', 0x10000, [/^e24_j02\.bin$/]], ['c24', 0x20000, [/^c24_j01\.bin$/]], ['sound', 0x8000, [/^g04_b03\.bin$/]],
      ['t0', 0x80000, [/^k13_b11\.bin$/]], ['t1', 0x40000, [/^j13_b07\.bin$/]], ['t2', 0x80000, [/^k19_b12\.bin$/]], ['t3', 0x40000, [/^j19_b08\.bin$/]],
      ['s0', 0x80000, [/^k08_b10\.bin$/]], ['s1', 0x40000, [/^j08_b06\.bin$/]], ['s2', 0x80000, [/^k02_b09\.bin$/]], ['s3', 0x40000, [/^j02_b05\.bin$/]],
      ['samples', 0x40000, [/^875b04\.bin$/]],
    ],
    assemble: (c) => {
      const main = new Uint8Array(0x38000);
      main.set(c.e24.subarray(0, 0x8000), 0x10000); main.set(c.e24.subarray(0x8000), 0x8000); main.set(c.c24, 0x18000);
      // Each graphics half: a 512K and a 256K ROM, the rest empty.
      const gfx = (a, b, c2, d) => { const r = new Uint8Array(0x200000); r.set(a, 0); r.set(b, 0x80000); r.set(c2, 0x100000); r.set(d, 0x180000); return r; };
      return { main, sound: c.sound, tiles: gfx(c.t0, c.t1, c.t2, c.t3), sprites: gfx(c.s0, c.s1, c.s2, c.s3), samples: c.samples };
    },
  },
  {
    Board: RoboCop,
    chips: [
      ['m05', 0x10000, [/^e[pm]05/]], ['m01', 0x10000, [/^e[pm]01/]], ['m04', 0x10000, [/^ep04/]], ['m00', 0x10000, [/^ep00/]],
      ['sound', 0x8000, [/^ep03/]],
      ['sub', 0x200, [/^en_24\.a2$/]],
      ...[23, 22, 20, 21, 18, 19, 14, 15, 16, 17, 7, 6, 11, 10, 9, 8, 13, 12, 2].map((n) => [`g${n}`, null, [new RegExp(`^ep${String(n).padStart(2, '0')}$`)]]),
    ],
    assemble: (c) => {
      const sub = new Uint8Array(0x10000); sub.set(c.sub, 0x1E00);
      // Sprites: a 64K and a 32K ROM per plane quarter, the 32K one followed by a gap.
      const sprites = new Uint8Array(0x80000);
      [[7, 0], [6, 0x10000], [11, 0x20000], [10, 0x30000], [9, 0x40000], [8, 0x50000], [13, 0x60000], [12, 0x70000]].forEach(([n, at]) => sprites.set(c[`g${n}`], at));
      return {
        main: cat(interleave(c.m05, c.m01), interleave(c.m04, c.m00)), sound: c.sound, sub,
        chars: cat(c.g23, c.g22), tiles2: cat(c.g20, c.g21, c.g18, c.g19), tiles3: cat(c.g14, c.g15, c.g16, c.g17),
        sprites, samples: c.g2,
      };
    },
  },
  {
    Board: Kicker,
    chips: [['d9', 0x2000, [/^477-?l03\.d9$/]], ['d10', 0x4000, [/^477-?l04\.d10$/]], ['d11', 0x4000, [/^477-?l05\.d11$/]],
      ['a10', 0x2000, [/^477-?k06\.a10$/]], ['a11', 0x2000, [/^477-?k07\.a11$/]], ['h15', 0x4000, [/^477-?k02\.h15$/]], ['h14', 0x4000, [/^477-?k01\.h14$/]],
      ['r', 0x100, [/^477j10\.a12$/]], ['g', 0x100, [/^477j11\.a13$/]], ['b', 0x100, [/^477j12\.a14$/]],
      ['clut', 0x100, [/^477j09\.b8$/]], ['slut', 0x100, [/^477j08\.f16$/]]],
    assemble: (c) => ({
      main: cat(c.d9, c.d10, c.d11), chars: cat(c.a10, c.a11), sprites: cat(c.h15, c.h14),
      red: c.r, green: c.g, blue: c.b, charLut: c.clut, spriteLut: c.slut,
    }),
  },
  {
    Board: ShaolinsRoad,
    chips: [['d8', 0x2000, [/^kikrd8/]], ['d9', 0x4000, [/^kikrd9/]], ['d11', 0x4000, [/^kikrd11/]],
      ['c6', 0x2000, [/^shaolins\.6$/]], ['c7', 0x2000, [/^shaolins\.7$/]], ['h14', 0x4000, [/^kikrh14/]], ['h13', 0x4000, [/^kikrh13/]],
      ['r', 0x100, [/^kicker\.a12$/]], ['g', 0x100, [/^kicker\.a13$/]], ['b', 0x100, [/^kicker\.a14$/]],
      ['clut', 0x100, [/^kicker\.b8$/]], ['slut', 0x100, [/^kicker\.f16$/]]],
    assemble: (c) => ({
      main: cat(c.d8, c.d9, c.d11), chars: cat(c.c6, c.c7), sprites: cat(c.h14, c.h13),
      red: c.r, green: c.g, blue: c.b, charLut: c.clut, spriteLut: c.slut,
    }),
  },
  {
    // Captain America and The Avengers (Asia Rev 1.4). The ARM program is byte-interleaved four ways
    // (little-endian words); each 256-color tile ROM is split in four 256K pieces spread 1.25M apart;
    // both tile regions are decrypted (Data East chip 56).
    Board: CaptainAmerica,
    chips: [['p0', 0x20000, [/^hn_00-4\.1e$/]], ['p1', 0x20000, [/^hn_01-4\.1h$/]], ['p2', 0x20000, [/^hn_02-4\.1k$/]], ['p3', 0x20000, [/^hn_03-4\.1m$/]],
      ['p4', 0x20000, [/^man-12\.3e$/]], ['p5', 0x20000, [/^man-13\.3h$/]], ['p6', 0x20000, [/^man-14\.3k$/]], ['p7', 0x20000, [/^man-15\.3m$/]],
      ['snd', 0x10000, [/^hj_08\.17k$/]], ['chars', 0x80000, [/^man-00\.8a$/]],
      ...[5, 4, 3, 2, 1].map((n) => [`t${n}`, 0x100000, [new RegExp(`^man-0${n}\\.`)]]),
      ...[6, 7, 8, 9].map((n) => [`s${n}`, 0x100000, [new RegExp(`^man-0${n}\\.`)]]),
      ['o0', 0x80000, [/^man-10\.14k$|^mbh-10/]], ['o1', 0x80000, [/^man-11\.16k$|^mbh-11/]]],
    assemble: (c) => {
      const main = new Uint8Array(0x100000);
      [['p0', 'p1', 'p2', 'p3', 0], ['p4', 'p5', 'p6', 'p7', 0x80000]].forEach(([a, b, d, e, at]) => {
        for (let i = 0; i < 0x20000; i++) { main[at + 4 * i] = c[a][i]; main[at + 4 * i + 1] = c[b][i]; main[at + 4 * i + 2] = c[d][i]; main[at + 4 * i + 3] = c[e][i]; }
      });
      const chars = c.chars.slice();
      deco56Decrypt(chars);
      const tiles8 = new Uint8Array(0x500000);
      [5, 4, 3, 2, 1].forEach((n, k) => { for (let j = 0; j < 4; j++) tiles8.set(c[`t${n}`].subarray(j * 0x40000, (j + 1) * 0x40000), k * 0x40000 + j * 0x140000); });
      deco56Decrypt(tiles8);
      const sprites = new Uint8Array(0x400000);
      for (let i = 0; i < 0x100000; i++) { sprites[2 * i] = c.s6[i]; sprites[2 * i + 1] = c.s7[i]; sprites[0x200000 + 2 * i] = c.s8[i]; sprites[0x200001 + 2 * i] = c.s9[i]; }
      return { main, sound: c.snd, chars, tiles8, sprites, oki0: c.o0, oki1: c.o1 };
    },
  },
  {
    // Marvel Super Heroes (Euro 951024). Program ROMs hold byte-swapped words; each graphics ROM gives
    // a 2-byte group every 8 bytes, then each 2M bank is "unshuffled" (CPS-2's address wiring).
    Board: MarvelSuperHeroes,
    chips: [...['mshe.03e', 'mshe.04e', 'msh.05', 'msh.06b', 'msh.07a', 'msh.08a', 'msh.09a', 'msh.10b'].map((n) => [n, 0x80000, [new RegExp(`^${n.replace('.', '\\.')}$`)]]),
      ...[13, 14, 15, 16, 17, 18, 19, 20].map((n) => [`g${n}`, 0x400000, [new RegExp(`^msh\\.${n}m?$`)]]),
      ['s01', 0x20000, [/^msh\.01$/]], ['s02', 0x20000, [/^msh\.02$/]], ['q11', 0x200000, [/^msh\.11m?$/]], ['q12', 0x200000, [/^msh\.12m?$/]]],
    assemble: (c) => {
      const main = new Uint8Array(0x400000);
      ['mshe.03e', 'mshe.04e', 'msh.05', 'msh.06b', 'msh.07a', 'msh.08a', 'msh.09a', 'msh.10b'].forEach((n, i) => {
        const r = c[n]; for (let k = 0; k < r.length; k += 2) { main[i * 0x80000 + k] = r[k + 1]; main[i * 0x80000 + k + 1] = r[k]; }
      });
      const gfx = new Uint8Array(0x2000000);
      [[13, 0], [15, 2], [17, 4], [19, 6], [14, 0x1000000], [16, 0x1000002], [18, 0x1000004], [20, 0x1000006]].forEach(([n, at]) => {
        const r = c[`g${n}`]; for (let i = 0; i < r.length; i += 2) { gfx[at + i * 4] = r[i]; gfx[at + i * 4 + 1] = r[i + 1]; }
      });
      for (let b = 0; b < gfx.length; b += 0x200000) unshuffle(gfx, b, 0x200000 / 8);
      const sound = new Uint8Array(0x50000);
      sound.set(c.s01.subarray(0, 0x8000), 0); sound.set(c.s01.subarray(0x8000), 0x10000); sound.set(c.s02, 0x28000);
      const samples = cat(c.q11, c.q12);
      for (let i = 0; i < samples.length; i += 2) { const x = samples[i]; samples[i] = samples[i + 1]; samples[i + 1] = x; }
      return { main, gfx, sound, samples };
    },
  },
  {
    // Blades of Steel (version E, joystick): the program ROM's first half is the banked area, the second the fixed 8000-FFFF.
    Board: BladesOfSteel,
    chips: [['prg', 0x10000, [/^797e01/]], ['snd', 0x8000, [/^797c02/]], ['t', 0x40000, [/^797a05/]], ['s', 0x40000, [/^797a06/]],
      ['lut', 0x100, [/^797a07/]], ['v3', 0x80000, [/^797a03/]], ['v4', 0x40000, [/^797a04/]]],
    assemble: (c) => {
      const main = new Uint8Array(0x18000);
      main.set(c.prg.subarray(0x8000), 0x8000); main.set(c.prg.subarray(0, 0x8000), 0x10000);
      return { main, sound: c.snd, tiles: c.t, sprites: c.s, spriteLut: c.lut, speech: cat(c.v3, c.v4) };
    },
  },
  {
    // Salamander (version D). MAME 2003 names the chips by board location ("18b.bin"), newer sets "587-d02.18b".
    Board: Salamander,
    chips: [['b18', 0x10000, [/^(587-d02\.)?18b(\.bin)?$/]], ['c18', 0x10000, [/^(587-d05\.)?18c(\.bin)?$/]],
      ['b17', 0x20000, [/^(587-c03\.)?17b(\.bin)?$/]], ['c17', 0x20000, [/^(587-c06\.)?17c(\.bin)?$/]],
      ['snd', 0x8000, [/^(587-d09\.)?11j(\.bin)?$/]], ['vlm', 0x4000, [/^(587-d08\.)?8g(\.bin)?$/]], ['pcm', 0x20000, [/^(587-c01\.)?10a(\.bin)?$/]]],
    assemble: (c) => {
      const main = new Uint8Array(0x80000);
      main.set(interleave(c.b18, c.c18), 0); main.set(interleave(c.b17, c.c17), 0x40000);
      return { main, sound: c.snd, speech: c.vlm, samples: c.pcm };
    },
  },
  {
    // Crazy Climber (US): program cc11-cc07, tiles/sprites cc06/cc04 (set 1) and cc05/cc03 (set 2), each a
    // 2K chip in a 4K slot; the big sprite cc02/cc01; the three palette PROMs; voice samples cc13/cc12.
    Board: CrazyClimber,
    chips: [...['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13'].map((n) => [`cc${n}`, null, [new RegExp(`^cc${n}$`)]]),
      ...[1, 2, 3].map((n) => [`pr${n}`, 0x20, [new RegExp(`^cclimber\\.pr${n}$`)]])],
    assemble: (c) => ({
      main: cat(c.cc11, c.cc10, c.cc09, c.cc08, c.cc07),
      gfx: placeAt(0x4000, [[0, c.cc06], [0x1000, c.cc04], [0x2000, c.cc05], [0x3000, c.cc03]]),
      big: cat(c.cc02, c.cc01), palette: cat(c.pr1, c.pr2, c.pr3), samples: cat(c.cc13, c.cc12),
    }),
  },
  {
    // Crazy Kong: program d05-07 to n05-12, tiles n11-06/k11-04/l11-05/h11-03, the big sprite c11-02/a11-01,
    // palette PROMs v6/u6/t6, voice samples cc13j/cc12j.
    Board: CrazyKong,
    chips: [...['d05-07', 'f05-08', 'h05-09', 'k05-10', 'l05-11', 'n05-12', 'n11-06', 'k11-04', 'l11-05', 'h11-03'].map((n) => [n, 0x1000, [new RegExp(`^${n}\\.bin$`)]]),
      ['c11', 0x800, [/^c11-02\.bin$/]], ['a11', 0x800, [/^a11-01\.bin$/]],
      ...['v6', 'u6', 't6'].map((n) => [n, 0x20, [new RegExp(`^prom\\.${n}$`)]]),
      ['s13', 0x1000, [/^cc13j\.bin$/]], ['s12', 0x1000, [/^cc12j\.bin$/]]],
    assemble: (c) => ({
      main: cat(c['d05-07'], c['f05-08'], c['h05-09'], c['k05-10'], c['l05-11'], c['n05-12']),
      gfx: cat(c['n11-06'], c['k11-04'], c['l11-05'], c['h11-03']), big: cat(c.c11, c.a11),
      palette: cat(c.v6, c.u6, c.t6), samples: cat(c.s13, c.s12),
    }),
  },
  {
    // Zoo Keeper (set 1): the data CPU's za12-za19, the video CPU's za3-za10 (za3/za4 the A000 bank's
    // second half), the sound CPU's za25-za27 and the coin MCU.
    Board: ZooKeeper,
    chips: [...[3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 25, 26, 27].map((n) => [`za${n}`, 0x1000, [new RegExp(`^za${n}$`)]]),
      ['coin', 0x800, [/^za_coin\.bin$/]]],
    assemble: (c) => ({
      main: placeAt(0x8000, [12, 13, 14, 15, 16, 17, 18, 19].map((n, i) => [i * 0x1000, c[`za${n}`]])),
      videoRom: placeAt(0x12000, [[0xA000, c.za5], [0xB000, c.za6], [0xC000, c.za7], [0xD000, c.za8], [0xE000, c.za9],
        [0xF000, c.za10], [0x10000, c.za3], [0x11000, c.za4]]),
      sound: cat(c.za25, c.za26, c.za27), mcu: c.coin,
    }),
  },
  {
    // Qix (set 1): the data CPU's ROMs u12-u19, the video CPU's u4-u10, the sound CPU's u27.
    Board: Qix,
    chips: [4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 27].map((n) => [`u${n}`, 0x800, [new RegExp(`^u${n}$`)]]),
    assemble: (c) => ({
      main: cat(...[12, 13, 14, 15, 16, 17, 18, 19].map((n) => c[`u${n}`])),
      videoRom: cat(...[4, 5, 6, 7, 8, 9, 10].map((n) => c[`u${n}`])), sound: c.u27,
    }),
  },
  {
    // Gyruss (Konami): the sprite 6809's program is opcode-encrypted (decoded by the CPU core).
    Board: Gyruss,
    chips: [...['1', '2', '3', '9', '1a', '2a', '3a', '4', '6', '5', '8', '7', 'pr1', 'pr2', 'pr3']
      .map((n) => [`r${n}`, null, [new RegExp(`^gyrussk\\.${n}$`)]])],
    assemble: (c) => ({
      main: cat(c.r1, c.r2, c.r3), sub: c.r9, sound: cat(c.r1a, c.r2a), mcu: c.r3a, chars: c.r4,
      sprites: cat(c.r6, c.r5, c.r8, c.r7), palette: c.rpr3, spriteLut: c.rpr1, charLut: c.rpr2,
    }),
  },
  {
    // BurgerTime (Data East set 1).
    Board: BurgerTime,
    chips: [['b9', 0x1000, [/^aa04\.9b$/]], ['b13', 0x1000, [/^aa06\.13b$/]], ['b10', 0x1000, [/^aa05\.10b$/]], ['b15', 0x1000, [/^aa07\.15b$/]],
      ['snd', 0x1000, [/^ab14\.12h$/]], ['k7', 0x1000, [/^aa12\.7k$/]], ['k9', 0x1000, [/^ab13\.9k$/]], ['k10', 0x1000, [/^ab10\.10k$/]],
      ['k12', 0x1000, [/^ab11\.12k$/]], ['k13', 0x1000, [/^aa8\.13k$/]], ['k15', 0x1000, [/^ab9\.15k$/]],
      ['t1', 0x800, [/^ab00\.1b$/]], ['t3', 0x800, [/^ab01\.3b$/]], ['t4', 0x800, [/^ab02\.4b$/]], ['map', 0x800, [/^ab03\.6b$/]]],
    assemble: (c) => ({
      main: cat(c.b9, c.b13, c.b10, c.b15), sound: c.snd, chars: cat(c.k7, c.k9, c.k10, c.k12, c.k13, c.k15),
      tiles: cat(c.t1, c.t3, c.t4), tileMap: c.map,
    }),
  },
  {
    // Time Pilot '84 (set 1).
    Board: TimePilot84,
    chips: [['j7', 0x2000, [/^tp84_7j/]], ['j8', 0x2000, [/^tp84_8j/]], ['j9', 0x2000, [/^tp84_9j/]], ['j10', 0x2000, [/^tp84_10j/]],
      ['d10', 0x2000, [/^tp84_10d/]], ['a6', 0x2000, [/^tp84s_6a/]], ['c2', 0x2000, [/^tp84_2j/]], ['c1', 0x2000, [/^tp84_1j/]],
      ...[12, 13, 14, 15].map((n) => [`s${n}`, 0x2000, [new RegExp(`^tp84_${n}a`)]]),
      ['r', 0x100, [/^tp84_2c/]], ['g', 0x100, [/^tp84_2d/]], ['b', 0x100, [/^tp84_1e/]], ['clut', 0x100, [/^tp84_1f/]], ['slut', 0x100, [/^tp84_16c/]]],
    assemble: (c) => ({
      main: cat(c.j7, c.j8, c.j9, c.j10), sub: c.d10, sound: c.a6, chars: cat(c.c2, c.c1), sprites: cat(c.s12, c.s13, c.s14, c.s15),
      red: c.r, green: c.g, blue: c.b, charLut: c.clut, spriteLut: c.slut,
    }),
  },
  {
    // Parodius Da! (World): 955l02's last 32K is the fixed ROM at 8000.
    Board: Parodius,
    chips: [['l01', 0x20000, [/^955[a-z]01/]], ['l02', 0x20000, [/^955[a-z]02/]], ['snd', 0x10000, [/^955e03/]],
      ['t07', 0x80000, [/^955d07/]], ['t08', 0x80000, [/^955d08/]], ['s05', 0x80000, [/^955d05/]], ['s06', 0x80000, [/^955d06/]],
      ['pcm', 0x80000, [/^955d04/]]],
    assemble: (c) => {
      const main = new Uint8Array(0x48000);
      main.set(c.l01, 0x10000); main.set(c.l02.subarray(0, 0x18000), 0x30000); main.set(c.l02.subarray(0x18000), 0x8000);
      return { main, sound: c.snd, tiles: cat(c.t07, c.t08), sprites: cat(c.s05, c.s06), samples: c.pcm };
    },
  },
  {
    // The Simpsons (4 players): j12's last 32K is the fixed ROM at 8000; the sound ROM's first 32K is fixed, the rest banked.
    Board: Simpsons,
    chips: [['g02', 0x20000, [/(^|-)g02\.16c$/]], ['g01', 0x20000, [/(^|-)g01\.17c$/]], ['j13', 0x20000, [/(^|-)j13\.13c$/]],
      ['j12', 0x20000, [/(^|-)j12\.15c$/]], ['e03', 0x20000, [/(^|-)e03\.6g$/]],
      ['t18h', 0x80000, [/^simp_18h|072-b07/]], ['t16h', 0x80000, [/^simp_16h|072-b06/]],
      ['s3n', 0x100000, [/^simp_3n|072-b08/]], ['s8n', 0x100000, [/^simp_8n|072-b09/]], ['s12n', 0x100000, [/^simp_12n|072-b10/]],
      ['s16l', 0x100000, [/^simp_16l|072-b11/]], ['p1f', 0x100000, [/^simp_1f|072-d05/]], ['p1d', 0x40000, [/^simp_1d|072-d04/]]],
    assemble: (c) => {
      const main = new Uint8Array(0x88000);
      main.set(c.g02, 0x10000); main.set(c.g01, 0x30000); main.set(c.j13, 0x50000);
      main.set(c.j12.subarray(0, 0x18000), 0x70000); main.set(c.j12.subarray(0x18000), 0x8000);
      const sound = new Uint8Array(0x28000);
      sound.set(c.e03.subarray(0, 0x8000), 0); sound.set(c.e03.subarray(0x8000), 0x10000);
      return { main, sound, tiles: cat(c.t18h, c.t16h), sprites: cat(c.s3n, c.s8n, c.s12n, c.s16l), samples: cat(c.p1f, c.p1d) };
    },
  },
  ...[
    // Namco System 1: [Board, file prefix, program ROMs by 512K slot, sound, voice ROMs (each as 128K), char ROMs, sprite ROMs]
    [Splatterhouse, 'sh', [[0, 'sh1_prg0'], [1, 'sh1_prg1'], [2, 'sh1_prg2'], [3, 'sh1_prg3'], [4, 'sh1_prg4'], [5, 'sh1_prg5'], [6, 'sh1_prg6'], [7, 'sh1_prg7']],
      ['sh1_snd0', 'sh1_snd1'], ['sh_voi-0', 'sh_voi-1', 'sh_voi-2', 'sh_voi-3'], ['sh_chr-0', 'sh_chr-1', 'sh_chr-2', 'sh_chr-3', 'sh_chr-4', 'sh_chr-5'], 'sh_chr-8',
      ['sh_obj-0', 'sh_obj-1', 'sh_obj-2', 'sh_obj-3', 'sh_obj-4', 'sh_obj-5', 'sh_obj-6', 'sh_obj-7']],
    [Galaga88, 'g8', [[0, 'g81_p0'], [1, 'g81_p1'], [5, 'g81_p5'], [6, 'g8x_p6'], [7, 'g8x_p7']],
      ['g81_s0', 'g81_s1'], ['g81_v0', 'g81_v1', 'g81_v2', 'g81_v3', 'g81_v4', 'g81_v5'], ['g8_chr-0', 'g8_chr-1', 'g8_chr-2', 'g8_chr-3'], 'g8_chr-8',
      ['g8_obj-0', 'g8_obj-1', 'g8_obj-2', 'g8_obj-3', 'g8_obj-4', 'g8_obj-5']],
    [PacMania, 'pn', [[6, 'pn_prg-6'], [7, 'pnx_p7']],
      ['pnx_s0', 'pnx_s1'], ['pnx_v0'], ['pn_chr-0', 'pn_chr-1', 'pn_chr-2', 'pn_chr-3'], 'pn1_c8', ['pn_obj-0', 'pnx_obj1']],
  ].map(([Board, , prg, snd, voice, chars, mask, objs]) => ({
    Board,
    chips: [...prg.map(([, n]) => n), ...snd, ...voice, ...chars, mask, ...objs].map((n) => [n, null, [new RegExp(`^${n.replace('-', '-')}\\.bin$`)]])
      .concat([['mcu', 0x1000, [/^ns1-mcu\.bin$|^cus64/]]]),
    assemble: (c) => {
      const prgRom = new Uint8Array(0x400000);
      for (const [slot, n] of prg) for (let o = 0; o < 0x80000; o += c[n].length) prgRom.set(c[n], slot * 0x80000 + o);   // repeated through its 512K slot
      const sound = new Uint8Array(0x2C000);
      sound.set(c[snd[0]], 0xC000); sound.set(c[snd[1]], 0x1C000);
      // Voice ROMs sit 128K apart; a 64K one appears twice.
      const vo = new Uint8Array(0xC0000);
      voice.forEach((n, k) => { vo.set(c[n], k * 0x20000); if (c[n].length === 0x10000) vo.set(c[n], k * 0x20000 + 0x10000); });
      const charRom = new Uint8Array(0x100000); chars.forEach((n, k) => charRom.set(c[n], k * 0x20000));
      return { prg: prgRom, sound, mcu: c.mcu, voice: vo, chars: charRom, mask: c[mask], sprites: cat(...objs.map((n) => c[n])) };
    },
  })),
  {
    // Gauntlet (rev 14): each program ROM pair's halves are swapped; the playfield/object ROMs are stored inverted.
    Board: Gauntlet,
    chips: [['p9a', '1307', '9a'], ['p9b', '1308', '9b'], ['s10a', '205', '10a'], ['s10b', '206', '10b'], ['p7a', '1409', '7a'], ['p7b', '1410', '7b'],
      ['snd16r', '120', '16r'], ['snd16s', '119', '16s'], ['alpha', '104', '6p'],
      ['g1a', '111', '1a'], ['g1b', '112', '1b'], ['g1l', '113', '1l'], ['g1mn', '114', '1mn'],
      ['g2a', '115', '2a'], ['g2b', '116', '2b'], ['g2l', '117', '2l'], ['g2mn', '118', '2mn']]
      // MAME 2003 names them "1307-9a.037"; newer sets "136037-1307.9a".
      .map(([k, n, loc]) => [k, null, [new RegExp(`^${n}-${loc}\\.037$|136037-${n}\\.${loc}$`)]]),
    assemble: (c) => {
      const main = new Uint8Array(0x80000);
      const swapHalves = (r) => cat(r.subarray(0x8000), r.subarray(0, 0x8000));
      main.set(swapHalves(interleave(c.p9a, c.p9b)), 0);
      main.set(interleave(c.s10a, c.s10b), 0x38000);
      main.set(swapHalves(interleave(c.p7a, c.p7b)), 0x40000);
      const sound = new Uint8Array(0x10000); sound.set(c.snd16r, 0x4000); sound.set(c.snd16s, 0x8000);
      const tiles = cat(c.g1a, c.g1b, c.g1l, c.g1mn, c.g2a, c.g2b, c.g2l, c.g2mn).map((b) => b ^ 0xFF);
      const alpha = new Uint8Array(0x4000); alpha.set(c.alpha);
      return { main, sound, alpha, tiles };
    },
  },
  {
    // Space Odyssey: CPU board ROM, 18 program PROMs (2K each), background tiles (six planes) and the background map.
    Board: SpaceOdyssey,
    chips: [['cpu', 0x800, [/^so-959|cpu-25/]],
      ...Array.from({ length: 18 }, (_, i) => [`u${i + 1}`, 0x800, [new RegExp(`^(so-|spod)9${String(41 + i)}`)]]),
      ...[18, 17, 16, 15, 14, 13].map((n) => [`t${n}`, 0x1000, [new RegExp(`^epr-${n}`)]]),
      ...[9, 10, 11, 12].map((n) => [`m${n}`, 0x1000, [new RegExp(`^epr-${String(n).padStart(2, '0')}`)]])],
    assemble: (c) => ({
      main: cat(c.cpu, ...Array.from({ length: 18 }, (_, i) => c[`u${i + 1}`]), new Uint8Array(0x2800)),
      bgTiles: cat(c.t18, c.t17, c.t16, c.t15, c.t14, c.t13),
      bgMap: cat(c.m9, c.m10, c.m11, c.m12),
    }),
  },
  {
    Board: RocNRope,
    chips: [['r1', 0x2000, [/^rr1\.1h$/]], ['r2', 0x2000, [/^rr2\.2h$/]], ['r3', 0x2000, [/^rr3\.3h$/]], ['r4', 0x2000, [/^rr4\.4h$/]],
      ['h5', 0x2000, [/^rnr_h5/]], ['s7', 0x1000, [/^rnr_7a/]], ['s8', 0x1000, [/^rnr_8a/]],
      ['h12', 0x2000, [/^rnr_h12/]], ['h11', 0x2000, [/^rnr_h11/]],
      ['a11', 0x2000, [/^rnr_a11/]], ['a12', 0x2000, [/^rnr_a12/]], ['a9', 0x2000, [/^rnr_a9/]], ['a10', 0x2000, [/^rnr_a10/]],
      ['pal', 0x20, [/^a17_prom/]], ['slut', 0x100, [/^b16_prom/]], ['clut', 0x100, [/^rocnrope\.pr3$/]]],
    assemble: (c) => ({
      main: cat(c.r1, c.r2, c.r3, c.r4, c.h5), sound: cat(c.s7, c.s8),
      chars: cat(c.h12, c.h11), sprites: cat(c.a11, c.a12, c.a9, c.a10),
      palette: c.pal, spriteLut: c.slut, charLut: c.clut,
    }),
  },
  {
    Board: Tutankham,
    chips: [...[1, 2, 3, 4, 5, 6].map((n) => [`h${n}`, 0x1000, [new RegExp(`^h${n}\\.bin$`)]]),
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`j${n}`, 0x1000, [new RegExp(`^j${n}\\.bin$`)]]),
      ['s1', 0x1000, [/^11-7a\.bin$/]], ['s2', 0x1000, [/^10-8a\.bin$/]]],
    assemble: (c) => ({
      main: cat(c.h1, c.h2, c.h3, c.h4, c.h5, c.h6),
      banked: cat(c.j1, c.j2, c.j3, c.j4, c.j5, c.j6, c.j7, c.j8, c.j9),
      sound: cat(c.s1, c.s2),
    }),
  },
  {
    Board: JunoFirst,
    chips: [['b9', 0x2000, [/^jfa_b9/]], ['b10', 0x2000, [/^jfb_b10/]], ['a10', 0x2000, [/^jfc_a10/]],
      ...[1, 2, 3, 4, 5, 6].map((n) => [`c${n}`, 0x2000, [new RegExp(`^jfc${n}_a${n + 3}`)]]),
      ['snd', 0x1000, [/^jfs1_j3/]], ['mcu', 0x1000, [/^jfs2_p4/]],
      ['g3', 0x2000, [/^jfs3_c7/]], ['g4', 0x2000, [/^jfs4_d7/]], ['g5', 0x2000, [/^jfs5_e7/]]],
    assemble: (c) => ({
      main: cat(c.b9, c.b10, c.a10), banked: cat(c.c1, c.c2, c.c3, c.c4, c.c5, c.c6),
      sound: c.snd, mcu: c.mcu, blitter: cat(c.g3, c.g4, c.g5),
    }),
  },
  {
    Board: HeavyBarrel,
    chips: [...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]
      .map((n) => [`h${n}`, null, [new RegExp(`^hb${String(n).padStart(2, '0')}\\.bin$`)]])],
    assemble: (c) => ({
      main: cat(interleave(c.h4, c.h1), interleave(c.h5, c.h2), interleave(c.h6, c.h3)), sound: cat(new Uint8Array(0), c.h7), sub: null,
      chars: cat(c.h25, c.h26), tiles2: cat(c.h18, c.h17, c.h20, c.h19, c.h22, c.h21, c.h24, c.h23), tiles3: cat(c.h29, c.h30, c.h27, c.h28),
      sprites: cat(c.h15, c.h16, c.h11, c.h12, c.h13, c.h14, c.h9, c.h10), samples: c.h8,
    }),
  },
  {
    Board: Rygar,
    chips: [['p5', 0x8000, [/^5\.5p$/, /^cpu_5p\.bin$/, /^5p\.bin$/]], ['m5', 0x4000, [/^cpu_5m\.bin$/]], ['j5', 0x8000, [/^cpu_5j\.bin$/]],
      ['snd', 0x2000, [/^cpu_4h\.bin$/]], ['chars', 0x8000, [/^cpu_8k\.bin$/]], ['adpcm', 0x4000, [/^cpu_1f\.bin$/]],
      ...['6k', '6j', '6h', '6g', '6p', '6o', '6n', '6l', '6f', '6e', '6c', '6b'].map((n) => [`v${n}`, 0x8000, [new RegExp(`^vid_${n}\\.bin$`)]])],
    assemble: (c) => ({
      main: placeAt(0x18000, [[0, c.p5], [0x8000, c.m5], [0x10000, c.j5]]), sound: c.snd, chars: c.chars,
      sprites: cat(c.v6k, c.v6j, c.v6h, c.v6g), fg: cat(c.v6p, c.v6o, c.v6n, c.v6l), bg: cat(c.v6f, c.v6e, c.v6c, c.v6b), adpcm: c.adpcm,
    }),
  },
  {
    Board: GeminiWing,
    chips: [['p4', 0x10000, [/^gw04-5s(\.rom)?$/, /^4-5s$/]], ['p5', 0x10000, [/^gw05-6s(\.rom)?$/, /^5-6s$/]],
      ...[1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((n) => [`g${n}`, null, [new RegExp(`^gw${String(n).padStart(2, '0')}-`)]])],
    assemble: (c) => ({
      main: cat(c.p4, c.p5), sound: c.g3, chars: c.g2, sprites: cat(c.g6, c.g7, c.g8, c.g9),
      fg: cat(c.g10, c.g11, c.g12, c.g13), bg: cat(c.g14, c.g15, c.g16, c.g17), adpcm: c.g1,
    }),
  },
  {
    Board: Silkworm,
    chips: [...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((n) => [`s${n}`, null, [new RegExp(`^silkworm\\.${n}$`)]])],
    assemble: (c) => ({
      main: cat(c.s4, c.s5), sound: c.s3, chars: c.s2, sprites: cat(c.s6, c.s7, c.s8, c.s9),
      fg: cat(c.s10, c.s11, c.s12, c.s13), bg: cat(c.s14, c.s15, c.s16, c.s17), adpcm: c.s1,
    }),
  },
  {
    Board: TailGunner,
    chips: ['t70', 'p70', 't71', 'p71'].map((n) => [n, 0x800, [new RegExp(`^tgunner\\.${n}$`)]]),
    // Each 4K bank: the T ROM on even bytes, the P ROM on odd.
    assemble: (c) => ({ main: cat(interleave(c.t70, c.p70), interleave(c.t71, c.p71)) }),
  },
  {
    Board: RushNAttack,
    chips: [['h03', 0x4000], ['h02', 0x4000], ['h01', 0x4000], ['h07', 0x4000], ['l06', 0x4000], ['h05', 0x4000],
      ['l08', 0x4000], ['l04', 0x4000], ['h09', 0x20], ['h10', 0x100], ['h11', 0x100]]
      .map(([n, size]) => [n, size, [new RegExp(`^577${n}`)]]),
    assemble: (c) => ({
      main: cat(c.h03, c.h02, c.h01), chars: c.h07, sprites: cat(c.l06, c.h05, c.l08, c.l04),
      palette: c.h09, sprLut: c.h10, charLut: c.h11,
    }),
  },
  {
    Board: GreenBeretJ,
    chips: [['l03', 0x4000], ['l02', 0x4000], ['l01', 0x4000], ['l07', 0x4000], ['l06', 0x4000], ['l05', 0x4000],
      ['l08', 0x4000], ['l04', 0x4000], ['h09', 0x20], ['h10', 0x100], ['h11', 0x100]]
      .map(([n, size]) => [n, size, [new RegExp(`^577${n}`)]]),
    assemble: (c) => ({
      main: cat(c.l03, c.l02, c.l01), chars: c.l07, sprites: cat(c.l06, c.l05, c.l08, c.l04),
      palette: c.h09, sprLut: c.h10, charLut: c.h11,
    }),
  },
  {
    Board: MrGoemon,
    chips: [['d01', 0x8000], ['d02', 0x8000], ['a05', 0x4000], ['d03', 0x8000], ['d04', 0x8000], ['a06', 0x20], ['a07', 0x100], ['a08', 0x100]]
      .map(([n, size]) => [n, size, [new RegExp(`^621${n}`)]]),
    assemble: (c) => {
      // 0000-BFFF, then the banked 16K at 10000 (the second program ROM's upper half).
      const main = new Uint8Array(0x14000);
      main.set(c.d01, 0); main.set(c.d02.subarray(0, 0x4000), 0x8000); main.set(c.d02.subarray(0x4000), 0x10000);
      return { main, chars: c.a05, sprites: cat(c.d03, c.d04), palette: c.a06, sprLut: c.a07, charLut: c.a08 };
    },
  },
  {
    Board: YieArKungFu,
    chips: [['i08', 0x4000, [/^i08/]], ['i07', 0x4000, [/^i07/]], ['g16', 0x2000, [/^g16_1/]], ['g15', 0x2000, [/^g15_2/]],
      ['g04', 0x4000, [/^g04_5/]], ['g03', 0x4000, [/^g03_6/]], ['g06', 0x4000, [/^g06_3/]], ['g05', 0x4000, [/^g05_4/]],
      ['clr', 0x20, [/^yiear\.clr/]], ['speech', 0x2000, [/^a12_9/]]],
    assemble: (c) => ({
      main: cat(c.i08, c.i07), chars: cat(c.g16, c.g15), sprites: cat(c.g04, c.g03, c.g06, c.g05), palette: c.clr, speech: c.speech,
    }),
  },
  {
    Board: Gorf,
    chips: 'abcdefgh'.split('').map((l) => [l, 0x1000, [new RegExp(`^gorf-${l}`)]]),
    assemble: (c) => ({ main: place([[c.a, 0], [c.b, 0x1000], [c.c, 0x2000], [c.d, 0x3000], [c.e, 0x8000], [c.f, 0x9000], [c.g, 0xA000], [c.h, 0xB000]]) }),
  },
  {
    Board: WizardOfWor,
    chips: [1, 2, 3, 4, 5, 6, 7].map((n) => [`x${n}`, 0x1000, [new RegExp(`^wow\\.x${n}$`)]]),
    assemble: (c) => ({ main: place([[c.x1, 0], [c.x2, 0x1000], [c.x3, 0x2000], [c.x4, 0x3000], [c.x5, 0x8000], [c.x6, 0x9000], [c.x7, 0xA000]]) }),
  },
  {
    Board: RobbyRoto,
    chips: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [`x${n}`, 0x1000, [new RegExp(`^rotox${n}\\.`)]]),
    assemble: (c) => ({
      main: place([[c.x1, 0], [c.x2, 0x1000], [c.x3, 0x2000], [c.x4, 0x3000], [c.x5, 0x8000], [c.x6, 0x9000], [c.x7, 0xA000], [c.x8, 0xB000], [c.x9, 0xC000], [c.x10, 0xD000]]),
    }),
  },
  {
    Board: SpaceZap,
    chips: [['a', 0x1000, [/^0662/]], ['b', 0x1000, [/^0663/]], ['c', 0x1000, [/^0664/]], ['d', 0x1000, [/^0665/]]],
    assemble: (c) => ({ main: place([[c.a, 0], [c.b, 0x1000], [c.c, 0x2000], [c.d, 0x3000]]) }),
  },
  {
    Board: ExtraBases,
    chips: 'abcd'.split('').map((l) => [l, 0x1000, [new RegExp(`^m761${l}`)]]),
    assemble: (c) => ({ main: place([[c.a, 0], [c.b, 0x1000], [c.c, 0x2000], [c.d, 0x3000]]) }),
  },
  {
    Board: SeaWolf2,
    chips: [1, 2, 3, 4].map((n) => [`x${n}`, 0x800, [new RegExp(`^sw2x${n}`)]]),
    assemble: (c) => ({ main: place([[c.x1, 0], [c.x2, 0x800], [c.x3, 0x1000], [c.x4, 0x1800]]) }),
  },
  ...[
    // CPS-1. prog: [file, offset, kind] with kind 'even'/'odd' (byte-interleaved), 'swap' (byte-swapped
    // words) or 'word'; gfx: [file, offset, step] with step 2 (word groups) or 1 (single bytes) every 8.
    [Strider, ['strider.30', 0, 'even'], ['strider.35', 0, 'odd'], ['strider.31', 0x40000, 'even'], ['strider.36', 0x40000, 'odd'], ['strider.32', 0x80000, 'swap'],
      { size: 0x400000, files: [['strider.06', 0, 2], ['strider.08', 2, 2], ['strider.02', 4, 2], ['strider.04', 6, 2], ['strider.05', 0x200000, 2], ['strider.07', 0x200002, 2], ['strider.01', 0x200004, 2], ['strider.03', 0x200006, 2]] },
      'strider.09', ['strider.18', 'strider.19']],
    [Mercs, ['so2_30e', 0, 'even'], ['so2_35e', 0, 'odd'], ['so2_31e', 0x40000, 'even'], ['so2_36e', 0x40000, 'odd'], ['so2_32', 0x80000, 'swap'],
      { size: 0x300000, files: [['so2_gfx6', 0, 2], ['so2_gfx8', 2, 2], ['so2_gfx2', 4, 2], ['so2_gfx4', 6, 2],
        ['so2_24', 0x200000, 1], ['so2_14', 0x200001, 1], ['so2_26', 0x200002, 1], ['so2_16', 0x200003, 1], ['so2_20', 0x200004, 1], ['so2_10', 0x200005, 1], ['so2_22', 0x200006, 1], ['so2_12', 0x200007, 1]] },
      'so2_09', ['so2_18', 'so2_19']],
    [FinalFight, ['ff30-36', 0, 'even'], ['ff35-42', 0, 'odd'], ['ff31-37', 0x40000, 'even'], ['ff36-43', 0x40000, 'odd'], ['ff32-32m', 0x80000, 'swap'],
      { size: 0x200000, files: [['ff05-05m', 0, 2], ['ff07-07m', 2, 2], ['ff01-01m', 4, 2], ['ff03-03m', 6, 2]] },
      'ff09-09', ['ff18-18', 'ff19-19']],
    [StreetFighter2, ['sf2e.30g', 0, 'even'], ['sf2e.37g', 0, 'odd'], ['sf2e.31g', 0x40000, 'even'], ['sf2e.38g', 0x40000, 'odd'],
      ['sf2e.28g', 0x80000, 'even'], ['sf2e.35g', 0x80000, 'odd'], ['sf2_29a', 0xC0000, 'even'], ['sf2_36a', 0xC0000, 'odd'],
      { size: 0x600000, files: [['sf2_06', 0, 2], ['sf2_08', 2, 2], ['sf2_05', 4, 2], ['sf2_07', 6, 2], ['sf2_15', 0x200000, 2], ['sf2_17', 0x200002, 2],
        ['sf2_14', 0x200004, 2], ['sf2_16', 0x200006, 2], ['sf2_25', 0x400000, 2], ['sf2_27', 0x400002, 2], ['sf2_24', 0x400004, 2], ['sf2_26', 0x400006, 2]] },
      'sf2_09', ['sf2_18', 'sf2_19']],
    [GhoulsNGhosts, ['ghl29', 0, 'even'], ['ghl30', 0, 'odd'], ['ghl27', 0x40000, 'even'], ['ghl28', 0x40000, 'odd'], ['ghl17', 0x80000, 'word'],
      { size: 0x300000, files: [['ghl5', 0, 2], ['ghl7', 2, 2], ['ghl6', 4, 2], ['ghl8', 6, 2],
        ['ghl09', 0x200000, 1], ['ghl18', 0x200001, 1], ['ghl13', 0x200002, 1], ['ghl22', 0x200003, 1], ['ghl11', 0x200004, 1], ['ghl20', 0x200005, 1], ['ghl15', 0x200006, 1], ['ghl24', 0x200007, 1],
        ['ghl10', 0x280000, 1], ['ghl19', 0x280001, 1], ['ghl14', 0x280002, 1], ['ghl23', 0x280003, 1], ['ghl12', 0x280004, 1], ['ghl21', 0x280005, 1], ['ghl16', 0x280006, 1], ['ghl25', 0x280007, 1]] },
      'ghl26', null],
    [ForgottenWorlds, ['lwu11a', 0, 'even'], ['lwu15a', 0, 'odd'], ['lwu10a', 0x40000, 'even'], ['lwu14a', 0x40000, 'odd'], ['lw-07', 0x80000, 'swap'],
      { size: 0x400000, files: [['lw-02', 0, 2], ['lw-09', 2, 2], ['lw-06', 4, 2], ['lw-13', 6, 2], ['lw-01', 0x200000, 2], ['lw-08', 0x200002, 2], ['lw-05', 0x200004, 2], ['lw-12', 0x200006, 2]] },
      'lwu00', ['lw-03u', 'lw-04u']],
    [Game1941, ['41e_30', 0, 'even'], ['41e_35', 0, 'odd'], ['41e_31', 0x40000, 'even'], ['41e_36', 0x40000, 'odd'], ['41_32', 0x80000, 'swap'],
      { size: 0x200000, files: [['41_gfx5', 0, 2], ['41_gfx7', 2, 2], ['41_gfx1', 4, 2], ['41_gfx3', 6, 2]] },
      '41_09', ['41_18', '41_19']],
    [Knights, ['kr_23e', 0, 'swap'], ['kr_22', 0x80000, 'swap'],
      { size: 0x400000, files: [['kr_gfx1', 0, 2], ['kr_gfx3', 2, 2], ['kr_gfx2', 4, 2], ['kr_gfx4', 6, 2], ['kr_gfx5', 0x200000, 2], ['kr_gfx7', 0x200002, 2], ['kr_gfx6', 0x200004, 2], ['kr_gfx8', 0x200006, 2]] },
      'kr_09', ['kr_18', 'kr_19']],
    [CaptainCommando, ['cce_23d', 0, 'swap'], ['cc_22d', 0x80000, 'swap'], ['cc_24d', 0x100000, 'even'], ['cc_28d', 0x100000, 'odd'],
      { size: 0x400000, files: [['gfx_01', 0, 2], ['gfx_03', 2, 2], ['gfx_02', 4, 2], ['gfx_04', 6, 2], ['gfx_05', 0x200000, 2], ['gfx_07', 0x200002, 2], ['gfx_06', 0x200004, 2], ['gfx_08', 0x200006, 2]] },
      'cc_09', ['cc_18', 'cc_19']],
    // More CPS-1 games (the boards' chip names, with their socket suffixes).
    ...[
      ['dynwar', ['30.11f', 0, 'even'], ['35.11h', 0, 'odd'], ['31.12f', 0x40000, 'even'], ['36.12h', 0x40000, 'odd'], ['tkm-9.8h', 0x80000, 'swap'],
        { size: 0x400000, files: [['tkm-5.7a', 0, 2], ['tkm-8.9a', 2, 2], ['tkm-6.3a', 4, 2], ['tkm-7.5a', 6, 2], ['tkm-1.8a', 0x200000, 2], ['tkm-4.10a', 0x200002, 2], ['tkm-2.4a', 0x200004, 2], ['tkm-3.6a', 0x200006, 2]] },
        'tke_17.12b', ['tke_18.11c', 'tke_19.12c']],
      ['willow', ['wlu_30.11f', 0, 'even'], ['35.11h', 0, 'odd'], ['wlu_31.12f', 0x40000, 'even'], ['wlu_36.12h', 0x40000, 'odd'], ['wlm-32.8h', 0x80000, 'swap'],
        { size: 0x300000, files: [['wlm-7.7a', 0, 2], ['wlm-5.9a', 2, 2], ['wlm-3.3a', 4, 2], ['wlm-1.5a', 6, 2],
          ['wl_24.7d', 0x200000, 1], ['wl_14.7c', 0x200001, 1], ['wl_26.9d', 0x200002, 1], ['wl_16.9c', 0x200003, 1], ['wl_20.3d', 0x200004, 1], ['wl_10.3c', 0x200005, 1], ['wl_22.5d', 0x200006, 1], ['wl_12.5c', 0x200007, 1]] },
        'wl_09.12b', ['wl_18.11c', 'wl_19.12c']],
      ['unsquad', ['aru_30.11f', 0, 'even'], ['aru_35.11h', 0, 'odd'], ['aru_31.12f', 0x40000, 'even'], ['aru_36.12h', 0x40000, 'odd'], ['ar-32m.8h', 0x80000, 'swap'],
        { size: 0x200000, files: [['ar-5m.7a', 0, 2], ['ar-7m.9a', 2, 2], ['ar-1m.3a', 4, 2], ['ar-3m.5a', 6, 2]] },
        'ar_09.12b', ['aru_18.11c']],
      ['nemo', ['nme_30a.11f', 0, 'even'], ['nme_35a.11h', 0, 'odd'], ['nme_31a.12f', 0x40000, 'even'], ['nme_36a.12h', 0x40000, 'odd'], ['nm-32m.8h', 0x80000, 'swap'],
        { size: 0x200000, files: [['nm-5m.7a', 0, 2], ['nm-7m.9a', 2, 2], ['nm-1m.3a', 4, 2], ['nm-3m.5a', 6, 2]] },
        'nme_09.12b', ['nme_18.11c', 'nme_19.12c']],
      ['kod', ['kde_30a.11e', 0, 'even'], ['kde_37a.11f', 0, 'odd'], ['kde_31a.12e', 0x40000, 'even'], ['kde_38a.12f', 0x40000, 'odd'],
        ['kd_28.9e', 0x80000, 'even'], ['kd_35.9f', 0x80000, 'odd'], ['kd_29.10e', 0xC0000, 'even'], ['kd_36a.10f', 0xC0000, 'odd'],
        { size: 0x400000, files: [['kd-5m.4a', 0, 2], ['kd-7m.6a', 2, 2], ['kd-1m.3a', 4, 2], ['kd-3m.5a', 6, 2], ['kd-6m.4c', 0x200000, 2], ['kd-8m.6c', 0x200002, 2], ['kd-2m.3c', 0x200004, 2], ['kd-4m.5c', 0x200006, 2]] },
        'kd_9.12a', ['kd_18.11c', 'kd_19.12c']],
      ['cawing', ['cae_30a.11f', 0, 'even'], ['cae_35a.11h', 0, 'odd'], ['cae_31a.12f', 0x40000, 'even'], ['cae_36a.12h', 0x40000, 'odd'], ['ca-32m.8h', 0x80000, 'swap'],
        { size: 0x200000, files: [['ca-5m.7a', 0, 2], ['ca-7m.9a', 2, 2], ['ca-1m.3a', 4, 2], ['ca-3m.5a', 6, 2]] },
        'ca_9.12b', ['ca_18.11c', 'ca_19.12c']],
      ['msword', ['mse_30.11f', 0, 'even'], ['mse_35.11h', 0, 'odd'], ['mse_31.12f', 0x40000, 'even'], ['mse_36.12h', 0x40000, 'odd'], ['ms-32m.8h', 0x80000, 'swap'],
        { size: 0x200000, files: [['ms-5m.7a', 0, 2], ['ms-7m.9a', 2, 2], ['ms-1m.3a', 4, 2], ['ms-3m.5a', 6, 2]] },
        'ms_09.12b', ['ms_18.11c', 'ms_19.12c']],
      ['3wonders', ['rte_30a.11f', 0, 'even'], ['rte_35a.11h', 0, 'odd'], ['rte_31a.12f', 0x40000, 'even'], ['rte_36a.12h', 0x40000, 'odd'],
        ['rt_28a.9f', 0x80000, 'even'], ['rt_33a.9h', 0x80000, 'odd'], ['rte_29a.10f', 0xC0000, 'even'], ['rte_34a.10h', 0xC0000, 'odd'],
        { size: 0x400000, files: [['rt-5m.7a', 0, 2], ['rt-7m.9a', 2, 2], ['rt-1m.3a', 4, 2], ['rt-3m.5a', 6, 2], ['rt-6m.8a', 0x200000, 2], ['rt-8m.10a', 0x200002, 2], ['rt-2m.4a', 0x200004, 2], ['rt-4m.6a', 0x200006, 2]] },
        'rt_9.12b', ['rt_18.11c', 'rt_19.12c']],
      ['varth', ['vae_30b.11f', 0, 'even'], ['vae_35b.11h', 0, 'odd'], ['vae_31b.12f', 0x40000, 'even'], ['vae_36b.12h', 0x40000, 'odd'],
        ['vae_28b.9f', 0x80000, 'even'], ['vae_33b.9h', 0x80000, 'odd'], ['vae_29b.10f', 0xC0000, 'even'], ['vae_34b.10h', 0xC0000, 'odd'],
        { size: 0x200000, files: [['va-5m.7a', 0, 2], ['va-7m.9a', 2, 2], ['va-1m.3a', 4, 2], ['va-3m.5a', 6, 2]] },
        'va_09.12b', ['va_18.11c', 'va_19.12c']],
      ['pnickj', ['pnij_36.12f', 0, 'even'], ['pnij_42.12h', 0, 'odd'],
        { size: 0x200000, files: [['pnij_09.4b', 0, 1], ['pnij_01.4a', 1, 1], ['pnij_13.9b', 2, 1], ['pnij_05.9a', 3, 1], ['pnij_26.5e', 4, 1], ['pnij_18.5c', 5, 1], ['pnij_38.8h', 6, 1], ['pnij_32.8f', 7, 1],
          ['pnij_10.5b', 0x100000, 1], ['pnij_02.5a', 0x100001, 1], ['pnij_14.10b', 0x100002, 1], ['pnij_06.10a', 0x100003, 1], ['pnij_27.7e', 0x100004, 1], ['pnij_19.7c', 0x100005, 1], ['pnij_39.9h', 0x100006, 1], ['pnij_33.9f', 0x100007, 1]] },
        'pnij_17.13b', ['pnij_24.12c', 'pnij_25.13c']],
      ['qad', ['qdu_36a.12f', 0, 'even'], ['qdu_42a.12h', 0, 'odd'], ['qdu_37a.13f', 0x40000, 'even'], ['qdu_43a.13h', 0x40000, 'odd'],
        { size: 0x100000, files: [['qd_09.4b', 0, 1], ['qd_01.4a', 1, 1], ['qd_13.9b', 2, 1], ['qd_05.9a', 3, 1], ['qd_24.5e', 4, 1], ['qd_17.5c', 5, 1], ['qd_38.8h', 6, 1], ['qd_32.8f', 7, 1]] },
        'qd_23.13b', ['qdu_30.12c', 'qdu_31.13c']],
      ['megaman', ['rcmu_23b.8f', 0, 'swap'], ['rcmu_22b.7f', 0x80000, 'swap'], ['rcmu_21a.6f', 0x100000, 'swap'],
        { size: 0x800000, files: [['rcm_01.3a', 0, 2], ['rcm_02.4a', 2, 2], ['rcm_03.5a', 4, 2], ['rcm_04.6a', 6, 2], ['rcm_05.7a', 0x200000, 2], ['rcm_06.8a', 0x200002, 2], ['rcm_07.9a', 0x200004, 2], ['rcm_08.10a', 0x200006, 2],
          ['rcm_10.3c', 0x400000, 2], ['rcm_11.4c', 0x400002, 2], ['rcm_12.5c', 0x400004, 2], ['rcm_13.6c', 0x400006, 2], ['rcm_14.7c', 0x600000, 2], ['rcm_15.8c', 0x600002, 2], ['rcm_16.9c', 0x600004, 2], ['rcm_17.10c', 0x600006, 2]] },
        'rcm_09.11a', ['rcm_18.11c', 'rcm_19.12c']],
      ...[['sf2ce', 's92e_23b.8f', 's92_22b.7f', 's92_21a.6f'], ['sf2hf', 's2te_23.8f', 's2te_22.7f', 's2te_21.6f']].map(([id, a, b, c]) => [id, [a, 0, 'swap'], [b, 0x80000, 'swap'], [c, 0x100000, 'swap'],
        { size: 0x600000, files: [['s92-1m.3a', 0, 2], ['s92-3m.5a', 2, 2], ['s92-2m.4a', 4, 2], ['s92-4m.6a', 6, 2], ['s92-5m.7a', 0x200000, 2], ['s92-7m.9a', 0x200002, 2], ['s92-6m.8a', 0x200004, 2], ['s92-8m.10a', 0x200006, 2],
          ['s92-10m.3c', 0x400000, 2], ['s92-12m.5c', 0x400002, 2], ['s92-11m.4c', 0x400004, 2], ['s92-13m.6c', 0x400006, 2]] },
        's92_09.11a', ['s92_18.11c', 's92_19.12c']]),
    ].map(([id, ...rest]) => [CPS1_MORE.find((b) => b.id === id), ...rest]),
  ].map(cpsEntry),
  ...[
    // Neo Geo: [Board, game number, P ROMs as [name, size, swap halves?], V ROM count, C ROM count]
    [MetalSlug, '201', [['201-p1', 0x200000, true]], 2, 4, 0xD00BD152],   // some sets store its C ROMs with halves swapped
    [MetalSlug2, '241', [['241-p1', 0x100000], ['241-p2', 0x200000]], 2, 4],
    [MetalSlugX, '250', [['250-p1', 0x100000], ['250-p2', 0x400000]], 3, 6],
  ].map(neoEntry),
  // More Neo Geo cartridges: id -> [game number, P ROMs, V ROMs (ADPCM-A), V ROMs for ADPCM-B when the
  // cartridge has its own, C ROMs (a count, or names)]. Names without a dash take the game number.
  ...Object.entries({
    kof94: ['055', ['p1'], ['v1', 'v2', 'v3'], [], 8],
    kof95: ['084', ['p1'], ['v1', 'v2', 'v3'], [], 8],
    kof96: ['214', ['p1', 'p2'], ['v1', 'v2', 'v3'], [], 8],
    kof97: ['232', ['p1', 'p2'], ['v1', 'v2', 'v3'], [], 6],
    samsho: ['045', ['p1', 'pg2'], ['v1', 'v2'], [], ['c1', 'c2', 'c3', 'c4', 'c51', 'c61']],
    samsho2: ['063', ['p1'], ['v1', 'v2', 'v3', 'v4'], [], 8],
    fatfury1: ['033', ['p1', 'p2'], ['v1', 'v2'], [], 4],
    fatfury2: ['047', ['p1'], ['v1', 'v2'], [], 4, true],
    fatfursp: ['058', ['p1', 'p2'], ['v1', 'v2', 'v3'], [], 6],
    rbff1: ['095', ['p1', 'p2'], ['069-v1', '069-v2', 'v3'], [], ['069-c1', '069-c2', '069-c3', '069-c4', 'c5', 'c6', 'c7', 'c8']],
    aof: ['044', ['p1'], ['v2', 'v4'], [], 4, true],
    aof2: ['056', ['p1'], ['v1', 'v2', 'v3'], [], 8],
    lastblad: ['234', ['p1', 'p2'], ['v1', 'v2', 'v3', 'v4'], [], 6],
    wakuwak7: ['225', ['p1', 'p2'], ['v1', 'v2'], [], 6],
    blazstar: ['239', ['p1', 'p2'], ['v1', 'v2'], [], 8],
    gpilots: ['020', ['p1', 'p2'], ['v11', 'v12'], ['v21'], 4],
    viewpoin: ['051', ['p1'], ['v2', 'v4'], [], 2, true],
    alpham2: ['007', ['p1', 'p2'], ['v1', 'v2'], [], 4],
    shocktro: ['238', ['pg1', 'p2'], ['v1', 'v2'], [], 8],
    nam1975: ['001', ['p1'], ['v11'], ['v21', 'v22', 'v23'], 6],
    mutnat: ['014', ['p1'], ['v1', 'v2'], [], 4],
    sengoku: ['017', ['p1', 'p2'], ['v1', 'v2'], [], 4],
    sengoku2: ['040', ['p1'], ['v1', 'v2'], [], 4, true],
    twinspri: ['224', ['p1'], ['v1', 'v2'], [], 4],
    kotm: ['016', ['p1', 'p2'], ['v1', 'v2'], [], 4],
    bjourney: ['022', ['p1'], ['v11'], ['v22'], 4],
    crsword: ['037', ['p1'], ['v1'], [], 4],
    puzzledp: ['202', ['p1'], ['v1'], [], 2],
    neobombe: ['093', ['p1'], ['v1', 'v2'], [], 4],
    miexchng: ['231', ['p1'], ['v1'], [], 4],
    turfmast: ['200', ['p1'], ['v1', 'v2', 'v3', 'v4'], [], 2],
    ssideki: ['052', ['p1'], ['v1'], [], 2, true],
    bstars: ['002', ['pg'], ['v11', 'v12', 'v13', 'v14'], ['v21'], 6],
    ridhero: ['006', ['p1'], ['v11', 'v12'], ['v21', 'v22', 'v23', 'v24'], 4],
    lresort: ['024', ['p1'], ['v1', 'v2'], [], 4],
    ncombat: ['009', ['pg1'], ['v11', 'v12', 'v13'], ['v21'], 6],
  }).map(([id, spec]) => neoCart(NEO_CARTS.find((b) => b.id === id), ...spec)),
  {
    Board: Shinobi,
    chips: [['a4', 0x10000, [/^shinobi\.a4$/]], ['a1', 0x10000, [/^shinobi\.a1$/]], ['p3', 0x10000, [/^epr11283/]], ['p4', 0x10000, [/^epr11281/]],
      ['b9', 0x10000, [/^shinobi\.b9$/]], ['b10', 0x10000, [/^shinobi\.b10$/]], ['b11', 0x10000, [/^shinobi\.b11$/]],
      ...[90, 91, 92, 93, 94, 95, 96, 97].map((n) => [`s${n}`, 0x10000, [new RegExp(`^epr112${n}`)]]),
      ['a7', 0x8000, [/^shinobi\.a7$/]], ['a8', 0x8000, [/^shinobi\.a8$/]], ['a9', 0x8000, [/^shinobi\.a9$/]]],
    assemble: (c) => {
      const main = new Uint8Array(0x40000);
      const pair = (dst, even, odd, at) => { for (let i = 0; i < even.length; i++) { dst[at + i * 2] = even[i]; dst[at + i * 2 + 1] = odd[i]; } };
      pair(main, c.a4, c.a1, 0); pair(main, c.p3, c.p4, 0x20000);
      const sprites = new Uint8Array(0x80000);
      [[94, 90], [95, 91], [96, 92], [97, 93]].forEach(([e, o], k) => pair(sprites, c[`s${e}`], c[`s${o}`], k * 0x20000));
      return { main, tiles: cat(c.b9, c.b10, c.b11), sprites, sound: c.a7, samples: [c.a8, c.a9] };
    },
  },
  {
    // Alien Syndrome, set 4 (System 16B, unprotected): chips named with or without the "epr-".
    Board: AlienSyndrome,
    chips: [...[[83, 'a4'], [80, 'a1'], [84, 'a5'], [81, 'a2'], [85, 'a6'], [82, 'a3']].map(([n, at]) => [at, 0x8000, [new RegExp(`(^|-)110${n}\\.${at}$`)]]),
      ...[[2, 'b9'], [3, 'b10'], [4, 'b11'], [9, 'b1'], [10, 'b2'], [11, 'b3'], [12, 'b4'], [13, 'b5'], [14, 'b6'], [15, 'b7'], [16, 'b8'], [23, 'a7'], [24, 'a8'], [25, 'a9'], [26, 'a10']]
        .map(([n, at]) => [at, at[0] === 'b' ? 0x10000 : 0x8000, [new RegExp(`(^|-)107${String(n).padStart(2, '0')}\\.${at}$`)]])],
    assemble: (c) => ({
      main: cat(interleave(c.a4, c.a1), interleave(c.a5, c.a2), interleave(c.a6, c.a3)),
      tiles: cat(c.b9, c.b10, c.b11),
      sprites: cat(interleave(c.b5, c.b1), interleave(c.b6, c.b2), interleave(c.b7, c.b3), interleave(c.b8, c.b4)),
      sound: c.a7, samples: [c.a8, c.a9, c.a10],
    }),
  },
  {
    // Altered Beast: the MAME 2003 set (11704/11705 program with the unencrypted 11671 sound program).
    Board: AlteredBeast,
    chips: [['a7', 0x20000, [/(^|-)11705/]], ['a5', 0x20000, [/(^|-)11704/]],
      ...[74, 75, 76].map((n) => [`t${n}`, 0x20000, [new RegExp(`(^|-)116${n}`)]]),
      ...[77, 78, 79, 80, 81, 82, 83, 84].map((n) => [`s${n}`, 0x20000, [new RegExp(`116${n}`)]]),
      ['snd', 0x8000, [/(^|-)11671/]], ['v72', 0x20000, [/11672/]], ['v73', 0x20000, [/11673/]]],
    assemble: (c) => ({
      main: interleave(c.a7, c.a5),
      tiles: cat(c.t74, c.t75, c.t76),
      sprites: cat(interleave(c.s81, c.s77), interleave(c.s82, c.s78), interleave(c.s83, c.s79), interleave(c.s84, c.s80)),
      sound: c.snd, samples: cat(c.v72, c.v73), sampleSize: 0x40000,
    }),
  },
  {
    // Golden Axe, the 8751 set (MAME 2003's goldnaxa).
    Board: GoldenAxe,
    chips: [['a2', 0x40000, [/12545/]], ['a1', 0x40000, [/12544/]],
      ...[85, 86, 87].map((n) => [`t${n}`, 0x20000, [new RegExp(`123${n}`)]]),
      ...[78, 79, 80, 81, 82, 83].map((n) => [`s${n}`, 0x40000, [new RegExp(`123${n}`)]]),
      ['snd', 0x8000, [/12390/]], ['v84', 0x20000, [/12384/]]],
    assemble: (c) => {
      // Each sprite ROM pair's first halves fill 0-BFFFF, second halves 100000-1BFFFF.
      const sprites = new Uint8Array(0x1C0000);
      [[79, 78], [81, 80], [83, 82]].forEach(([e, o], k) => {
        sprites.set(interleave(c[`s${e}`].subarray(0, 0x20000), c[`s${o}`].subarray(0, 0x20000)), k * 0x40000);
        sprites.set(interleave(c[`s${e}`].subarray(0x20000), c[`s${o}`].subarray(0x20000)), 0x100000 + k * 0x40000);
      });
      return { main: interleave(c.a2, c.a1), tiles: cat(c.t85, c.t86, c.t87), sprites, sound: c.snd, samples: c.v84, sampleSize: 0x80000 };
    },
  },
  {
    // Golden Axe, the 171-5704 board's 8751 set (MAME 2003's goldnaxe): program in two pairs at 0 and 80000.
    Board: GoldenAxe,
    chips: [...[23, 22, 21, 19].map((n) => [`p${n}`, 0x20000, [new RegExp(`125${n}`)]]),
      ...[85, 86, 87].map((n) => [`t${n}`, 0x20000, [new RegExp(`123${n}`)]]),
      ...[78, 79, 80, 81, 82, 83].map((n) => [`s${n}`, 0x40000, [new RegExp(`123${n}`)]]),
      ['snd', 0x8000, [/12390/]], ['v84', 0x20000, [/12384/]]],
    assemble: (c) => {
      const main = new Uint8Array(0xC0000);
      main.set(interleave(c.p23, c.p22), 0); main.set(interleave(c.p21, c.p19), 0x80000);
      const sprites = new Uint8Array(0x1C0000);
      [[79, 78], [81, 80], [83, 82]].forEach(([e, o], k) => {
        sprites.set(interleave(c[`s${e}`].subarray(0, 0x20000), c[`s${o}`].subarray(0, 0x20000)), k * 0x40000);
        sprites.set(interleave(c[`s${e}`].subarray(0x20000), c[`s${o}`].subarray(0x20000)), 0x100000 + k * 0x40000);
      });
      return { board: 5704, main, tiles: cat(c.t85, c.t86, c.t87), sprites, sound: c.snd, samples: c.v84, sampleSize: 0x20000 };
    },
  },
  {
    // NARC (Midway Z-unit): program in four ROMs, two sound CPUs' sockets, 60 64K graphics ROMs in four chunks.
    Board: Narc,
    chips: [...['u42', 'u24', 'u41', 'u23', 'u4-snd', 'u5-snd', 'u35-snd', 'u36-snd', 'u37-snd', 'u38-snd'].map((n) => [n, null, [new RegExp(`^${n}$`)]]),
      ...Array.from({ length: 69 }, (_, i) => 26 + i).filter((n) => !(n > 40 && n < 44) && !(n > 58 && n < 62) && !(n > 76 && n < 80))
        .map((n) => [`g${n}`, 0x10000, [new RegExp(`^u${n}$`)]])],
    assemble: (c) => {
      const program = new Uint8Array(0x100000);
      [['u42', 'u24', 0x80000], ['u41', 'u23', 0xC0000]].forEach(([e, o, at]) => program.set(interleave(c[e], c[o]), at));
      const twice = (names) => { const r = new Uint8Array(0x80000); names.forEach((n, k) => { if (n) { r.set(c[n], k * 0x20000); r.set(c[n], k * 0x20000 + 0x10000); } }); return r; };
      const gfx = new Uint8Array(0x800000);
      [[94, 80], [76, 62], [58, 44], [40, 26]].forEach(([from, to], chunk) => {
        for (let n = from, o = chunk * 0x200000; n >= to; n--, o += 0x10000) gfx.set(c[`g${n}`], o);
      });
      return { program, sound: twice([null, null, 'u4-snd', 'u5-snd']), sound2: twice(['u35-snd', 'u36-snd', 'u37-snd', 'u38-snd']), gfx };
    },
  },
  ...[
    // Midway Y-unit: [Board, program [low, high] (byte-interleaved, ending at the top of 1MB), sound, samples, gfx [plane chunk 0, 1, 2]]
    [SmashTV, ['u105', 'u89'], ['u4', 'u19', 'u20'], null, [['u111', 'u112', 'u113'], ['u95', 'u96', 'u97'], ['u106', 'u107', 'u108']]],
    [TotalCarnage, ['tcu105', 'tcu89'], ['tcu3'], ['tcu12', 'tcu13'], [['tcu111', 'tcu112', 'tcu113', 'tcu114'], ['tcu95', 'tcu96', 'tcu97', 'tcu98'], ['tcu106', 'tcu107', 'tcu108', 'tcu109']]],
    [Trog, ['trogu105', 'trogu89'], ['trogu4', 'trogu19', 'trogu20'], null, [['trogu111', 'trogu112', 'trogu113', ['trogu106', 0x80000], 'trogu107'], ['trogu95', 'trogu96', 'trogu97', ['trogu90', 0x80000], 'trogu91']]],
    [MortalKombat, ['mkg-u105', 'mkg-u89'], ['mks-u3'], ['mks-u12', 'mks-u13'], [['mkg-u111', 'mkg-u112', 'mkg-u113', 'mkg-u114'], ['mkg-u95', 'mkg-u96', 'mkg-u97', 'mkg-u98'], ['mkg-u106', 'mkg-u107', 'mkg-u108', 'mkg-u109']]],
  ].map(yunitEntry),
  ...[
    // Namco System 86. Each ROM is [name pattern, offset]; sizes come from the files.
    { Board: RollingThunder, main: 'rt3[-_]1b\\.9c', sub: [['rt3[-_]2b\\.12c', 0]], subBank: 'rt3[-_]3\\.12d', mcu: [['rt[13][-_]4\\.6b', 0x4000]],
      t1: ['rt1[-_]7\\.7r', 'rt1[-_]8\\.7s'], t2: ['rt1[-_]5\\.4r', 'rt1[-_]6\\.4s'], sprites: [0x80000, ...['9.12h', '10.12k', '11.12l', '12.12m', '13.12p', '14.12r', '15.12t', '16.12u'].map((n, k) => [`rt1[-_]${n.replace('.', '\\.')}`, k * 0x10000])],
      proms: ['(mb7124e|rt1-1)\\.3r', '(mb7116e|rt1-2)\\.3s', '(mb7138h|rt1-3)\\.4v', '(mb7138h\\.6v|rt1-4\\.5v)', '(mb7112e|rt1-5)\\.6u'],
      user: [['rt1[-_]17\\.f1', 0], ['rt1[-_]18\\.h1', 0x10000], ['rt[13][-_]19\\.k1', 0x20000], ['rt[13][-_]20\\.m1', 0x30000]], voice: [['rt1[-_]21\\.f3', 0], ['rt[12][-_]22\\.h3', 0x20000]] },
    { Board: WonderMomo, main: 'wm1[-_]1\\.9c', sub: [['wm1[-_]2\\.12c', 0]], mcu: [['wm1[-_]3\\.6b', 0x4000]],
      t1: ['wm1[-_]6\\.7r', 'wm1[-_]7\\.7s'], t2: ['wm1[-_]4\\.4r', 'wm1[-_]5\\.4s'], sprites: [0x80000, ...[8, 9, 10, 11, 12, 13, 14, 15].map((n, k) => [`wm1[-_]${n}\\.12[hklmprtu]`, k * 0x10000])],
      proms: ['wm1-1\\.3r', 'wm1-2\\.3s', 'wm1-3\\.4v', 'wm1-4\\.5v', 'wm1-5\\.6u'],
      user: [['wm1[-_]16\\.f1', 0]], voice: [['wm1[-_]17\\.f3', 0], ['wm1[-_]18\\.h3', 0x20000], ['wm1[-_]19\\.k3', 0x40000], ['wm1[-_]20\\.m3', 0x60000]] },
    { Board: Genpei, main: 'gt1[-_]1b\\.9c', sub: [['gt1[-_]2\\.12c', 0x4000]], mcu: [['gt1[-_]3\\.6b', 0x4000]],
      t1: ['gt1[-_]7\\.7r', 'gt1[-_]6\\.7s'], t2: ['gt1[-_]5\\.4r', 'gt1[-_]4\\.4s'],
      sprites: [0x100000, ['gt1[-_]11\\.12h', 0], ['gt1[-_]12\\.12k', 0x20000], ['gt1[-_]13\\.12l', 0x40000], ['gt1[-_]14\\.12m', 0x60000], ['gt1[-_]15\\.12p', 0x80000], ['gt1[-_]16\\.12r', 0xA0000], ['gt1[-_]8\\.12t', 0xC0000], ['gt1[-_]9\\.12u', 0xE0000]],
      proms: ['gt1-1\\.3r', 'gt1-2\\.3s', 'gt1-3\\.4v', 'gt1-4\\.5v', 'gt1-5\\.6u'],
      user: [['gt1[-_]10b\\.f1', 0]], voice: [['gt1[-_]17\\.f3', 0], ['gt1[-_]18\\.h3', 0x20000], ['gt1[-_]19\\.k3', 0x40000]] },
    { Board: ReturnOfIshtar, main: 'ri1[-_]1c\\.9c', bank9d: ['ri1[-_]2\\.9d', 0x4000], sub: [['ri1[-_]3\\.12c', 0]], mcu: [['ri1[-_]4\\.6b', 0, 0x8000]],
      t1: ['ri1[-_]14\\.7r', 'ri1[-_]15\\.7s'], t2: ['ri1[-_]12\\.4r', 'ri1[-_]13\\.4s'], sprites: [0x40000, ...[5, 6, 7, 8, 9, 10, 11].map((n, k) => [`ri1[-_]${n}\\.12[hklmprt]`, k * 0x8000])],
      proms: ['ri1-1\\.3r', 'ri1-2\\.3s', 'ri1-3\\.4v', 'ri1-4\\.5v', 'ri1-5\\.6u'] },
    { Board: HoppingMappy, main: '(hm1|hm1_1\\.9c)', sub: [['(hm2|hm1_2\\.12c)', 0x4000]], mcu: [['(hm3|hm1_3\\.6b)', 0x8000]], mcuInt: '(pl1|rt1|cus60).*',
      t1: ['(hm6|hm1_6\\.7r)', null], t2: ['(hm5|hm1_5\\.4r)', null], sprites: [0x40000, ['(hm4|hm1_4\\.12h)', 0]],
      proms: ['(hm11\\.bpr|hm1-1\\.3r)', '(hm12\\.bpr|hm1-2\\.3s)', '(hm13\\.bpr|hm1-3\\.4v)', '(hm14\\.bpr|hm1-4\\.5v)', '(hm15\\.bpr|hm1-5\\.6u)'] },
    { Board: SkyKidDeluxe, main: 'sk3[-_]1b\\.9c', bank9d: ['sk3[-_]2\\.9d', 0], sub: [['sk3[-_]3\\.12c', 0]], mcu: [['sk3[-_]4\\.6b', 0x8000]],
      t1: ['sk3[-_]9\\.7r', 'sk3[-_]10\\.7s'], t2: ['sk3[-_]7\\.4r', 'sk3[-_]8\\.4s'], sprites: [0x40000, ['sk3[-_]5\\.12h', 0], ['sk3[-_]6\\.12k', 0x8000]],
      proms: ['sk3-1\\.3r', 'sk3-2\\.3s', 'sk3-3\\.4v', 'sk3-4\\.5v', 'sk3-5\\.6u'] },
  ].map(s86Entry),
  {
    Board: LegendOfKage,
    chips: [['p1', 0x8000, [/^a54-01-1/]], ['p2', 0x8000, [/^a54-02-1/]], ['snd', 0x8000, [/^a54-04/]], ['mcu', 0x800, [/^a54-09/]], ['data', 0x4000, [/^a54-03/]],
      ['g5', 0x4000, [/^a54-05-1/]], ['g6', 0x4000, [/^a54-06-1/]], ['g7', 0x4000, [/^a54-07-1/]], ['g8', 0x4000, [/^a54-08-1/]]],
    assemble: (c) => ({ main: cat(c.p1, c.p2), sound: c.snd, mcu: c.mcu, data: c.data, gfx: cat(c.g5, c.g6, c.g7, c.g8) }),
  },
  ...[
    // Gottlieb: [Board, main [file, address]..., sound [file, address]..., tiles (null: RAM), sprites (fg3..fg0), ROM in RAM space]
    [MadPlanets, [['rom4', 0x6000], ['rom3', 0x8000], ['rom2', 0xA000], ['rom1', 0xC000], ['rom0', 0xE000]], [['snd1', 0xF000], ['snd2', 0xF800]], ['bg0', 'bg1'], ['fg3', 'fg2', 'fg1', 'fg0'], null],
    [Krull, [['rom4\\.bin', 0x6000], ['rom3\\.bin', 0x8000], ['rom2\\.bin', 0xA000], ['rom1\\.bin', 0xC000], ['rom0\\.bin', 0xE000]], [['snd1\\.bin', 0xE000], ['snd2\\.bin', 0xF000]], null,
      ['fg3\\.bin', 'fg2\\.bin', 'fg1\\.bin', 'fg0\\.bin'], ['ram2\\.bin', 'ram4\\.bin']],
    [QbertsQubes, [['qq-rom3\\.bin', 0x8000], ['qq-rom2\\.bin', 0xA000], ['qq-rom1\\.bin', 0xC000], ['qq-rom0\\.bin', 0xE000]], [['qb-snd1\\.bin', 0xF000], ['qb-snd2\\.bin', 0xF800]],
      ['qq-bg0\\.bin', 'qq-bg1\\.bin'], ['qq-fg3\\.bin', 'qq-fg2\\.bin', 'qq-fg1\\.bin', 'qq-fg0\\.bin'], null],
  ].map(([Board, main, sound, tiles, sprites, ramRom]) => {
    const re = (p) => [new RegExp(`^${p}(\\..*)?$`)];
    const all = [...main.map(([p]) => p), ...sound.map(([p]) => p), ...(tiles || []), ...sprites, ...(ramRom || [])];
    return {
      Board,
      chips: all.map((p) => [p, null, re(p)]),
      assemble: (c) => {
        const m = new Uint8Array(0x10000).fill(0xFF), snd = new Uint8Array(0x10000).fill(0xFF);
        for (const [p, at] of main) m.set(c[p], at);
        for (const [p, at] of sound) snd.set(c[p], at);
        return { main: m, sound: snd, tiles: tiles ? cat(...tiles.map((p) => c[p])) : null, sprites: cat(...sprites.map((p) => c[p])),
          ramRom: ramRom ? cat(...ramRom.map((p) => c[p])) : null };
      },
    };
  }),
  // Super Q*bert shares Q*bert's chip names: told apart by its program ROM.
  ...[SuperQbert, Qbert].map((Board) => ({
    Board,
    test: (c) => (crc32(c.rom0) === 0x61260A7E) === (Board === SuperQbert),
    chips: [['rom0', 0x2000, [/^qb-rom0/]], ['rom1', 0x2000, [/^qb-rom1/]], ['rom2', 0x2000, [/^qb-rom2/]], ['snd1', 0x800, [/^qb-snd1/]], ['snd2', 0x800, [/^qb-snd2/]],
      ['bg0', 0x1000, [/^qb-bg0/]], ['bg1', 0x1000, [/^qb-bg1/]], ['fg0', 0x2000, [/^qb-fg0/]], ['fg1', 0x2000, [/^qb-fg1/]], ['fg2', 0x2000, [/^qb-fg2/]], ['fg3', 0x2000, [/^qb-fg3/]]],
    assemble: (c) => {
      const main = new Uint8Array(0x10000).fill(0xFF), sound = new Uint8Array(0x10000).fill(0xFF);
      main.set(c.rom2, 0xA000); main.set(c.rom1, 0xC000); main.set(c.rom0, 0xE000);
      sound.set(c.snd1, 0xF000); sound.set(c.snd2, 0xF800);
      return { main, sound, tiles: cat(c.bg0, c.bg1), sprites: cat(c.fg3, c.fg2, c.fg1, c.fg0) };
    },
  })),
  ...[
    // Irem M72 family: [Board, program [file, offset, 'even'|'odd', reload offset?], sound, sprites, tiles1, tiles2, samples, sprites2]
    [RType, [['rt_r-l0-', 0, 'even'], ['rt_r-h0-', 0, 'odd'], ['rt_r-l1-', 0x20000, 'even', 0xE0000], ['rt_r-h1-', 0x20000, 'odd', 0xE0000]], null,
      ['cpu-00', 'cpu-01', 'cpu-10', 'cpu-11', 'cpu-20', 'cpu-21', 'cpu-30', 'cpu-31'], ['cpu-a0', 'cpu-a1', 'cpu-a2', 'cpu-a3'], ['cpu-b0', 'cpu-b1', 'cpu-b2', 'cpu-b3'], null],
    [RType2, [['ic60.9d', 0, 'even'], ['ic54.8d', 0, 'odd'], ['ic59.9b', 0x40000, 'even', 0xC0000], ['ic53.8b', 0x40000, 'odd', 0xC0000]], 'ic17.4f',
      ['ic31.6l', 'ic21.4l', 'ic32.6m', 'ic22.4m'], ['ic50.7s', 'ic51.7u', 'ic56.8s', 'ic57.8u', 'ic65.9r', 'ic66.9u', 'ic63.9m', 'ic64.9p'], null, 'ic14.4c'],
    [HammerinHarry, [['a-l0-v', 0, 'even'], ['a-h0-v', 0, 'odd'], ['a-l1-0', 0x60000, 'even', 0xE0000], ['a-h1-0', 0x60000, 'odd', 0xE0000]], 'a-sp-0',
      ['hh_00', 'hh_10', 'hh_20', 'hh_30'], ['hh_a0', 'hh_a1', 'hh_a2', 'hh_a3'], null, 'a-v0-0'],
    [MajorTitle, [['mt_l0', 0, 'even'], ['mt_m0', 0, 'odd'], ['mt_l1', 0x40000, 'even', 0xC0000], ['mt_m1', 0x40000, 'odd', 0xC0000]], 'mt_sp',
      ['mt_n0', 'mt_n1', 'mt_n2', 'mt_n3'], ['mt_c0', 'mt_c1', 'mt_c2', 'mt_c3'], null, 'mt_vo', ['mt_f0', 'mt_f1', 'mt_f2', 'mt_f3']],
    [BattleChopper, [['c-l0-b', 0, 'even'], ['c-h0-b', 0, 'odd'], ['c-l1-b', 0x20000, 'even'], ['c-h1-b', 0x20000, 'odd'], ['c-l3-b', 0x60000, 'even', 0xE0000], ['c-h3-b', 0x60000, 'odd', 0xE0000]], null,
      ['c-00-a', 'c-01-b', 'c-10-a', 'c-11-b', 'c-20-a', 'c-21-b', 'c-30-a', 'c-31-b'], ['b-a0-b', 'b-a1-b', 'b-a2-b', 'b-a3-b'], ['b-b0-', 'b-b1-', 'b-b2-', 'b-b3-'], 'c-v0-b'],
    [NinjaSpirit, [0, 1, 2, 3].flatMap((k) => [[`nin-c-l${k}`, k * 0x20000, 'even', k === 3 ? 0xE0000 : undefined], [`nin-c-h${k}`, k * 0x20000, 'odd', k === 3 ? 0xE0000 : undefined]]), null,
      ['nin-r00', 'nin-r10', 'nin-r20', 'nin-r30'], ['nin-b-a0', 'nin-b-a1', 'nin-b-a2', 'nin-b-a3'], ['nin-b0', 'nin-b1', 'nin-b2', 'nin-b3'], 'nin-v0'],
    [ImageFight, [['if-c-l0', 0, 'even'], ['if-c-h0', 0, 'odd'], ['if-c-l3', 0x40000, 'even', 0xC0000], ['if-c-h3', 0x40000, 'odd', 0xC0000]], null,
      ['if-c-00', 'if-c-10', 'if-c-20', 'if-c-30'], ['if-a-a0', 'if-a-a1', 'if-a-a2', 'if-a-a3'], ['if-a-b0', 'if-a-b1', 'if-a-b2', 'if-a-b3'], ['if-c-v0', 'if-c-v1']],
    [HeroTonma, [['tom_c-l0', 0, 'even'], ['tom_c-h0', 0, 'odd'], ['tom_c-l3', 0x40000, 'even', 0xC0000], ['tom_c-h3', 0x40000, 'odd', 0xC0000]], null,
      ['tom_m53', 'tom_m51', 'tom_m49', 'tom_m47'], ['tom_m21', 'tom_m22', 'tom_m20', 'tom_m23'], ['tom_m26', 'tom_m27', 'tom_m25', 'tom_m24'], 'tom_m44'],
    [XMultiply, [['cl3.l3', 0, 'even'], ['ch3.h3', 0, 'odd'], ['cl0.l0', 0x40000, 'even', 0xE0000], ['ch0.h0', 0x40000, 'odd', 0xE0000]], null,
      ['t44.00', 't45.01', 't46.10', 't47.11', 't48.20', 't49.21', 't50.30', 't51.31'], ['t53.a0', 't54.a1', 't55.a2', 't56.a3'], ['t57.b0', 't58.b1', 't59.b2', 't60.b3'], 't52.v0'],
    [DragonBreed, [['db_c-l3', 0, 'even'], ['db_c-h3', 0, 'odd'], ['db_c-l0', 0x60000, 'even', 0xE0000], ['db_c-h0', 0x60000, 'odd', 0xE0000]], null,
      ['db_k800m', 'db_k801m', 'db_k802m', 'db_k803m'], ['db_a0m', 'db_a1m', 'db_a2m', 'db_a3m'], ['db_b0m', 'db_b1m', 'db_b2m', 'db_b3m'], 'db_c-v0'],
    [AirDuel, [['ad-c-l0', 0, 'even'], ['ad-c-h0', 0, 'odd'], ['ad-c-l3', 0x40000, 'even', 0xC0000], ['ad-c-h3', 0x40000, 'odd', 0xC0000]], null,
      ['ad-00', 'ad-10', 'ad-20', 'ad-30'], ['ad-a0', 'ad-a1', 'ad-a2', 'ad-a3'], ['ad-b0', 'ad-b1', 'ad-b2', 'ad-b3'], 'ad-v0'],
    [Gallop, [['cc-c-l0', 0, 'even'], ['cc-c-h0', 0, 'odd'], ['cc-c-l3', 0x40000, 'even', 0xC0000], ['cc-c-h3', 0x40000, 'odd', 0xC0000]], null,
      ['cc-c-00', 'cc-c-10', 'cc-c-20', 'cc-c-30'], ['cc-b-a0', 'cc-b-a1', 'cc-b-a2', 'cc-b-a3'], ['cc-b-b0', 'cc-b-b1', 'cc-b-b2', 'cc-b-b3'], 'cc-c-v0'],
  ].map(m72Entry),
];

// A ROM region of `size` bytes with chips at given offsets (the rest 0xFF).
function placeAt(size, parts) {
  const out = new Uint8Array(size).fill(0xFF);
  for (const [off, data] of parts) out.set(data, off);
  return out;
}

function interleave(even, odd) {
  const out = new Uint8Array(even.length * 2);
  for (let i = 0; i < even.length; i++) { out[i * 2] = even[i]; out[i * 2 + 1] = odd[i]; }
  return out;
}

function swap01(rom) {
  return rom.map((v) => (v & 0xFC) | ((v & 1) << 1) | ((v >> 1) & 1));
}

// A CPS-1 registry entry from its ROM list (see the table above).
function cpsEntry([Board, ...rest]) {
  const prog = rest.filter((r) => Array.isArray(r) && typeof r[2] === 'string');
  const gfx = rest.find((r) => r && r.files), [sound, samples] = rest.slice(-2);
  const names = [...prog.map((p) => p[0]), ...gfx.files.map((f) => f[0]), sound, ...(samples || [])];
  const esc = (n) => n.replace(/[.]/g, '\\.');
  return {
    Board,
    chips: names.map((n) => [n, null, [new RegExp(`^${esc(n)}(\\.(bin|rom))?$`)]]),
    assemble: (c) => {
      const main = new Uint8Array(0x200000).fill(0xFF);
      for (const [n, at, kind] of prog) {
        const r = c[n];
        if (kind === 'even' || kind === 'odd') for (let i = 0; i < r.length; i++) main[at + i * 2 + (kind === 'odd' ? 1 : 0)] = r[i];
        else if (kind === 'swap') for (let i = 0; i < r.length; i += 2) { main[at + i] = r[i + 1]; main[at + i + 1] = r[i]; }
        else main.set(r, at);
      }
      const g = new Uint8Array(gfx.size);
      for (const [n, at, step] of gfx.files) {
        const r = c[n];
        for (let i = 0; i < r.length; i += step) for (let k = 0; k < step; k++) g[at + (i / step) * 8 + k] = r[i + k];
      }
      // Sound program: the first 32K at 0, the rest banked in from 10000.
      const z = new Uint8Array(0x18000), sr = c[sound];
      z.set(sr.subarray(0, 0x8000), 0); z.set(sr.subarray(0x8000, 0x10000), 0x10000);
      let oki = null;
      if (samples) { oki = new Uint8Array(0x40000); oki.set(cat(...samples.map((n) => c[n])).subarray(0, 0x40000)); }
      return { main, gfx: g, sound: z, samples: oki };
    },
  };
}

// A Neo Geo cartridge from its chip names (see the table above). Chips may be named
// NNN-x1.bin, NNN-x1.rom or with MAME's NNN-x1.<socket> extensions.
function neoCart(Board, num, prog, va, vb, cs, split = false) {
  const full = (n) => (n.includes('-') ? n : `${num}-${n}`);
  const name = (n) => new RegExp(`^${full(n).replace('.', '\\.')}\\.\\w+$`);
  const cNames = typeof cs === 'number' ? Array.from({ length: cs }, (_, i) => `c${i + 1}`) : cs;
  const chips = [
    ['bios', 0x20000, [/^sp-s2\.sp1$/]], ['sfix', 0x20000, [/^sfix\.sfx$/]], ['zoom', 0x10000, [/^000-lo\.lo$/, /^mamelo\.lo$/]],
    ...prog.map((n) => [`p_${n}`, null, [name(n)]]),
    ['s1', null, [name('s1')]], ['m1', null, [name('m1')]],
    ...[...va, ...vb].map((n) => [`v_${n}`, null, [name(n)]]),
    ...cNames.map((n) => [`c_${n}`, null, [name(n)]]),
  ];
  return {
    Board,
    chips,
    assemble: (c) => {
      const swapWords = (r) => { const o = new Uint8Array(r.length); for (let i = 0; i < r.length; i += 2) { o[i] = r[i + 1]; o[i + 1] = r[i]; } return o; };
      // The program: P ROMs one after another. A 2 MB P1 alone may hold its halves in either
      // order; the one with the cartridge header ("NEO-GEO" at 100) first is right.
      let p = cat(...prog.map((n) => swapWords(c[`p_${n}`])));
      const header = (r) => String.fromCharCode(...r.subarray(0x100, 0x107)) === 'NEO-GEO';
      if (!header(p) && p.length >= 0x200000) {
        const h = p.length / 2, sw = cat(p.subarray(h), p.subarray(0, h));
        if (header(sw)) p = sw;
      }
      // Sprite tiles: each C ROM pair interleaved byte by byte, pair k at k times the first pair's size.
      // Some early cartridges' 2 MB chips answer with their halves 4 MB apart: the first halves of
      // the 2 MB pairs come first, then their second halves from 4 MB, then any smaller pairs from 8 MB.
      const pieces = [];
      const span = c[`c_${cNames[0]}`].length * 2, pairs = cNames.length / 2;
      for (let k = 0; k < pairs; k++) {
        const a = c[`c_${cNames[k * 2]}`], b = c[`c_${cNames[k * 2 + 1]}`];
        if (split && a.length === 0x200000) {
          pieces.push([k * 0x200000, a.subarray(0, 0x100000), b.subarray(0, 0x100000)]);
          pieces.push([0x400000 + k * 0x200000, a.subarray(0x100000), b.subarray(0x100000)]);
        } else pieces.push([split ? 0x800000 + (k - pairs + 1) * a.length * 2 : k * span, a, b]);
      }
      const spr = new Uint8Array(Math.max(...pieces.map(([at, a]) => at + a.length * 2)));
      for (const [at, a, b] of pieces) for (let i = 0; i < a.length; i++) { spr[at + i * 2] = a[i]; spr[at + i * 2 + 1] = b[i]; }
      const v = cat(...va.map((n) => c[`v_${n}`]));
      return {
        bios: swapWords(c.bios), sfix: c.sfix, zoom: c.zoom, p, s: c.s1, m: c.m1, v,
        vb: vb.length ? cat(...vb.map((n) => c[`v_${n}`])) : undefined, c: spr,
      };
    },
  };
}

// A Neo Geo registry entry. The system BIOS, fix-layer font and shrink table
// come in the same zip (merged sets) or a separate neogeo.zip.
function neoEntry([Board, num, prog, nv, nc, swappedCrc]) {
  const name = (n) => new RegExp(`^${n}\\.(bin|rom)$`);
  const chips = [
    ['bios', 0x20000, [/^sp-s2\.sp1$/]], ['sfix', 0x20000, [/^sfix\.sfx$/]], ['zoom', 0x10000, [/^000-lo\.lo$/, /^mamelo\.lo$/]],
    ...prog.map(([n, size]) => [n, size, [name(n)]]),
    [`${num}-s1`, null, [name(`${num}-s1`)]], [`${num}-m1`, null, [name(`${num}-m1`)]],
    ...Array.from({ length: nv }, (_, i) => [`v${i + 1}`, null, [name(`${num}-v${i + 1}`)]]),
    ...Array.from({ length: nc }, (_, i) => [`c${i + 1}`, null, [name(`${num}-c${i + 1}`)]]),
  ];
  return {
    Board,
    chips,
    assemble: (c) => {
      const swapWords = (r) => { const o = new Uint8Array(r.length); for (let i = 0; i < r.length; i += 2) { o[i] = r[i + 1]; o[i + 1] = r[i]; } return o; };
      const parts = prog.map(([n, , halves]) => {
        const r = swapWords(c[n]);
        return halves ? cat(r.subarray(r.length / 2), r.subarray(0, r.length / 2)) : r;
      });
      // Sprite tiles: each C ROM pair interleaved byte by byte.
      const c0 = c.c1.length, spr = new Uint8Array(c0 * nc);
      const swap = swappedCrc && crc32(c.c1) === swappedCrc;
      const half = (r) => (swap ? cat(r.subarray(r.length / 2), r.subarray(0, r.length / 2)) : r);
      for (let k = 0; k < nc; k += 2) {
        const a = half(c[`c${k + 1}`]), b = half(c[`c${k + 2}`]), at = k * c0;
        for (let i = 0; i < c0; i++) { spr[at + i * 2] = a[i]; spr[at + i * 2 + 1] = b[i]; }
      }
      return {
        bios: swapWords(c.bios), sfix: c.sfix, zoom: c.zoom, p: cat(...parts),
        s: c[`${num}-s1`], m: c[`${num}-m1`], v: cat(...Array.from({ length: nv }, (_, i) => c[`v${i + 1}`])), c: spr,
      };
    },
  };
}

let CRC_TABLE = null;
function crc32(data) {
  if (!CRC_TABLE) CRC_TABLE = Int32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c; });
  let crc = -1;
  for (let i = 0; i < data.length; i++) crc = CRC_TABLE[(crc ^ data[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}

// An Irem M72-family registry entry (see the table above).
function m72Entry([Board, prog, sound, sprites, tiles1, tiles2, samples, sprites2]) {
  const sampleList = samples ? [].concat(samples) : [];
  const names = [...prog.map((p) => p[0]), ...(sound ? [sound] : []), ...sprites, ...tiles1, ...(tiles2 || []), ...sampleList, ...(sprites2 || [])];
  const esc = (n) => n.replace(/[.]/g, '\\.');
  return {
    Board,
    chips: names.map((n) => [n, null, [new RegExp(`^${esc(n)}(\\.(bin|rom))?$`)]]),
    assemble: (c) => {
      const main = new Uint8Array(0x100000).fill(0xFF);
      for (const [n, at, half, reload] of prog) {
        const r = c[n], k = half === 'odd' ? 1 : 0;
        for (const base of reload === undefined ? [at] : [at, reload]) for (let i = 0; i < r.length; i++) main[base + i * 2 + k] = r[i];
      }
      const join = (list) => (list ? cat(...list.map((n) => c[n])) : null);
      return { main, sound: sound ? c[sound] : null, sprites: join(sprites), tiles1: join(tiles1), tiles2: join(tiles2), samples: sampleList.length ? join(sampleList) : null, sprites2: join(sprites2) };
    },
  };
}

// Namco System 86 sets (see the table above): pieces placed into each CPU's space and the graphics regions.
function s86Entry(g) {
  const re = (p) => [new RegExp(`^${p}$`)];
  const chips = [['main', 0x8000, re(g.main)], ['mcuInt', 0x1000, re(g.mcuInt || '(rt1-mcu\\.bin|cus60.*)')]];
  const add = (role, p) => chips.push([role, null, re(p)]);
  if (g.bank9d) add('bank9d', g.bank9d[0]);
  g.sub.forEach(([p], i) => add(`sub${i}`, p));
  if (g.subBank) add('subBank', g.subBank);
  g.mcu.forEach(([p], i) => add(`mcu${i}`, p));
  add('t1a', g.t1[0]); if (g.t1[1]) add('t1b', g.t1[1]);
  add('t2a', g.t2[0]); if (g.t2[1]) add('t2b', g.t2[1]);
  g.sprites.slice(1).forEach(([p], i) => add(`spr${i}`, p));
  g.proms.forEach((p, i) => add(`prom${i}`, p));
  (g.user || []).forEach(([p], i) => add(`user${i}`, p));
  (g.voice || []).forEach(([p], i) => add(`voice${i}`, p));
  return {
    Board: g.Board, chips,
    assemble: (c) => {
      const sub = new Uint8Array(0x8000).fill(0xFF);
      g.sub.forEach(([, at], i) => sub.set(c[`sub${i}`], at));
      const mcu = new Uint8Array(0x10000).fill(0xFF);
      g.mcu.forEach(([, at, split], i) => {
        const r = c[`mcu${i}`];
        if (split) { mcu.set(r.subarray(0, 0x4000), at); mcu.set(r.subarray(0x4000), split); } else mcu.set(r, at);
      });
      mcu.set(c.mcuInt, 0xF000);
      // Tiles: planes 1-2 then plane 3 (missing plane 3 reads as 0s, inverted to 1s like the others).
      const tiles = (a, b) => cat(c[a], b ? c[b] : new Uint8Array(c[a].length / 2));
      const sprites = new Uint8Array(g.sprites[0]);
      g.sprites.slice(1).forEach(([, at], i) => sprites.set(c[`spr${i}`], at));
      let user = null;
      if (g.user) { user = new Uint8Array(0x40000); g.user.forEach(([, at], i) => user.set(c[`user${i}`], at)); }
      else if (g.bank9d) { user = new Uint8Array(0x8000); user.set(c.bank9d, g.bank9d[1]); }
      const voice = new Uint8Array(0x80000).fill(0xFF);
      (g.voice || []).forEach(([, at], i) => voice.set(c[`voice${i}`], at));
      return {
        main: c.main, sub, subBank: c.subBank || null, mcu, user: user || new Uint8Array(0x8000), voice,
        tiles1: tiles('t1a', g.t1[1] && 't1b'), tiles2: tiles('t2a', g.t2[1] && 't2b'), sprites,
        rg: c.prom0, b: c.prom1, tileCt: c.prom2, spriteCt: c.prom3, decoder: c.prom4,
      };
    },
  };
}

// Midway Y-unit sets: ROMs are matched by name prefix (the extensions vary between dumps).
function yunitEntry([Board, program, sound, samples, gfx]) {
  const re = (n) => [new RegExp(`^${n.replace('-', '[-_]')}\\.`)];
  const names = [...program, ...sound, ...(samples || []), ...gfx.flat().map((g) => (Array.isArray(g) ? g[0] : g))];
  return {
    Board,
    chips: names.map((n) => [n, null, re(n)]),
    assemble: (c) => {
      const lo = c[program[0]], hi = c[program[1]], prog = new Uint8Array(0x100000);
      const base = 0x100000 - lo.length * 2;
      for (let i = 0; i < lo.length; i++) { prog[base + i * 2] = lo[i]; prog[base + i * 2 + 1] = hi[i]; }
      let snd;
      if (sound.length === 3) {                    // CVSD board: three 64K ROMs, each twice, 128K apart
        snd = new Uint8Array(0x80000);
        sound.forEach((n, k) => { snd.set(c[n], k * 0x20000); snd.set(c[n], k * 0x20000 + 0x10000); });
      } else {
        snd = new Uint8Array(0x40000);
        for (let o = 0; o < 0x40000; o += c[sound[0]].length) snd.set(c[sound[0]], o);
      }
      let smp = null;
      if (samples) {
        smp = new Uint8Array(0x200000);
        samples.forEach((n, k) => { smp.set(c[n], k * 0x80000); smp.set(c[n], k * 0x80000 + 0x40000); });
      }
      // Each graphics chunk is a list of ROMs in order, or [name, offset in the chunk] where there's a gap.
      const g = new Uint8Array(0x800000);
      gfx.forEach((list, chunk) => {
        let o = chunk * 0x200000;
        for (const item of list) {
          const [n, at] = Array.isArray(item) ? item : [item, null];
          if (at !== null) o = chunk * 0x200000 + at;
          g.set(c[n], o); o += c[n].length;
        }
      });
      return { program: prog, sound: snd, samples: smp, gfx: g };
    },
  };
}

// A 64K address space image: ROMs at their addresses, 0xFF elsewhere.
function place(parts) {
  const out = new Uint8Array(0x10000).fill(0xFF);
  for (const [rom, at] of parts) out.set(rom, at);
  return out;
}

// CPS-2 graphics: within each bank, swap the middle quarters of every block (8-byte units), recursively.
function unshuffle(buf, start, len) {
  if (len === 2) return;
  len /= 2;
  unshuffle(buf, start, len);
  unshuffle(buf, start + len * 8, len);
  const tmp = new Uint8Array(len * 4);
  const a = start + (len / 2) * 8, b = start + len * 8;
  tmp.set(buf.subarray(a, a + len * 4)); buf.copyWithin(a, b, b + len * 4); buf.set(tmp, b);
}

function cat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// files: { lowercase name -> Uint8Array }. Returns { Board, roms } for the
// first board whose chips are all present, or throws.
export function identify(files) {
  const names = Object.keys(files);
  for (const { Board, chips, assemble, test } of BOARDS) {
    const found = {};
    for (const [role, size, patterns] of chips) {
      const name = names.find((n) => (size === null || files[n].length === size) && patterns.some((p) => p.test(n)));
      if (!name) break;
      found[role] = files[name];
    }
    if (Object.keys(found).length === chips.length && (!test || test(found))) return { Board, roms: assemble(found) };
  }
  throw new Error("this isn't a supported ROM set (see Games for the supported file names)");
}

// (Not the built-in Snake: it comes with the app.)
export const SUPPORTED = [...new Set(BOARDS.filter((b) => !b.Board.builtIn).map((b) => b.Board.title))];
// The MAME set name each board expects (its id), for the "upload" hint.
export const ROM_FILES = Object.fromEntries(BOARDS.map((b) => [b.Board.title, `${b.Board.id}.zip`]));
