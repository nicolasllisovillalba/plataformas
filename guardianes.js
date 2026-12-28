"use strict";

// Nombre, ilustración, luz, armadura, ataques, movimiento, zona vulnerable y distancia a las patas (si pisa suelo).
const guardians = [
  ["Candil Voraz", drawLantern, "#ffbd70", "#875341", "single", [318, 18, 9, 1.1], [29, 34], 49],
  ["Escarabajo de Bronce", drawBeetle, "#f5d495", "#826447", "sweep arc", [341, 27, 8, 1.7], [39, 27], 43],
  ["Gárgola del Puente", drawGargoyle, "#c3c9dd", "#63637c", "fan floor", [310, 32, 17, 1.2], [29, 35], 44],
  ["Medusa de Turquesa", drawJellyfish, "#9bfce0", "#426f88", "rain arc", [305, 23, 22, .95], [41, 31]],
  ["Jabalí de Ceniza", drawBoar, "#ff9973", "#774754", "sweep burst", [345, 36, 10, 1.65], [45, 32], 46],
  ["Buzo del Pozo", drawDiver, "#95d8fb", "#527380", "arc cross", [333, 21, 24, .9], [34, 37], 46],
  ["Tejedora de Humo", drawWeaver, "#ebb4f8", "#633458", "rain floor fan", [319, 39, 15, 1.35], [32, 31], 46],
  ["Reloj de Cristal", drawHourglass, "#a8f4df", "#427c81", "cross fan arc", [308, 18, 26, .85], [27, 43]],
  ["Anguila del Abismo", drawEel, "#8debab", "#366176", "wave arc burst", [322, 30, 23, 1.25], [38, 31]],
  ["Herrero sin Rostro", drawSmith, "#ffd38a", "#6f4a4a", "floor sweep burst", [338, 23, 13, 1.05], [37, 37], 47],
  ["Péndulo Astral", drawAstrolabe, "#c8c4ff", "#5144a1", "ring cross rain", [314, 49, 22, 1.5], [36, 37]],
  ["Mantícora de Escoria", drawManticore, "#ffa374", "#864039", "arc floor ring", [337, 36, 18, 1.7], [44, 31], 44],
  ["Oráculo del Vacío", drawOracle, "#e0b1ff", "#5a417e", "cross wave rain", [308, 31, 27, 1.1], [32, 41]],
  ["Coloso de la Caldera", drawColossus, "#ff8963", "#76474b", "floor burst sweep arc", [331, 25, 13, .9], [47, 43], 51],
  ["El Sol Cautivo", drawSun, "#ffdf82", "#994c55", "ring wave cross floor rain", [315, 47, 22, 1.35], [43, 44]],
  ["Farol de Escarcha", drawLantern, "#9feaff", "#45678b", "sweep rain arc", [318, 24, 9, 1.3], [29, 34], 49],
  ["Espadón de Cristal", drawSmith, "#f5dcdf", "#615e8b", "burst floor arc", [338, 31, 13, 1.4], [37, 37], 47],
  ["Arácnida del Bosque", drawWeaver, "#fba9c7", "#783d68", "cross rain floor", [319, 39, 15, 1.7], [32, 31], 46],
  ["Campana Espectral", drawJellyfish, "#b8caee", "#63589b", "wave cross rain", [292, 34, 24, 1.15], [41, 31]],
  ["Escarabajo de Nieve", drawBeetle, "#bfe5f5", "#4b6785", "sweep burst arc", [341, 31, 8, 1.9], [39, 27], 43],
  ["Custodio del Abismo", drawEel, "#e1c4ff", "#613d89", "wave ring floor", [308, 37, 26, 1.4], [38, 31]],
  ["Bibliotecario de Hielo", drawOracle, "#f3ca84", "#875c63", "rain wave cross", [306, 31, 26, 1.3], [32, 41]],
  ["Espejo del Infinito", drawAstrolabe, "#99f2e3", "#39717a", "ring wave cross", [307, 43, 22, 1.65], [36, 37]],
  ["Jabalí Carmesí", drawBoar, "#fda9bd", "#813d56", "burst floor sweep", [345, 39, 10, 1.8], [45, 32], 46],
  ["Reloj de Escarcha", drawHourglass, "#d5deff", "#525ca1", "cross rain ring", [300, 28, 27, 1.1], [27, 43]],
  ["Forjador de Plata", drawSmith, "#a9e3ed", "#456975", "arc sweep burst floor", [338, 26, 13, 1.2], [37, 37], 47],
  ["Gárgola de los Tejados", drawGargoyle, "#e2d6ff", "#5a466f", "fan rain arc", [284, 37, 21, 1.35], [29, 35]],
  ["Mantícora de Hielo", drawManticore, "#a9e0ff", "#42668c", "arc floor ring wave", [337, 39, 18, 1.7], [44, 31], 44],
  ["Coloso Coronado", drawColossus, "#ffe4a0", "#786048", "floor burst ring sweep", [331, 31, 13, 1.1], [47, 43], 51],
  ["Gárgola Real", drawGargoyle, "#f5b2ff", "#693b7e", "ring cross floor wave rain", [331, 42, 24, 1.45], [29, 35], 44]
].map(([name, draw, tint, shell, attacks, movement, target, feet = 0]) => ({
  name, draw, tint, shell, attacks: attacks.split(" "), movement, target, feet
}));

// Surtidores [centro, altura, periodo, desfase] y chispas [centro, altura, recorrido, periodo].
const jetLayouts = [
  [], [], [[401, 91, 3.6, 1.4]], [[392, 119, 3.5, 1.8]],
  [[369, 118, 3.2, .7]], [[302, 148, 3.3, .8], [518, 203, 4.2, 2.4]],
  [[299, 157, 3.25, 2.1], [591, 216, 4.1, .8]],
  [[366, 142, 2.8, .8], [766, 210, 3.7, 1.9]],
  [[363, 142, 3.4, .5], [568, 178, 2.7, 1.7]],
  [[171, 119, 3.2, 2.4], [524, 208, 3.4, 1.2]],
  [[320, 171, 2.8, .5], [637, 245, 3.5, 2.2]],
  [[165, 139, 2.6, 1.6], [345, 207, 3.1, .7], [625, 296, 3.5, .6]],
  [[214, 162, 3.05, 1.4], [377, 230, 2.87, .8], [673, 292, 3.4, 1.9]],
  [[163, 142, 2.9, .8], [332, 187, 3.15, 2.1], [659, 291, 3.2, 2.3]],
  [[148, 148, 2.75, 1.1], [303, 211, 2.9, 2.1], [487, 286, 3.35, .8], [768, 325, 3.45, 1.8]]
];
const orbLayouts = [
  [], [], [], [], [], [], [], [[496, 274, 30, 3.9]], [[382, 305, 33, 3.7]],
  [[684, 211, 23, 3.1]], [[474, 229, 23, 3.2]], [[557, 130, 28, 3.55]],
  [[477, 215, 25, 2.95]], [[476, 237, 32, 3.05], [803, 107, 24, 3.4]],
  [[466, 212, 29, 2.9], [754, 101, 33, 3.18]]
];
jetLayouts.push(
  [[328, 128, 3.1, 1], [702, 184, 3.4, 1.5]],
  [[355, 170, 3.1, 1.1], [633, 210, 3.3, 2.3]],
  [[316, 200, 3, 1.5], [613, 190, 3.4, .6]],
  [[298, 173, 2.9, .8], [614, 270, 3.1, 2.1]],
  [[307, 155, 2.8, 1.2], [675, 205, 3.5, 1.7]],
  [[382, 210, 3.2, 1.5], [610, 190, 2.9, .9]],
  [[165, 133, 3.1, 1.4], [480, 246, 3.3, 2.1], [779, 270, 3.6, .8]],
  [[335, 145, 3.2, 1], [647, 270, 2.9, 2.3]],
  [[331, 175, 3, .7], [489, 182, 3.6, 2.2], [780, 264, 3.1, 1.4]],
  [[301, 145, 2.9, .9], [609, 277, 3.2, 2.4]],
  [[172, 142, 3.3, 2.2], [475, 240, 2.8, .7], [778, 292, 3.1, 1.6]],
  [[342, 154, 3.1, .9], [642, 214, 3.3, 2.3]],
  [[158, 136, 2.9, 1.4], [464, 197, 3.3, 2.2], [741, 253, 3.6, .4]],
  [[327, 160, 2.8, .6], [599, 264, 3.2, 1.7], [839, 308, 3.4, 2.2]],
  [[162, 146, 2.8, .9], [306, 200, 3.1, 2.2], [613, 288, 3.4, 1.6], [785, 312, 3.5, .5]]
);
orbLayouts.push(
  [[495, 277, 30, 3.4]], [[637, 234, 29, 3.2]], [[526, 181, 35, 3.5]],
  [[461, 220, 32, 3.2]], [[492, 218, 26, 3.1]], [[589, 177, 29, 3.2]],
  [[620, 201, 34, 3.4]], [[470, 211, 29, 3.2]], [[622, 236, 28, 3]],
  [[446, 190, 29, 3.1], [743, 148, 24, 3.5]],
  [[477, 190, 28, 3.4]], [[637, 201, 24, 3.2]],
  [[463, 213, 30, 3.1], [745, 151, 24, 3.3]],
  [[466, 205, 28, 3.1], [739, 149, 29, 3.4]],
  [[454, 211, 26, 3.1], [744, 111, 32, 3.3]]
);
const TAU = 2 * Math.PI;

let fight = null;
let danger = [];
let playerShots = [];
let hostileShots = [];
let attackSequence = 0;
let heroAttack = null;
let fireCooldown = 0;
let recoil = 0;
let hurtTime = 0;
let jumpGlow = 0;
let landSquash = 0;
let health = 3;

function resetCombat() {
  fight = null;
  danger = [];
  playerShots = [];
  hostileShots = [];
  attackSequence = 0;
  heroAttack = null;
  fireCooldown = recoil = hurtTime = jumpGlow = landSquash = 0;
  health = 3;
  updateHealth();
  updateWeapon();
  updateBossHud();
}
function updateHealth() {
  const node = $("health");
  node.setAttribute("aria-label", health + " de 3 vidas");
  for (let i = 0; i < node.children.length; i++) node.children[i].classList.toggle("empty", i >= health);
}
function updateWeapon() {
  const weapon = equippedMove(saved.skin, attackSequence);
  $("weapon-name").textContent = weapon.name;
  $("weapon").title = weapon.name + " · Cambiar con Q";
  const label = weapon.name + ". Cambiar arma";
  $("weapon").setAttribute("aria-label", label);
  $("touch-weapon").textContent = weapon.name;
  $("touch-weapon").setAttribute("aria-label", label);
}
function swapWeapon() {
  attackSequence++;
  updateWeapon();
  note(240, 0, .08, .025, "square", 195);
}
function updateBossHud() {
  const active = fight && fight.hp > 0 && phase !== "fall";
  $("boss-hud").hidden = !active;
  if (!active) return;
  $("boss-name").textContent = fight.name;
  $("boss-bar").setAttribute("aria-label", "Vida de " + fight.name);
  $("boss-bar").setAttribute("aria-valuemax", fight.maxHp);
  $("boss-bar").setAttribute("aria-valuenow", fight.hp);
  $("boss-fill").style.width = fight.hp / fight.maxHp * 100 + "%";
}
function bossPosition(age, guardian) {
  const [height, drift, bob, pace] = guardian.movement;
  if (guardian.feet) {
    const floor = platforms.at(-1);
    return {
      x: floor.x + 109 + Math.sin(age * pace) * Math.min(drift + 12, 36),
      y: floor.y - guardian.feet
    };
  }
  return {
    x: 735 + Math.sin(age * pace) * drift,
    y: height + Math.sin(age * (1.8 + pace * .5) + .4) * bob
  };
}
function loadArena() {
  resetCombat();
  roomTime = 0;
  const tier = tierFor(roomIndex);
  const shape = [
    stone(23, 432, 265 - tier * 16),
    stone(361 - tier * 6, 416 - tier * 3, 239 - tier * 13),
    stone(678 - tier * 4, 432, 259 + tier * 4)
  ];
  if (tier > 0) shape.splice(2, 0, stone(361 + tier * 24, 319 - tier * 7, 95 - tier * 12));
  platforms = shape.map((p) => ({ ...p, x0: p.x, y0: p.y, age: 0, missing: 0, shift: 0, rise: 0 }));
  const exit = platforms.at(-1);
  const arenaGaps = [[platforms[0], platforms[1], 402]];
  if (tier > 0) arenaGaps.push([platforms[1], exit, 390]);
  addWalls(arenaGaps);
  gateX = exit.x + exit.width - 37;
  gateY = exit.y;
  spawnPrince(97, platforms[0]);
  const guardian = guardians[roomIndex];
  const stage = Math.min(roomIndex, 14);
  const maxHp = 4 + roomIndex + Math.floor(stage ** 2 / 21);
  fight = {
    ...guardian, maxHp, hp: maxHp, age: 0, attackIndex: 0,
    state: "rest", timer: .45, glow: 0, defeat: 0, aimX: 0, aimY: 0,
    ...bossPosition(0, guardian)
  };
  if (adminPowers.instantGuardians) defeatActiveGuardian();
  else updateBossHud();
}
function startChallenge() {
  exitFrom = prince.x;
  clearInput();
  setPhase("challenge");
  note(95, 0, .43, .056, "triangle", 68);
  note(175, .17, .45, .029);
}
function enterArena(animate = true) {
  paused = false;
  clearInput();
  overlay(null);
  loadArena();
  setPhase(animate ? "arena-intro" : "arena");
  if (fight.hp) $("announcement").textContent = "Guardián: " + fight.name + ". Usa F, X o el botón Atacar. Usa las paredes para cubrirte.";
  $("pause").setAttribute("aria-label", "Pausar");
  canvas.focus({ preventScroll: true });
  if (animate) {
    note(110, 0, .63, .044);
    note(164.81, .18, .55, .037);
  }
}

function damagePlayer() {
  if (adminPowers.invulnerable || hurtTime > 0 || health === 0) return;
  hurtTime = .95;
  health--;
  updateHealth();
  burst(prince.x, prince.y - 22, 12, true);
  note(224, 0, .14, .042, "triangle", 98);
  if (!health) lose("damage");
}
function overlapsPlayer(x, y, rx, ry) {
  return Math.abs(prince.x - x) < rx + 7 && y + ry > prince.y - 37 && y - ry < prince.y;
}
function jetState(age, period, phaseOffset) {
  const t = (age + phaseOffset) % period;
  return t < .65 ? "warning" : t < 1.11 ? "flame" : "quiet";
}
function orbPosition(spec) {
  const [x, y, span, period] = spec;
  const angle = roomTime * TAU / period + x;
  return { x: x + Math.sin(angle) * span, y: y + Math.cos(angle) * 21 };
}
function checkHazards() {
  if (fight) {
    for (const hazard of danger) {
      if (hazard.age > hazard.warn && hazard.age < hazard.warn + .45 &&
          overlapsPlayer(hazard.x, hazard.base - hazard.height / 2, hazard.width, hazard.height / 2)) damagePlayer();
    }
    return;
  }
  for (const [x, height, period, phaseOffset] of jetLayouts[roomIndex]) {
    if (jetState(roomTime, period, phaseOffset) === "flame" &&
        overlapsPlayer(x, LAVA - height / 2, 13, height / 2)) damagePlayer();
  }
  for (const spec of orbLayouts[roomIndex]) {
    const orb = orbPosition(spec);
    if (overlapsPlayer(orb.x, orb.y, 12, 12)) damagePlayer();
  }
}

function attackGuardian() {
  const move = equippedMove(saved.skin, attackSequence++);
  const face = prince.face;
  const x = prince.x + 19 * face;
  const y = prince.y - 23;
  heroAttack = { id: move.id, age: 0, face, landed: false };
  fireCooldown = move.cooldown;
  if (move.range) {
    const attackPitch = move.swordStyle === "thrust" ? 470 : move.swordStyle ? 350 : 178;
    note(attackPitch, 0, .13, .025, "triangle", 94);
    if (saved.skin === "winter") updateWeapon();
  } else {
    playerShots.push({
      x, y, vx: 840 * face, vy: 0, life: 1.38, damage: move.damage, size: 3, tint: move.tint
    });
    recoil = .13;
    note(420, 0, .105, .035, "triangle", 163);
    for (let i = 0; i < 4; i++) particle(x, y, face * 72 + Math.random() * 55 - 27,
      Math.random() * 45 - 30, .17, move.tint, 2 + i % 2);
  }
}
function hostile(x, y, vx, vy, gravity = 0, size = 8, tint = fight.tint) {
  hostileShots.push({ x, y, vx, vy, gravity, size, tint, life: 4.1 });
}
function specialShots(b, pattern, speed) {
  const heading = b.aimX < b.x ? -1 : 1;
  const lane = clamp(b.aimY, 177, 414);
  if (pattern === "sweep") return [[b.x, lane, heading * (speed + 65), 0, 0, 12]];
  if (pattern === "wave") {
    return [-34, 23].map((offset, i) => [
      b.x, clamp(lane + offset, 145, 438), heading * (speed + 38 + i * 40), 0, 0, 11
    ]);
  }
  if (pattern === "cross") {
    return [[0, lane - 28, speed + 26, 0, 0, 9], [W, lane + 14, -speed - 26, 0, 0, 9]];
  }
  if (pattern === "arc") {
    const gravity = 445;
    const travel = 1.45;
    return [-66, 0, 66].map((offset) => {
      const x = clamp(b.aimX + offset, 32, W - 32);
      return [b.x, b.y, (x - b.x) / travel, (lane - b.y) / travel - gravity * travel / 2, gravity, 8];
    });
  }
  if (pattern === "ring") {
    const start = b.age * .9;
    return Array.from({ length: 8 }, (_, i) => {
      const angle = start + i * TAU / 8;
      return [b.x, b.y, Math.cos(angle) * speed, Math.sin(angle) * speed, 0, 8];
    });
  }
  return [];
}
function castPattern(pattern) {
  const b = fight;
  const angle = Math.atan2(b.aimY - b.y, b.aimX - b.x);
  const speed = 174 + Math.min(roomIndex, 20) * 10;
  const special = specialShots(b, pattern, speed);
  if (special.length) {
    for (const shot of special) hostile(...shot);
  } else if (pattern === "floor") {
    const approachX = clamp(b.aimX - 36, 43, W - 43);
    for (const x of roomIndex > 9 ? [approachX, clamp(b.aimX + 58, 55, W - 36)] : [approachX]) {
      danger.push({ x, base: LAVA, width: 13 + Math.floor(roomIndex / 3), height: 118 + roomIndex * 4,
        warn: Math.max(.54, .84 - roomIndex * .018), age: 0 });
    }
  } else if (pattern === "rain") {
    const target = clamp(b.aimX, 116, W - 116);
    const count = roomIndex > 10 ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * 71;
      hostile(target + offset, 92 - Math.abs(offset) * .31, -offset * .12, 61 + roomIndex * 5, 312, 8);
    }
  } else {
    const angles = pattern === "single" ? [0] : pattern === "burst" ? [-.33, -.16, 0, .16, .33] :
      roomIndex < 6 ? [-.13, .13] : [-.25, 0, .25];
    for (const delta of angles) {
      const a = angle + delta;
      hostile(b.x, b.y, Math.cos(a) * speed, Math.sin(a) * speed, pattern === "burst" ? 57 : 0,
        pattern === "single" ? 10 : 7);
    }
  }
  burst(b.x, b.y, 9, true);
  note(133, 0, .2, .031, "triangle", 73);
}
function tickBoss(dt) {
  if (!fight) return;
  const b = fight;
  b.age += dt;
  b.glow = Math.max(0, b.glow - dt);
  if (!b.hp) { b.defeat += dt; return; }
  Object.assign(b, bossPosition(b.age, b));
  b.timer -= dt;
  if (b.timer > 0) return;
  if (b.state === "rest") {
    b.state = "charge";
    b.timer = Math.max(.45, .87 - roomIndex * .026);
    b.windup = b.timer;
    b.aimX = prince.x;
    b.aimY = prince.y - 22;
    note(196, 0, .26, .024, "triangle", 277.18);
  } else {
    castPattern(b.attacks[b.attackIndex % b.attacks.length]);
    b.attackIndex++;
    b.state = "rest";
    b.timer = Math.max(.67, 1.6 - roomIndex * .065);
  }
}
function hitBoss(shot) {
  const b = fight;
  if (!b?.hp) return false;
  const [width, height] = b.target;
  const dx = (shot.x - b.x) / (width + shot.size);
  const dy = (shot.y - b.y) / (height + shot.size);
  if (dx * dx + dy * dy > 1) return false;
  b.hp = Math.max(0, b.hp - shot.damage);
  b.glow = .11;
  for (let i = 0; i < 5; i++) particle(shot.x, shot.y, Math.random() * 115 - 57, -Math.random() * 95, .25, b.tint, 3);
  if (!b.hp) {
    hostileShots = [];
    danger = [];
    burst(b.x, b.y, 43, true);
    burst(b.x, b.y, 24);
    $("announcement").textContent = b.name + " derrotado. La puerta está abierta.";
    [146.8, 220, 293.66, 392].forEach((n, i) => note(n, i * .11, .38, .035));
  } else {
    note(133 + b.hp * 8, 0, .08, .028, "square", 104);
  }
  updateBossHud();
  return true;
}
function defeatActiveGuardian() {
  return !!fight?.hp && hitBoss({ x: fight.x, y: fight.y, size: 0, damage: fight.hp });
}
function shotHitsWall(shot) {
  return walls.some(({ x, y, width }) =>
    shot.y + shot.size >= y && shot.x + shot.size >= x && shot.x - shot.size <= x + width);
}

function updateCombat(dt) {
  for (const hazard of danger) hazard.age += dt;
  danger = danger.filter((hazard) => hazard.age < hazard.warn + .5);
  checkHazards();
  if (phase === "fall") return;

  fireCooldown = Math.max(0, fireCooldown - dt);
  if (down("fire") && fireCooldown === 0) attackGuardian();
  tickBoss(dt);
  if (heroAttack && fight?.hp && (fight.x - prince.x) * heroAttack.face > -4) {
    const move = combatMoves[heroAttack.id];
    const contact = strikePoint(prince, heroAttack, fight.x, fight.y);
    if (contact && !shotHitsWall({ ...contact, size: 1 })) {
      heroAttack.landed = hitBoss({ ...contact, size: 7, damage: move.damage });
    }
  }

  playerShots = playerShots.filter((shot) => {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.life -= dt;
    return shot.life > 0 && shot.x > -18 && shot.x < W + 18 && shot.y > -30 && shot.y < H &&
      !shotHitsWall(shot) && !hitBoss(shot);
  });
  hostileShots = hostileShots.filter((shot) => {
    shot.vy += shot.gravity * dt;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.life -= dt;
    if (shotHitsWall(shot)) return false;
    if (overlapsPlayer(shot.x, shot.y, shot.size, shot.size)) {
      damagePlayer();
      return false;
    }
    return shot.life > 0 && shot.x > -20 && shot.x < W + 20 && shot.y > -90 && shot.y < LAVA + 8;
  });
}

function ring(x, y, radius, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.stroke();
}
function drawJet(x, base, height, width, progress, active) {
  if (active) {
    const life = Math.sin(clamp(progress, 0, 1) * Math.PI);
    const reach = height * (.81 + .19 * life);
    const top = base - reach;
    wash(x, base - reach * .47, reach * .67, "#fa623134");
    poly([[x-width,base],[x-width+4,top+34],[x-4,top+12],[x+1,top],[x+8,top+23],
      [x+width-2,top+44],[x+width,base]], "#f66b46bf");
    poly([[x-width*.56,base],[x-4,top+35],[x+5,top+20],[x+width*.6,base]], "#ffb36ca8");
    rect(x - 3, top + 47, 6, reach - 45, "#ffdd92c9");
  } else {
    const alpha = .34 + .28 * progress;
    ctx.globalAlpha = alpha;
    for (let y = base - height + 5; y < base; y += 16) rect(x - 1, y, 2, 8, "#ffad72");
    ring(x, base - 1, 8 + progress * 8, "#ffad72");
    ctx.globalAlpha = 1;
  }
}
function drawHazards() {
  if (fight) {
    for (const hazard of danger) {
      const active = hazard.age >= hazard.warn;
      drawJet(hazard.x, hazard.base, hazard.height, hazard.width,
        active ? (hazard.age - hazard.warn) / .5 : hazard.age / hazard.warn, active);
    }
    return;
  }
  for (const [x, height, period, offset] of jetLayouts[roomIndex]) {
    const state = jetState(roomTime, period, offset);
    const t = (roomTime + offset) % period;
    if (state !== "quiet") drawJet(x, LAVA, height, 13, state === "flame" ? (t - .65) / .46 : t / .65, state === "flame");
    else if (phase === "play") {
      rect(x - 7, LAVA + 2, 14, 3, "#ff9f69");
      rect(x - 3, LAVA - Math.sin(time * 9) * 3, 6, 3, "#ffd390");
    }
  }
  for (const spec of orbLayouts[roomIndex]) {
    const { x, y } = orbPosition(spec);
    wash(x, y, 32, "#a8e5f455");
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 3);
    poly([[0,-13],[4,-5],[13,0],[4,5],[0,13],[-4,5],[-13,0],[-4,-5]], "#9adfef");
    poly([[0,-7],[6,0],[0,7],[-6,0]], "#e1ffff");
    ctx.restore();
  }
}
function drawTell(b) {
  if (b.state !== "charge" || !b.hp || phase !== "arena") return;
  const attack = b.attacks[b.attackIndex % b.attacks.length];
  const charge = 1 - b.timer / b.windup;
  ctx.save();
  ctx.globalAlpha = .21 + charge * .49;
  ctx.strokeStyle = b.tint;
  ctx.lineWidth = 2;
  const previews = specialShots(b, attack, 174 + Math.min(roomIndex, 20) * 10);
  if (previews.length) {
    ctx.setLineDash([6, 10]);
    for (const [x, y, vx, vy, gravity] of previews) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      const duration = attack === "cross" ? 1.5 : attack === "arc" ? 1.45 : .65;
      for (let i = 1; i <= 12; i++) {
        const offset = duration * i / 12;
        ctx.lineTo(x + vx * offset, y + vy * offset + gravity * offset ** 2 / 2);
      }
      ctx.stroke();
    }
  } else if (attack === "rain") {
    const count = roomIndex > 10 ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * 71;
      ring(clamp(b.aimX, 116, W - 116) + offset, 92 - Math.abs(offset) * .31, 12 + charge * 5, b.tint);
    }
  } else if (attack === "floor") {
    ring(clamp(b.aimX - 36, 43, W - 43), LAVA - 2, 13 + charge * 4, b.tint);
  } else {
    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.aimX, b.aimY);
    ctx.stroke();
  }
  ctx.restore();
}
function ellipse(x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function facet(x, y, rx, ry, color) {
  poly([[x - rx,y],[x,y - ry],[x + rx,y],[x,y + ry]], color);
}

function trace(points, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.stroke();
}

function mirror(drawSide) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    drawSide(side);
    ctx.restore();
  }
}

function metal(base, light, top = -39, bottom = 36) {
  const gradient = ctx.createLinearGradient(-18, top, 18, bottom);
  gradient.addColorStop(0, light);
  gradient.addColorStop(.31, base);
  gradient.addColorStop(.68, base);
  gradient.addColorStop(.88, "#241a30");
  gradient.addColorStop(1, base);
  return gradient;
}

function rivet(x, y, light) {
  ellipse(x, y, 2.8, 2.8, "#211827");
  ellipse(x - .5, y - .6, 1.15, 1.15, light);
}

function crystal(x, y, rx, ry, light) {
  wash(x, y, ry * 1.75, light + "45");
  facet(x, y, rx + 2, ry + 3, "#171326");
  const refraction = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  refraction.addColorStop(0, "#fff8df");
  refraction.addColorStop(.55, light);
  refraction.addColorStop(1, "#452842");
  facet(x, y, rx, ry, refraction);
  poly([[x - rx, y], [x, y - ry], [x + rx * .25, y - ry * .18], [x, y + ry]], light);
  trace([[x - rx * .7, y - ry * .08], [x, y - ry * .82], [x + rx * .48, y - ry * .42]], "#fff8df", 1.2);
}

function drawLantern(shell, light, t, charge) {
  const flare = Math.sin(t * 12) * 3 + charge * 8;
  ring(0, -39, 10, "#251724", 7);
  ring(0, -39, 10, shell, 4);
  poly([[-33,-20],[-23,-28],[-12,-35],[12,-35],[23,-28],[33,-20],[24,-13],[-24,-13]], "#211724");
  poly([[-29,-21],[-12,-31],[12,-31],[29,-21],[16,-18],[-16,-18]], shell);
  trace([[-27,-22],[-12,-31],[10,-31]], light, 1.4);
  poly([[-25,-20],[25,-20],[23,14],[16,29],[-16,29],[-23,14]], "#231726");
  poly([[-19,-17],[19,-17],[18,14],[12,24],[-12,24],[-18,14]], metal("#8e3841", "#431c30", -17, 28));
  wash(0, 7, 24 + charge * 6, light + "a0");
  poly([[-14,21],[-17,8],[-13,-4],[-6,6],[1,-16-flare],[6,-8],[9,3],[13,-3],[17,13],[12,23]], "#ef6349");
  poly([[-10,22],[-11,10],[-5,14],[1,-11-flare],[7,9],[12,5],[12,18],[7,24]], light);
  poly([[-5,23],[-5,15],[2,4],[7,18],[4,24]], "#fff7cd");
  mirror(() => {
    trace([[23,-17],[20,12],[13,27]], "#291b2a", 6);
    trace([[23,-17],[20,12],[13,27]], shell, 3.5);
    poly([[4,-6],[15,-10],[12,-3],[6,-2]], "#3f1d2c");
    trace([[6,-4],[13,-8]], "#fff8d8", 1.6);
    rivet(23, -18, light);
    rivet(16, 23, light);
  });
  poly([[-25,23],[25,23],[20,32],[10,36],[-10,36],[-20,32]], "#251826");
  poly([[-21,25],[21,25],[16,31],[-16,31]], shell);
  trace([[-14,25],[14,25]], light, 1.4);
  crystal(0, 39 + Math.sin(t * 6) * 3, 5, 7, light);
}

function drawBeetle(shell, light, t, charge) {
  mirror((side) => {
    for (let i = 0; i < 3; i++) {
      const x = 13 + i * 7;
      const y = -17 + i * 15;
      const step = Math.sin(t * 9 + i + side) * 7;
      const leg = [[x,y],[36 + i * 2,y + step],[52 - i * 2,y + step + 14]];
      trace(leg, "#21192d", 11);
      trace(leg, shell, 6);
      rivet(36 + i * 2, y + step, light);
    }
    const antenna = [[9,-22],[19 + charge * 6,-36],[15,-44],[8,-49]];
    trace(antenna, "#21192d", 7);
    trace(antenna, shell, 4);
    facet(8, -49, 3, 4, light);
  });
  ellipse(0, 3, 36, 30, "#21192d");
  ellipse(0, 2, 31, 26, shell);
  mirror(() => {
    poly([[3,-18],[17,-20],[27,-8],[28,11],[11,25],[3,19]], metal("#a26755", light, -30, 26));
    trace([[5,-16],[16,-17],[23,-11],[25,-3]], "#ffdf9c", 1.35);
    trace([[6,0],[16,-3],[27,0]], "#50313b", 1.7);
    trace([[5,10],[16,7],[27,9]], "#50313b", 1.7);
    rivet(20, 13, light);
  });
  trace([[0,-20],[0,26]], "#3c2a39", 4);
  ellipse(0, -18, 22, 12, "#483043");
  mirror(() => {
    poly([[3,-20],[17,-24],[13,-17],[5,-16]], light);
    poly([[9,-14],[17,-12],[21,-4],[15,-7]], "#e8ba86");
  });
  crystal(0, 8, 6, 13, light);
}

function drawGargoyle(shell, light, t, charge) {
  const beat = Math.sin(t * 5) * 12;
  mirror(() => {
    poly([[15,-8],[42,-35-beat],[68,-31-beat],[52,-12],[55,12],[40,5],[30,24],[13,12]], "#222337");
    poly([[20,-8],[43,-29-beat],[61,-28-beat],[48,-12],[51,6],[38,-2],[30,17]], shell);
    poly([[23,-8],[44,-27-beat],[55,-26-beat],[38,-9],[31,11]], "#454258");
    trace([[61,-29-beat],[43,-31-beat],[21,-9]], "#c7adc7", 1.4);
    trace([[53,-26-beat],[39,-11],[37,1],[31,12]], "#29273c", 2.4);
    poly([[8,-22],[10,-47],[23,-29],[23,-16]], "#29273c");
    poly([[11,-29],[12,-43],[19,-29]], shell);
    trace([[12,-41],[13,-32],[17,-28]], light, 1.2);
  });
  poly([[-23,-24],[23,-24],[33,5],[17,33],[-14,37],[-29,13]], "#27283c");
  poly([[-19,-18],[20,-18],[26,2],[15,27],[-13,30],[-23,11]], shell);
  mirror(() => {
    poly([[2,4],[8,-7],[23,-13],[18,3],[9,6]], "#231d2e");
    poly([[6,2],[11,-3],[20,-9],[17,-1]], light);
    trace([[20,-15],[14,-17],[10,-12],[3,-13]], "#3f3449", 1.4);
    poly([[17,9],[23,7],[18,19],[15,23]], "#b28a99");
  });
  facet(0, 3, 4, 8, "#928096");
  poly([[-19,10],[-7,7],[18,9],[12,21 + charge * 3],[-10,23]], "#292137");
  poly([[-15,10],[-8,10],[-11,18],[0,16],[3,10],[11,11],[7,18 + charge * 6]], "#e1d8d0");
  trace([[-9,26],[4,25],[13,21]], "#bb9aad", 1.5);
}

function drawJellyfish(shell, light, t, charge) {
  for (let i = -2; i <= 2; i++) {
    const x = i * 12;
    const drift = Math.sin(t * 5 + i) * 12;
    const tail = [[x,9],[x + drift * .4,22],[x + drift,37],[x - drift * .55,52 - Math.abs(i) * 5]];
    trace(tail, "#203341", 8);
    trace(tail, i % 2 ? "#72c2b8" : light, 3);
    ellipse(...tail[3], 2.2, 3.2, light);
  }
  poly([[-44,8],[-48,-4],[-37,-24],[-21,-35],[4,-39],[28,-32],[45,-16],[49,3],[36,16],[-32,16]], "#223044");
  poly([[-43,2],[-34,-20],[-18,-31],[4,-35],[27,-28],[41,-15],[43,1],[33,10],[-30,10]], shell);
  trace([[-32,-11],[-16,-27],[4,-33],[23,-27]], "#c7ffeb", 2.2);
  trace([[-34,5],[-21,11],[4,12],[29,7],[39,2]], "#77d5c3", 2);
  wash(0, -10, 28, light + "52");
  mirror(() => {
    trace([[15,-24],[26,-14],[31,2]], "#a6f6eb", 1.25);
    ellipse(11, -5, 3.7, 4.5 + charge * 2, "#e3fff1");
    for (let i = 0; i < 3; i++) ellipse(22 + i * 4, -7 + i * i, 1.25, 1.6, light);
  });
  crystal(0, -13, 5, 7, light);
}

function drawBoar(shell, light, t, charge) {
  const flare = Math.sin(t * 8) * 3;
  for (let i = 0; i < 4; i++) {
    const x = 20 + i * 10;
    const y = -24 - Math.sin(i * 1.2 + t * 7) * 3;
    poly([[x - 6, y + 11], [x + 5, y - 16 + i * 4], [x + 10, y + 10]], "#4d2a3d");
    trace([[x + 2, y - 6 + i * 2], [x + 7, y + 6]], light, 1.7);
  }
  poly([[-24,-21],[-7,-40],[17,-34],[32,-46],[38,-20],[58,-8],[49,25],[28,35],[-16,28],[-55,13],[-54,-8]], "#261b2c");
  poly([[-20,-15],[-5,-34],[17,-27],[32,-39],[32,-15],[51,-5],[43,18],[25,29],[-13,22],[-48,11],[-48,-7]], shell);
  poly([[-49,9],[-47,-6],[-29,-11],[-24,9],[-33,18]], metal("#a46a67", "#f0ac89", -13, 17));
  rect(-45, -3, 5, 7, "#302035");
  rect(-34, -4, 5, 7, "#302035");
  poly([[-22,16],[-38,24],[-46,36],[-25,30],[-11,18]], "#ffd6ae");
  poly([[0,17],[-17,26],[-24,34 + charge * 4],[-4,28],[11,18]], "#ffdfb8");
  trace([[-44,34],[-36,25],[-23,20]], "#fff4d6", 1.4);
  trace([[-33,12],[-20,15],[9,16],[22,9]], "#3f2534", 2);
  poly([[-19,-10],[-1,-15],[-4,-7],[-18,-3]], "#24192d");
  rect(-14, -8, 10, 4, light);
  poly([[16,-17],[29,-28],[35,-20],[47,-31-flare],[49,-12],[40,0],[24,-1]], "#523041");
  trace([[49,-25-flare],[39,-15],[34,-16],[27,-7],[20,-8]], light, 1.7);
  trace([[31,9],[24,18],[17,20]], "#cb887b", 1.3);
}

function drawDiver(shell, light, t, charge) {
  const pump = Math.sin(t * 6) * 3;
  trace([[22,-11],[46,-7],[52,17+pump],[35,37],[19,31]], "#223446", 12);
  trace([[22,-11],[46,-7],[52,17+pump],[35,37],[19,31]], shell, 5);
  rect(32, -29, 11, 40, "#273849");
  rect(37, -25, 4, 28, light);
  ellipse(0, 0, 39, 40, "#1b2436");
  ellipse(0, -2, 35, 35, shell);
  ellipse(-4, -6, 26, 23, metal("#b5936e", "#ffe4aa", -34, 20));
  ellipse(-4, -6, 21, 18, "#233c52");
  ellipse(-4, -7, 17, 14, metal("#426f82", "#c5eafb", -26, 8));
  for (let i = 0; i < 8; i++) {
    const angle = i * TAU / 8;
    rivet(-4 + Math.cos(angle) * 23, -6 + Math.sin(angle) * 20, "#ffdeb1");
  }
  trace([[-17,-10],[-10,-17],[0,-19],[8,-15]], "#caffff", 1.5);
  trace([[-20,-7],[13,-7]], "#244655", 2.2);
  trace([[-5,-21],[-5,7]], "#244655", 2.2);
  rect(-28, 26, 56, 9, "#a38772");
  rect(-16, 28, 32, 3, light);
  mirror(() => rivet(23, 30, light));
  wash(-3, -3, 13 + charge * 5, light + "6d");
  ellipse(-4, -3, 4 + charge * 3, 2.6, light);
}

function drawWeaver(shell, light, t, charge) {
  mirror((side) => {
    for (let i = 0; i < 4; i++) {
      const stride = Math.sin(t * 7 + i * 1.2 + side) * 8;
      const leg = [[16,-9+i*7],[36+i*5,-39+i*14+stride],[58+i*3,-21+i*16+stride],[53+i*4,-8+i*16]];
      trace(leg, "#20182e", 10);
      trace(leg, shell, 4);
      facet(36+i*5, -39+i*14+stride, 4, 5, light);
      poly([[51+i*4,-11+i*16],[58+i*4,-5+i*16],[50+i*4,-2+i*16]], "#e8bbef");
    }
  });
  ellipse(0, -11, 29, 30, "#281b33");
  ellipse(0, -12, 24, 26, shell);
  mirror(() => {
    trace([[4,-33],[16,-27],[20,-15],[16,-2],[11,4]], "#b777aa", 1.4);
    trace([[16,-27],[20,-28],[20,-22]], light, 1.2);
  });
  crystal(0, -14, 11, 17 + charge * 3, light);
  ellipse(0, 21, 19, 16, "#332139");
  mirror(() => {
    ellipse(6, 16, 3.8, 2.8, light);
    ellipse(13, 19, 2, 1.5, "#ffdfef");
    poly([[4,24],[13,24],[10,32],[6,38],[8,30]], "#ffdfef");
  });
}

function drawHourglass(shell, light, t, charge) {
  ctx.save();
  ctx.rotate(Math.sin(t * 2.3) * .21);
  poly([[-31,-43],[31,-43],[23,-14],[8,0],[24,16],[31,43],[-31,43],[-24,16],[-8,0],[-23,-14]], "#1a2438");
  poly([[-26,-37],[26,-37],[19,-17],[4,0],[19,18],[25,37],[-25,37],[-18,17],[-4,0],[-18,-17]], shell);
  poly([[-21,-32],[21,-32],[15,-20],[0,-4],[-13,-18]], "#396577");
  poly([[-19,33],[-11,24],[0,18 - charge * 10],[11,24],[19,33]], metal("#73b5ab", light, 16, 35));
  wash(0, 3, 20 + charge * 8, light + "51");
  mirror(() => {
    trace([[20,-31],[14,-18],[4,-4]], "#baf4e5", 1.5);
    trace([[5,5],[16,21],[19,31]], "#83ccc9", 1.1);
    trace([[30,-39],[35,-24],[35,24],[30,39]], "#2b2237", 4);
    trace([[30,-37],[34,-24],[34,23],[30,36]], shell, 2);
  });
  for (let i = 0; i < 6; i++) {
    const y = -13 + (i * 8 + t * 33) % 39;
    rect(Math.sin(t * 7 + i) * 2, y, 2, 3, "#ffefc8");
  }
  for (const y of [-44, 37]) {
    rect(-36, y, 72, 8, "#2d3648");
    rect(-32, y + 1, 64, 5, shell);
    trace([[-29,y+2],[29,y+2]], light, 1);
    mirror(() => rivet(25, y + 4, light));
  }
  ctx.restore();
  mirror((side) => crystal(43, Math.sin(t * 3 + side) * 21, 7, 12, light));
}

function drawEel(shell, light, t, charge) {
  const points = [[6,3]];
  for (let i = 1; i <= 9; i++) points.push([i * 10, Math.sin(i * .72 - t * 5) * (8 + i * 1.7)]);
  trace(points, "#192934", 17);
  trace(points, shell, 11);
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    poly([[x-5,y-4],[x-2,y-19+i*.55],[x+6,y-5]], "#365061");
    trace([[x-2,y-17+i*.55],[x+3,y-6]], light, 1.35);
    trace([[x-2,y-1],[x-1,y+4]], "#aef1b4", 1.3);
  }
  poly([[-43,0],[-32,-20],[-6,-29],[20,-15],[25,7],[10,26],[-23,21],[-41,12]], "#1b2836");
  poly([[-37,0],[-28,-16],[-4,-24],[15,-12],[19,4],[7,20],[-20,16],[-37,10]], shell);
  poly([[-37,5],[-23,3],[-9,9],[-19,14 + charge * 4],[-35,12]], "#162634");
  poly([[-33,-7],[-24,-14],[-11,-10],[-12,-2],[-25,-1]], "#172634");
  ellipse(-22, -7, 5.7, 3.5, light);
  ellipse(-24, -7, 1.9, 2.5, "#edffe2");
  poly([[-33,5],[-27,5],[-30,10],[-22,9],[-18,6],[-14,8],[-19,13]], "#d5ead9");
  poly([[6,-13],[24,-23],[17,-6],[29,9],[12,10]], "#4d8c85");
  trace([[21,-19],[13,-10],[14,2],[24,7]], "#b0dc9f", 1.4);
}

function drawSmith(shell, light, t, charge) {
  ctx.save();
  ctx.translate(-32, 4);
  ctx.rotate(.29 - charge * 1.6 + Math.sin(t * 4) * .11);
  rect(-6, -38, 11, 61, "#3b2939");
  rect(-4, -31, 5, 44, "#b17b52");
  poly([[-25,-39],[-16,-54],[18,-54],[24,-39],[13,-29],[-19,-29]], "#272135");
  poly([[-21,-42],[-14,-51],[16,-51],[20,-40],[12,-33],[-16,-34]], shell);
  trace([[-17,-43],[-12,-48],[14,-48]], light, 1.8);
  trace([[0,-46],[-4,-39],[3,-39],[5,-34]], "#3e2634", 1.6);
  ctx.restore();
  poly([[-37,-2],[-20,-26],[22,-25],[41,5],[32,35],[-19,38],[-33,19]], "#231b2d");
  poly([[-28,-1],[-16,-21],[19,-20],[31,3],[25,29],[-14,32],[-23,15]], shell);
  poly([[-13,-19],[16,-19],[21,20],[2,34],[-16,24]], "#4d3241");
  poly([[-21,-38],[-12,-45],[11,-45],[21,-38],[17,-16],[0,-12],[-17,-17]], "#241d31");
  poly([[-17,-36],[-11,-42],[10,-42],[17,-36],[13,-20],[0,-16],[-13,-20]], metal("#866061", "#efae7c", -42, -15));
  poly([[-16,-30],[-5,-28],[0,-25],[5,-28],[16,-30],[12,-24],[0,-20],[-12,-24]], "#342436");
  trace([[-11,-27],[-4,-25],[0,-23],[5,-25],[11,-27]], light, 2);
  mirror(() => {
    trace([[18,-15],[27,-5],[22,4],[16,5]], "#cd8e72", 1.5);
    rivet(24, -4, light);
    trace([[14,10],[17,20],[8,27]], "#976170", 1.5);
  });
  crystal(1, 14, 9, 12, light);
}

function drawAstrolabe(shell, light, t, charge) {
  ellipse(0, 0, 36, 36, "#272145");
  ellipse(0, 0, 31, 31, metal("#413476", "#9283d6"));
  ring(0, 0, 36, shell, 5);
  ring(0, 0, 30, "#aaa2e1", 1);
  for (let i = 0; i < 12; i++) {
    const angle = i * TAU / 12;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    trace([[x * 26, y * 26], [x * 30, y * 30]], i % 3 ? "#9887d4" : light, i % 3 ? 1 : 2);
  }
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate(t * .87 + i * Math.PI / 3);
    ctx.strokeStyle = "#231c39";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 55, 18 + i * 6, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = i % 2 ? light : "#9c90d5";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    facet(55, 0, 7, 5, light);
    ctx.restore();
  }
  const size = 18 + charge * 8;
  poly([[0,-size-8],[6,-6],[size,-1],[6,6],[0,size+7],[-6,6],[-size,0],[-6,-6]], "#9f89ed");
  crystal(0, 0, 9, 14, light);
}

function drawManticore(shell, light, t, charge) {
  const tip = -52 - charge * 11 + Math.sin(t * 5) * 4;
  const tail = [[24,8],[45,5],[60,-12],[58,-36],[44,tip],[23,tip+2]];
  trace(tail, "#251c32", 17);
  trace(tail, shell, 10);
  for (const [x, y] of tail.slice(1, -1)) trace([[x-4,y-4],[x+3,y+3]], "#df8d6a", 1.6);
  poly([[26,tip-6],[16,tip-5],[3,tip+6],[15,tip+4],[22,tip+10],[32,tip+3]], "#622e44");
  trace([[26,tip-4],[17,tip-2],[7,tip+4]], light, 2);
  for (let i = 0; i < 3; i++) trace([[14+i*4,15],[26+i*9,26],[20+i*10,38]], shell, 7);
  poly([[-38,-12],[-16,-25],[18,-26],[41,-9],[37,19],[17,30],[-23,23],[-43,12]], "#281c2d");
  poly([[-33,-8],[-13,-21],[16,-22],[35,-7],[31,14],[14,25],[-20,19],[-37,8]], shell);
  poly([[-31,-8],[-15,-14],[-9,-7],[-2,-11],[2,1],[-11,4],[-28,2]], "#36202d");
  poly([[-27,-7],[-16,-9],[-14,-4],[-24,-2]], light);
  poly([[-9,-6],[-3,-7],[-2,-2],[-7,-1]], light);
  trace([[-32,8],[-23,13],[-12,10]], "#38202f", 2);
  poly([[-28,10],[-51,6],[-67,-12],[-50,-18],[-48,-7],[-61,-6],[-47,1],[-36,-2]], metal("#b06558", "#f7b685"));
  poly([[-26,17],[-44,15],[-53,26],[-46,40],[-37,33],[-45,27],[-34,25]], metal("#a85d51", "#f5a985"));
  trace([[-63,-11],[-52,-15],[-50,-9]], "#ffd0a5", 1.6);
  trace([[-50,24],[-46,34],[-41,33]], "#ffd0a5", 1.6);
  crystal(15, 2, 8, 12, light);
}

function drawOracle(shell, light, t, charge) {
  const drift = Math.sin(t * 3.8) * 9;
  poly([[-40,30],[-30,-2],[-25,-25],[-14,-43],[3,-52],[23,-29],[33,3],[41,32],[25+drift,51],[12+drift,42],[2+drift,57],[-13+drift,45],[-34,49]], "#241b36");
  poly([[-33,26],[-25,-2],[-22,-22],[-9,-43],[3,-46],[20,-26],[29,5],[34,28],[23+drift,45],[10+drift,36],[1+drift,49],[-12+drift,38],[-29,43]], shell);
  trace([[-30,29],[-22,0],[-20,-21],[-8,-41],[2,-46],[18,-25],[24,-9]], "#ca9bde", 1.7);
  poly([[-18,-16],[-11,-30],[3,-37],[16,-23],[18,-4],[6,10],[-8,9],[-17,-1]], "#241d36");
  wash(0, -9, 17, light + "5c");
  mirror(() => {
    poly([[4,-9],[10,-13],[15,-10],[10,-5],[4,-6]], light);
    trace([[17,9],[23,21],[25,32]], "#9880b9", 1.3);
    trace([[11,26],[15,31],[17,28]], "#c294dd", 1.1);
  });
  crystal(0, 18, 9, 15 + charge * 4, light);
  for (const side of [-1, 1]) {
    const x = 48 * side;
    crystal(x, 4 + Math.sin(t * 4 + side) * 16, 4, 9, light);
  }
}

function drawColossus(shell, light, t, charge) {
  mirror(() => {
    poly([[29,-25],[48,-34],[62,-21],[65,11],[54,27],[33,24]], "#271d2e");
    poly([[33,-22],[47,-29],[58,-18],[59,9],[50,20],[35,19]], shell);
    trace([[36,-19],[47,-27],[56,-19]], "#e1a18c", 1.5);
    trace([[56,-9],[50,-1],[54,4],[46,12]], "#382033", 2);
    rivet(49, 17, light);
    rect(42, -42, 12, 17, "#754e55");
    rect(39, -45, 18, 5, "#ac6360");
    for (let i = 0; i < 3; i++) rect(45 + Math.sin(t * 4 + i) * 6, -48 - (i * 9 + t * 24) % 23, 3, 3, light);
  });
  poly([[-39,-30],[37,-31],[48,-13],[47,20],[32,42],[-31,42],[-47,21],[-48,-11]], "#271d31");
  poly([[-33,-25],[31,-25],[41,-10],[40,18],[27,36],[-27,36],[-40,18],[-40,-8]], shell);
  poly([[-28,-30],[-17,-39],[16,-39],[29,-30],[23,-17],[11,-12],[-11,-12],[-23,-17]], "#3b2638");
  trace([[-22,-31],[-16,-36],[16,-36],[24,-30]], "#c28173", 1.6);
  mirror(() => {
    poly([[5,-25],[20,-30],[23,-25],[16,-21],[6,-21]], light);
    trace([[29,-18],[35,-13],[32,-6],[37,0]], "#e77764", 1.6);
    rivet(32, 13, light);
  });
  poly([[-27,-3],[-17,-12],[17,-12],[27,-3],[24,24],[14,33],[-14,33],[-24,24]], "#352037");
  ellipse(0, 10, 21 + charge * 3, 16, "#96384b");
  wash(0, 12, 25 + charge * 8, light + "60");
  poly([[-18,20],[-10,6],[-5,11],[1,-6],[8,4],[13,1],[18,19],[11,27],[-13,27]], light);
  for (const x of [-12, 0, 12]) {
    rect(x - 2, -5, 4, 34, "#58364a");
    trace([[x+1,-4],[x+1,26]], "#c17268", 1);
  }
}

function drawSun(shell, light, t, charge) {
  ctx.save();
  ctx.rotate(t * .37);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(TAU / 12);
    const ray = 64 + Math.sin(t * 5 + i) * 5 + charge * 8;
    poly([[-11,-33],[0,-ray],[11,-33],[0,-27]], "#6e3447");
    poly([[-8,-35],[0,-ray],[6,-36],[0,-31]], i % 2 ? light : "#da765a");
    trace([[0,-ray + 3],[-1,-39]], "#fff0a9", 1.4);
  }
  ctx.restore();
  ellipse(0, 0, 47, 45, "#211b37");
  ring(0, 0, 44, light, 2.5);
  ring(0, 0, 39, "#b9878b", 1);
  ellipse(0, 1, 35, 36, shell);
  poly([[-27,-15],[-15,-8],[-9,-1],[-22,-2],[-30,-9]], "#1b1831");
  poly([[9,-1],[15,-8],[27,-15],[30,-9],[22,-2]], "#1b1831");
  mirror(() => {
    poly([[12,-4],[17,-8],[27,-13],[23,-6],[16,-3]], light);
    trace([[30,1],[28,15],[22,23],[16,26]], "#ffb675", 1.7);
    rivet(27, 19, light);
  });
  poly([[-27,-27],[-34,-49],[-16,-41],[0,-55],[16,-41],[34,-49],[27,-27]], "#492d49");
  poly([[-24,-30],[-29,-42],[-15,-36],[0,-49],[15,-36],[29,-42],[24,-30]], light);
  facet(0, -36, 4, 7, "#fff3c6");
  crystal(0, 15, 13, 17 + charge * 4, light);
}

function drawGuardianFeet(b, light, age) {
  const width = b.target[0] * .53;
  const stride = motion.matches ? 0 : Math.sin(age * (5 + b.movement[3] * 2)) * 8;
  for (const side of [-1, 1]) {
    const x = side * width;
    const foot = x + side * stride;
    const lift = Math.max(0, side * stride) * .55;
    const y = b.feet - lift - 2;
    const leg = [[x * .9, b.feet - 24], [foot - side * 4, y - 10], [foot, y]];
    trace(leg, "#241925", 10);
    trace(leg, b.shell, 5);
    poly([[foot - 6, y + 1], [foot - 4, y - 3], [foot + 4, y - 3], [foot + 6, y + 1]], light);
  }
}

function drawGuardian() {
  const b = fight;
  if (!b || (!b.hp && b.defeat >= 1)) return;
  const appearing = phase === "arena-intro" ? ease((sceneTime - .1) / .54) : 1;
  const fading = b.hp ? 1 : 1 - ease(b.defeat / .9);
  const charge = b.hp && b.state === "charge" ? 1 - b.timer / b.windup : 0;
  drawTell(b);

  ctx.save();
  ctx.globalAlpha = appearing * fading;
  const aura = b.target[0] + 36;
  wash(b.x, 433, aura, b.tint + "23");
  ellipse(b.x, 430, b.target[0] * 1.25, 5, "#120c1d86");
  ctx.translate(b.x, b.y + b.feet - (b.feet ? 0 : (1 - appearing) * 22));
  const scale = (.72 + appearing * .28) * (1 + (1 - fading) * .16);
  ctx.scale(scale, scale);
  ctx.translate(0, -b.feet);
  wash(0, -8, aura + charge * 23, b.tint + "50");
  if (charge > .08) {
    ring(0, 0, Math.max(...b.target) + 7 + charge * 16, b.tint + "70", 1.6);
    ring(0, 0, Math.max(...b.target) + 17 + charge * 21, b.tint + "33", 1);
  }
  const moving = motion.matches ? 0 : b.age;
  const light = b.glow ? "#fff3d4" : b.tint;
  const shell = metal(b.glow && !motion.matches ? "#d5ab9e" : b.shell, light);
  if (b.feet) drawGuardianFeet(b, light, moving);
  b.draw(shell, light, moving, charge);
  for (let i = 0; i < 6; i++) {
    const angle = i * 2.39 - moving * .92;
    const radius = b.target[0] + 8 + (i * 11 + moving * 9) % 25;
    rect(Math.cos(angle) * radius, Math.sin(angle) * radius * .85, 2 + i % 2, 2, b.tint + "aa");
  }
  ctx.restore();
}

function drawShots() {
  for (const shot of playerShots) {
    ctx.strokeStyle = shot.tint + "af";
    ctx.lineWidth = shot.size;
    ctx.beginPath();
    ctx.moveTo(shot.x - shot.vx * .028, shot.y - shot.vy * .028);
    ctx.lineTo(shot.x, shot.y);
    ctx.stroke();
    rect(shot.x - shot.size, shot.y - shot.size / 2, shot.size * 2, shot.size, "#fff7d6");
  }
  for (const shot of hostileShots) {
    wash(shot.x, shot.y, shot.size * 3, shot.tint + "52");
    poly([[shot.x,shot.y-shot.size],[shot.x+shot.size,shot.y],[shot.x,shot.y+shot.size],[shot.x-shot.size,shot.y]], shot.tint);
    rect(shot.x - 3, shot.y - 3, 6, 6, "#fff0b0");
  }
}
function drawHero() {
  const { x, y, ground, vx, vy, stride, face } = prince;
  const moving = Math.abs(vx) > 25;
  const mode = ground ? (moving ? "walk" : "rest") : "air";
  ctx.save();
  if (hurtTime > .02) ctx.globalAlpha = motion.matches ? .7 : .51 + .49 * Math.abs(Math.sin(hurtTime * 28));
  if (!motion.matches && jumpGlow > 0 && !ground) {
    ctx.save();
    ctx.globalAlpha *= jumpGlow;
    sprite(x - vx * .037, y - vy * .017, face, "air", stride);
    ctx.restore();
  }
  ctx.translate(x, y);
  const squash = motion.matches ? 0 : landSquash * 1.1 - jumpGlow * .17;
  ctx.scale(1 + squash * .65, 1 - squash);
  const attackFace = heroAttack?.face ?? face;
  sprite(0, 0, attackFace, mode, stride, false, 0, false, saved.skin, heroAttack);
  if (phase !== "menu" && saved.skin === "prince") {
    ctx.save();
    ctx.translate(5 * face, -22);
    ctx.scale(face, 1);
    const kick = recoil * 29;
    rect(-2-kick, 0, 6, 6, "#442a36");
    rect(-1-kick, -3, 16, 5, "#201b2b");
    rect(1-kick, -3, 12, 3, combatMoves.ember.tint);
    rect(12-kick, -2, 4, 3, "#fff2bb");
    if (recoil > .067) {
      wash(17, -1, 18, combatMoves.ember.tint + "ab");
      poly([[14,-1],[21,-6],[26,-1],[21,4]], "#fff4bb");
    }
    ctx.restore();
  }
  drawWeaponTrail(ctx, 0, 0, attackFace, heroAttack);
  ctx.restore();
}
