// War Mode: one great battle, each army starting on a hill of its own (warmap.js), no castles. Two phases:
//   build   WAR.buildTime seconds (the "2-minute timer"; Ready ends it early when every lord is ready, as in the war modes): each lord spends WAR.gold on
//           an army in the War Mode shop (each type has its cost and its own cap, see WAR.units in config.js), picks a formation and a battle plan per group
//           (infantry, archers, cavalry). The soldiers appear in their places at once and nobody can be hurt.
//   fight   the plans are carried out and the armies fight to the end: the last side with anyone standing wins. The heroes fight too and do not rise
//           again; a lord's army fights on without them. Every army holds where it stands until its lord orders otherwise (or its battle plan says so):
//           the hero walks free. The command bar (warui.js) gives orders in the fight: 1 / 2 / 3 / 4 pick infantry, archers, cavalry or everyone,
//           then Move here, Follow me, Charge, Hold, Advance or Fall back, and a formation (command, formation). A living hero earns XP.wave every WAR.xpEvery seconds of
//           battle, besides the experience of every kill, so talents (N) grow in the fight as in the war modes. A fight still going after
//           WAR.fightLimit seconds is decided on the worth of what each side has left.
// Online the host decides everything: a guest's purchases, formation and plans go to it as { a: 'war', ... } (netsync.js) and come back in the snapshots;
// AI generals command the houses nobody plays. With hundreds of soldiers the snapshot's unit list is packed into a short string (warnet.js).
// The HUD, the shop panel, the menu rows and the end screen section live in warui.js.
import * as THREE from 'three';
import { WAR, UNIT_TYPES, DIFFICULTY, clock } from './config.js';
import { XP } from './heroes.js';
import { Unit } from './units.js';
import { attachKit, lordClass } from './lordkit.js';
import { setSides, allied } from './teams.js';
import { FIELD, sideSpot, sanitizeWar, warSides, fieldHalf } from './warmap.js';
export { sanitizeWar, warSides, warHills, menuPlan, planOf } from './warmap.js';   // (main.js and the lobby take them from here)
import { matchlog } from './matchlog.js';
import { highlights } from './highlights.js';
import { WarUI } from './warui.js';
import { Picture, chargeFoe, General, temperOfStyle, kindGroup } from './wartactics.js';

export const WAR_TYPES = Object.keys(WAR.units);
export const isWarType = (t) => typeof t === 'string' && Object.prototype.hasOwnProperty.call(WAR.units, t);
export const WAR_GROUPS = ['inf', 'arch', 'cav'];
export const GROUP_LABEL = { inf: 'Infantry', arch: 'Archers', cav: 'Cavalry', all: 'Everyone' };
export const groupOf = (type) => { const k = UNIT_TYPES[type].kind; return k === 'archer' ? 'arch' : k === 'cavalry' ? 'cav' : 'inf'; };
const PRESETS = Object.keys(WAR.presets);
export const ORDERS = Object.keys(WAR.orders);
export const PLAN_ORDERS = ORDERS.filter((k) => WAR.orders[k].plan);   // (the battle plan of the build panel offers these)
export const FORMS = Object.keys(WAR.formations);
// a lord's army holds where it was set out until he gives an order: he is free to walk the field first (an AI general's plan is its own: aiBuy)
const DEFAULT_PLAN = { inf: 'hold', arch: 'hold', cav: 'hold' };
const DEFAULT_FORM = { inf: 'line', arch: 'line', cav: 'line' };
const NO_FOE = { inf: -1, arch: -1, cav: -1 };   // (the army each group was sent at with Attack: a house's team, -1 for none)
// the orders that end with the group formed up and holding at a spot (the spot is kept in f.war.dest: the command bar's marker shows it)
const FORM_UP = { hold: 1, forward: 1, back: 1, move: 1 };
// the orders the command bar gives in the build: they are the battle plan, carried out when the battle begins (a spot to go to, or back from, is for
// the battle itself)
const BUILD_ORDERS = { hold: 1, charge: 1, forward: 1, follow: 1, attack: 1 };
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

// AI generals: how each likes to spend its gold (shares of the purse by type)
const STYLES = [
  { swordsman: 0.34, spearman: 0.18, archer: 0.2, longbowman: 0.05, knight: 0.09, horseman: 0.1, lancer: 0.04 },
  { swordsman: 0.42, spearman: 0.3, archer: 0.14, knight: 0.14 },
  { swordsman: 0.3, spearman: 0.1, archer: 0.32, longbowman: 0.16, knight: 0.12 },
  { swordsman: 0.3, spearman: 0.08, archer: 0.14, knight: 0.06, horseman: 0.3, lancer: 0.12 },
];

const tmpV = new THREE.Vector3();
// where a lord stands at the start of the build, in metres from his army's spot: out in front of the front rank, and to its right (respawn)
const REVIEW = [7, 0];

// a point a guest (or the crosshair) gives for Move here: finite, inside the field (not up the mountains round it: fieldHalf) -> [x, z], or null
function clampSpot(x, z) {
  x = Number(x); z = Number(z);
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
  const P = fieldHalf() - 4;
  return [Math.max(-P, Math.min(P, x)), Math.max(-P, Math.min(P, z))];
}
// (cx, cz) moved so that a shape reaching r = [minX, maxX, minZ, maxZ] round it lies on the field (fieldHalf) -> [x, z]
function fitIn(cx, cz, r) {
  const E = fieldHalf();
  if (r[1] > E) cx -= r[1] - E; else if (r[0] < -E) cx += -E - r[0];
  if (r[3] > E) cz -= r[3] - E; else if (r[2] < -E) cz += -E - r[2];
  return [cx, cz];
}
// how many soldiers a rank of formation F holds for n of them, and how wide and deep the block is (riders: WAR.ride times the spacing)
const rankOf = (n, F) => Math.max(1, Math.min(F.cols || 36, Math.ceil(n / (F.deep || 4))));
const followCols = (n, F) => Math.max(1, Math.min(F.wedge ? 7 : 12, rankOf(n, F)));   // (behind a walking hero: a narrower column)
export function formSize(n, F, mounted) {
  const m = mounted ? WAR.ride : 1;
  if (F.wedge) { const r = Math.ceil(Math.sqrt(Math.max(1, n))); return { w: (2 * r - 1) * F.sx * m, d: r * F.sz * m }; }
  const c = rankOf(n, F);
  return { w: c * F.sx * m, d: Math.ceil(Math.max(1, n) / c) * F.sz * m };
}
// the places of n soldiers in formation F round its middle, in its own frame (x to the right, z forwards): { at: [[x, z]], rows: [men per rank, front
// first], w, d }. Each rank is centred; a wedge's rank r holds 2r + 1.
export function formSpots(n, F, mounted) {
  const m = mounted ? WAR.ride : 1, sx = F.sx * m, sz = F.sz * m;
  const at = [], rows = [];
  if (F.wedge) {
    for (let r = 0, left = n; left > 0; r++) {
      const k = Math.min(2 * r + 1, left);
      for (let j = 0; j < k; j++) at.push([(j - (k - 1) / 2) * sx, -r * sz]);
      rows.push(k); left -= k;
    }
  } else {
    const c = rankOf(n, F);
    for (let r = 0, left = n; left > 0; r++) {
      const k = Math.min(c, left);
      for (let j = 0; j < k; j++) at.push([(j - (k - 1) / 2) * sx, -r * sz]);
      rows.push(k); left -= k;
    }
  }
  // (round its middle: the spot of Move here is the middle of the formation, where its marker stands)
  const back = rows.length ? ((rows.length - 1) * sz) / 2 : 0;
  for (const p of at) p[1] += back;
  const S = formSize(n, F, mounted);
  return { at, rows, w: S.w, d: S.d };
}

export class WarMode {
  constructor(game, opts) {
    this.g = game;
    this.opts = sanitizeWar(opts);
    this.format = this.opts.format;
    this.fighting = false;
    this.clock = 0;           // seconds of fight
    this.result = null;       // { winner, reason, draw } once decided
    this.houses = [];         // the teams that take the field
    this.sideList = [];       // [[teams]] one entry per side
    this.cap = WAR.armyCap;   // soldiers a house may field
    this.countT = 0;
    this.panelOpen = false;
    this.reviewPose = null;   // where the local hero was put for the build ({ x, z, yaw }: respawn)
    this.xpT = WAR.xpEvery;
    this.picture = new Picture(this);   // (where every house's groups stand, drawn a few times a second: wartactics.js)
    this.lookT = 0;
    this.ui = new WarUI(this);
  }

  // ---------------- set-up (every screen: sides and places; the battle's own simulation also spawns the lords and the AI armies) ----------------
  setup(setup) {
    const g = this.g;
    const humans = setup.players.map((p) => p.team);
    // (a castle the lobby or the menu left empty sends no army: seats.js)
    const { houses, sides } = warSides(this.format, humans, [0, 1, 2, 3].filter((t) => !g.factions[t].empty), g.coop);
    this.houses = houses;
    this.sideList = sides;
    g.sides = sides.filter((s) => s.length > 1);
    setSides(g.sides);
    this.cap = Math.min(WAR.armyCap, Math.floor(WAR.totalCap / houses.length));
    for (const f of g.factions) {
      f.war = null;
      if (!houses.includes(f.team)) { f.eliminated = true; f.gold = 0; f.hero = null; continue; }
      const si = sides.findIndex((s) => s.includes(f.team)), side = sides[si];
      const spot = sideSpot(si, sides.length, side.indexOf(f.team), side.length);
      f.war = { side: si, spot, preset: 'line', plan: { ...DEFAULT_PLAN }, form: { ...DEFAULT_FORM }, dest: { inf: null, arch: null, cav: null }, foe: { ...NO_FOE }, start: 0, worth: 0, pickUntil: 0 };
      // (an AI side with fewer houses than the biggest side, e.g. one general against three lords in co-op, gets more gold: it buys better soldiers)
      const outnumbered = Math.max(...sides.map((x) => x.length)) / side.length;
      f.gold = f.isPlayer ? WAR.gold : Math.round(WAR.gold * (DIFFICULTY[g.difficultyName] || DIFFICULTY.normal).aiGold * outnumbered);
      f.formation = 'line';
      f.troopCap = this.cap;
    }
    // the heroes stand in front of their army from the first moment, turned to it so its lord watches it muster as he buys (warui.js turns him to the
    // enemy when the battle begins)
    for (const h of g.humans) if (g.factions[h.team].war) this.respawn(h);
    g.round = 0;
    g.phase = 'prep';
    g.phaseT = WAR.buildTime;
    if (!g.simulating) return;
    for (const f of g.factions) {
      if (!f.war || f.isPlayer) continue;
      this.spawnLord(f);
      this.aiBuy(f);
    }
  }

  // put a hero at the front of their army (the start, and a guest whose host says it is alive again). In the fight: 5 m out, facing the enemy. In the
  // build: REVIEW[0] m out in front of the front rank (REVIEW[1] m to its right), facing the enemy across the field from the first moment, his army at
  // his back (the army panel opens over this view). The pose is kept (reviewPose): the horn turns a lord who has looked away back to the enemy.
  respawn(p) {
    const f = this.g.factions[p.team];
    const s = f && f.war && f.war.spot;
    if (!s) return;
    if (this.fighting) {
      const x = s.x + s.fx * 5, z = s.z + s.fz * 5;
      p.spawn(tmpV.set(x, this.g.physics.terrainHeight(x, z), z), s.yaw);
      return;
    }
    const rx = s.fz, rz = -s.fx, [d, side] = REVIEW;
    const x = s.x + s.fx * d + rx * side, z = s.z + s.fz * d + rz * side;
    const yaw = s.yaw;   // (the way to the enemy: the user asked to face the enemy, not his own army)
    p.spawn(tmpV.set(x, this.g.physics.terrainHeight(x, z), z), yaw);
    p.pitch = -0.04;
    if (p === this.g.player) this.reviewPose = { x, z, yaw };
  }

  spawnLord(f) {
    const g = this.g, s = f.war.spot, t = UNIT_TYPES.lord, k = g.diff.enemyStat, cls = lordClass(g, f);   // (a hero of a class, with its abilities: lordkit.js)
    const u = new Unit(g, 'lord', f.team, tmpV.set(s.x + s.fx * 4, 0, s.z + s.fz * 4), { name: f.lord, hp: Math.round(t.hp * k), dmg: t.dmg * k, armor: t.armor, hero: cls });
    attachKit(u, cls);
    u.yaw = s.yaw;
    u.army = true;
    this.holdAt(f, u, s.x + s.fx * 4, s.z + s.fz * 4, 0);
    g.units.push(u);
    f.hero = u;
    return u;
  }

  begin() { this.ui.begin(); }

  // ---------------- the army (the battle's own simulation decides; a guest asks it) ----------------
  armyOf(team) {
    const list = [];
    for (const u of this.g.units) if (u.alive && u.team === team && !u.isHero && !u.isCrew && !u.summon) list.push(u);   // (the Cavalier's called knights are no part of it)
    return list;
  }
  counts(team) {
    const c = { total: 0 };
    for (const t of WAR_TYPES) c[t] = 0;
    for (const u of this.g.units) if (u.alive && u.team === team && !u.isHero && !u.isCrew && !u.summon && own(c, u.type)) { c[u.type]++; c.total++; }
    return c;
  }

  // why house f cannot have one more of `type` now, or null
  buyBlock(f, type, c = this.counts(f.team)) {
    if (this.fighting || !f.war) return 'The armies are set';
    const d = WAR.units[type];
    if (c[type] >= d.cap) return `${d.name}: ${d.cap} at most`;
    if (c.total >= this.cap) return `Your army is full (${this.cap})`;
    if (f.gold < d.cost) return 'Not enough gold';
    return null;
  }

  buy(team, type, n = 1) {
    const g = this.g, f = g.factions[team];
    if (!f || !isWarType(type)) return 0;
    n = Math.max(1, Math.min(50, Math.floor(Number(n) || 1)));
    const c = this.counts(team), d = WAR.units[type], T = UNIT_TYPES[type];
    const k = f.isPlayer ? 1 : g.diff.enemyStat;
    let made = 0;
    while (made < n && !this.buyBlock(f, type, c)) {
      const s = f.war.spot;
      const u = new Unit(g, type, team, tmpV.set(s.x - s.fx * 6, 0, s.z - s.fz * 6), { hp: Math.round(T.hp * k), dmg: T.dmg * k });
      u.army = true;
      u.yaw = s.yaw;
      u.bought = g.time + made * 0.001;
      g.units.push(u);
      f.gold -= d.cost; f.spent += d.cost;
      c[type]++; c.total++; made++;
    }
    if (made) this.layout(f, true);
    return made;
  }

  sell(team, type, n = 1) {
    const g = this.g, f = g.factions[team];
    if (!f || !f.war || this.fighting || !isWarType(type)) return 0;
    n = Math.max(1, Math.min(50, Math.floor(Number(n) || 1)));
    const list = this.armyOf(team).filter((u) => u.type === type).sort((a, b) => (b.bought || 0) - (a.bought || 0)).slice(0, n);
    for (const u of list) {
      u.remove();
      g.units.splice(g.units.indexOf(u), 1);
      f.gold += WAR.units[type].cost; f.spent -= WAR.units[type].cost;
    }
    if (list.length) this.layout(f);
    return list.length;
  }

  setPreset(team, id) {
    const f = this.g.factions[team];
    if (!f || !f.war || this.fighting || !own(WAR.presets, id)) return;
    f.war.preset = id;
    if (this.g.simulating) this.layout(f);
  }

  setPlan(team, group, order) {
    const f = this.g.factions[team];
    if (!f || !f.war || !WAR_GROUPS.includes(group) || !PLAN_ORDERS.includes(order)) return;
    if (order === 'follow' && !f.isPlayer) return;
    f.war.plan[group] = order;
    f.war.foe[group] = -1;
  }

  // is `foe` a house that `team` can send an army at (in this battle, of another side, not yet beaten)?
  isFoe(team, foe) {
    const F = Number.isInteger(foe) ? this.g.factions[foe] : null;
    return !!(F && F.war && this.houses.includes(foe) && !allied(foe, team) && !F.eliminated);
  }

  // the local lord's clicks in the shop and the command bar: done at once in the battle's own simulation, asked of the host by a guest (shown at once,
  // confirmed by the snapshots). quiet: no sound or toast (the Repeat button's many buys say it once)
  local(op, a, b, quiet = false) {
    const g = this.g, f = g.localFaction;
    if (!f || !f.war) return;
    if (op === 'cmd') { this.localCommand(a, b); return; }
    if (op === 'form') { this.localFormation(a, b); return; }
    if (g.mode === 'client') {
      if (op === 'buy') {
        const d = WAR.units[a], c = this.counts(f.team), why = this.buyBlock(f, a, c);
        if (why) { if (!quiet) { g.audio.play('deny'); g.ui.toast(why); } return; }
        const n = Math.min(b, d.cap - c[a], this.cap - c.total, Math.floor(f.gold / d.cost));
        f.gold -= n * d.cost;
        f.war.goldUntil = g.time + 1.5;   // (a snapshot the host sent before it had the purchase does not undo it: netsync.js)
      }
      if (op === 'sell') f.war.goldUntil = 0;   // (the refund is the host's to give: its next word on the gold is taken as it is)
      if (op === 'preset') { f.war.preset = a; f.war.pickUntil = g.time + 1.5; }
      if (op === 'plan') { f.war.plan[a] = b; f.war.pickUntil = g.time + 1.5; }
      g.net.toHost({ a: 'war', op, t: a, n: b });
      if (!quiet) g.audio.play(op === 'buy' ? 'buy' : 'order');
      return;
    }
    if (op === 'buy') {
      const why = this.buyBlock(f, a);
      if (why) { if (!quiet) { g.audio.play('deny'); g.ui.toast(why); } return; }
      this.buy(f.team, a, b);
      if (!quiet) g.audio.play('buy');
    } else if (op === 'sell') { if (this.sell(f.team, a, b)) g.audio.play('order'); }
    else if (op === 'preset') { this.setPreset(f.team, a); g.audio.play('order'); }
    else if (op === 'plan') { this.setPlan(f.team, a, b); g.audio.play('order'); }
  }

  // a guest's request (netsync.js): nothing in it is trusted
  fromClient(p, d) {
    const f = this.g.factions[p.team];
    if (!f || !f.war || !d) return;
    if (d.op === 'buy' && isWarType(d.t)) { const why = this.buyBlock(f, d.t); if (why) p.notify(why); else this.buy(p.team, d.t, d.n); }
    else if (d.op === 'sell' && isWarType(d.t)) this.sell(p.team, d.t, d.n);
    else if (d.op === 'preset') this.setPreset(p.team, d.t);
    else if (d.op === 'plan' && WAR_GROUPS.includes(d.t)) this.setPlan(p.team, d.t, d.n);
    else if (d.op === 'cmd' && (d.t === 'all' || WAR_GROUPS.includes(d.t)) && own(WAR.orders, d.n)) {
      // (Move here: the spot the guest looked at, a finite point inside the field, or nothing; Attack: a house of another side still in the field)
      const at = d.n === 'move' ? clampSpot(d.x, d.z) : null, foe = d.n === 'attack' ? d.f : -1;   // (a whole number: isFoe)
      if ((d.n !== 'move' || at) && (d.n !== 'attack' || this.isFoe(p.team, foe))) this.command(p.team, d.t, d.n, at, foe);
    } else if (d.op === 'form' && (d.t === 'all' || WAR_GROUPS.includes(d.t)) && own(WAR.formations, d.n)) this.formation(p.team, d.t, d.n);
  }

  // ---------------- orders in the fight (the command bar: warui.js) ----------------
  // the local lord orders `group` ('inf', 'arch', 'cav' or 'all') to `order` (a key of WAR.orders); at: [x, z] the spot of Move here
  // foe: Attack's army (a house's team). In the build an order is the battle plan (BUILD_ORDERS), carried out when the battle begins.
  localCommand(group, order, at = null, foe = -1) {
    const g = this.g, f = g.localFaction;
    if (g.state !== 'playing' || g.spectator || !f || !f.war || f.eliminated || !(group === 'all' || WAR_GROUPS.includes(group)) || !own(WAR.orders, order)) return false;
    const deny = (why) => { g.audio.play('deny'); g.ui.toast(why); return false; };
    if (!this.fighting && !BUILD_ORDERS[order]) return deny(`${WAR.orders[order].name} is for the battle: in the build an order is the battle plan (hold, charge, advance, follow me or attack an army)`);
    if (order === 'follow' && !(g.player && g.player.alive)) return deny('Your hero has fallen: nobody to follow');
    if (order === 'move' && !(at = clampSpot(at && at[0], at && at[1]))) return deny('Look at the ground where they should go, then Move here');
    if (order === 'attack' && !this.isFoe(f.team, foe)) return deny('That army is no longer in the field');
    const groups = group === 'all' ? WAR_GROUPS : [group];
    for (const k of groups) { f.war.plan[k] = order; f.war.foe[k] = order === 'attack' ? foe : -1; }   // (the bar shows it at once; a guest's host confirms it)
    if (order === 'move') for (const k of groups) f.war.dest[k] = { x: at[0], z: at[1], yaw: 0 };   // (the marker, at once)
    f.war.pickUntil = g.time + 1.5;
    g.audio.play('order');
    if (g.mode === 'client') {
      const m = { a: 'war', op: 'cmd', t: group, n: order };
      if (order === 'move') { m.x = Math.round(at[0] * 10) / 10; m.z = Math.round(at[1] * 10) / 10; }
      if (order === 'attack') m.f = foe;
      g.net.toHost(m);
      return true;
    }
    this.command(f.team, group, order, at, foe);
    return true;
  }

  // the local lord's formation for a group (or everyone); in the build it is the formation the group takes when the battle begins
  localFormation(group, form) {
    const g = this.g, f = g.localFaction;
    if (g.state !== 'playing' || g.spectator || !f || !f.war || f.eliminated || !(group === 'all' || WAR_GROUPS.includes(group)) || !own(WAR.formations, form)) return false;
    for (const k of group === 'all' ? WAR_GROUPS : [group]) f.war.form[k] = form;
    f.war.pickUntil = g.time + 1.5;
    g.audio.play('order');
    if (g.mode === 'client') { g.net.toHost({ a: 'war', op: 'form', t: group, n: form }); return true; }
    this.formation(f.team, group, form);
    return true;
  }

  // the living soldiers of house `team` in group k (a giant marches with the infantry)
  groupList(team, k) {
    const list = [];
    for (const u of this.g.units) if (u.alive && u.team === team && !u.isHero && !u.isCrew && !u.summon && (u.isGiant ? 'inf' : groupOf(u.type)) === k) list.push(u);
    return list;
  }

  // the battle's own simulation: carry an order out (at: [x, z], Move here's spot, checked by the caller).
  //   charge     everyone of the group marches on the enemy
  //   follow     formed up behind the hero, the groups side by side (units.js follows him)
  //   hold       stop: each group forms up where its middle is now, facing the nearest enemy army
  //   forward    each group forms up WAR.forward metres nearer the enemy (back: further from it, still facing it), keeping the army's shape
  //   move       the group forms up round the spot (everyone: the infantry on it, the archers behind, the riders on the right flank)
  //   attack     as charge, at the army of house `foe` (the command bar's button in its colour): its men are fought, others only when they stand in the way
  // In the build (BUILD_ORDERS) the order is the group's battle plan, carried out when the battle begins.
  command(team, group, order, at = null, foe = -1) {
    const g = this.g, f = g.factions[team];
    if (!f || !f.war || !own(WAR.orders, order)) return;
    if (order === 'follow' && !(f.isPlayer && f.player && f.player.alive)) return;
    if (order === 'move' && !at) return;
    if (order === 'attack' && !this.isFoe(team, foe)) { if (!this.fighting) return; order = 'charge'; }   // (an army beaten since: at the nearest instead)
    const groups = group === 'all' ? WAR_GROUPS : WAR_GROUPS.includes(group) ? [group] : null;
    if (!groups) return;
    if (!this.fighting) {
      if (BUILD_ORDERS[order]) for (const k of groups) { f.war.plan[k] = order; f.war.foe[k] = order === 'attack' ? foe : -1; }
      return;
    }
    const lists = {};
    let n = 0, ax = 0, az = 0;
    for (const k of groups) {
      f.war.plan[k] = order;
      f.war.foe[k] = order === 'attack' ? foe : -1;
      if (!FORM_UP[order]) f.war.dest[k] = null;
      const l = lists[k] = this.groupList(team, k);
      for (const u of l) { u.warForm = WAR.formations[f.war.form[k]] || WAR.formations.line; u.warFollow = null; ax += u.pos.x; az += u.pos.z; }
      n += l.length;
    }
    if (!n) return;
    if (order === 'charge' || order === 'attack') { for (const k of groups) this.charge(lists[k], order === 'attack' ? foe : -1); return; }
    if (order === 'follow') {
      // (every group that follows him now, not only the ones just ordered: each takes its place beside the others, as Everyone's does. A group sent
      // after another one was placed as if it were alone, right behind him, in the places the first group already stood in)
      for (const k of WAR_GROUPS) if (!lists[k] && f.war.plan[k] === 'follow') lists[k] = this.groupList(team, k);
      this.follow(f, lists);
      return;
    }
    ax /= n; az /= n;
    if (order === 'move') {
      const dir = this.towardsEnemy(team, at[0], at[1]), yaw = Math.atan2(dir[0], dir[1]);
      if (groups.length === 1) { this.formUp(f, groups[0], lists[groups[0]], at[0], at[1], yaw); return; }
      // everyone: the infantry on the spot, the archers close behind it, the riders on its right
      const fx = dir[0], fz = dir[1], rx = fz, rz = -fx;
      const size = (k) => formSize(lists[k].length, WAR.formations[f.war.form[k]], k === 'cav');
      const I = size('inf'), A = size('arch'), C = size('cav');
      const ib = lists.inf.length ? I.d / 2 + 3 + A.d / 2 : 0;
      const cs = lists.inf.length ? I.w / 2 + 6 + C.w / 2 : lists.arch.length ? A.w / 2 + 6 + C.w / 2 : 0;
      this.formUpAll(f, [{ k: 'inf', list: lists.inf, x: at[0], z: at[1] }, { k: 'arch', list: lists.arch, x: at[0] - fx * ib, z: at[1] - fz * ib }, { k: 'cav', list: lists.cav, x: at[0] + rx * cs, z: at[1] + rz * cs }], yaw);
      return;
    }
    // hold, forward, back: every group from where its own middle is now, the way to the enemy measured from the middle of all of them
    const dir = this.towardsEnemy(team, ax, az), yaw = Math.atan2(dir[0], dir[1]);
    const step = order === 'forward' ? WAR.forward : order === 'back' ? -WAR.forward : 0;
    const fx = dir[0], fz = dir[1], rx = fz, rz = -fx;
    // a group whose block would stand in another's (riders set out on both wings have their middle among the infantry; a group formed up before
    // may stand there) forms up where Everyone's Move here puts it instead: the archers behind the infantry, the riders on its right, else its left.
    // Before, the two blocks were given the same places and their men jostled for them for good.
    const size = (k) => formSize(this.groupList(team, k).length, WAR.formations[f.war.form[k]] || WAR.formations.line, k === 'cav');
    const blocks = [];   // { k, x, z, w, d }: the blocks of this house that stand formed up (placed now, or before and not ordered now)
    for (const k of WAR_GROUPS) { const d = f.war.dest[k]; if (!groups.includes(k) && d && FORM_UP[f.war.plan[k]]) blocks.push({ k, x: d.x, z: d.z, ...size(k) }); }
    const clash = (x, z, S) => blocks.some((b) => {
      const dx = x - b.x, dz = z - b.z;
      return Math.abs(dx * rx + dz * rz) < (S.w + b.w) / 2 + 2 && Math.abs(dx * fx + dz * fz) < (S.d + b.d) / 2 + 2;
    });
    const items = [];
    let wx = 0, wz = 0, wn = 0;   // (where the groups ordered together stand, all of them: see below)
    for (const k of groups) {
      const l = lists[k];
      if (!l.length) continue;
      let x = 0, z = 0;
      for (const u of l) { x += u.pos.x; z += u.pos.z; }
      wx += x; wz += z; wn += l.length;
      x = x / l.length + fx * step; z = z / l.length + fz * step;
      const S = size(k), I = blocks.find((b) => b.k === 'inf') || blocks.find((b) => b.k === 'arch');
      if (k !== 'inf' && I && clash(x, z, S)) {
        if (k === 'arch' && I.k === 'inf') { const b = I.d / 2 + 3 + S.d / 2; x = I.x - fx * b; z = I.z - fz * b; }
        else {
          const c = I.w / 2 + 6 + S.w / 2;
          x = I.x + rx * c; z = I.z + rz * c;
          if (clash(x, z, S)) { x = I.x - rx * c; z = I.z - rz * c; }
        }
      }
      blocks.push({ k, x, z, ...S });
      items.push({ k, list: l, x, z });
    }
    // (several groups ordered together keep the middle of all of them where the order puts it, Hold where they are: a group moved out of another's
    // block moves the others a little the other way, not the whole army's place)
    if (items.length > 1) {
      let ax2 = 0, az2 = 0;
      for (const it of items) { ax2 += it.x * it.list.length; az2 += it.z * it.list.length; }
      const sx = wx / wn + fx * step - ax2 / wn, sz = wz / wn + fz * step - az2 / wn;
      for (const it of items) { it.x += sx; it.z += sz; }
    }
    this.formUpAll(f, items, yaw);
  }

  // the soldiers in `list` (one group) march on the enemy: on the army of house `foe`, or (-1) on the enemy army nearest the group's middle. Each looks
  // round himself first (a foe of any house close by is fought: 20 m, or for Attack only one in the way, 5 m), then marches on a man of that army
  // wherever it stands (units.js think, chargeFoe below)
  // kind: one group of that army ('inf', 'arch', 'cav': an AI general's riders sent at its archers), '' for any of it
  charge(list, foe = -1, kind = '') {
    if (!list.length) return;
    const P = this.picture;
    P.fresh();
    let x = 0, z = 0, n = 0;
    for (const u of list) if (u.alive) { x += u.pos.x; z += u.pos.z; n++; }
    if (!n) return;
    const t = foe >= 0 ? foe : P.nearestFoe(list[0].team, x / n, z / n);
    const near = foe >= 0 ? 5 : 20;
    for (const u of list) {
      if (!u.alive) continue;
      u.setOrder('charge');
      u.thinkTimer = Math.random() * 0.3;   // (a whole army's first looks spread over a few frames, not all in one)
      u.foeTeam = t; u.foeNear = near; u.foeKind = kind; u.lookT = 0;
      u.warFollow = null;
      if (foe >= 0 && u.target && (u.target.team !== foe || (kind && kindGroup(u.target) !== kind)) && u.distTo(u.target) > near) u.target = null;   // (sent at another army: it leaves this one)
    }
  }

  // a man of the army a charging soldier with nobody in reach marches on (units.js think)
  chargeFoe(u) { return chargeFoe(this.picture, u); }

  // a group's formation: every soldier of it takes his place in the new shape (where it holds, or behind the hero while it follows)
  formation(team, group, form) {
    const f = this.g.factions[team];
    if (!f || !f.war || !own(WAR.formations, form)) return;
    const groups = group === 'all' ? WAR_GROUPS : WAR_GROUPS.includes(group) ? [group] : null;
    if (!groups) return;
    for (const k of groups) f.war.form[k] = form;
    if (!this.fighting) return;
    const lists = {};
    for (const k of WAR_GROUPS) lists[k] = this.groupList(team, k);
    for (const k of groups) {
      const l = lists[k], F = WAR.formations[form];
      for (const u of l) u.warForm = F;
      if (!l.length) continue;
      const d = f.war.dest[k];
      if (FORM_UP[f.war.plan[k]] && d) this.formUp(f, k, l, d.x, d.z, d.yaw);
    }
    // (the groups that follow the hero close up round the new shape)
    const fol = {};
    let any = false;
    for (const k of WAR_GROUPS) { fol[k] = f.war.plan[k] === 'follow' ? lists[k] : []; if (fol[k].length) any = true; }
    if (any && f.player && f.player.alive) this.follow(f, fol);
  }

  // the groups in `lists` follow the hero, each in its own formation: the infantry right behind him, the archers behind the infantry, the riders on
  // the right flank (units.js reads u.warFollow)
  follow(f, lists) {
    const L = (k) => lists[k] || [];
    if (f.player) f.player.march = null;   // (the column forms up behind him as he faces now, then follows the way he walks: units.js followSpot)
    const size = (k) => { const F = WAR.formations[f.war.form[k]] || WAR.formations.line; const c = followCols(L(k).length, F); const m = k === 'cav' ? WAR.ride : 1; return { F, cols: c, sx: F.sx * m, sz: F.sz * m, w: c * F.sx * m, d: Math.ceil(L(k).length / c) * F.sz * m }; };
    const I = size('inf'), A = size('arch'), C = size('cav');
    const place = { inf: [0, 0], arch: [L('inf').length ? I.d + 3 : 0, 0], cav: [0, (L('inf').length ? I.w / 2 : L('arch').length ? A.w / 2 : 0) + 6 + C.w / 2] };
    for (const [k, S] of [['inf', I], ['arch', A], ['cav', C]]) {
      const W = { cols: S.cols, sx: S.sx, sz: S.sz, back: place[k][0], side: place[k][1] };
      L(k).forEach((u, i) => { u.warForm = S.F; u.warFollow = W; u.slot = i; u.setOrder('follow'); });
    }
  }

  // group k of house f forms up round (cx, cz) facing yaw, each soldier to the nearest place of the new shape row by row (so the ranks do not cross
  // through each other); the giants stand behind it. spears: the spearmen go to the front ranks (a line that receives riders: config SPEAR)
  // fitted: the caller has already moved the place onto the field (formUpAll)
  formUp(f, k, list, cx, cz, yaw, spears = false, fitted = false) {
    if (!list.length) return;
    // the whole shape on the field: moved in (not pressed out of shape) when a part of it would stand up the mountains round the map (fieldHalf). Fall
    // back or Move here near the edge, a deep formation on a hill near it, sent groups up the mountainside, where they stood far from their places.
    if (!fitted) [cx, cz] = fitIn(cx, cz, this.reach(f, k, list, cx, cz, yaw));
    const F = WAR.formations[f.war.form[k]] || WAR.formations.line;
    const men = list.filter((u) => u.alive && !u.isGiant), giants = list.filter((u) => u.alive && u.isGiant);
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = fz, rz = -fx;
    const spots = formSpots(men.length, F, k === 'cav');
    f.war.dest[k] = { x: cx, z: cz, yaw };
    // the soldiers in order: front to back by how far forward each stands, then each rank of them left to right
    const fwd = (u) => (u.pos.x - cx) * fx + (u.pos.z - cz) * fz, lat = (u) => (u.pos.x - cx) * rx + (u.pos.z - cz) * rz;
    const sp = (u) => (spears && u.def.weapon === 'spear' ? 1 : 0);
    men.sort((a, b) => sp(b) - sp(a) || fwd(b) - fwd(a));
    let i = 0;
    for (const row of spots.rows) {
      const rank = men.slice(i, i + row).sort((a, b) => lat(a) - lat(b));
      rank.forEach((u, j) => { const p = spots.at[i + j]; u.warForm = F; this.holdAt(f, u, cx + rx * p[0] + fx * p[1], cz + rz * p[0] + fz * p[1], i + j, yaw); });
      i += row;
    }
    giants.forEach((u, j) => { const b = spots.d / 2 + 6, x = (j - (giants.length - 1) / 2) * 8; u.warForm = null; this.holdAt(f, u, cx + rx * x - fx * b, cz + rz * x - fz * b, j, yaw); });
  }

  // how far group k of house f would reach formed up round (cx, cz) facing yaw (its block, and the giants behind it) -> [minX, maxX, minZ, maxZ]
  reach(f, k, list, cx, cz, yaw, r = [Infinity, -Infinity, Infinity, -Infinity]) {
    let men = 0, giants = 0;
    for (const u of list) if (u.alive) { if (u.isGiant) giants++; else men++; }
    const S = formSize(men, WAR.formations[f.war.form[k]] || WAR.formations.line, k === 'cav');
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = fz, rz = -fx;
    const at = (a, b) => { const x = cx + rx * a + fx * b, z = cz + rz * a + fz * b; r[0] = Math.min(r[0], x); r[1] = Math.max(r[1], x); r[2] = Math.min(r[2], z); r[3] = Math.max(r[3], z); };
    at(-S.w / 2, -S.d / 2); at(S.w / 2, -S.d / 2); at(-S.w / 2, S.d / 2); at(S.w / 2, S.d / 2);
    if (giants) { const gw = (giants - 1) * 4, gb = S.d / 2 + 6; at(-gw, -gb); at(gw, -gb); }
    return r;
  }

  // several groups formed up together ([{ k, list, x, z }], facing yaw), moved onto the field as one so that their shape is kept (one group near the edge
  // moved in on its own would stand in another's places)
  formUpAll(f, items, yaw) {
    const r = [Infinity, -Infinity, Infinity, -Infinity];
    for (const it of items) if (it.list.length) this.reach(f, it.k, it.list, it.x, it.z, yaw, r);
    const [x0, z0] = fitIn(0, 0, r);
    for (const it of items) this.formUp(f, it.k, it.list, it.x + x0, it.z + z0, yaw, false, true);
  }

  // the way from (x, z) to the middle of the nearest enemy army (its own facing if there is none) -> [dx, dz], unit length
  towardsEnemy(team, x, z) {
    let best = Infinity, bx = 0, bz = 0;
    for (const f of this.g.factions) {
      if (!f.war || f.eliminated || allied(f.team, team)) continue;
      let sx = 0, sz = 0, n = 0;
      for (const u of this.g.units) if (u.alive && u.team === f.team && !u.isCrew) { sx += u.pos.x; sz += u.pos.z; n++; }
      if (!n) continue;
      sx /= n; sz /= n;
      const d = Math.hypot(sx - x, sz - z);
      if (d < best) { best = d; bx = sx - x; bz = sz - z; }
    }
    const l = Math.hypot(bx, bz);
    if (l > 1e-3) return [bx / l, bz / l];
    const s = this.g.factions[team].war.spot;
    return [s.fx, s.fz];
  }

  // ---------------- formations ----------------
  // Places for house f's soldiers by its preset, in the army's own frame (x to the right, z forwards; the front rank at z = 0, the ranks behind it
  // going back towards the rim), then each soldier is told to hold its place. jump: soldiers just bought are put there at once.
  layout(f, jump = false) {
    const list = this.armyOf(f.team);
    const by = { inf: [], arch: [], cav: [], giant: [] };
    const rank = { knight: 0, spearman: 1, swordsman: 2, longbowman: 0, archer: 1, lancer: 0, horseman: 1 };
    for (const u of list) (u.isGiant ? by.giant : by[groupOf(u.type)]).push(u);
    for (const k of ['inf', 'arch', 'cav']) by[k].sort((a, b) => (rank[a.type] ?? 3) - (rank[b.type] ?? 3) || a.id - b.id);
    const spots = new Map();
    // a block of n soldiers, cols wide, centred on x0 with its front rank at z0
    const block = (units, cols, sx, sz, x0, z0) => {
      const n = units.length;
      cols = Math.max(1, Math.min(cols, n));
      units.forEach((u, i) => {
        const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), col = i % cols;
        spots.set(u, [x0 + (col - (inRow - 1) / 2) * sx, z0 - row * sz]);
      });
      return { w: cols * sx, d: Math.ceil(n / cols) * sz };
    };
    const clampI = (v, a, b) => Math.max(a, Math.min(b, Math.ceil(v)));
    const I = [1.55, 1.8], A = [1.8, 2.0], C = [2.9, 3.6];
    const nI = by.inf.length, nA = by.arch.length, nC = by.cav.length;
    const preset = f.war.preset;
    const s = f.war.spot, rx = s.fz, rz = -s.fx, E = fieldHalf();
    // the preset's shape k times as wide as its own (and so shallower) -> how far its worst place lies past the edge of the field (fieldHalf; 0: none).
    // A big army on a hill near the edge of a small map (Archers behind, its riders at the back) had its back ranks set out up the mountains round the
    // map: it is laid out wider instead, as many times as it takes
    const shape = (k) => {
      spots.clear();
      let back = 0;
      if (preset === 'wedge') {
        // an arrowhead: row r holds 2r + 1 men
        let r = 0, j = 0;
        for (const u of by.inf) {
          spots.set(u, [(j - r) * I[0], -r * I[1] * 0.9]);
          if (++j > 2 * r) { r++; j = 0; }
        }
        const depth = (r + 1) * I[1] * 0.9;
        const a = block(by.arch, clampI(Math.sqrt(nA * 2.5) * k, 6, 22 * k), A[0], A[1], 0, -depth - 3);
        const half = Math.ceil(nC / 2);
        const c1 = block(by.cav.slice(0, half), clampI((half / 2) * k, 2, 8 * k), C[0], C[1], -(a.w / 2 + 8), -depth - 3);
        block(by.cav.slice(half), clampI((half / 2) * k, 2, 8 * k), C[0], C[1], a.w / 2 + 8, -depth - 3);
        back = depth + 3 + Math.max(a.d, c1.d);
      } else if (preset === 'archers') {
        const i = block(by.inf, clampI(Math.sqrt(nI * 2.2) * k, 8, 22 * k), I[0], I[1], 0, 0);
        const a = block(by.arch, clampI((nA / 2) * k, 10, 50 * k), A[0], A[1], 0, -i.d - 12);
        const c = block(by.cav, clampI((nC / 2) * k, 4, 12 * k), C[0], C[1], 0, -i.d - 12 - a.d - 4);
        back = i.d + 16 + a.d + c.d;
      } else {
        const i = block(by.inf, clampI((nI / 5) * k, 12, 36 * k), I[0], I[1], 0, 0);
        const a = block(by.arch, clampI(Math.max(i.w / A[0], (nA / 3) * k), 8, 40 * k), A[0], A[1], 0, -i.d - 2.5);
        const half = Math.ceil(nC / 2), wc = Math.round(3 * k);
        block(by.cav.slice(0, half), wc, C[0], C[1], -(Math.max(i.w, a.w) / 2 + 3 + C[0]), 0);
        block(by.cav.slice(half), wc, C[0], C[1], Math.max(i.w, a.w) / 2 + 3 + C[0], 0);
        back = i.d + 2.5 + a.d;
      }
      by.giant.forEach((u, i) => spots.set(u, [(i - (by.giant.length - 1) / 2) * 8, -back - 6]));
      let past = 0;
      for (const p of spots.values()) past = Math.max(past, Math.abs(s.x + rx * p[0] + s.fx * p[1]) - E, Math.abs(s.z + rz * p[0] + s.fz * p[1]) - E);
      return past;
    };
    let bestK = 1, best = Infinity, lastK = 1;
    for (let k = 1; k < 6; k *= 1.4) { lastK = k; const past = shape(k); if (past < best) { best = past; bestK = k; } if (past <= 0) break; }
    if (bestK !== lastK) shape(bestK);   // (none fits: the one that comes nearest, and holdAt keeps its odd places on the field)
    let slot = 0;
    for (const u of list) {
      const p = spots.get(u);
      if (!p) continue;
      this.holdAt(f, u, s.x + rx * p[0] + s.fx * p[1], s.z + rz * p[0] + s.fz * p[1], slot++);
      const d = u.orderData.pos;
      if (jump && u.bought >= this.g.time - 0.5) { u.pos.set(d.x, this.g.physics.terrainHeight(d.x, d.z), d.z); u.mesh.position.copy(u.pos); }
    }
  }

  // tell u to hold the spot (x, z) itself (exact: units.js takes it as it is), facing yaw (the army's own way by default)
  holdAt(f, u, x, z, slot, yaw = f.war.spot.yaw) {
    u.slot = slot;
    const E = fieldHalf();   // (never a place up the mountains round the map: formUp and layout keep whole shapes inside, this is for the odd one)
    const data = { pos: new THREE.Vector3(Math.max(-E, Math.min(E, x)), 0, Math.max(-E, Math.min(E, z))), yaw, exact: true };
    u.setOrder('hold', data);
    u.orderData = data;
    u.foeKind = '';
    u.thinkTimer = Math.random() * 0.3;   // (a group's new places are looked at over a few frames, not all in one)
  }

  // ---------------- the battle's own simulation: every frame while the match is on (single player and the host) ----------------
  update(dt) {
    const g = this.g;
    if (this.result) return;
    if (!this.fighting) {
      g.phaseT -= dt;
      if (g.phaseT <= 0) this.startFight();
      return;
    }
    this.clock += dt;
    this.lookT -= dt;
    if (this.lookT <= 0) { this.lookT = WAR.tactics.look; this.picture.update(); }
    // a hero who lives through the battle grows with it, as one does through the waves of the war modes (the kills pay besides)
    this.xpT -= dt;
    if (this.xpT <= 0) { this.xpT = WAR.xpEvery; for (const h of g.humans) if (h.alive) h.gainXp(XP.wave, 'wave'); }
    // the AI generals (a house whose lord has left is led the same way): each looks at the battle every second or so and orders its groups
    for (const f of g.factions) if (f.war && f.war.general && !f.isPlayer && !f.eliminated) f.war.general.update(dt);
    this.countT -= dt;
    if (this.countT <= 0) { this.countT = 0.5; this.checkSides(); }
    if (!this.result && this.clock >= WAR.fightLimit) this.timeUp();
  }

  startFight() {
    const g = this.g;
    for (const f of g.factions) if (f.war && f.isPlayer && !f.eliminated) this.autoArmy(f);
    this.fighting = true;
    this.clock = 0;
    this.picture.update();   // (what each house mustered, and where)
    g.round = 1;
    g.phase = 'wave';
    g.phaseT = 0;
    for (const f of g.factions) {
      if (!f.war) continue;
      const army = this.armyOf(f.team);
      f.war.start = army.length;
      f.war.worth = this.worth(f.team);
      matchlog.record('warArmy', { team: f.team, n: army.length });
      if (f.isPlayer) {
        // a lord's groups do what his battle plan says (Hold, unless he chose otherwise: they stay where they were set out), in their formations
        for (const u of army) u.warForm = WAR.formations[f.war.form[u.isGiant ? 'inf' : groupOf(u.type)]] || null;
        for (const k of WAR_GROUPS) if (f.war.plan[k] !== 'hold') this.command(f.team, k, f.war.plan[k], null, f.war.foe[k]);
      } else if (f.war.general) f.war.general.t = 0;   // (an AI general looks at the field at once: its first orders come with the horn)
      if (!army.length && !(f.hero && f.hero.alive)) f.eliminated = true;
    }
    this.ui.fightBegan();
    g.audio.play('horn', g.camera.position);
    g.bannerAll('To battle!', 'The last army standing wins: your hero fights too, and does not rise again. Your army holds until you order it: 1 / 2 / 3 / 4 choose infantry, archers, cavalry or everyone, then F1 move here · F2 follow me · F3 charge · F4 hold, or 5 / 6 / 7 attack an army by its colour.', 'The armies march. The last army standing wins.');
  }


  // soldiers alive, and whether the lord still stands
  standing(team) {
    const g = this.g, f = g.factions[team];
    let n = 0;
    for (const u of g.units) if (u.alive && u.team === team && !u.isHero && !u.isCrew && !u.summon) n++;
    const hero = f.isPlayer && f.player ? f.player.alive : !!(f.hero && f.hero.alive);
    return { n, hero };
  }

  checkSides() {
    const g = this.g;
    for (const f of g.factions) {
      if (!f.war || f.eliminated) continue;
      const s = this.standing(f.team);
      // a group following a hero who has fallen stops and holds where it is (units.js would send it home to its house's castle, far off the map)
      if (!s.hero && f.isPlayer) for (const k of WAR_GROUPS) if (f.war.plan[k] === 'follow') this.command(f.team, k, 'hold');
      if (s.n || s.hero) continue;
      f.eliminated = true;
      g.announce((t) => (t === f.team ? 'Your army has fallen to the last man.' : `${f.name}'s army has been wiped out!`), f.team, f.team);
    }
    const left = this.sideList.filter((side) => side.some((t) => !g.factions[t].eliminated));
    if (left.length > 1) return;
    if (!left.length) { this.end(-1, 'Nobody is left standing: the battle ends in a draw.'); return; }
    const side = left[0], names = side.map((t) => g.factions[t].name);
    this.end(side[0], `${names.join(' and ')} ${side.length > 1 ? 'hold' : 'holds'} the field: the last army standing.`);
  }

  // what a house has left, in gold: soldiers at their price (by health) and the lord
  worth(team) {
    const g = this.g, f = g.factions[team];
    let w = 0;
    for (const u of g.units) if (u.alive && u.team === team && !u.isHero && !u.isCrew && !u.summon && own(WAR.units, u.type)) w += WAR.units[u.type].cost * Math.max(0.2, u.hp / u.maxHp);
    if (f.isPlayer && f.player ? f.player.alive : f.hero && f.hero.alive) w += 300;
    return Math.round(w);
  }

  timeUp() {
    const g = this.g;
    const score = this.sideList.map((side) => ({ side, w: side.reduce((a, t) => a + this.worth(t), 0) })).sort((a, b) => b.w - a.w);
    if (!score.length || (score[1] && Math.abs(score[0].w - score[1].w) < 30)) { this.end(-1, `Time is up after ${clock(WAR.fightLimit)} of battle, and the armies are even: a draw.`); return; }
    const names = score[0].side.map((t) => g.factions[t].name);
    this.end(score[0].side[0], `Time is up after ${clock(WAR.fightLimit)} of battle. ${names.join(' and ')} ${score[0].side.length > 1 ? 'have' : 'has'} the most left on the field.`);
  }

  end(winner, reason) {
    const g = this.g;
    if (this.result || g.state !== 'playing') return;
    this.result = { winner, reason, draw: winner < 0 };
    matchlog.record('warEnd', { winner });
    g.audio.play('horn', g.camera.position);
    g.quickEnd = true;
    if (g.mode === 'host' && g.sync) g.sync.sendEnd(winner, reason, highlights.candidates(undefined, 12), true);
    g.finish(winner, reason, { quick: true });
  }

  // a guest left: an AI general takes the house over (and finishes its purchases if the battle has not begun)
  dropHuman(f) {
    if (!f.war) return;
    if (!this.fighting && !f.eliminated) { this.spawnLord(f); this.aiBuy(f); return; }
    f.war.general = new General(this, f, 'steady', this.g.difficultyName);
    f.war.general.adopt();   // (what the lord had begun goes on: a charge stays a charge)
  }

  // A lord who bought nobody (a new player who pressed Ready, or let the timer run out, before he found the army panel) is not sent alone against
  // hundreds: his purse buys a balanced army as a general's would (STYLES[0], the rest in footmen), in his formation and plan, and he is told.
  autoArmy(f) {
    if (this.armyOf(f.team).length || f.gold < WAR.gold * 0.5) return;
    const purse = f.gold, style = STYLES[0];
    for (const t of WAR_TYPES) {
      let n = style[t] ? Math.floor((purse * style[t]) / WAR.units[t].cost) : 0;
      while (n > 0) { const made = this.buy(f.team, t, Math.min(50, n)); if (!made) break; n -= made; }
    }
    for (const t of ['swordsman', 'spearman', 'archer']) while (!this.buyBlock(f, t)) this.buy(f.team, t, 50);
    this.g.announce((t) => (t === f.team ? 'You bought no soldiers, so your gold was spent on a balanced army for you. Next time: B opens the army panel.' : ''), f.team, f.team);
  }

  // an AI general's army: a style, a formation, the purse spent down to the last coins; and the general (wartactics.js), whose temper follows the style
  aiBuy(f) {
    const si = Math.floor(Math.random() * STYLES.length), style = STYLES[si];
    f.war.preset = PRESETS[Math.floor(Math.random() * PRESETS.length)];
    if (f.gold > WAR.units.giant.cost * 3 && Math.random() < 0.35) this.buy(f.team, 'giant', 1);
    const purse = f.gold;
    for (const t of WAR_TYPES) if (style[t]) this.buy(f.team, t, Math.floor((purse * style[t]) / WAR.units[t].cost));
    for (const t of ['swordsman', 'spearman', 'archer']) while (!this.buyBlock(f, t)) this.buy(f.team, t, 50);
    f.war.plan = { ...DEFAULT_PLAN };
    f.war.general = new General(this, f, temperOfStyle(si), this.g.difficultyName);
  }

  // ---------------- every screen ----------------
  handleInput(i) { this.ui.handleInput(i); }
  frame(dt) { this.ui.frame(dt); }
  camera(dt) { this.ui.camera(dt); }

  // ---------------- network ----------------
  // the host's word on the battle, in every snapshot: [fighting, clock, per house [preset, plan, start, formations, and for a lord's house where each
  // group is going (x, z per group, whole metres, null: nowhere; his command bar's markers) and the army each group was sent at with Attack (a digit
  // per group, '-' for none)]]
  netState() {
    const g = this.g;
    return [this.fighting ? 1 : 0, Math.round(this.clock), g.factions.map((f) => (f.war
      ? [PRESETS.indexOf(f.war.preset), WAR_GROUPS.map((k) => ORDERS.indexOf(f.war.plan[k])).join(''), f.war.start, WAR_GROUPS.map((k) => FORMS.indexOf(f.war.form[k])).join(''),
        f.isPlayer && this.fighting ? WAR_GROUPS.map((k) => { const d = f.war.dest[k]; return d ? [Math.round(d.x), Math.round(d.z)] : 0; }) : 0,
        f.isPlayer ? WAR_GROUPS.map((k) => (f.war.foe[k] >= 0 ? f.war.foe[k] : '-')).join('') : 0]
      : 0))];
  }

  applyNet(a) {
    const g = this.g;
    if (!Array.isArray(a)) return;
    if (a[0] && !this.fighting) { this.fighting = true; this.ui.fightBegan(); }
    this.clock = Number(a[1]) || 0;
    (a[2] || []).forEach((h, t) => {
      const f = g.factions[t];
      if (!f || !f.war || !Array.isArray(h)) return;
      f.war.start = h[2] || 0;
      if (t === g.localTeam && g.time < f.war.pickUntil) return;
      if (PRESETS[h[0]]) f.war.preset = PRESETS[h[0]];
      String(h[1] || '').split('').forEach((c, i) => { if (ORDERS[c]) f.war.plan[WAR_GROUPS[i]] = ORDERS[c]; });
      String(h[3] || '').split('').forEach((c, i) => { if (FORMS[c]) f.war.form[WAR_GROUPS[i]] = FORMS[c]; });
      if (Array.isArray(h[4])) WAR_GROUPS.forEach((k, i) => { const d = h[4][i]; f.war.dest[k] = Array.isArray(d) ? { x: +d[0] || 0, z: +d[1] || 0, yaw: 0 } : null; });
      if (typeof h[5] === 'string') WAR_GROUPS.forEach((k, i) => { const c = h[5][i]; f.war.foe[k] = c >= '0' && c <= '3' ? +c : -1; });
    });
  }

  // the end screen's table: every house that took the field (warui.js draws it)
  table() {
    const g = this.g;
    return g.factions.filter((f) => f.war).map((f) => {
      const s = this.standing(f.team);
      return { team: f.team, name: f.name, lord: f.lord, side: f.war.side, start: f.war.start, left: s.n, hero: s.hero, kills: f.kills, mine: !g.spectator && f.team === g.localTeam, won: this.result ? this.result.winner >= 0 && allied(f.team, this.result.winner) : false };
    });
  }

  get field() { return FIELD; }
}
