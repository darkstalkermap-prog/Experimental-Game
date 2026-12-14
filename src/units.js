// Soldiers: troops, rival lords and raiders. Movement, orders, combat and animation.
import * as THREE from 'three';
import { UNIT_TYPES, WORLD, RAIDER_TEAM, FORMATIONS, RANKS, TEAM_COLORS, HILL, SPEAR } from './config.js';
import { spared } from './ultimate.js';
import { buildSoldier, poseSoldier, poseDeath, buildHorse, poseHorse, poseHorseDead, SADDLE_Y, rigSetTier, rigSetRank } from './models.js';
import { navigate, avoidCastles, keepSpot, outOfKeep } from './nav.js';
import { clamp } from './noise.js';
import { attackDirsFor } from './combat.js';
import { allied } from './teams.js';
import { mods } from './mods.js';
import { groundMul } from './biometwist.js';
import { giantStep, GIANT_FALL, giantHammerHead } from './giantmodel.js';
import { quietly } from './modelkit.js';
import { raceHeight } from './races.js';
import { flingTick } from './berserker.js';

const tmp = new THREE.Vector3();
// how far a War Mode soldier on Charge looks round himself for a foe before he marches on the army his group was sent at (an archer looks as far as he
// shoots): Unit.think, warmode.js chargeFoe
const CHARGE_LOOK = 24;
// the steepest ground a soldier or a horse walks up (rise over run: 45 degrees; the battlefields stay under about 35, War Mode's hills included), and the
// drop over a step that is a fall rather than a slope (75 degrees, steeper than any ground of the maps)
const SLOPE_MAX = 1.0, FALL_RISE = 3.8;
// the way a hero has been walking, for the column behind him (followSpot): his facing until he has walked MARCH_STEP metres, then the way he went, kept
// until he has gone as far again. A jump (a respawn) starts it again from his facing.
const MARCH_STEP = 5;
function marchYaw(h) {
  let m = h.march;
  const dx = m ? h.pos.x - m.x : 0, dz = m ? h.pos.z - m.z : 0, d2 = dx * dx + dz * dz;
  if (!m || d2 > 900) m = h.march = { x: h.pos.x, z: h.pos.z, yaw: h.yaw };
  else if (d2 > MARCH_STEP * MARCH_STEP) { m.yaw = Math.atan2(dx, dz); m.x = h.pos.x; m.z = h.pos.z; }
  return m.yaw;
}
// the rule modifier `speed` (a Battle Decree), read from the rules only when they change and not for every step of every soldier
let marchVer = -1, marchMul = 1;
let NEXT_ID = 1;
const DEATH_POSED = 2.6;   // s after a death by which every fall has come to rest (poseDeath 1.3 s, a giant's 1.15, poseHorseDead 2.5)
// the pose a soldier is drawn in this frame (Unit.animate): one object filled in for each soldier, not a new one for each of them every frame
// (with War Mode's thousands that was a large share of the frame's garbage); poseSoldier reads it at once and keeps nothing of it
// (its numbers start as -0, a fraction to the engine: see Z in the constructor)
// (dt, the place and the facing let models.js plant the feet and blend; gx, gz: the ground's slope under a near soldier; air: a lord's leap)
const POSE = { phase: -0, speed: -0, moving: false, swingT: -0, attackDir: 'over', stagger: -0, hurt: -0, blocking: false, mounted: false, idle: -0, look: -0,
  dt: -0, x: -0, y: -0, z: -0, yaw: -0, gx: -0, gz: -0, air: false };
// A step that came out as no number is a bug (a way worked out from a distance of 0, a goal that is no number). A soldier at a NaN place is never drawn,
// hit or killed, his house's middle in War Mode's picture goes NaN with him, and a battle could not end: he stays where he stood, at rest (or at his
// last good place, when that was no number either), and it is said once, so that a test sees it and the cause is found (Unit.applyMovement).
let nanTold = false;
function stepNotANumber(u, ox, oz) {
  if (!nanTold) { nanTold = true; console.warn(`Castle Wars: a soldier's step was not a number (${u.type} ${u.id}, order ${u.order}); he stays where he stood`); }
  u.vel.set(0, 0, 0);
  const ok = (v) => v && Number.isFinite(v.x) && Number.isFinite(v.z);
  const b = Number.isFinite(ox) && Number.isFinite(oz) ? { x: ox, z: oz } : [u.lastPos, u.orderData && u.orderData.pos, u.goal].find(ok) || { x: 0, z: 0 };
  u.pos.x = b.x; u.pos.z = b.z;
}

export class Unit {
  constructor(game, type, team, pos, stats = {}) {
    this.game = game;
    this.id = NEXT_ID++;
    this.type = type;
    this.team = team;
    const t = UNIT_TYPES[type];
    this.def = t;
    this.name = stats.name || t.name;
    this.kind = t.kind;
    this.isHero = t.kind === 'hero';
    this.ranged = !!t.ranged;
    this.maxHp = stats.hp ?? t.hp;
    this.hp = this.maxHp;
    this.dmg = stats.dmg ?? t.dmg;
    this.armor = stats.armor ?? t.armor;
    this.speed = t.speed * (0.94 + Math.random() * 0.12);
    this.range = t.range * (t.ranged ? mods.mul('archerRange') : 1);   // (the mist of the marsh: see biometwist.js)
    this.groundT = 0; this.groundM = 1;                                   // (how the ground under it slows it: worked out a few times a second)
    this.cd = t.cd;
    this.mounted = !!t.mounted;
    this.radius = this.mounted ? 0.85 : 0.42 * (t.scale || 1);
    this.moveH = this.mounted ? 2.75 : 1.85 * (t.scale || 1);   // (the height the walls and roofs are tested against: a man's whatever his race, so he goes where he always went)
    // the height an arrow can hit and his head is at: his race's (races.js; drawn so by models.js). The raiders, heroes and giants are men's size.
    const hk = team === RAIDER_TEAM || stats.hero || t.giant ? 1 : raceHeight(team);
    this.height = hk === 1 ? this.moveH : this.mounted ? 2.75 * (1 + (hk - 1) * 0.55) : this.moveH * hk;
    this.variant = stats.variant ?? Math.floor(Math.random() * 6);
    this.idleT = Math.random() * 10;
    this.attackDir = 'over';
    this.staggerT = -0;   // (-0, not 0: see Z below)
    this.strafeSide = Math.random() < 0.5 ? 1 : -1;
    this.strafeT = -0;
    this.hasShield = !!t.shield;
    this.isGiant = !!t.giant;
    this.stuckCount = 0;
    this.ghostT = -0;
    this.xp = -0; this.xp = 0;   // (Z: a fraction's field, then its value)
    this.rank = 1;
    this.slowT = -0;
    this.braced = false;
    this.siegeBonus = t.siegeBonus || 1;   // vs siege engines
    this.structMult = t.structMult || 0.6; // vs gates and keeps (hand weapons are poor at this)
    this.pos = pos.clone();
    this.pos.y = game.physics.groundHeight(pos.x, pos.z, pos.y + 5);
    this.vel = new THREE.Vector3();
    this.yaw = 0;
    this.alive = true;
    this.order = 'defend';
    this.orderData = null;
    this.target = null;
    this.goal = null;
    this.waypoint = null;
    this.nav = null;
    this.avoid = { goal: null, corner: null, left: null, castle: null };   // which corner of a castle this soldier is going round by (see nav.avoidCastles)
    this.blockedBy = null;
    this.attackTimer = Math.random() * this.cd;
    this.swingT = -0; this.swingT = -1;   // (Z)
    this.struck = false;
    this.thinkTimer = Math.random() * 0.3;
    this.walkPhase = Math.random() * 6;
    this.deathT = -0;
    this.deadPosed = false;   // (the fallen pose is final: animateDeath)
    this.post = null;
    this.slot = 0;
    this.los = true;
    this.stuckT = -0;
    this.lastPos = this.pos.clone();
    this.homeCastle = null;
    this.lane = false;     // a wave soldier marching on the enemy, rather than a bought troop in the garrison
    this.army = false;     // a bought troop that follows its lord and takes orders (otherwise it holds the garrison)
    this.warForm = null;   // War Mode: the formation of the soldier's group (WAR.formations) and, while it follows the hero, its place behind him
    this.warFollow = null;
    this.foeTeam = -1;     // the house his group was sent at (War Mode: Charge and Attack; Conquest: an Assault by colour), -1 for none, and how near a
    this.foeNear = 0;      // man of another house must be to be fought on the way (warmode.js charge, Game.order)
    this.foeKind = '';     // (War Mode: one group of that house, 'inf', 'arch' or 'cav': an AI general's riders sent at its archers; '' for any)
    this.lookT = -0;       // (a charge's next look for a nearer foe)
    this.isCrew = !!t.crew;
    this.crewOf = null;    // the siege engine this soldier is manning, and which seat
    this.crewSlot = 0;
    this.crewRef = 0;      // (network clients) engine id * 4 + seat + 1
    this.guardT = -0;      // class abilities: damage taken is multiplied by guardMul while guardT runs
    this.guardMul = 1;
    this.hasteT = -0;
    this.hasteMul = 1;
    this.kills = 0;
    this.kit = null;       // a lord the computer plays as a hero of a class: his abilities (lordkit.js); stats.hero is the class he looks
    // Every field a soldier comes to have, here at once with a value that means "not yet" (the same as the field missing): fields added later, in
    // whatever order a fight brings them, gave the soldiers dozens of different shapes in the engine, and the hottest loops (update, applyMovement,
    // animate, think) were thrown out of their optimised code ("wrong map") again and again through a big battle, running slow and making garbage.
    // Z: a field that will hold fractions (a timer) starts as -0, which is 0 to every test here (> 0, <= 0, || ...) but is already a fraction to the
    // engine: one that starts as a whole 0 has its kind changed by the first fraction, and with it every soldier's shape, at the first clash.
    this.horse = null;
    this.blockFlash = -0; this.staggerMax = -0; this.noLosT = -0; this.lastStep = -1;
    this.ignore = null; this.ignoreT = -0; this.reservedPost = null;
    this.keepPt = null; this.keepAt = null; this.keepS = -0; this.keepFan = false;   // (a keep's attackers: nav.keepSpot)
    this.gateLook = null; this.gateD = -0;  // (Game.gateShouldOpen)
    this.hillDuty = false;                  // (King of the Hill: hill.js)
    this.bought = -0;                       // (War Mode: when it was bought, warmode.js)
    this.interp = null; this.kitNet = 0;    // (a guest's copy: netsync.js)
    this.fling = null;                      // (flung by an Unstoppable Berserker: berserker.js)
    // (the round-13 kits' marks on a soldier: a Knight's Challenge, a Ranger's hawk, a Cleric's Sanctuary; set at a fight's first cast, they
    // gave War Mode's soldiers a second shape mid-battle: r8/S5/optstat.js)
    this.taunt = null; this.tauntUntil = -1; this.markUntil = -1; this.markK = 1; this.sanctUntil = -0; this.sparedAt = -9;
    this.fixedTier = false; this.noXp = false; this.practiceKey = null;   // (the practice yard: practice.js)
    this.summon = null;     // (a knight the Cavalier's horn called: his ride and his charge, cavalier.js; no part of the army)

    const m = buildSoldier(type, team, this.variant, 0, stats.hero ? { hero: stats.hero, cape: 'cape.long' } : null);
    this.model = m;
    if (this.mounted) {
      this.horse = buildHorse(team, this.variant, team !== RAIDER_TEAM);
      const mt = this.horse.mount;
      if (mt) { this.horse.root.scale.set(mt[0], mt[1], mt[2]); this.horse.seat = mt[1]; }   // (the race's mount: a finer, taller horse, a stout pony, a heavier beast; only drawn)
      this.mesh = new THREE.Group();
      this.mesh.add(this.horse.root);
      m.root.position.set(0, SADDLE_Y * (this.horse.seat || 1) + (m.seatLift || 0), -0.05);   // (a dwarf, drawn shorter, sits up to the saddle: models.js)
      this.mesh.add(m.root);
    } else {
      this.mesh = m.root;
    }
    // resting pose. The rig is only joints: crowd.js draws it as instances of shared shapes (it is not added to the scene)
    poseSoldier(m, { phase: 0, speed: 0, moving: false, swingT: -1, mounted: this.mounted });
    if (this.horse) poseHorse(this.horse, 0, 0);
    this.tier = 0;         // Drill Sergeants: the house's training level shows in the soldier's kit (see setTier)
    this.lod = 0;
    this.shownHp = this.hp; this.hurtT = -0; this.lookS = -0;   // (what the model shows of a hit, and where the head turns)
    this.mesh.position.copy(this.pos);
    this.mesh.userData.unit = this;
  }

  get footY() { return this.pos.y; }
  get role() { return this.lane ? 'lane' : this.army ? 'army' : 'garrison'; }
  chest(out = new THREE.Vector3()) { return out.set(this.pos.x, this.pos.y + this.height * 0.7, this.pos.z); }

  addGuard(t, mul) {
    if (this.guardT > 0 && this.guardMul < mul) return;   // keep the stronger guard
    this.guardT = t; this.guardMul = mul;
  }
  addHaste(t, mul) { this.hasteT = Math.max(this.hasteT, t); this.hasteMul = mul; }

  takeDamage(amount, attacker, info = {}) {
    if (!this.alive) return;
    if (this.kit) { amount = this.kit.soak(amount, attacker, info); if (amount <= 0) return; }   // (a lord's Bulwark or Frost Ward)
    if (this.guardT > 0) amount *= this.guardMul;
    if (this.sanctUntil) amount = spared(this, amount);   // (inside a Cleric's Sanctuary nobody of her side falls: ultimate.js)
    this.hp -= amount;
    // heavy blows interrupt and knock the soldier back; heroes and riders are harder to shake
    const sturdy = this.isHero || this.mounted || (this.def && this.def.boss);
    if (this.hp > 0 && !this.isGiant && info.melee && (info.parry || amount >= this.maxHp * (sturdy ? 0.2 : 0.12) || info.charge >= 0.9)) {
      this.stagger(info.parry ? 0.9 : sturdy ? 0.3 : 0.5, attacker);
    }
    if (attacker && attacker.alive && attacker.chest && !attacker.isStructure && !allied(attacker.team, this.team)) {
      const reachable = this.ranged || attacker.pos.y - this.pos.y < 2.4 || !!this.game.war;   // (War Mode has no walls: a man higher up stands on a slope)
      const closer = !this.target || this.target.isStructure || this.distTo(attacker) < this.distTo(this.target) - 1;
      if (reachable && closer) this.target = attacker;
    }
    if (this.hp <= 0) this.die(attacker);
  }

  die(attacker) {
    this.hp = 0;
    this.alive = false;
    this.deathT = 0;
    this.deadPosed = false;
    if (this.crewOf) this.crewOf.crewDied(this);
    this.leavePost();
    this.game.audio.play('death', this.pos);
    this.game.onUnitKilled(this, attacker);
  }

  // A giant's club hits the ground in front of it: everything nearby is hurt and thrown off balance.
  giantSmash(t) {
    const g = this.game;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const c = new THREE.Vector3(this.pos.x + fx * 2.6, this.pos.y + 0.3, this.pos.z + fz * 2.6);
    // (the dust flies where the hammer's head comes down, when the model is posed: well ahead of the feet)
    const at = this.lod <= 1 && this.model ? giantHammerHead(this.model, tmp).setY(this.pos.y + 0.3) : c;
    g.fx.dust(at, 24, 3);
    g.audio.play('boom', at);
    g.grid.query(c.x, c.z, 5, (u) => {
      if (!u.alive || allied(u.team, this.team) || u === t) return;
      const d = Math.hypot(u.pos.x - c.x, u.pos.z - c.z);
      if (d > 3.8 + u.radius || Math.abs(u.pos.y - c.y) > 3) return;
      g.damage(u, this.dmg * (1 - 0.4 * Math.min(1, d / 3.8)), this, { melee: true, splash: true });
      if (u.alive && u.stagger) u.stagger(0.9, this);
    });
    if (t && t.alive) {
      const mult = t.isStructure ? this.structMult : t.isSiege ? this.siegeBonus : 1;
      if (this.distTo(t) <= this.range + 1.5) g.damage(t, this.dmg * mult, this, { melee: true, splash: !t.isStructure && !t.isSiege });
      if (t.alive && t.stagger && !t.isStructure) t.stagger(0.9, this);
    }
    const s = g.siegeAt(c, this.team, 3);
    if (s && s !== t) g.damage(s, this.dmg * this.siegeBonus, this, { melee: true });
    for (const h of g.humans) {
      const d = Math.hypot(h.pos.x - c.x, h.pos.z - c.z);
      if (d < 35) g.deliver(h, { k: 'shake', a: 0.5 * (1 - d / 35) });
    }
  }

  // --- experience ---
  gainXp(n) {
    if (this.team === RAIDER_TEAM || this.isHero || this.isGiant || this.isCrew || !this.alive || this.noXp) return;
    this.xp += n;
    while (this.rank < 5 && this.xp >= RANKS.xp[this.rank]) {
      this.rank++;
      this.applyRankBonus(this.rank);
      this.game.fx.gold(this.chest(new THREE.Vector3()).setY(this.pos.y + this.height + 0.3));
      this.game.onUnitRankUp(this);
    }
  }

  applyRankBonus() {
    const gainHp = this.maxHp * RANKS.hp;
    this.maxHp += gainHp;
    this.hp += gainHp;
    this.dmg *= 1 + RANKS.dmg;
    this.armor += RANKS.armor;
    this.setRankVisual(this.rank);
  }

  // Better training, better kit (the rig shows it: see rigSetTier). Heroes, giants and engineers don't train.
  setTier(tier) {
    if (tier === this.tier || this.isHero || this.isGiant || this.isCrew || this.team === RAIDER_TEAM) return;
    this.tier = tier;
    rigSetTier(this.model, tier);
  }

  // veterans wear a plume: team colour from rank 3, gold at rank 5
  setRankVisual(rank) {
    this.rank = rank;
    if (this.model) rigSetRank(this.model, rank);
  }

  stagger(sec, from) {
    if (this.isGiant || this.crewOf || (this.kit && this.kit.steady())) return;
    this.staggerT = Math.max(this.staggerT, sec);
    this.staggerMax = this.staggerT;
    this.swingT = -1;
    this.attackTimer = Math.max(this.attackTimer, sec + 0.25);
    if (from && from.pos) {
      const dx = this.pos.x - from.pos.x, dz = this.pos.z - from.pos.z;
      const d = Math.hypot(dx, dz) || 1;
      const push = this.mounted ? 1 : 3.5;
      this.vel.x = (dx / d) * push; this.vel.z = (dz / d) * push;
    }
  }

  // Try to block an incoming hit. Returns true when the blow is stopped.
  tryBlock(attacker, info) {
    if (!attacker || !attacker.pos || this.staggerT > 0 || this.post || this.isGiant || this.crewOf) return false;
    if (this.swingT >= 0 && this.swingT < 0.45) return false; // busy attacking
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const dx = attacker.pos.x - this.pos.x, dz = attacker.pos.z - this.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    if ((dx * fx + dz * fz) / d < 0.4) return false; // hit from the side or behind
    let chance;
    if (info.ranged) chance = this.hasShield ? 0.35 : 0;
    else chance = this.def.boss ? 0.45 : this.isHero ? 0.55 : this.hasShield ? 0.22 : 0.06;
    if (this.braced) chance = Math.max(chance, info.ranged ? 0.7 : 0.6); // locked shields
    if (this.mounted) chance *= 0.5;
    if (info.charge >= 0.8) chance *= 0.6;                                   // heavy blows break through
    if (Math.random() >= chance) return false;
    this.blockFlash = 0.35;
    if (!info.ranged) this.attackTimer = Math.min(this.attackTimer, 0.35); // quick riposte
    return true;
  }

  // (gone for good: let go of the others, so that a soldier who is gone keeps nobody else's body alive in a chain of the fallen)
  remove() {
    this.game.scene.remove(this.mesh);
    this.target = this.ignore = this.blockedBy = this.reservedPost = null;
    const c = this.homeCastle;
    if (c && c.posts) for (const p of c.posts) if (p.reserved === this) p.reserved = null;
  }

  setOrder(order, data = null) {
    if (this.order === order && this.orderData === data && order !== 'hold') return;
    this.order = order;
    this.orderData = data;
    this.nav = null;
    if (order !== 'defend') this.leavePost();
    if (this.target && this.target.isStructure) this.target = null;
    this.thinkTimer = 0;
  }

  // --- wall posts (archers man the walls when defending) ---
  takePost(post) {
    this.post = post;
    post.occupant = this;
    this.pos.copy(post.pos);
    this.nav = null;
  }
  leavePost() {
    if (!this.post) return;
    const base = this.post.base;
    this.post.occupant = null;
    this.post = null;
    if (this.alive) {
      this.pos.set(base.x, this.game.physics.terrainHeight(base.x, base.z), base.z);
    }
  }
  fallFromWall() {
    if (!this.post) return;
    this.post.occupant = null;
    const p = this.post.pos;
    this.post = null;
    this.pos.set(p.x, this.game.physics.terrainHeight(p.x, p.z), p.z);
    this.takeDamage(25, null);
  }

  // A soldier's place in the column behind a hero he follows (out: a vector to fill). The column faces the way the hero has been walking, not where he
  // looks: turning on the spot or looking round (a lord watching the field) used to swing the whole column round him, and his men ran in circles about
  // him. W: War Mode's place of the soldier's group (warmode.js follow), or null for the house's formation (Conquest).
  followSpot(hero, out) {
    const fac = this.game.factions[this.team];
    const W = this.warFollow;
    const F = W || FORMATIONS[fac.formation] || FORMATIONS.line;
    const cols = W ? W.cols : Math.min(F.cols, 6);
    const row = Math.floor(this.slot / cols), col = (this.slot % cols) - (cols - 1) / 2;
    const yaw = marchYaw(hero), fx = Math.sin(yaw), fz = Math.cos(yaw);
    const back = 3 + row * F.sz + (W ? W.back : 0), side = col * F.sx + (W ? W.side : 0);
    return out.set(hero.pos.x - fx * back + fz * side, 0, hero.pos.z - fz * back - fx * side);
  }

  // --- decision making (runs a few times per second) ---
  think() {
    const g = this.game;
    const fac = g.factions[this.team];
    if (this.target && (!this.target.alive || (this.target.castle && this.target.castle.fallen && this.target.kind !== 'keep'))) this.target = null;

    let order = this.order;
    if (order === 'follow' && !(fac && fac.hero && fac.hero.alive)) order = 'defend';
    if (order === 'defend' && (!this.homeCastle || this.homeCastle.fallen)) order = 'charge';

    const home = this.homeCastle;
    let anchor = null, engage = 0, leash = Infinity;
    const rng = this.ranged ? this.range : 0;
    // a War Mode soldier on Charge (or Attack: foeTeam is the army he was sent at) marches on a real enemy wherever he stands (warmode.js chargeFoe)
    const far = order === 'charge' && this.army && !!g.war;

    switch (order) {
      case 'defend': {
        engage = this.ranged ? this.range : 16;
        leash = this.ranged ? 60 : 34;
        anchor = home.center;
        break;
      }
      case 'follow': {
        const hero = fac.hero;
        // (War Mode: the group's own formation and its place behind the hero, beside the other groups: warmode.js)
        this.followSpot(hero, tmp);
        this.goal = outOfKeep(g.castleAt(tmp), tmp, this.radius).clone();   // (his place behind a lord who stands with his back to a keep is at its foot)
        engage = this.ranged ? Math.min(this.range, 32) : 10;
        anchor = hero.pos; leash = 18;
        break;
      }
      case 'hold': {
        const d = this.orderData;
        if (d.exact) this.goal = d.pos;   // (War Mode: the soldier's own place, worked out by his group's formation: warmode.js)
        else {
          const F = FORMATIONS[fac.formation] || FORMATIONS.line;
          const row = Math.floor(this.slot / F.cols), col = (this.slot % F.cols) - (F.cols - 1) / 2;
          const fx = Math.sin(d.yaw), fz = Math.cos(d.yaw);
          this.goal = new THREE.Vector3(d.pos.x + fz * col * F.sx - fx * row * F.sz, 0, d.pos.z - fx * col * F.sx - fz * row * F.sz);
          this.goal = outOfKeep(g.castleAt(this.goal), this.goal, this.radius);
        }
        // a shield wall holds its line: it only fights what comes within arm's reach
        const wall = (this.warForm ? !!this.warForm.brace : fac.formation === 'shieldwall') && !this.ranged;
        engage = this.ranged ? this.range : wall ? 2.8 : 5;
        anchor = this.goal; leash = this.ranged ? this.range + 5 : wall ? 3 : 8;
        if (d.reach) { engage = d.reach; leash = d.reach + 3; }   // (an AI general's lord behind his line: wartactics.js lordOrders)
        // a soldier sent up the hill fights anyone who sets foot inside it, and goes back to his place afterwards
        if (this.hillDuty && g.hill && g.objective === 'koth') { engage = Math.max(engage, HILL.radius + 4); anchor = g.hill.pos; leash = HILL.radius + 6; }
        break;
      }
      case 'charge':
        // (War Mode: a look round himself, as far as his bow carries; past it the enemy army his group was sent at, wherever it stands: see below)
        engage = far ? Math.max(rng, CHARGE_LOOK) : 160; anchor = null;
        break;
      case 'assault':
        engage = this.ranged ? this.range * 0.9 : 13;
        break;
    }

    // keep current target if still reasonable
    const charging = order === 'charge' && this.army;   // (an army sent on the enemy by its lord: it hunts it down, see below)
    if (this.target && !this.target.isStructure) {
      const d = this.distTo(this.target);
      if (charging) {
        // a charge marches on its man however far off he is; while he is far, once a second it looks round for a nearer one, so the first foe it
        // meets is the one it fights (not a man in the back ranks it picked from across the field)
        if (d > rng + 6 && g.time > this.lookT) {
          this.lookT = g.time + 1;
          const n = g.findEnemy(this, engage, null, Infinity, this.ignore, this.foeTeam, this.foeNear);
          if (n && this.distTo(n) < d - 2) this.target = n;
        }
      } else if (d > Math.max(engage, rng) * 1.5 + 4 || (anchor && leash < Infinity && Math.hypot(this.target.pos.x - anchor.x, this.target.pos.z - anchor.z) > leash + 8)) this.target = null;
      // (a man up on a wall is out of a sword's reach; War Mode has no walls, only slopes, and a foe higher up the hill is fought like any other)
      if (this.target && !this.ranged && !g.war && this.target.pos.y - this.pos.y > 2.4) this.target = null;
    }
    if (this.ignore && g.time > this.ignoreT) this.ignore = null;
    // an archer defending the castle goes up onto the walls first, even with the enemy in sight: from a slot in the
    // battlements he can shoot and can't be hit. Only someone right on top of him makes him fight where he stands.
    if (order === 'defend' && this.ranged && !this.kit && !this.post && home && !home.fallen && g.freePost(home, this)   // (a Ranger lord does not man a wall post)
        && !(this.target && !this.target.isStructure && this.distTo(this.target) < 7)) this.target = null;
    else if (!this.target || this.target.isStructure) {
      // (a charge, or a Conquest army sent at a house by its colour, looks for that house's men: others only when they stand in the way)
      const t = g.findEnemy(this, engage, anchor, leash, this.ignore, charging || order === 'assault' ? this.foeTeam : -1, this.foeNear);
      // nobody within reach: a charge marches on a real foe all the same (War Mode: a man of the army his group was sent at, wherever it is; Conquest:
      // the nearest foe out in the field). Before, it went back to its lord and stood about him, the whole army crowded round his feet.
      if (t) this.target = t;
      else if (charging) this.target = (far ? g.war.chargeFoe(this) : g.fieldFoe(this)) || null;
    }
    if (this.tauntUntil > g.time && this.taunt && this.taunt.alive) this.target = this.taunt;   // (a Knight's Challenge: he must fight him, knight.js)

    if (!this.target || this.target.isStructure) {
      this.target = null;
      if (order === 'defend') {
        if (this.ranged && !this.kit && !this.post) {
          const post = g.freePost(home, this);
          if (post) {
            this.goal = post.base;
            if (Math.hypot(this.pos.x - post.base.x, this.pos.z - post.base.z) < 2.2) this.takePost(post);
            else this.reservedPost = post;
          } else this.goal = home.defendPts[this.slot % home.defendPts.length];
        } else if (!this.post) {
          this.goal = home.defendPts[this.slot % home.defendPts.length];
        }
      } else if (order === 'charge') {
        // nothing to fight anywhere: regroup in the column behind the hero (not on his feet: a whole army made for one point and milled round him), or
        // go home; a War Mode army with nobody left to fight stands where it is
        if (g.war) this.goal = null;
        else if (fac && fac.hero && fac.hero.alive) this.goal = this.followSpot(fac.hero, new THREE.Vector3());
        else if (home && !home.fallen) this.goal = home.defendPts[this.slot % home.defendPts.length];
        else this.goal = null;
      } else if (order === 'assault') {
        this.assaultThink();
      }
      // an engine with an empty seat close by: marching soldiers go and take it
      if (!this.target && (order === 'assault' || order === 'charge')) {
        const e = this.seekEngine();
        if (e) this.goal = e.pos;
        else if (this.crewOf) return;
      }
    }

    // pick the walking waypoint
    // (a keep is struck from a spot of one's own along its walls, not by walking at its middle: nav.js keepSpot)
    const dest = this.target ? (this.target.kind === 'keep' ? keepSpot(this.target, this, this.keepPt || (this.keepPt = new THREE.Vector3())) : this.target.pos) : this.goal;
    if (dest && !this.post) {
      this.waypoint = navigate(g, this, dest);
      if (this.blockedBy && this.blockedBy.alive && !allied(this.blockedBy.team, this.team)) {
        // sealed castle in the way: bash the gate
        if (!this.target || (!this.target.isStructure && !this.ranged)) this.target = this.blockedBy;
        if (this.target === this.blockedBy) this.waypoint = avoidCastles(g, this.pos, this.blockedBy.castle.gateOut.clone().lerp(this.blockedBy.pos, 0.55), this.avoid);
      }
    } else this.waypoint = null;

    // ranged line-of-sight check
    if (this.ranged && this.target) {
      const c = this.shotOrigin(new THREE.Vector3(), this.target.pos);
      const tc = this.target.isStructure ? this.target.pos : this.target.aimPoint ? this.target.aimPoint(new THREE.Vector3()) : this.target.chest(new THREE.Vector3());
      this.los = g.physics.lineClear(c.x, c.y, c.z, tc.x, tc.y, tc.z, this.team) || this.target.isStructure;
      if (this.los || this.target.isStructure) this.noLosT = 0;
      else {
        // an archer who can't see his target (a wall, a tower, a rock in the way) picks an enemy he can see instead;
        // if there is none he gives that one up for a few seconds and gets on with his orders rather than stand there
        const seen = this.visibleEnemy();
        if (seen) { this.target = seen; this.los = true; this.noLosT = 0; }
        else if (!this.post && (this.noLosT = (this.noLosT || 0) + 0.34) > 3.5) {
          this.ignore = this.target; this.ignoreT = g.time + 6;
          this.target = null; this.noLosT = 0;
        }
      }
    }
  }

  // The nearest enemy in range that this archer has a clear shot at (the six nearest are checked).
  visibleEnemy() {
    const g = this.game;
    const from = new THREE.Vector3();
    const cands = [];
    g.grid.query(this.pos.x, this.pos.z, this.range, (o) => {
      if (o.alive && o !== this.target && !allied(o.team, this.team)) cands.push(o);
    });
    const dist = (o) => Math.hypot(o.pos.x - this.pos.x, o.pos.z - this.pos.z);
    cands.sort((a, b) => dist(a) - dist(b));
    const p = new THREE.Vector3();
    for (let i = 0; i < cands.length && i < 6; i++) {
      const o = cands[i];
      if (dist(o) > this.range) break;
      if (o.aimPoint) o.aimPoint(p); else o.chest(p);
      this.shotOrigin(from, o.pos);
      if (g.physics.lineClear(from.x, from.y, from.z, p.x, p.y, p.z, this.team)) return o;
    }
    return null;
  }

  assaultThink() {
    const g = this.game;
    let tc = this.orderData;
    if (!tc || tc.fallen || allied(tc.team, this.team)) {
      // that castle is finished: everyone assaulting it (waves, the army, giants) marches on to the house's next
      // target by themselves; with nothing left to attack they hunt what is left
      const next = g.siegeTarget(g.factions[this.team]);
      if (!next) { this.setOrder('charge'); return; }
      tc = this.orderData = next;
    }
    if (tc.isInside(this.pos, 0.5) || (!tc.gate.alive && tc.inFootprint(this.pos, 4))) {
      this.target = tc.keep;
      this.goal = tc.keepDoor;
      return;
    }
    // walk toward the keep; navigation routes through gate or breach, or flags the gate
    this.goal = tc.keepDoor;
  }

  // Where an enemy should aim: the head for someone sheltering behind battlements, else the chest.
  aimPoint(out) {
    if (!this.post) return this.chest(out);
    return out.set(this.pos.x, this.pos.y + this.height * 0.9, this.pos.z);
  }

  // Where arrows leave from: chest height, or head height when leaning over the battlements.
  // An archer at a wall slot leans toward his target to the face of the wall (outward for an enemy outside,
  // inward for one in the courtyard), so he can shoot straight down the foot of the wall on either side.
  shotOrigin(out, at = null) {
    this.chest(out);
    out.y += this.post ? this.height * 0.27 : 0.25;
    if (this.post && this.post.lean) {
      const l = this.post.lean;
      const k = at && (at.x - this.pos.x) * l.x + (at.z - this.pos.z) * l.z < 0 ? -1 : 1;
      out.x += l.x * k; out.z += l.z * k;
    }
    return out;
  }

  distTo(t) {
    if (t.kind === 'keep' && t.collider) {
      // the keep is a big square: how far to its wall, not to a circle round its middle (which leaves its corners out of reach)
      const k = t.collider;
      return Math.hypot(Math.max(k.minX - this.pos.x, 0, this.pos.x - k.maxX), Math.max(k.minZ - this.pos.z, 0, this.pos.z - k.maxZ));
    }
    return Math.hypot(t.pos.x - this.pos.x, t.pos.z - this.pos.z) - (t.radius || 0.4);
  }

  // --- siege crews ---
  // The nearest siege engine with a seat for this soldier: walk over and take it (returns it while still walking).
  seekEngine() {
    if (this.mounted || this.isHero || this.isGiant || this.isCrew || this.crewOf) return null;
    let best = null, bd = 26;
    for (const e of this.game.siege) {
      if (!e.canBeManned(this)) continue;
      const d = Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z);
      if (d < bd) { bd = d; best = e; }
    }
    if (!best) return null;
    if (bd < best.radius + 1.6 && best.man(this)) return null;
    return best;
  }

  // Seated on an engine: carried along with it, pushing or loading. No thinking, no fighting; but still a target.
  updateCrew(dt) {
    const e = this.crewOf;
    e.seatPos(this.crewSlot, this.pos);
    this.yaw = e.yaw;
    const sp = e.moving ? e.speedNow : 0;
    this.vel.set(Math.sin(e.yaw) * sp, 0, Math.cos(e.yaw) * sp);
    this.idleT += dt;
    if (this.lod < 2) {
      if (sp > 0.2) this.walkPhase += dt * sp * 2.1;
      poseSoldier(this.model, { phase: this.walkPhase, speed: sp, moving: sp > 0.2, swingT: -1, attackDir: 'over', stagger: 0, blocking: false, mounted: false, idle: this.idleT, dt, x: this.pos.x, y: this.pos.y, z: this.pos.z, yaw: this.yaw });
      const c = this.model;
      c.shL.rotation.set(-1.35, 0, -0.2); c.shR.rotation.set(-1.35, 0, 0.2);   // hands on the frame
      c.elL.rotation.x = c.elR.rotation.x = -0.3;
      c.torso.rotation.x = 0.25;
    }
    this.mesh.position.copy(this.pos);
    this.mesh.rotation.y = this.yaw;
  }

  update(dt) {
    if (this.fling && flingTick(this, dt)) return;   // (thrown through the air by an Unstoppable Berserker: berserker.js)
    if (!this.alive) { this.animateDeath(dt); return; }
    const g = this.game;
    if (this.guardT > 0) this.guardT -= dt;
    if (this.hasteT > 0) this.hasteT -= dt;
    if (this.crewOf) { this.updateCrew(dt); return; }
    if (this.kit && this.kit.update(dt)) return;   // (a lord's run, leap or bow draw carries him this frame: lordkit.js)
    if (this.summon && this.summon.ride && this.summon.ride(this, dt)) return;   // (a called knight's charge: cavalier.js)
    this.thinkTimer -= dt;
    if (this.thinkTimer <= 0) { this.thinkTimer = 0.28 + Math.random() * 0.12; this.think(); }
    this.attackTimer -= dt;
    if (this.blockFlash > 0) this.blockFlash -= dt;
    if (this.ghostT > 0) this.ghostT -= dt;
    if (this.slowT > 0) { this.slowT -= dt; if (Math.random() < dt * 6) g.fx.frost(this.chest(new THREE.Vector3()), 1); }

    let moving = false;
    const tgt = this.target;
    let face = null;

    if (this.staggerT > 0) {
      // reeling from a heavy blow: no attacks, sliding back
      this.staggerT -= dt;
      this.vel.multiplyScalar(Math.pow(0.02, dt));
      this.applyMovement(dt, true);
      this.animate(dt, false);
      this.mesh.position.copy(this.pos);
      this.mesh.rotation.y = this.yaw;
      return;
    }

    if (tgt && tgt.alive) {
      const d = this.distTo(tgt);
      // archers with nothing to shoot help batter the gate by hand
      const reach = tgt.isStructure ? (this.ranged ? 2.2 : this.range) + 0.6 : this.range;
      // (at a keep a big host strikes from each man's own spot along its wall, not from the first bit of wall he comes to: see keepSpot)
      const atSpot = tgt.kind !== 'keep' || !this.keepPt || !this.keepFan || Math.hypot(this.keepPt.x - this.pos.x, this.keepPt.z - this.pos.z) < 3;
      if (d <= reach && atSpot && (!this.ranged || tgt.isStructure || this.los)) {
        face = tgt.pos;
        if (this.attackTimer <= 0 && this.swingT < 0) this.startAttack();
        else if (this.isHero && !this.mounted && !tgt.isStructure && this.swingT < 0) moving = this.circle(tgt, d, dt);
        if (this.mounted && !tgt.isStructure) {
          // cavalry rides through its target instead of stopping
          face = null;
          moving = this.moveToward(tgt.pos, dt, 0);
        }
      } else if (!this.post) {
        moving = this.moveToward(this.waypoint || tgt.pos, dt, this.ranged ? 0 : 0.2);
      }
    } else if (this.goal && !this.post) {
      const dg = Math.hypot(this.goal.x - this.pos.x, this.goal.z - this.pos.z);
      if (dg > 0.6) moving = this.moveToward(this.waypoint || this.goal, dt, 0.5);
    }

    if (this.swingT >= 0) this.updateAttack(dt);

    if (!moving && !this.post) {
      // idle: gentle separation and gravity
      this.vel.multiplyScalar(0.8);
      this.applyMovement(dt, true);
    }
    if (this.post) this.pos.copy(this.post.pos);

    const fac = g.factions[this.team];
    this.braced = this.order === 'hold' && !this.ranged && this.hasShield && fac && (this.warForm ? !!this.warForm.brace : fac.formation === 'shieldwall') && this.swingT < 0;
    if (face) this.faceTo(face, dt);
    else if (!moving && this.order === 'hold' && this.orderData) this.turnTo(this.orderData.yaw, dt);
    else if (moving) {
      if (this.vel.lengthSq() > 0.1) this.turnTo(Math.atan2(this.vel.x, this.vel.z), dt);
    } else if (this.post) {
      this.turnTo(Math.atan2(this.post.pos.x - this.homeCastle.center.x, this.post.pos.z - this.homeCastle.center.z), dt);
    }

    // stuck detection: nudge sideways
    if (moving) {
      this.stuckT += dt;
      if (this.stuckT > 1.2) {
        if (this.pos.distanceTo(this.lastPos) < 0.6) {
          this.vel.x += (Math.random() - 0.5) * 8; this.vel.z += (Math.random() - 0.5) * 8;
          this.nav = null;
          // still wedged against something after a nudge: let it slip past tree trunks for a moment
          if (++this.stuckCount >= 2) this.ghostT = 1.5;
        } else this.stuckCount = 0;
        this.lastPos.copy(this.pos);
        this.stuckT = 0;
      }
    }

    this.animate(dt, moving);
    this.mesh.position.copy(this.pos);
    this.mesh.rotation.y = this.yaw;
  }

  moveToward(p, dt, stopDist) {
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z;
    const d = Math.hypot(dx, dz);
    // (d 0: he stands on the very spot, and there is no way to it to take. A stop distance of 0, an archer's walk or a rider riding through his man, let
    // that through to 0 / 0 below: a War Mode archer set down on his place and shot from beyond his reach before his next look still had his place as
    // his waypoint, and his velocity, then his place, became NaN for good)
    if (d < stopDist || d === 0) return false;
    const fac = this.game.factions[this.team];
    if (marchVer !== mods.version) { marchVer = mods.version; marchMul = mods.mul('speed'); }
    let sp = this.speed * marchMul * (this.order === 'hold' && d < 3 ? 0.6 : 1);
    if (this.slowT > 0) sp *= 0.5;
    if (this.hasteT > 0) sp *= this.hasteMul;
    sp *= groundMul(this.game, this, dt);   // deep snow, mud (biometwist.js)
    if (fac && fac.formation === 'shieldwall' && this.order === 'follow' && !this.mounted) sp *= 0.7;
    else if (this.warForm && (this.order === 'hold' || this.order === 'follow')) sp *= this.warForm.slow || this.warForm.fast || 1;   // (War Mode: a shield wall marches slowly, a wedge quickly)
    const k = Math.min(1, dt * (this.mounted ? 2.2 : 8));
    let ux = dx / d, uz = dz / d;
    const steer = this.game.physics.steerAroundTrees(this.pos.x, this.pos.z, ux, uz, this.radius, this.id % 2 ? 1 : -1);
    if (steer) { ux = steer.x; uz = steer.z; }
    this.vel.x += (ux * sp - this.vel.x) * k;
    this.vel.z += (uz * sp - this.vel.z) * k;
    this.applyMovement(dt, false);
    return true;
  }

  applyMovement(dt, idle) {
    const g = this.game;
    // separation from neighbours (every soldier, every frame: the grid's cells walked here without a callback, which War Mode's thousands felt)
    let px = 0, pz = 0;
    const G = g.grid, c = G.cell, x = this.pos.x, z = this.pos.z;
    const x0 = Math.floor((x - 1.4) / c), x1 = Math.floor((x + 1.4) / c), z0 = Math.floor((z - 1.4) / c), z1 = Math.floor((z + 1.4) / c);
    for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
      const cell = G.map.get(G.key(ix, iz));
      if (!cell) continue;
      for (let i = 0, a = cell.a, n = cell.n; i < n; i++) {
        const o = a[i];
        if (o === this || !o.alive || o.post) continue;
        const dx = x - o.pos.x, dz = z - o.pos.z;
        const d2 = dx * dx + dz * dz;
        const r = this.radius + o.radius + 0.15;
        if (d2 < r * r && d2 > 1e-6) {
          const d = Math.sqrt(d2);
          const push = (r - d) / r;
          px += (dx / d) * push; pz += (dz / d) * push;
        }
      }
    }
    const sep = idle ? 2.5 : 4;
    const P = g.physics, ox = this.pos.x, oz = this.pos.z;
    this.pos.x += (this.vel.x + px * sep) * dt;
    this.pos.z += (this.vel.z + pz * sep) * dt;
    if (!(Number.isFinite(this.pos.x) && Number.isFinite(this.pos.z))) stepNotANumber(this, ox, oz);
    const L = WORLD.playHalf;
    this.pos.x = clamp(this.pos.x, -L, L);
    this.pos.z = clamp(this.pos.z, -L, L);
    // no walking up ground steeper than SLOPE_MAX (the hills that ring the map climb at 60 to 75 degrees inside the play area, and riders chasing a hero
    // rode straight up them): along the slope where one direction is walkable, else not at all. Downhill is always fine.
    const run = Math.hypot(this.pos.x - ox, this.pos.z - oz);
    if (run > 1e-5) {
      const h0 = P.terrainHeight(ox, oz);
      if (P.terrainHeight(this.pos.x, this.pos.z) - h0 > run * SLOPE_MAX) {
        if (P.terrainHeight(this.pos.x, oz) - h0 <= Math.abs(this.pos.x - ox) * SLOPE_MAX) this.pos.z = oz;
        else if (P.terrainHeight(ox, this.pos.z) - h0 <= Math.abs(this.pos.z - oz) * SLOPE_MAX) this.pos.x = ox;
        else { this.pos.x = ox; this.pos.z = oz; }
      }
    }
    P.resolve(this.pos, this.radius, this.pos.y, this.moveH, this.team, this.ghostT > 0, this.ghostT > 0);
    const ground = P.groundHeight(this.pos.x, this.pos.z, this.pos.y);
    // off a wall or a ledge (a drop far bigger than the step taken) he falls; walking down a slope, however steep and however fast he rides, he stays on
    // the ground (he used to come down at most 12 m/s and floated metres over a steep slope)
    const drop = this.pos.y - ground;
    if (drop > 0.05 && drop > run * FALL_RISE + 0.15) this.pos.y = Math.max(ground, this.pos.y - 12 * dt);
    else this.pos.y = ground;
  }

  faceTo(p, dt) { this.turnTo(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), dt); }
  turnTo(target, dt) {
    let d = target - this.yaw;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    this.yaw += d * Math.min(1, dt * (this.mounted ? 3.5 : 10));
  }

  // heroes circle their opponent between attacks instead of standing still
  circle(tgt, d, dt) {
    this.strafeT -= dt;
    if (this.strafeT <= 0) { this.strafeT = 1.2 + Math.random() * 1.2; if (Math.random() < 0.6) this.strafeSide *= -1; }
    const dx = tgt.pos.x - this.pos.x, dz = tgt.pos.z - this.pos.z;
    const l = Math.hypot(dx, dz) || 1;
    const back = d < this.range * 0.5 ? -0.8 : 0;  // keep a little distance
    const sx = (-dz / l) * this.strafeSide + (dx / l) * back, sz = (dx / l) * this.strafeSide + (dz / l) * back;
    const sp = 1.7;
    this.vel.x += (sx * sp - this.vel.x) * Math.min(1, dt * 6);
    this.vel.z += (sz * sp - this.vel.z) * Math.min(1, dt * 6);
    this.applyMovement(dt, false);
    return true;
  }

  chooseAttackDir() {
    // (only how the blow looks: any blow from in front is stopped by a raised shield)
    const dirs = attackDirsFor(this.def.weapon);
    if (this.isGiant) return Math.random() < 0.5 ? 'over' : 'right';
    return dirs[Math.floor(Math.random() * dirs.length)];
  }

  startAttack() {
    this.swingT = 0;
    this.struck = false;
    this.attackDir = this.chooseAttackDir();
    this.attackTimer = this.cd * (0.9 + Math.random() * 0.2);
    if (!this.ranged) this.game.audio.play('swing', this.pos);
  }

  updateAttack(dt) {
    this.swingT += dt * (this.isGiant ? 0.45 : 1); // giants wind up slowly
    const strikeAt = this.ranged ? 0.55 : 0.32;
    if (!this.struck && this.swingT >= strikeAt) {
      this.struck = true;
      const t = this.target;
      if (t && t.alive) {
        if (this.isGiant) {
          this.giantSmash(t);
        } else if (this.ranged && !t.isStructure) {
          const from = this.shotOrigin(new THREE.Vector3(), t.pos);
          // a head peeking over battlements is a small target: harder to hit
          this.game.projectiles.shootArrow(from, t, this.team, this.dmg, this, t.post ? 0.07 : 0.035);
          this.game.audio.play('bow', this.pos);
        } else if (this.distTo(t) <= (this.ranged ? 2.2 : this.range) + 1.0) {
          const spear = t.mounted && this.def.weapon === 'spear';   // (spears against riders: SPEAR)
          const mult = (t.isStructure ? this.structMult : t.isSiege ? this.siegeBonus : 1) * (this.ranged ? 0.5 : 1) * (spear ? SPEAR.dmg : 1);
          const charge = this.mounted ? 1 + Math.max(0, Math.hypot(this.vel.x, this.vel.z) - 3) / 8 : 1;
          const check = spear && !t.isPlayer && this.meetsCharge(t);   // (judged before the blow: it may throw him back)
          if (this.kit && this.wrath >= 1) this.game.abilities.retribution(this);   // (a lord who fights as a Knight, his Wrath full: the shockwave)
          this.game.damage(t, this.dmg * mult * charge * (0.85 + Math.random() * 0.3), this, { melee: true, attackDir: this.attackDir });
          if (check && t.alive) t.stagger(SPEAR.stagger, this);
        }
      }
    }
    if (this.swingT > (this.ranged ? 0.9 : 0.62)) this.swingT = -1;
  }

  // Is rider t charging onto this man's spear: at a gallop, straight at him, and in front of him?
  meetsCharge(t) {
    const vx = t.vel.x, vz = t.vel.z, v = Math.hypot(vx, vz);
    if (v < SPEAR.fast) return false;
    const dx = this.pos.x - t.pos.x, dz = this.pos.z - t.pos.z, d = Math.hypot(dx, dz) || 1;
    return (vx * dx + vz * dz) / (v * d) > 0.5 && -(Math.sin(this.yaw) * dx + Math.cos(this.yaw) * dz) / d > 0.4;
  }

  // 0 near (animated, shadows) · 1 mid (animated) · 2 far (a static model) · 3 hidden (crowd.js draws them accordingly)
  setLod(level) {
    this.lod = level;
  }

  animate(dt, moving) {
    const m = this.model;
    // a blow makes the soldier flinch and flash for a moment (nothing but looks: read off the health that went)
    if (this.hp < this.shownHp - 0.01 && this.alive) this.hurtT = 1;
    this.shownHp = this.hp;
    if (this.hurtT > 0) this.hurtT = Math.max(0, this.hurtT - dt * 4);
    m.inst[14] = this.hurtT * this.hurtT;
    if (this.lod >= 2) return; // nobody can see the limbs from here
    const sp = Math.hypot(this.vel.x, this.vel.z);
    if (moving) this.walkPhase += dt * sp * (this.mounted ? 0.0 : 2.1);
    this.idleT += dt;
    if (this.horse) {
      poseHorse(this.horse, moving ? sp : 0, dt);
      this.walkPhase = this.horse.phase;
    }
    const stag = this.staggerT > 0 ? Math.min(1, this.staggerT / Math.max(0.2, (this.staggerMax || 0.5) * 0.5)) : 0;
    if (this.isGiant && moving) {
      // the ground shakes under each step
      const step = giantStep(this.walkPhase);   // (a heel strike: giantmodel.js plants the feet on its own, longer stride)
      if (step !== this.lastStep) { this.lastStep = step; quietly(giantStomp, this); }
    }
    // the head turns towards whoever the soldier is facing off against
    const tg = this.target;
    let look = 0;
    if (tg && tg.alive && tg.pos && !tg.isStructure) {
      const dx = tg.pos.x - this.pos.x, dz = tg.pos.z - this.pos.z;
      if (dx * dx + dz * dz < 900) { look = Math.atan2(dx, dz) - this.yaw; while (look > Math.PI) look -= Math.PI * 2; while (look < -Math.PI) look += Math.PI * 2; }
    }
    this.lookS += (look - this.lookS) * Math.min(1, dt * 6);
    const st = POSE;
    st.phase = this.walkPhase; st.speed = sp; st.moving = moving; st.swingT = this.swingT; st.attackDir = this.attackDir;
    st.stagger = stag; st.hurt = this.hurtT; st.blocking = this.blockFlash > 0 || this.braced; st.mounted = this.mounted; st.idle = this.idleT; st.look = this.lookS;
    st.dt = dt; st.x = this.pos.x; st.y = this.pos.y; st.z = this.pos.z; st.yaw = this.yaw;
    // the slope under a near soldier's feet (each foot finds its own ground: models.js), not on a wall walk; a lord in the air (his leap; a guest
    // sees it in his height)
    const P = this.game.physics;
    st.gx = 0; st.gz = 0;
    if (this.lod === 0 && !this.mounted) {
      const x = this.pos.x, z = this.pos.z, h0 = P.terrainHeight(x, z);
      if (this.pos.y - h0 < 0.3) { st.gx = (P.terrainHeight(x + 0.4, z) - h0) * 2.5; st.gz = (P.terrainHeight(x, z + 0.4) - h0) * 2.5; }
    }
    st.air = !!this.kit && (!!this.leap || (!this.game.simulating && this.pos.y - P.groundHeight(this.pos.x, this.pos.z, this.pos.y + 0.1) > 0.45));
    poseSoldier(m, st);
  }

  // network client: glide toward the host's latest position and animate
  netUpdate(dt) {
    if (!this.crewRef) this.crewOf = null;
    else if (this.alive) {
      const e = this.game.sync && this.game.sync.siege.get(Math.floor((this.crewRef - 1) / 4));
      if (e) {
        this.crewOf = e; this.crewSlot = (this.crewRef - 1) % 4;
        this.updateCrew(dt);
        return;
      }
    }
    const t = NET_SAMPLE;
    const has = this.interp && this.interp.sample(t);
    if (has) {
      this.pos.set(t.x, t.y, t.z);
      this.yaw = t.yaw;
      this.vel.set(Math.sin(this.yaw) * t.extra, 0, Math.cos(this.yaw) * t.extra);
    }
    if (!this.alive) { this.animateDeath(dt); return; }
    if (this.swingT >= 0) { this.swingT += dt * (this.isGiant ? 0.45 : 1); if (this.swingT > (this.ranged ? 0.9 : 0.62)) this.swingT = -1; }   // (a giant's blow takes as long as on the host)
    if (this.staggerT > 0) this.staggerT -= dt;
    if (this.blockFlash > 0) this.blockFlash -= dt;
    if (this.kit) this.kit.netUpdate();
    this.animate(dt, has ? t.extra > 0.3 : false);
    this.mesh.position.copy(this.pos);
    this.mesh.rotation.y = this.yaw;
  }

  // Falls (backwards, to the knees and forward, or to the side: the same on every screen), lies there a while, then sinks and fades.
  animateDeath(dt) {
    const was = this.deathT;
    this.deathT += dt;
    const m = this.model;
    const t = Math.min(1, this.deathT / 0.55);
    if (m) {
      // (the fall is over by DEATH_POSED seconds, the horse's last kick too: from then on the pose is the same, and the dead of a big battle, a
      // few hundred of them lying there for 12 s, are not posed again every frame)
      if (!this.deadPosed) {
        poseDeath(m, this.deathT, this.mounted ? 2 : this.id % 3, this.id & 2 ? 1 : -1);
        if (this.horse) poseHorseDead(this.horse, this.deathT);
        if (this.deathT >= DEATH_POSED) this.deadPosed = true;
        if (this.isGiant && was < GIANT_FALL[this.id % 3] && this.deathT >= GIANT_FALL[this.id % 3]) this.giantFell(m);
      }
      const fade = Math.max(0, Math.min(1, (this.deathT - 8) / 3.2));
      m.inst[14] = 0; m.inst[15] = fade;
      if (this.horse) this.horse.inst[15] = fade;
    }
    if (this.mounted) this.mesh.rotation.z = t * t * Math.PI / 2 * 0.95;
    this.mesh.position.x = this.pos.x; this.mesh.position.z = this.pos.z;   // (a body thrown as it fell lies where it lands: berserker.js fling)
    this.mesh.position.y = this.pos.y + 0.02 * t;
    if (this.deathT > 9) this.mesh.position.y = this.pos.y - (this.deathT - 9) * 0.4;
  }

  // A falling giant's body hits the ground: dust where its chest lands, a boom, and the ground shakes under whoever stands near.
  giantFell(m) { quietly(giantFellFx, this, m); }
}

// (a giant's footfalls and fall only show: their dust is scattered with the models' own dice, so how often its gait puts a foot down, or
// how it falls, changes no number the battle draws: modelkit.js)
function giantStomp(u) {
  u.game.fx.stomp(u.pos.clone().setY(u.pos.y + 0.2));
  u.game.audio.play('stomp', u.pos);
  const p = u.game.player;
  const d = Math.hypot(p.pos.x - u.pos.x, p.pos.z - u.pos.z);
  if (d < 30) p.shake = Math.max(p.shake, 0.2 * (1 - d / 30));
}
function giantFellFx(u, m) {
  m.torso.updateWorldMatrix(true, false);
  const c = m.torso.getWorldPosition(tmp);
  c.y = u.pos.y + 0.3;
  u.game.fx.dust(c, 28, 4);
  u.game.audio.play('boom', c);
  const p = u.game.player, d = Math.hypot(p.pos.x - c.x, p.pos.z - c.z);
  if (d < 35) p.shake = Math.max(p.shake, 0.45 * (1 - d / 35));
}

export function isEnemy(a, b) {
  return !allied(a.team, b.team);
}

export { RAIDER_TEAM };

const NET_SAMPLE = { x: 0, y: 0, z: 0, yaw: 0, extra: 0 };
