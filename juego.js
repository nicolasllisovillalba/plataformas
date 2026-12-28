"use strict";

const W = 960;
const H = 520;
const LAVA = 478;
const STEP = 1 / 120;
const GRAVITY = 1770;
const JUMP = 715;
const AIR_JUMP = 630;
const SPEED = 346;
const SIDE_WALL = 14;
const PLAYER_RADIUS = 7;
const $ = (id) => document.getElementById(id);
const game = $("game");
const canvas = $("canvas");
const touchButtons = game.querySelectorAll("[data-input]");
const ctx = canvas.getContext("2d");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pad = (n) => String(n).padStart(2, "0");
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const approach = (current, target, amount) => current < target ? Math.min(target, current + amount) : Math.max(target, current - amount);

function stone(x, y, width) { return { x, y, width }; }
function ferry(x, y, width, dx, dy, period, phase = 0) {
  return { x, y, width, dx, dy, period, phase };
}
function fragile(x, y, width, delay = .5) { return { x, y, width, delay }; }

const rooms = [
  ["La celda", "Vuelve a pulsar salto en el aire para dar un segundo impulso.", [
    stone(24, 437, 152), stone(223, 410, 133), stone(409, 385, 134), stone(599, 401, 122), stone(786, 371, 150)
  ]],
  ["La galería", "Mantén pulsado el salto para subir más alto.", [
    stone(25, 435, 133), stone(210, 365, 116), stone(384, 314, 115), stone(563, 347, 106), stone(750, 294, 185)
  ]],
  ["El puente roto", "Corre hasta el borde antes de los saltos largos.", [
    stone(26, 431, 126), stone(293, 413, 94), stone(498, 352, 93), stone(708, 395, 80), stone(866, 355, 76)
  ]],
  ["El contrapeso", "Espera a que la plataforma móvil se acerque.", [
    stone(24, 433, 129), ferry(255, 379, 95, 45, 0, 3.6), stone(448, 350, 103), stone(644, 382, 109), stone(831, 324, 112)
  ]],
  ["La ceniza", "Las plataformas agrietadas se rompen si te quedas encima.", [
    stone(24, 434, 123), fragile(246, 385, 89, .76), stone(445, 332, 88), fragile(640, 390, 83, .7), stone(841, 342, 101)
  ]],
  ["El pozo", "Sube cuando el ascensor esté a tu alcance.", [
    stone(24, 431, 106), stone(211, 367, 78), ferry(391, 322, 78, 0, 64, 3.85, .6), stone(570, 232, 78),
    stone(741, 173, 81), stone(860, 116, 82)
  ]],
  ["La escalera de humo", "Encadena saltos cada vez más altos.", [
    stone(24, 437, 105), stone(192, 395, 72), stone(351, 294, 65), fragile(493, 221, 65, .66),
    stone(638, 138, 73), stone(830, 115, 111)
  ]],
  ["Las losas errantes", "Fíjate en el punto donde van a estar cuando aterrices.", [
    stone(22, 433, 98), ferry(233, 383, 70, 61, 0, 3.3, -1), stone(443, 346, 71),
    ferry(634, 280, 62, 52, 27, 3.1, 1), stone(848, 253, 92)
  ]],
  ["La gran caída", "Frena en el aire al bajar a las piedras pequeñas.", [
    stone(23, 257, 104), stone(262, 328, 67), fragile(449, 414, 68, .55),
    stone(605, 319, 57), stone(751, 248, 47), stone(862, 161, 77)
  ]],
  ["La forja", "Sal del borde y vuelve a saltar en cuanto aterrices.", [
    stone(23, 435, 95), fragile(242, 358, 66, .48), ferry(410, 302, 58, 36, 40, 3.45, 2),
    fragile(590, 252, 55, .5), stone(733, 178, 56), stone(861, 109, 78)
  ]],
  ["El péndulo", "Aprovecha el paso de una plataforma para alcanzar la siguiente.", [
    stone(22, 437, 87), ferry(210, 372, 58, 48, 15, 2.9, .25), stone(389, 295, 50),
    ferry(529, 252, 55, 47, 39, 3.15, -1.3), fragile(701, 178, 49, .47), stone(861, 124, 78)
  ]],
  ["Piedras al rojo", "Las losas ceden rápido. Aterriza cerca del borde de salida.", [
    stone(22, 435, 80), fragile(224, 355, 53, .38), fragile(379, 279, 44, .38),
    stone(510, 173, 42), fragile(679, 125, 47, .37), stone(859, 113, 80)
  ]],
  ["La cámara torcida", "Mide los saltos largos y las bajadas sin perder el ritmo.", [
    stone(23, 283, 79), ferry(280, 388, 45, 36, 28, 2.95), fragile(433, 274, 44, .41),
    ferry(562, 192, 47, 25, 35, 2.8, .4), stone(713, 120, 43), stone(863, 101, 77)
  ]],
  ["El filo de la caldera", "Las dos plataformas móviles tienen ritmos distintos.", [
    stone(22, 438, 73), ferry(222, 357, 44, 50, 27, 2.6, .5), fragile(397, 293, 39, .35),
    ferry(549, 220, 43, 41, 37, 2.85, 2), fragile(710, 150, 42, .34), stone(861, 106, 78)
  ]],
  ["La puerta del santuario", "Cruza el santuario para alcanzar la segunda mitad de la fortaleza.", [
    stone(22, 437, 70), fragile(218, 349, 39, .34), ferry(366, 253, 40, 28, 30, 2.4, 1.2),
    fragile(517, 187, 38, .34), ferry(669, 121, 41, 26, 34, 2.62, -1.2),
    fragile(802, 158, 38, .32), stone(876, 99, 64)
  ]],
  ["El patio helado", "Las paredes de piedra son un buen punto de apoyo.", [
    stone(24, 431, 104), stone(210, 390, 82), ferry(389, 328, 72, 35, 18, 3.4), stone(566, 278, 70), stone(737, 327, 71), stone(861, 290, 79)
  ]],
  ["La gruta de hielo", "Salta entre las plataformas antes de que se alejen.", [
    stone(24, 430, 91), ferry(226, 352, 58, 37, 22, 3.2, .4), stone(399, 280, 68), ferry(555, 352, 60, 33, 38, 2.9), stone(713, 224, 68), stone(862, 186, 78)
  ]],
  ["El bosque nevado", "Las ramas de piedra son estrechas: controla el segundo salto.", [
    stone(23, 392, 84), fragile(211, 320, 52, .45), stone(389, 247, 58), stone(538, 320, 62), fragile(682, 230, 52, .42), stone(860, 183, 80)
  ]],
  ["La torre de cristal", "Sube por el centro de la torre y evita las chispas.", [
    stone(23, 438, 83), stone(205, 351, 61), ferry(354, 255, 53, 26, 24, 3.2), stone(508, 164, 54), fragile(675, 240, 56, .42), stone(861, 158, 79)
  ]],
  ["Las campanas", "Calcula el movimiento de las losas colgantes.", [
    stone(24, 432, 86), ferry(230, 371, 52, 48, 0, 3.4), fragile(411, 287, 73, .42), ferry(575, 230, 58, 0, 56, 3.1), stone(726, 314, 54), stone(864, 220, 76)
  ]],
  ["El abismo blanco", "Dos impulsos te ayudarán a cruzar los huecos más largos.", [
    stone(22, 408, 90), stone(256, 364, 53), ferry(464, 303, 52, 27, 24, 2.9), stone(660, 227, 55), fragile(790, 274, 42, .38), stone(871, 189, 69)
  ]],
  ["La biblioteca ardiente", "No permanezcas sobre los estantes agrietados.", [
    stone(24, 437, 81), fragile(222, 360, 57, .41), stone(386, 277, 67), fragile(534, 190, 48, .42), ferry(700, 271, 56, 24, 32, 3.2), stone(860, 196, 80)
  ]],
  ["El salón de espejos", "Alterna saltos cortos y largos según la altura.", [
    stone(23, 285, 92), stone(230, 388, 52), fragile(390, 301, 59, .42), ferry(548, 220, 47, 42, 0, 3.1), stone(711, 300, 58), stone(865, 212, 75)
  ]],
  ["La cripta escarlata", "Busca un hueco seguro entre las columnas de llamas.", [
    stone(23, 435, 81), ferry(221, 359, 54, 35, 23, 3.1), stone(396, 276, 52), fragile(554, 348, 49, .4), ferry(706, 246, 48, 24, 28, 3.2), stone(863, 172, 77)
  ]],
  ["El reloj de invierno", "Los ascensores cambian de altura a ritmos distintos.", [
    stone(23, 435, 83), ferry(219, 364, 49, 18, 45, 2.9), stone(383, 300, 54), ferry(525, 237, 49, 19, 52, 3.3), fragile(686, 177, 52, .38), stone(860, 104, 80)
  ]],
  ["La fragua congelada", "Las losas que se rompen requieren movimientos rápidos.", [
    stone(24, 438, 78), fragile(226, 350, 47, .4), fragile(385, 266, 47, .4), stone(541, 178, 52), ferry(696, 253, 55, 30, 29, 2.7), stone(864, 158, 76)
  ]],
  ["El tejado del castillo", "Frena en el aire cuando bajes de las plataformas.", [
    stone(22, 259, 84), stone(228, 337, 56), ferry(394, 394, 49, 28, 20, 2.8), fragile(551, 313, 54, .4), stone(704, 224, 46), stone(866, 146, 74)
  ]],
  ["El laberinto de los ecos", "Aprovecha las paredes para descansar entre saltos.", [
    stone(22, 430, 79), stone(221, 338, 48), ferry(372, 264, 50, 26, 26, 2.7), fragile(518, 341, 53, .42), stone(672, 244, 44), fragile(788, 174, 42, .38), stone(875, 103, 65)
  ]],
  ["La corona de escarcha", "Salta a tiempo y evita la última sucesión de trampas.", [
    stone(22, 435, 73), ferry(220, 352, 43, 36, 20, 2.8), fragile(379, 265, 43, .37), ferry(521, 180, 51, 24, 26, 2.6), stone(658, 252, 50), fragile(783, 165, 41, .36), stone(873, 95, 67)
  ]],
  ["El rescate final", "Solo queda el último guardián. ¡La princesa está aquí!", [
    stone(22, 438, 74), fragile(218, 353, 43, .36), ferry(365, 270, 41, 26, 28, 2.5), fragile(515, 185, 42, .36), ferry(659, 120, 45, 24, 27, 2.7), stone(790, 176, 44), stone(875, 100, 65)
  ]]
];

const tiers = ["Fácil", "Media", "Difícil", "Muy difícil"];
const themes = [
  { wall: "#251c29", dark: "#151323", brick: "#302738", trim: "#816365", side: "#4a3641", bottom: "#271e2e", window: "#24414b", banner: "#6d3444" },
  { wall: "#211e2b", dark: "#121923", brick: "#29313c", trim: "#7d7a87", side: "#44414e", bottom: "#262832", window: "#2e5e62", banner: "#4c425a" },
  { wall: "#332029", dark: "#1c121e", brick: "#3f2b35", trim: "#9a675f", side: "#583b43", bottom: "#351f2a", window: "#553941", banner: "#814044" },
  { wall: "#321921", dark: "#1d101c", brick: "#452633", trim: "#ac6b63", side: "#603740", bottom: "#361e2a", window: "#58343f", banner: "#903b4c" }
];
const tierFor = (i) => i < 3 ? 0 : i < 7 ? 1 : i < 11 ? 2 : 3;
const saveKey = "principe-de-brasas/1";
function readSave() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    const equipped = validSkin(saved?.skin);
    const ownedSkins = Array.isArray(saved?.ownedSkins)
      ? [...new Set(["prince", ...saved.ownedSkins.filter(id => id === validSkin(id))])]
      : [...new Set(["prince", equipped])];
    return {
      cleared: Number.isInteger(saved?.cleared) ? clamp(saved.cleared, 0, rooms.length) : 0,
      falls: Number.isInteger(saved?.falls) && saved.falls >= 0 ? saved.falls : 0,
      seconds: Number.isFinite(saved?.seconds) && saved.seconds >= 0 ? saved.seconds : 0,
      sound: saved?.sound === true,
      coins: Number.isSafeInteger(saved?.coins) && saved.coins >= 0 ? saved.coins : 0,
      storyRewarded: saved?.storyRewarded === true,
      skin: ownedSkins.includes(equipped) ? equipped : "prince",
      ownedSkins,
      allRoomsUnlocked: saved?.allRoomsUnlocked === true,
      battleRewards: Array.isArray(saved?.battleRewards)
        ? saved.battleRewards.filter(id => typeof id === "string" && /^[a-z0-9-]{12,64}$/.test(id)).slice(-100) : []
    };
  } catch {
    return {
      cleared: 0, falls: 0, seconds: 0, sound: false, coins: 0, storyRewarded: false,
      skin: "prince", ownedSkins: ["prince"], allRoomsUnlocked: false, battleRewards: []
    };
  }
}
const saved = readSave();
const adminPowers = { flight: false, instantGuardians: false, invulnerable: false };
let storyReward = 0;
let roomIndex = Math.min(saved.cleared, rooms.length - 1);
let platforms = [];
let walls = [];
let prince;
let phase = "menu";
let sceneTime = 0;
let roomTime = 0;
let time = 0;
let paused = false;
let lastClock = -1;
let exitFrom = 0;
let audio;
let sparks = [];
let gateX = 0;
let gateY = 0;
let lastFrame = 0;
let accumulator = 0;
const keyMap = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  ArrowUp: "jump", KeyW: "jump", Space: "jump", KeyF: "fire", KeyX: "fire"
};
const held = new Map();
let jumpBuffer = 0;
const down = (action) => [...held.values()].includes(action);

function keepProgress() {
  try { localStorage.setItem(saveKey, JSON.stringify(saved)); } catch { /* El navegador puede bloquear el almacenamiento local. */ }
}
function updateWallet() {
  for (const balance of document.querySelectorAll("[data-coins]")) balance.textContent = saved.coins;
  const progress = $("home-progress");
  if (progress) progress.textContent = saved.cleared + " de " + rooms.length + " completadas";
}
function walletChanged() {
  keepProgress();
  updateWallet();
  window.dispatchEvent(new Event("wallet-change"));
}
function adjustCoins(amount) {
  const previous = saved.coins;
  saved.coins = clamp(previous + amount, 0, Number.MAX_SAFE_INTEGER);
  walletChanged();
  return saved.coins - previous;
}
function recordBattleReward(duelId, amount) {
  if (saved.battleRewards.includes(duelId)) return 0;
  saved.battleRewards = [...saved.battleRewards.slice(-99), duelId];
  return adjustCoins(amount);
}
function asTime(seconds) {
  const total = Math.floor(seconds);
  return pad(Math.floor(total / 60)) + ":" + pad(total % 60);
}

const lockIcon = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 5V3.7a2.5 2.5 0 0 1 5 0V5M2.5 5h7v5.5h-7Z"/></svg>';
const checkIcon = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2.3 6 2.3 2.3 5.1-5"/></svg>';
const roomButtons = rooms.map(([name], i) => {
  const button = document.createElement("button");
  button.type = "button";
  button.addEventListener("click", () => {
    if (phase === "menu" && i === 0) beginArrival();
    else enterRoom(i);
  });
  button.title = name;
  $("room-grid").append(button);
  return button;
});

function updateHud() {
  const [name, hint] = rooms[roomIndex];
  const tier = tierFor(roomIndex);
  $("room-count").textContent = pad(roomIndex + 1);
  $("falls").textContent = saved.falls;
  $("progress-label").textContent = saved.cleared + " / " + rooms.length;
  $("progress-track").setAttribute("aria-valuenow", saved.cleared);
  $("progress-track").setAttribute("aria-valuemax", rooms.length);
  $("progress-fill").style.width = saved.cleared / rooms.length * 100 + "%";
  $("detail-name").textContent = name;
  $("detail-hint").textContent = hint;
  $("difficulty").dataset.tier = tier;
  $("difficulty").innerHTML = '<span aria-hidden="true"></span>' + tiers[tier];
  $("pause").disabled = !canPause();
  updateWallet();
  for (const [i, button] of roomButtons.entries()) {
    const blocked = !saved.allRoomsUnlocked && i > saved.cleared;
    const done = i < saved.cleared;
    button.disabled = blocked;
    button.classList.toggle("done", done);
    button.toggleAttribute("data-locked", blocked);
    if (i === roomIndex) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
    button.innerHTML = "<span>" + pad(i + 1) + "</span>" + (done ? checkIcon : blocked ? lockIcon : "");
    button.setAttribute("aria-label", "Habitación " + (i + 1) + ", " + rooms[i][0] +
      (done ? ", superada" : blocked ? ", bloqueada" : ""));
  }
}

const arrow = ' <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
function overlay(kind, focus = true) {
  const panel = $("overlay");
  panel.hidden = !kind;
  panel.classList.toggle("victory", kind === "win");
  if (!kind) return;
  const secondary = $("secondary");
  secondary.hidden = true;
  if (kind === "menu") {
    $("overlay-title").innerHTML = "Príncipe <em>de Brasas</em>";
    $("overlay-text").textContent = "Salta sobre la lava, vence a los guardianes y escapa con la princesa.";
    $("primary").innerHTML = (saved.cleared > 0 && saved.cleared < rooms.length ? "Continuar" : "Jugar") + arrow;
  } else if (kind === "pause") {
    $("overlay-title").textContent = "En pausa";
    $("overlay-text").textContent = rooms[roomIndex][0];
    $("primary").innerHTML = "Continuar" + arrow;
    secondary.textContent = "Reintentar habitación";
    secondary.hidden = false;
  } else {
    $("overlay-title").innerHTML = "¡Sois <em>libres!</em>";
    $("overlay-text").textContent = rooms.length + " habitaciones · " + asTime(saved.seconds) + " · " +
      saved.falls + (saved.falls === 1 ? " caída" : " caídas") + (storyReward ? " · +200 monedas" : "");
    $("primary").innerHTML = "Volver a jugar" + arrow;
  }
  if (focus) $("primary").focus({ preventScroll: true });
}

function syncSound() {
  $("sound").setAttribute("aria-pressed", String(saved.sound));
  const label = saved.sound ? "Silenciar sonido" : "Activar sonido";
  $("sound").title = label;
  $("sound").setAttribute("aria-label", label);
}
function note(frequency, delay, duration, volume = .035, type = "triangle", end = frequency) {
  if (!saved.sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const oscillation = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + delay;
    oscillation.type = type;
    oscillation.frequency.setValueAtTime(frequency, start);
    oscillation.frequency.exponentialRampToValueAtTime(end, start + duration);
    gain.gain.setValueAtTime(.001, start);
    gain.gain.linearRampToValueAtTime(volume, start + .022);
    gain.gain.exponentialRampToValueAtTime(.001, start + duration);
    oscillation.connect(gain);
    gain.connect(audio.destination);
    oscillation.start(start);
    oscillation.stop(start + duration);
  } catch { /* El sonido es opcional. */ }
}

function spawnPrince(x, ground) {
  prince = { x, y: ground.y, vx: 0, vy: 0, face: 1, ground, grace: .09, stride: 0, airJumpAvailable: true };
  jumpBuffer = 0;
  sparks = [];
}

function addWalls(gaps) {
  walls = gaps.map(([left, right, y]) => {
    const width = 32;
    const x = Math.round((left.x0 + left.width + right.x0 - Math.abs(right.dx || 0) - width) / 2);
    return { ...stone(x, y, width), x0: x, y0: y, age: 0, missing: 0, shift: 0, rise: 0 };
  });
  platforms.splice(platforms.length - 1, 0, ...walls);
}

function loadRoom(i) {
  roomIndex = i;
  roomTime = 0;
  resetCombat();
  platforms = rooms[i][2].map((spec) => {
    const p = { ...spec, x0: spec.x, y0: spec.y, age: 0, missing: 0, shift: 0, rise: 0 };
    positionPlatform(p);
    return p;
  });
  const start = platforms[0];
  const end = platforms.at(-1);
  const second = platforms[1];
  addWalls([[start, second, Math.round((start.y + second.y0) / 2) - 6]]);
  gateX = end.x + end.width - 37;
  gateY = end.y;
  spawnPrince(start.x + 24, start);
}

function isPlaying() { return phase === "play" || phase === "arena"; }
function canPause() { return isPlaying() || phase === "intro" || phase === "arena-intro"; }
function acceptsInput() { return canPause() || phase === "fall"; }

function setPhase(next) {
  phase = next;
  sceneTime = 0;
  $("room-card").hidden = next !== "intro";
  $("skip-scene").hidden = next !== "arrival" && next !== "ending";
  $("pause").disabled = !canPause();
  syncTouchControls();
  updateBossHud();
}

function enterRoom(i, entry = true) {
  if (i < 0 || i >= rooms.length || (!saved.allRoomsUnlocked && i > saved.cleared)) return;
  paused = false;
  clearInput();
  overlay(null);
  loadRoom(i);
  setPhase(entry ? "intro" : "play");
  $("pause").setAttribute("aria-label", "Pausar");
  $("transition-id").textContent = "Habitación " + pad(i + 1);
  $("transition-name").textContent = rooms[i][0];
  $("announcement").textContent = "Habitación " + (i + 1) + ", " + rooms[i][0];
  updateHud();
  canvas.focus({ preventScroll: true });
  if (entry) {
    note(146.8, 0, .5, .024);
    note(220, .12, .48, .024);
  }
}

function setPause(next) {
  if (!canPause()) return;
  paused = next;
  clearInput();
  $("pause").setAttribute("aria-label", paused ? "Continuar" : "Pausar");
  overlay(paused ? "pause" : null);
  if (!paused) canvas.focus({ preventScroll: true });
  keepProgress();
}

function lose(reason = "lava") {
  saved.falls++;
  $("falls").textContent = saved.falls;
  $("announcement").textContent = fight ? "Reintentando combate con " + fight.name + "." : "Reintentando " + rooms[roomIndex][0] + ".";
  keepProgress();
  health = 0;
  updateHealth();
  burst(prince.x, reason === "lava" ? LAVA - 3 : prince.y - 18, 29, true);
  setPhase("fall");
  clearInput();
  note(190, 0, .33, .055, "triangle", 48);
}

function clearRoom() {
  exitFrom = prince.x;
  setPhase("exit");
  clearInput();
  saved.cleared = Math.max(saved.cleared, roomIndex + 1);
  if (roomIndex === rooms.length - 1 && !saved.storyRewarded) {
    saved.storyRewarded = true;
    storyReward = 200;
    adjustCoins(200);
  }
  keepProgress();
  updateHud();
  $("announcement").textContent = "Habitación superada.";
  [220, 293.66, 369.99, 440].forEach((n, i) => note(n, i * .1, .48, .038));
}

function beginArrival() {
  storyReward = 0;
  overlay(null);
  clearInput();
  setPhase("arrival");
  $("announcement").textContent = "Prólogo. El príncipe y su novia están juntos cuando una gárgola se la lleva. El príncipe corre a buscarla.";
  playSceneNotes([174.61, 220, 261.63]);
  canvas.focus({ preventScroll: true });
}
function finishEnding() {
  setPhase("won");
  overlay("win");
}
function skipScene() {
  if (phase === "arrival") enterRoom(0);
  else if (phase === "ending") finishEnding();
}

function beginEnding() {
  setPhase("ending");
  $("announcement").textContent = "Final. El príncipe rescata a la princesa y los dos vuelven felices a su casa.";
  playSceneNotes([196, 246.94, 293.66]);
}

function positionPlatform(p) {
  const oldX = p.x;
  const oldY = p.y;
  if (p.period) {
    const tide = Math.sin(roomTime * 2 * Math.PI / p.period + p.phase);
    p.x = p.x0 + p.dx * tide;
    p.y = p.y0 + p.dy * tide;
  }
  p.shift = p.x - oldX;
  p.rise = p.y - oldY;
}

function movePlatforms(dt) {
  for (const p of platforms) {
    positionPlatform(p);
    if (p.missing) {
      p.missing = Math.max(0, p.missing - dt);
      if (!p.missing) p.age = 0;
    } else if (p.age > 0) {
      p.age += dt;
      if (p.age >= p.delay) {
        p.missing = 1.65;
        burst(p.x + p.width / 2, p.y, 12);
        note(175, 0, .15, .025, "triangle", 62);
      }
    }
  }
}

function movePrinceHorizontally(p, distance) {
  const previous = p.x;
  const margin = SIDE_WALL + PLAYER_RADIUS;
  p.x = clamp(previous + distance, margin, W - margin);
  for (const wall of walls) {
    if (p.y <= wall.y + .5) continue;
    const left = wall.x - PLAYER_RADIUS;
    const right = wall.x + wall.width + PLAYER_RADIUS;
    if (previous <= left && p.x > left) p.x = left;
    if (previous >= right && p.x < right) p.x = right;
  }
  if (p.x !== previous + distance) p.vx = 0;
}

function playStep(dt) {
  jumpBuffer = Math.max(0, jumpBuffer - dt);
  roomTime += dt;
  movePlatforms(dt);

  const p = prince;
  if (p.ground?.missing) p.ground = null;
  if (p.ground) {
    movePrinceHorizontally(p, p.ground.shift);
    p.y += p.ground.rise;
    p.grace = .095;
  } else {
    p.grace = Math.max(0, p.grace - dt);
  }

  const direction = Number(down("right")) - Number(down("left"));
  if (direction) p.face = direction;
  const acceleration = direction ? (p.ground ? 3100 : 2300) : (p.ground ? 3600 : 3050);
  p.vx = approach(p.vx, direction * SPEED, acceleration * dt);
  movePrinceHorizontally(p, p.vx * dt);
  if (p.ground && (p.x + PLAYER_RADIUS <= p.ground.x || p.x - PLAYER_RADIUS >= p.ground.x + p.ground.width)) p.ground = null;

  const groundedJump = p.ground || p.grace > 0;
  if (adminPowers.flight) {
    const vertical = Number(down("descend")) - Number(down("jump"));
    if (vertical < 0) p.ground = null;
    p.vy = p.ground ? 0 : vertical * 310;
    p.grace = 0;
    jumpBuffer = 0;
  } else if (jumpBuffer > 0 && (groundedJump || p.airJumpAvailable)) {
    p.vy = groundedJump ? -JUMP : -AIR_JUMP;
    jumpGlow = .42;
    p.ground = null;
    p.grace = 0;
    jumpBuffer = 0;
    if (groundedJump) {
      for (let i = 0; i < 5; i++) particle(p.x, p.y - 1, Math.random() * 42 - 21, -Math.random() * 52, .24, "#aa7e74", 2);
      note(280, 0, .12, .027, "triangle", 475);
    } else {
      p.airJumpAvailable = false;
      if (!motion.matches) {
        for (let i = 0; i < 10; i++) {
          const spread = i / 9 - .5;
          particle(p.x + spread * 29, p.y, spread * 180, 90 - Math.abs(spread) * 100, .25, i % 2 ? "#ffc97f" : "#ff784b", 3);
        }
      }
      note(470, 0, .17, .031, "triangle", 710);
    }
  }
  if (p.ground) {
    p.vy = 0;
    p.stride += Math.abs(p.vx) * dt * .067;
  } else {
    if (!adminPowers.flight) {
      if (!down("jump") && p.vy < -300) p.vy += 1850 * dt;
      p.vy += GRAVITY * dt;
    }
    const previous = p.y;
    p.y += p.vy * dt;
    if (adminPowers.flight) p.y = clamp(p.y, 52, LAVA - 8);
    if (p.vy >= 0) {
      const support = platforms.find((platform) => !platform.missing &&
        p.x + PLAYER_RADIUS > platform.x && p.x - PLAYER_RADIUS < platform.x + platform.width &&
        previous <= platform.y - platform.rise + 1.5 && p.y >= platform.y);
      if (support) {
        if (p.vy > 250) {
          landSquash = .16;
          for (let i = 0; i < 5; i++) particle(p.x, support.y, Math.random() * 78 - 39, -Math.random() * 26, .22, "#ad8079", 2);
          note(105, 0, .07, .016, "triangle", 60);
        }
        p.ground = support;
        p.y = support.y;
        p.vy = 0;
        p.airJumpAvailable = true;
        if (support.delay && support.age === 0) support.age = dt;
      }
    }
  }
  if (p.y >= LAVA) {
    lose();
    return;
  }
  updateCombat(dt);
  if (phase === "fall" || p.ground !== platforms.at(-1) || Math.abs(p.x - gateX) >= 14) return;
  if (!fight) startChallenge();
  else if (!fight.hp) clearRoom();
}

function tick(dt) {
  if (paused) return;
  time += dt;
  sceneTime += dt;
  recoil = Math.max(0, recoil - dt);
  if (heroAttack) {
    heroAttack.age += dt;
    if (heroAttack.age >= combatMoves[heroAttack.id].duration) heroAttack = null;
  }
  hurtTime = Math.max(0, hurtTime - dt);
  jumpGlow = Math.max(0, jumpGlow - dt * 2);
  landSquash = Math.max(0, landSquash - dt * 1.25);
  for (const bit of sparks) {
    bit.x += bit.vx * dt;
    bit.y += bit.vy * dt;
    bit.vy += dt * 320;
    bit.life -= dt;
  }
  sparks = sparks.filter((bit) => bit.life > 0);

  if (isPlaying()) {
    saved.seconds += dt;
    playStep(dt);
  } else if (phase === "arrival" || phase === "ending") {
    advanceCinematic(dt);
  } else if (phase === "intro" && sceneTime > (motion.matches ? .35 : 1.04)) {
    setPhase("play");
  } else if (phase === "challenge" && sceneTime > (motion.matches ? .32 : .64)) {
    enterArena();
  } else if (phase === "arena-intro" && sceneTime > (motion.matches ? .35 : .79)) {
    setPhase("arena");
  } else if (phase === "fall" && sceneTime > .49) {
    const wasInArena = Boolean(fight);
    if (wasInArena) loadArena();
    else loadRoom(roomIndex);
    setPhase(wasInArena ? "arena" : "play");
  } else if (phase === "exit" && sceneTime > (motion.matches ? .45 : .91)) {
    if (roomIndex + 1 < rooms.length) enterRoom(roomIndex + 1);
    else beginEnding();
  }

  const clock = Math.floor(saved.seconds);
  if (clock !== lastClock) {
    lastClock = clock;
    $("clock").textContent = asTime(saved.seconds);
  }
}

function press(source, action) {
  if (held.has(source)) return;
  held.set(source, action);
  if (action === "jump") {
    jumpBuffer = .135;
    recordAdminJump();
  }
}

function syncTouchControls() {
  const enabled = !paused && acceptsInput();
  const activeTouches = new Set();
  for (const [source, action] of held) {
    if (typeof source === "number") activeTouches.add(action);
  }
  for (const button of touchButtons) {
    button.disabled = !enabled;
    button.classList.toggle("active", activeTouches.has(button.dataset.input));
  }
  $("flight-hint").hidden = !adminPowers.flight;
  $("touch-descend").hidden = !adminPowers.flight;
}

function clearInput() {
  held.clear();
  jumpBuffer = 0;
  syncTouchControls();
}

function retry() {
  if (fight) enterArena(false);
  else enterRoom(roomIndex, false);
}

$("primary").addEventListener("click", () => {
  if (paused) setPause(false);
  else if (phase === "won" || (phase === "menu" && saved.cleared === rooms.length)) {
    saved.falls = 0;
    saved.seconds = 0;
    keepProgress();
    beginArrival();
  } else if (phase === "menu") {
    if (roomIndex === 0) beginArrival();
    else enterRoom(roomIndex);
  }
});
$("secondary").addEventListener("click", retry);
$("skip-scene").addEventListener("click", skipScene);
for (const id of ["weapon", "touch-weapon"]) {
  $(id).addEventListener("click", () => {
    swapWeapon();
    if (isPlaying() && !paused) canvas.focus({ preventScroll: true });
  });
}
$("pause").addEventListener("click", () => setPause(!paused));
$("sound").addEventListener("click", () => {
  saved.sound = !saved.sound;
  syncSound();
  keepProgress();
  if (saved.sound) note(349.23, 0, .2);
  if (isPlaying() && !paused) canvas.focus({ preventScroll: true });
});
const fullscreenButton = $("fullscreen");
function setExpanded(active) {
  game.classList.toggle("expanded", active);
  document.body.classList.toggle("game-expanded", active);
  fullscreenButton.setAttribute("aria-pressed", String(active));
  const label = active ? "Salir de pantalla completa" : "Pantalla completa";
  fullscreenButton.setAttribute("aria-label", label);
  fullscreenButton.title = label;
}
fullscreenButton.addEventListener("click", async () => {
  if (document.fullscreenElement === game) {
    await document.exitFullscreen();
  } else if (game.classList.contains("expanded")) {
    setExpanded(false);
  } else {
    if (document.fullscreenEnabled && game.requestFullscreen) {
      try {
        await game.requestFullscreen();
      } catch {
        setExpanded(true);
      }
    } else {
      setExpanded(true);
    }
  }
  if (isPlaying() && !paused) canvas.focus({ preventScroll: true });
});
document.addEventListener("fullscreenchange", () => setExpanded(document.fullscreenElement === game));
window.addEventListener("keydown", (event) => {
  if ($("admin-dialog").open) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === "Escape" && game.classList.contains("expanded") && !document.fullscreenElement) {
    event.preventDefault();
    if (!event.repeat) setExpanded(false);
    return;
  }
  if (event.code === "Escape" && (phase === "arrival" || phase === "ending")) {
    event.preventDefault();
    if (!event.repeat) skipScene();
    return;
  }
  if (event.code === "Escape" && canPause()) {
    event.preventDefault();
    if (!event.repeat) setPause(!paused);
    return;
  }
  if (paused || !acceptsInput()) return;
  if (event.code === "KeyQ" && !event.repeat) {
    event.preventDefault();
    swapWeapon();
    return;
  }
  if (event.code === "KeyR" && !event.repeat) {
    event.preventDefault();
    retry();
    return;
  }
  const action = keyMap[event.code] ||
    (adminPowers.flight && ["ArrowDown", "KeyS"].includes(event.code) ? "descend" : null);
  if (!action || (event.target instanceof HTMLButtonElement && event.code === "Space")) return;
  event.preventDefault();
  if (!event.repeat) press(event.code, action);
});
window.addEventListener("keyup", (event) => held.delete(event.code));
function suspendInput() {
  if (canPause() && !paused) setPause(true);
  else clearInput();
}
window.addEventListener("blur", suspendInput);
document.addEventListener("visibilitychange", () => {
  lastFrame = 0;
  if (document.hidden) suspendInput();
});
window.addEventListener("pagehide", () => {
  suspendInput();
  keepProgress();
});
game.querySelector(".touch-controls").addEventListener("contextmenu", (event) => event.preventDefault());
for (const button of touchButtons) {
  button.addEventListener("keydown", event => {
    if (event.repeat && ["Enter", "Space"].includes(event.code)) event.preventDefault();
  });
  button.addEventListener("click", event => {
    if (event.detail !== 0 || !acceptsInput() || paused) return;
    press("button-action", button.dataset.input);
    held.delete("button-action");
    syncTouchControls();
  });
  button.addEventListener("pointerdown", (event) => {
    if (button.disabled || event.button !== 0) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    press(event.pointerId, button.dataset.input);
    syncTouchControls();
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    button.addEventListener(type, (event) => {
      held.delete(event.pointerId);
      syncTouchControls();
    });
  }
}

// Ilustración del escenario y los personajes.
const backdrop = new Image();
backdrop.src = "mazmorra.png";
const embers = Array.from({ length: 66 }, (_, i) => ({
  x: (i * 563.3) % W, y: (i * 213.7) % 276, speed: 14 + i % 7 * 5, size: 1 + i % 3
}));
const rect = (x, y, width, height, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
};
function poly(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}
function wash(x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
function shade(top, bottom, y = 0, height = H) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, y, W, height);
}

function arch(x, floor, width, height, color) {
  const y = floor - height;
  poly([[x, floor], [x, y + 20], [x + 5, y + 10], [x + width * .25, y + 4],
    [x + width / 2, y], [x + width * .75, y + 4], [x + width - 5, y + 10],
    [x + width, y + 20], [x + width, floor]], color);
}

function dungeon(theme) {
  rect(0, 0, W, H, theme.dark);
  if (backdrop.complete && backdrop.naturalWidth) {
    const sourceHeight = backdrop.naturalWidth * H / W;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(backdrop, 0, (backdrop.naturalHeight - sourceHeight) * .44, backdrop.naturalWidth, sourceHeight, 0, 0, W, H);
    rect(0, 0, W, H, ["#1b152223", "#0b26392e", "#4718252e", "#4c162d47"][tierFor(roomIndex)]);
  } else {
    shade(theme.dark, theme.wall);
    for (let i = 0; i < 14; i++) {
      for (let j = -1; j < 13; j++) {
        const x = j * 85 + i % 2 * 42;
        rect(x, i * 35, 82, 32, (i * 7 + j * 11) % 5 === 0 ? theme.brick : theme.wall);
      }
    }
    for (const x of [89, 326, 564, 801]) {
      arch(x, 331, 75, 171, theme.dark);
      arch(x + 6, 325, 63, 157, theme.window);
      for (let i = 1; i < 4; i++) rect(x + i * 18, 189, 4, 137, theme.dark);
      for (const y of [236, 281]) rect(x, y, 75, 4, theme.dark);
    }
  }
  shade("#08061214", "#1d0c1c9c");
  wash(465, H + 90, 565, "#eb482931");
  for (const x of [43, 918]) torch(x, 237);
}
function torch(x, y) {
  const flicker = Math.sin(time * 14 + x) * 3 + Math.sin(time * 24) * 2;
  wash(x, y - 9, 67 + flicker, "#fc772b52");
  rect(x - 4, y, 8, 12, "#52323a");
  rect(x - 5, y + 2, 10, 3, "#a36b59");
  poly([[x - 5, y], [x - 7, y - 7], [x - 3, y - 13], [x + 1, y - 22 + flicker],
    [x + 5, y - 12], [x + 7, y - 6], [x + 4, y]], "#f77a3f");
  poly([[x - 3, y - 3], [x + 1, y - 13 + flicker * .6], [x + 4, y - 5], [x + 2, y]], "#ffdb8b");
}
function lava() {
  const wave = (x) => LAVA + Math.sin(x / 40 + time * 3.6) * 1.7;
  shade("#ff8e4a", "#b82434", LAVA + 3, H - LAVA - 3);
  wash(475, LAVA + 29, 327, "#ff8f4350");
  for (let x = 0; x < W; x += 4) {
    const y = wave(x);
    rect(x, y - 1, 4, 3, "#ffbb72");
    rect(x, y + 2, 4, 5, "#f8804a");
  }
  for (let i = 0; i < 53; i++) {
    const x = ((i * 127.03 + time * (24 + i % 7 * 4)) % (W + 70)) - 65;
    const y = LAVA + 9 + (i * 21.3) % 38;
    rect(x, y, 8 + i % 7 * 5, 2, i % 4 ? "#ffba675f" : "#fff29a91");
  }
  ctx.globalAlpha = .68;
  for (const b of embers) {
    const y = LAVA - (b.y + b.speed * time) % 287;
    const x = b.x + Math.sin(time * .9 + b.x) * 13;
    rect(x, y, b.size, b.size, b.size > 2 ? "#ffb562" : "#d26b57");
  }
  ctx.globalAlpha = 1;
}

function drawStone(p, theme) {
  if (p.missing) return;
  const { x, y, width } = p;
  const offset = p.age ? Math.sin(time * 75) * Math.min(2.4, p.age * 7) : 0;
  const left = x + offset;
  if (p.period && !p.dy) {
    const start = p.x0 - p.dx + width / 2;
    rect(start, y + 11, 2 * p.dx, 2, "#8499a26b");
    for (const edge of [start, start + p.dx * 2]) rect(edge - 2, y + 9, 5, 6, "#a1aab07a");
  }
  if (p.period && p.dy) {
    rect(p.x0 + width / 2, p.y0 - p.dy + 3, 2, p.dy * 2 + 9, "#a6b2ab65");
  }
  ctx.save();
  ctx.globalAlpha = .9;
  poly([[left, y + 2], [left + width, y + 2], [left + width - 3, y + 20],
    [left + width - 14, y + 24], [left + 8, y + 24], [left + 2, y + 18]], theme.bottom);
  ctx.restore();
  const tile = 22;
  for (let k = 0; k < width; k += tile) {
    const span = Math.min(tile, width - k);
    rect(left + k + 1, y + 4, span - 2, 12 + (k % 3) * 2, theme.side);
    rect(left + k + 3, y + 6, Math.max(1, span - 8), 3, theme.trim + "63");
    if (span > 7) rect(left + k + 4, y + 13, span - 6, 2, theme.bottom);
  }
  rect(left, y, width, 4, p.period ? "#a7c1b4" : p.delay ? "#df9177" : theme.trim);
  rect(left + 3, y, width - 6, 1, "#fff0cc8c");
  if (p.delay) {
    for (let i = 10; i + 10 < width; i += 27) {
      const color = p.age > .18 ? "#ff995f" : "#241824";
      poly([[left + i, y + 1], [left + i + 4, y + 1], [left + i + 2, y + 8],
        [left + i + 7, y + 10], [left + i + 5, y + 18], [left + i + 4, y + 12], [left + i, y + 9]], color);
    }
  }
}

function drawWall(x, y, width, bottom, theme) {
  rect(x, y, width, bottom - y, theme.bottom);
  for (let row = 0, top = y + 4; top < bottom; row++, top += 18) {
    const seam = row % 2 ? width * .65 : width * .34;
    const height = Math.min(16, bottom - top);
    rect(x + 1, top, seam - 2, height, theme.side);
    rect(x + seam + 1, top, width - seam - 2, height, theme.brick);
    rect(x + 2, top + 1, width - 5, 1, theme.trim + "75");
  }
  rect(x, y, width, 4, theme.trim);
  rect(x + 2, y + 1, width - 4, 1, "#ffe0b187");
  rect(x + width - 2, y + 4, 2, bottom - y - 4, theme.dark);
}
function drawDoor(x, y, open, entrance = false, glow = true) {
  if (glow) wash(x, y - 31, 71 + open * 19, entrance ? "#659ba14b" : "#ffb56770");
  const rim = entrance ? "#56535e" : "#80605f";
  arch(x - 28, y, 56, 69, "#241925");
  arch(x - 25, y, 50, 66, rim);
  arch(x - 19, y, 38, 59, entrance ? "#161928" : "#311b29");
  if (!entrance) {
    arch(x - 16, y - 2, 32, 55, open > .04 ? "#ffc479" : "#5b3331");
    const leaf = Math.round(29 * (1 - open));
    if (leaf > 0) {
      arch(x - 15, y - 1, leaf, 54, "#49252b");
      for (let i = 4; i < leaf - 2; i += 6) rect(x - 15 + i, y - 38, 2, 37, "#70413c");
      rect(x - 16, y - 17, leaf, 3, "#845647");
      if (leaf > 9) rect(x - 18 + leaf, y - 28, 3, 5, "#ffbf77");
    }
  } else {
    const lift = 38 * open;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 17, y - 49, 34, 48);
    ctx.clip();
    for (const dx of [-12, -4, 4, 12]) rect(x + dx - 1, y - 48 - lift, 3, 47, "#899099");
    for (const dy of [14, 35]) rect(x - 16, y - dy - lift, 32, 3, "#6d7580");
    ctx.restore();
  }
  rect(x - 29, y - 2, 58, 3, entrance ? "#77717a" : "#bd8a70");
}
function sprite(x, y, face, mode, stride, princess = false, reach = 0, smile = false, skinId = saved.skin, attack = null) {
  if (!princess && drawSkin(ctx, skinId, x, y, face, mode, stride, 50, attack)) return;
  ctx.save();
  const air = mode === "air";
  const running = mode === "run";
  const walking = mode === "walk" || running;
  const frame = walking ? Math.sin(stride) : 0;
  const sway = motion.matches ? 0 : Math.sin(time * 8 + x * .02);
  ctx.translate(Math.round(x), Math.round(y - Math.abs(frame) * (running ? 4 : 2)));
  ctx.scale(face, 1);
  if (running) ctx.rotate(.13);
  const edge = "#291a28";
  const skin = princess ? "#ffd2a0" : "#f2bc92";
  const hair = princess ? "#c88052" : "#593840";
  const cape = princess ? "#9c4060" : "#ae4051";
  const garment = princess ? "#e17b9a" : "#46969c";
  const shine = princess ? "#ffc4bd" : "#83c3b2";
  const leg = walking ? Math.round(frame * (running ? 9 : 6)) : air ? 5 : 0;
  if (princess) {
    poly([[-9,-22],[-5,-28],[7,-23],[13,0],[-13,0]], edge);
    poly([[-6,-23],[6,-22],[10,-2],[-10,-2]], garment);
    poly([[-3,-19],[4,-19],[6,-3],[-5,-3]], shine);
    rect(-10 + leg * .4, -2, 7, 2, "#663849");
    rect(3 - leg * .4, -2, 7, 2, "#663849");
  } else {
    poly([[1,-24],[-7,-28],[-11,-22],[-17-Math.abs(frame)*4,-6+sway],[-5,-9]], edge);
    poly([[-6,-25],[-9,-19],[-15-Math.abs(frame)*4,-8+sway],[-4,-12],[0,-21]], cape);
    rect(-6 - leg, -12, 6, air ? 7 : 10, "#323039");
    rect(1 + leg, -12, 6, 10, "#373745");
    rect(-7 - leg, air ? -6 : -4, 8, 4, "#33232e");
    rect(1 + leg, air ? -5 : -4, 9, 4, "#33232e");
    rect(-6 - leg, air ? -6 : -4, 6, 2, "#ad7463");
    rect(2 + leg, air ? -5 : -4, 7, 2, "#ad7463");
  }
  rect(-7, -27, 15, 16, edge);
  rect(-5, -26, 11, 13, garment);
  rect(-4, -25, 4, 8, shine);
  rect(-5, -16, 11, 3, princess ? "#ae4d70" : "#533342");
  rect(-1, -16, 4, 3, "#ffd17e");
  const arm = air ? -4 : -Math.round(leg / 3);
  if (reach) {
    ctx.save();
    ctx.translate(7, -22);
    ctx.rotate(-reach * 1.65);
    rect(-2, -2, 14, 6, edge);
    rect(0, -1, 8, 4, garment);
    rect(8, -1, 4, 4, skin);
    ctx.restore();
  } else {
    rect(6 + arm, -24, 5, 8, edge);
    rect(7 + arm, -23, 4, 6, garment);
    rect(7 + arm, -18, 4, 4, skin);
  }
  if (princess) {
    rect(-10, -39, 7, 18, edge);
    rect(-8, -38, 5, 15, hair);
    rect(-8, -34, 2, 11, "#e8aa6f");
  }
  poly([[-8,-41],[-4,-44],[5,-43],[9,-39],[9,-35],[11,-32],[8,-27],[1,-25],[-7,-27]], edge);
  poly([[-5,-38],[5,-40],[7,-37],[7,-34],[9,-32],[6,-31],[6,-28],[1,-27],[-4,-30]], skin);
  poly([[-7,-41],[4,-42],[7,-39],[2,-39],[-2,-36],[-3,-32],[-7,-33]], hair);
  rect(-5, -40, 7, 1, princess ? "#eca570" : "#976353");
  rect(-4, -34, 3, 3, skin);
  rect(-1, -31, 4, 2, princess ? "#e59d80" : "#d58f6b");
  rect(3, -36, 3, 1, hair);
  rect(4, -34, 2, 2, "#382432");
  if (smile) trace([[2,-30],[3,-29],[5,-30]], "#773e48", 1);
  else rect(3, -29, 2, 1, "#93575b");
  rect(-6, -43, 13, 4, "#e8aa53");
  rect(-7, -46, 3, 5, "#ffdb85");
  rect(-1, -48, 3, 7, "#ffdb85");
  rect(5, -46, 3, 5, "#ffdb85");
  rect(0, -43, 2, 2, "#ad4f59");
  ctx.restore();
}

function particle(x, y, vx, vy, life, color, size) {
  sparks.push({ x, y, vx, vy, life, max: life, color, size });
}
function burst(x, y, count, fire = false) {
  const colors = fire ? ["#ffe094", "#fd9755", "#ea574f"] : ["#a47b72", "#6e4c51", "#d89483"];
  for (let i = 0; i < count; i++) {
    particle(x, y, (Math.random() - .5) * 190, -90 - Math.random() * (fire ? 220 : 105),
      .2 + Math.random() * .38, colors[i % colors.length], 2 + i % 4);
  }
}
function drawParticles() {
  for (const bit of sparks) {
    ctx.globalAlpha = bit.life / bit.max;
    rect(bit.x, bit.y, bit.size, bit.size, bit.color);
  }
  ctx.globalAlpha = 1;
}

function closingShutters(amount) {
  const height = Math.round(H / 2 * clamp(amount, 0, 1));
  if (!height) return;
  rect(0, 0, W, height, "#130e18");
  rect(0, H - height, W, height, "#130e18");
  rect(0, height - 2, W, 2, "#734040");
  rect(0, H - height, W, 2, "#734040");
}

function drawDungeon() {
  const theme = themes[tierFor(roomIndex)];
  dungeon(theme);
  drawHolidayBackground(ctx, time, motion.matches);
  drawWall(0, 0, SIDE_WALL, LAVA, theme);
  drawWall(W - SIDE_WALL, 0, SIDE_WALL, LAVA, theme);
  for (const wall of walls) drawWall(wall.x, wall.y, wall.width, LAVA, theme);
  const start = platforms[0];
  const entry = phase === "intro" ? ease(sceneTime / .62) : phase === "menu" ? 0 : 1;
  const opening = phase === "exit" || phase === "challenge" ? ease(sceneTime / .45) : fight && !fight.hp ? ease(fight.defeat / .48) : 0;
  drawDoor(fight ? 97 : start.x + 24, start.y, entry, true);
  drawDoor(gateX, gateY, opening);
  for (const p of platforms) {
    if (!walls.includes(p)) drawStone(p, theme);
    if (!p.missing) holidayPlatform(ctx, p.x, p.y, p.width);
  }
  lava();
  drawHazards();
  drawShots();
  drawGuardian();
  drawParticles();

  if (phase === "intro") {
    ctx.globalAlpha = ease((sceneTime - .19) / .4);
    const walk = ease((sceneTime - .23) / .85);
    sprite(start.x + 10 + walk * 14, start.y, 1, walk < 1 ? "walk" : "rest", sceneTime * 18);
    ctx.globalAlpha = 1;
    if (!motion.matches) closingShutters(1 - ease(sceneTime / .45));
    $("room-card").style.opacity = ease(sceneTime / .22) * (1 - ease((sceneTime - .7) / .33));
  } else if (phase === "arena-intro") {
    drawHero();
    if (!motion.matches) closingShutters(1 - ease(sceneTime / .34));
  } else if (phase === "exit" || phase === "challenge") {
    ctx.globalAlpha = 1 - ease((sceneTime - .38) / .29);
    sprite(mix(exitFrom, gateX + 2, ease(sceneTime / .59)), gateY, 1, "walk", sceneTime * 18);
    ctx.globalAlpha = 1;
    if (!motion.matches) closingShutters(ease((sceneTime - (phase === "exit" ? .59 : .34)) / .3));
  } else if (phase !== "fall") {
    drawHero();
  } else {
    rect(0, 0, W, H, "rgba(246,99,69," + Math.max(0, .19 - sceneTime) + ")");
  }
}

function hills(offset, bottom, color, points) {
  const line = points.map(([x, y]) => [x, y + offset]);
  poly([[0, bottom], ...line, [W, bottom]], color);
}
const CINEMATIC_LENGTH = 60;
const HARBOR_ARRIVAL_LENGTH = 12;
const passage = (elapsed, start, end) => ease((elapsed - start) / (end - start));

const sceneNotes = {
  arrival: [
    [6, [196, 246.94, 293.66]],
    [13, [164.81, 130.81, 98]],
    [19, [130.81, 146.83, 174.61]],
    [29, [146.83, 196, 261.63]],
    [46, [164.81, 220, 293.66]],
    [55, [130.81, 164.81, 220]]
  ],
  ending: [
    [6, [196, 261.63, 329.63]],
    [8, [261.63, 329.63, 392, 523.25]],
    [21, [293.66, 349.23, 440]],
    [39, [261.63, 329.63, 440]],
    [51, [349.23, 440, 523.25, 698.46]]
  ]
};

function playSceneNotes(notes) {
  notes.forEach((pitch, i) => note(pitch, i * .21, .86, .031));
}

function advanceCinematic(dt) {
  const previous = sceneTime - dt;
  for (const [moment, notes] of sceneNotes[phase]) {
    if (previous < moment && sceneTime >= moment) playSceneNotes(notes);
  }
  if (sceneTime + 1e-8 < CINEMATIC_LENGTH) return;
  if (phase === "arrival") enterRoom(0);
  else finishEnding();
}

function sceneCamera(zoom, x, y) {
  ctx.save();
  if (motion.matches) return;
  const halfWidth = W / (2 * zoom);
  const halfHeight = H / (2 * zoom);
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-clamp(x, halfWidth, W - halfWidth), -clamp(y, halfHeight, H - halfHeight));
}

function sceneCaption(text, y, opacity) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.font = "italic 39px Georgia";
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff2d9";
  ctx.shadowColor = "#1e1529";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  ctx.fillText(text, W / 2, y);
  ctx.restore();
}

function sceneFinish(fade) {
  const vignette = ctx.createLinearGradient(0, 0, 0, H);
  vignette.addColorStop(0, "#171120a8");
  vignette.addColorStop(.19, "#17112000");
  vignette.addColorStop(.76, "#17112000");
  vignette.addColorStop(1, "#17112093");
  rect(0, 0, W, H, vignette);
  if (motion.matches) return;
  rect(0, 0, W, 15, "#14101b");
  rect(0, H - 15, W, 15, "#14101b");
  if (fade > 0) {
    ctx.save();
    ctx.globalAlpha = fade;
    rect(0, 0, W, H, "#14101b");
    ctx.restore();
  }
}

function drawBirds(elapsed, startX, startY) {
  const t = motion.matches ? 0 : elapsed;
  ctx.save();
  ctx.strokeStyle = "#442e42b8";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const x = startX + t * 30 - i * 26;
    const y = startY + (i % 2 ? 14 : 0) + i * 3 + Math.sin(t * 3 + i) * 4;
    const wing = 4 + Math.sin(t * 9 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - wing);
    ctx.quadraticCurveTo(x - 4, y - wing, x, y);
    ctx.quadraticCurveTo(x + 4, y - wing, x + 10, y - wing - 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSmoke(x, y, t) {
  ctx.save();
  ctx.fillStyle = "#e5c3ae";
  for (let i = 0; i < 6; i++) {
    const rise = (t * .39 + i / 6) % 1;
    ctx.globalAlpha = .22 * Math.sin(rise * Math.PI);
    ctx.beginPath();
    ctx.ellipse(x + rise ** 2 * 72, y - rise * 53, 4 + rise * 23, 3 + rise * 8, -.12, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawHomeExterior(t, doorOpen, dusk) {
  const sky = dusk ? "#4c2b43" : "#4b5c78";
  shade(sky, dusk ? "#ee956d" : "#f4bd86", 0, 399);
  wash(728, 216, 233, "#ffb36b85");
  ctx.fillStyle = "#ffd395";
  ctx.beginPath();
  ctx.arc(728, 216, 58, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 12; i++) {
    const x = (i * 197.2 + t * (3 + i % 4)) % 1090 - 110;
    const y = 66 + i * 37 % 189;
    rect(x, y, 36 + i % 5 * 19, 3, "#f6b38c50");
    rect(x + 12, y - 3, 22 + i % 3 * 14, 3, "#f6b38c39");
  }
  hills(0, H, "#a4626c", [[0,282],[109,230],[214,267],[314,279],[444,242],[545,295],[640,261],[755,310],[858,273],[960,292]]);
  hills(0, H, "#754654", [[0,327],[111,301],[185,314],[292,288],[414,340],[525,304],[636,345],[729,322],[835,336],[960,296]]);
  hills(0, H, "#50333f", [[0,388],[128,333],[264,353],[407,350],[530,402],[656,382],[760,354],[840,367],[960,339]]);
  for (let i = 0; i < 43; i++) {
    const x = (i * 158.55) % W;
    const y = 382 + (i * 8.31) % 21;
    const height = 8 + i * 11 % 25;
    poly([[x, y - height], [x - height * .31, y], [x + height * .31, y]], "#573642");
  }

  rect(0, 414, W, H - 414, "#302129");
  rect(0, 417, W, 10, "#9a654d");
  rect(0, 428, W, 10, "#6a4642");
  for (let i = 0; i < 47; i++) {
    const x = i * 83.3 % W;
    const y = 442 + i * 23.4 % 78;
    rect(x, y, 11 + i % 5 * 6, 3, i % 3 ? "#57383a" : "#704844");
  }

  const houseX = 30;
  rect(houseX, 228, 286, 186, "#332430");
  rect(houseX + 9, 232, 269, 181, "#553b42");
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      const x = houseX + 9 + j * 29 + (i % 2) * 8;
      const y = 239 + i * 19;
      rect(x, y, 27, 16, (i + j) % 3 ? "#61444a" : "#6e4b4d");
    }
  }
  drawSmoke(98, 149, t);
  rect(87, 157, 24, 75, "#402d39");
  rect(83, 151, 31, 7, "#6f4a50");
  poly([[11,237],[112,172],[257,179],[327,232],[327,242],[14,244]], "#392735");
  poly([[23,232],[116,179],[251,184],[312,230]], "#754651");
  for (let i = 0; i < 6; i++) {
    const y = 189 + i * 8;
    rect(113 - i * 15, y, 145 + i * 25, 2, "#8c5660");
  }
  for (const x of [58, 264]) {
    arch(x, 320, 31, 51, "#342430");
    arch(x + 4, 316, 23, 42, "#c17456");
    rect(x + 14, 286, 3, 31, "#55383e");
    rect(x + 3, 299, 25, 3, "#55383e");
  }
  drawDoor(179, 416, doorOpen);
  drawBirds(t % 18, 492, 163);
  for (let i = 0; i < 21; i++) {
    const x = (i * 223.5 + Math.sin(t + i) * 12) % W;
    const y = 408 - (i * 29.3 + t * (5 + i % 4)) % 148;
    rect(x, y, 2, 2, i % 3 ? "#efb98399" : "#ffdc92");
  }
}

function drawIsland(elapsed, arriving, showCaption = true) {
  const t = motion.matches || !showCaption ? 0 : elapsed;
  const push = arriving ? passage(elapsed, 4.4, 10.9) : 1 - passage(elapsed, 2.4, 7.8);
  sceneCamera(1 + .24 * push, 480 + 230 * push, 260 + 65 * push);
  const skyTop = arriving ? "#183841" : "#292443";
  const skyBottom = arriving ? "#d4a87c" : "#efa781";
  shade(skyTop, skyBottom, 0, 397);
  const sunX = arriving ? 239 : 234;
  const sunY = arriving ? 157 : 231;
  wash(sunX, sunY, 197, "#ffc9944f");
  ctx.fillStyle = "#ffd7a2";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 43, 0, TAU);
  ctx.fill();
  drawBirds(elapsed, arriving ? 362 : 462, arriving ? 153 : 140);
  for (let i = 0; i < 12; i++) {
    const x = (i * 127.7 + t * (3 + i % 4)) % (W + 100) - 80;
    const y = 53 + i * 39 % 176;
    rect(x, y, 22 + i % 5 * 22, 3, "#ffddad51");
    rect(x + 10, y - 3, 17 + i % 5 * 12, 3, "#ffddad25");
  }
  hills(0, 358, "#52616b", [[0,328],[104,301],[201,319],[303,293],[429,327],[550,289],[684,316],[814,295],[960,309]]);
  shade("#425c68", "#1c2a43", 332, H - 332);
  for (let i = 0; i < 80; i++) {
    const x = (i * 121.7 + t * (5 + i % 5 * 2)) % W;
    const y = 340 + i * 25.4 % 179;
    rect(x, y, 7 + i % 7 * 5, 2, i % 3 ? "#a2cdd34d" : "#ffcf947d");
  }

  for (let i = 0; i < 30; i++) {
    const y = 338 + i * 5.8;
    const reach = 14 + i * 4;
    const x = sunX + Math.sin(i * 5.9 + t * 2) * reach;
    rect(x - reach / 2, y, reach, 2, i % 3 ? "#ffb97737" : "#ffd7a66b");
  }

  poly([[462,396],[492,373],[542,347],[590,334],[638,311],[690,318],[739,296],[824,311],
    [889,296],[960,315],[960,465],[782,473],[606,443],[509,431]], "#342d41");
  poly([[462,396],[492,373],[542,347],[590,334],[638,311],[690,318],[739,296],[824,311],
    [889,296],[960,315],[960,382],[765,381],[609,396],[540,409]], "#4d4b4c");
  poly([[460,391],[534,388],[596,374],[689,355],[839,351],[960,354],[960,374],
    [840,368],[692,371],[600,391],[520,401],[461,402]], "#ab805d");
  for (let i = 0; i < 33; i++) {
    const x = 525 + i * 92.3 % 440;
    const y = 325 + i * 31.3 % 45;
    const h = 5 + i % 8 * 3;
    poly([[x,y-h],[x-4,y],[x+5,y]], i % 2 ? "#575b50" : "#3c484b");
  }

  for (let i = 0; i < 17; i++) {
    const x = 545 + i * 61.6 % 415;
    const y = 408 + i * 23.7 % (24 + (x - 545) * .07);
    const span = 12 + i % 6 * 7;
    poly([[x,y],[x+span,y-3],[x+span-8,y+1],[x+5,y+3]], i % 2 ? "#46394d" : "#534254");
  }

  rect(712, 249, 154, 108, "#392e40");
  rect(721, 252, 134, 102, "#664850");
  rect(729, 258, 117, 87, "#775355");
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      rect(722 + col * 26 + row % 2 * 6, 256 + row * 18, 22, 15, (row + col) % 3 ? "#705054" : "#805a5a");
    }
  }
  drawSmoke(832, 190, t);
  rect(824, 191, 15, 35, "#523c45");
  rect(821, 189, 21, 5, "#785359");
  poly([[694,252],[749,207],[830,210],[881,253]], "#433041");
  poly([[705,248],[751,213],[828,216],[868,248]], "#a45e5e");
  rect(739, 218, 80, 3, "#c4826b");
  rect(729, 228, 109, 3, "#b97964");
  rect(717, 239, 136, 3, "#b97964");
  rect(740, 270, 18, 27, "#392e40");
  rect(743, 272, 12, 21, "#ffc98c");
  rect(829, 267, 22, 32, "#392e40");
  rect(832, 270, 16, 25, "#ffc98c");
  rect(748, 272, 2, 21, "#ae6f5a");
  rect(839, 270, 2, 25, "#ae6f5a");
  const door = arriving ? passage(elapsed, 9.85, 10.75)
    : 1 - passage(elapsed, .6, 1.5);
  if (door > 0) {
    ctx.save();
    ctx.globalAlpha = door * .62;
    poly([[783,355],[812,355],[835,371],[745,373]], "#ffc685");
    ctx.restore();
  }
  drawDoor(798, 355, door, false, door > .35);

  rect(365, 393, 171, 11, "#583c40");
  rect(365, 392, 171, 4, "#d49b6c");
  for (const x of [371, 407, 452, 495]) {
    rect(x, 393, 8, 38, "#483540");
    rect(x, 386, 6, 15, "#95644f");
  }

  rect(480, 356, 4, 37, "#5a4149");
  rect(476, 355, 12, 4, "#6f5050");
  wash(484, 365, 26 + Math.sin(t * 5) * 3, "#ffbf7962");
  rect(479, 360, 10, 12, "#402c38");
  rect(481, 362, 6, 7, "#ffd49c");

  const sailing = arriving ? passage(elapsed, .48, 5.35) : passage(elapsed, 5.6, 9.9);
  const boatX = arriving ? mix(-100, 410, sailing) : mix(410, -85, sailing);
  const boatY = 423 + Math.sin(t * 5) * 2.6;
  const direction = arriving ? 1 : -1;
  const wake = Math.sin(sailing * Math.PI);
  drawWake(boatX, boatY, direction, wake, t);
  if (arriving) drawLanding(elapsed, boatX, boatY);
  else {
    drawDeparture(elapsed, boatX, boatY, false);
    drawDeparture(elapsed, boatX, boatY, true);
  }
  drawBoat(boatX, boatY, direction, t);
  ctx.restore();

  const openingFade = 1 - passage(elapsed, 0, arriving ? 1.15 : .65);
  const closingFade = arriving ? passage(elapsed, 11.18, HARBOR_ARRIVAL_LENGTH) : 0;
  const nextShotFade = arriving ? closingFade : passage(elapsed, 8.7, 10);
  sceneFinish(showCaption ? Math.max(openingFade, nextShotFade) : 0);
  if (showCaption) {
    const opacity = arriving ? passage(elapsed, .9, 2.0) * (1 - passage(elapsed, 4.15, 5.2))
      : passage(elapsed, 6.85, 7.65) * (1 - passage(elapsed, 8.65, 9.5));
    sceneCaption(arriving ? "La isla de las brasas" : "Rumbo a casa", 110, opacity);
  }
}

function harborPath(x) {
  return mix(392, 355, ease((x - 500) / 200));
}

function drawLanding(elapsed, boatX, boatY) {
  const start = 5.55;
  const landed = 6.42;
  const deckX = boatX - 22;
  if (elapsed < start) {
    sprite(deckX, boatY - 10, 1, "rest", 0);
  } else if (elapsed < landed) {
    const hop = clamp((elapsed - start) / (landed - start), 0, 1);
    const y = mix(boatY - 10, 392, hop) - Math.sin(hop * Math.PI) * 35;
    sprite(mix(deckX, 466, hop), y, 1, "air", 0);
  } else {
    const x = 466 + 302 * passage(elapsed, landed, 9.64) + 30 * passage(elapsed, 10.46, 11.63);
    const waiting = elapsed >= 9.64 && elapsed < 10.46;
    ctx.globalAlpha = 1 - passage(elapsed, 11.08, 11.63);
    sprite(x, harborPath(x), 1, waiting ? "rest" : "run", x / 4.2);
    ctx.globalAlpha = 1;
  }
}

function drawDeparture(elapsed, boatX, boatY, princess) {
  const delay = princess ? .54 : 0;
  const local = elapsed - delay;
  const boarding = 3.99;
  const aboard = 4.9;
  const seat = princess ? 48 : 20;
  ctx.globalAlpha = passage(local, .28, 1.03);
  if (local < boarding) {
    const x = mix(798, 463, passage(local, .54, boarding));
    sprite(x, harborPath(x), -1, "walk", x / 6.2, princess, 0, true);
  } else if (local < aboard) {
    const hop = clamp((local - boarding) / (aboard - boarding), 0, 1);
    const y = mix(392, boatY - 10, hop) - Math.sin(hop * Math.PI) * 27;
    sprite(mix(463, boatX + seat, hop), y, -1, "air", 0, princess, 0, true);
  } else {
    sprite(boatX + seat, boatY - 10, -1, "rest", 0, princess, 0, true);
  }
  ctx.globalAlpha = 1;
}

function drawWake(x, y, direction, strength, t) {
  for (let i = 0; i < 13; i++) {
    const offset = (i * 16 + t * 29) % 204;
    const width = (10 + i % 4 * 9) * strength;
    const rippleX = x - direction * (46 + offset);
    const rippleY = y + (i % 2 ? -1 : 1) * (5 + offset * .13) + 13;
    rect(rippleX - width / 2, rippleY, width, 2, i % 3 ? "#98c5cc87" : "#ffe3b9a0");
  }
}

function drawBoat(x, y, direction, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction, 1);
  poly([[-71,-13],[68,-13],[49,11],[-48,10]], "#372938");
  poly([[-61,-9],[59,-9],[44,6],[-45,6]], "#a46553");
  rect(-49, -7, 100, 3, "#d89b71");
  rect(-38, 1, 77, 2, "#77494c");
  ctx.translate(18, 0);
  rect(21, -90, 4, 80, "#4d3943");

  const wind = Math.sin(t * 5.6) * 5;
  poly([[25,-88],[-11,-58+wind],[-17,-36],[24,-39]], "#f2cf9d");
  poly([[24,-75],[-3,-55+wind],[-10,-39],[24,-40]], "#c99277");
  poly([[23,-89],[5,-88+wind],[12,-83+wind],[23,-82]], "#af5e61");
  ctx.restore();
}

function timedCaption(text, t, start, end) {
  const opacity = passage(t, start, start + .9) * (1 - passage(t, end - .9, end));
  if (opacity > 0) sceneCaption(text, 88, opacity);
}

function storySprite(x, y, size, face, mode, stride, princess, reach, smile) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  sprite(0, 0, face, mode, stride, princess, reach, smile);
  ctx.restore();
}

function drawStoryGargoyle(x, y, size, age, carrying) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  wash(0, 1, 84, "#a491e04d");
  drawGargoyle(metal("#61567b", "#d4c3f6"), "#e7d0ff", motion.matches ? 0 : age, .3);
  if (carrying) {
    sprite(-38, 42, -1, "air", 0, true, .5);
    trace([[-17, 7], [-22, 18], [-37, 21]], "#252033", 9);
    trace([[-17, 6], [-22, 17], [-37, 20]], "#9082a8", 4);
    trace([[-37, 20], [-40, 23], [-43, 21]], "#bfb1d2", 2);
  }
  ctx.restore();
}

function drawAbduction(t) {
  const approach = passage(t, 1.5, 6.7);
  const descend = passage(t, 9.7, 15.8);
  const escape = passage(t, 16, 23);
  const chase = passage(t, 18.5, 26.4);
  const guardX = mix(907, 525, descend) + 480 * escape;
  const guardY = mix(119, 365, descend) - 207 * escape;
  const hurry = t >= 18.5;
  const anxious = passage(t, 12, 14.8);
  const princeX = mix(252, 415, approach) - 30 * anxious + 559 * chase;
  const princessX = mix(312, 477, approach);
  const bond = passage(t, 6, 8.3) * (1 - passage(t, 11, 12));
  const camera = passage(t, 16.3, 25);
  sceneCamera(1.17, 505 + camera * 143, 326);
  drawHomeExterior(motion.matches ? 0 : t, 0, true);

  if (t < 15.8) {
    ellipse(princessX, 421, 22, 4, "#311e2e8c");
    const alert = t >= 12;
    storySprite(princessX, 418, 1.38, alert || approach < 1 ? 1 : -1,
      approach < 1 ? "walk" : "rest", princessX / 5, true, alert ? .62 : bond * .6, !alert);
  }
  ellipse(princeX, 421, 23, 4, "#311e2e8c");
  storySprite(princeX, 418, 1.38, 1, hurry ? "run" : approach < 1 ? "walk" : "rest",
    hurry ? t * 19 : princeX / 5, false, t >= 15.8 && !hurry ? .62 : bond * .6, t < 12);
  if (t >= 9.7) {
    const size = mix(.64, 1.42, descend) - .42 * escape;
    drawStoryGargoyle(guardX, guardY, size, t, t >= 15.8);
  }
  ctx.restore();

  sceneFinish(Math.max(1 - passage(t, 0, 1.1), passage(t, 25, 26)));
  timedCaption("Una tarde juntos, frente a su casa.", t, 1.5, 8.5);
  timedCaption("¡Una gárgola se lleva a la princesa!", t, 14.8, 19.2);
  timedCaption("¡Voy a buscarte!", t, 20, 25.3);
}

function drawPursuit(t) {
  const ambient = motion.matches ? 0 : t;
  shade("#282c48", "#bd756d", 0, 379);
  wash(710, 183, 162, "#ffc09566");
  ellipse(710, 183, 34, 34, "#ffd49b");
  hills(0, 437, "#5a465f", [[0, 343], [183, 251], [300, 310], [451, 286], [656, 329], [792, 278], [960, 304]]);
  shade("#4a506e", "#292b48", 349, H - 349);
  for (let i = 0; i < 29; i++) {
    rect((i * 193 + ambient * 24) % W, 359 + i * 19 % 158, 19 + i % 5 * 9, 2, "#efb3a76a");
  }
  drawWall(0, 410, 452, H, themes[1]);
  drawWall(572, 410, W - 572, H, themes[1]);
  for (const x of [115, 322, 623, 829]) {
    rect(x, 380, 6, 31, "#66444f");
    rect(x - 3, 377, 12, 5, "#a37370");
  }
  const flight = passage(t, 0, 14);
  drawStoryGargoyle(mix(590, 997, flight), mix(205, 137, flight) + Math.sin(ambient * 2) * 8, .74, t, true);
  const princeX = 162 + clamp(t / 14, 0, 1) * 769;
  const jumping = princeX > 426 && princeX < 599;
  const jump = jumping ? Math.sin((princeX - 426) / 173 * Math.PI) * 69 : 0;
  if (!motion.matches && !jumping) {
    for (let i = 0; i < 4; i++) {
      rect(princeX - 23 - (t * 76 + i * 11) % 46, 404 - i * 2, 3 + i, 2, "#d29a8891");
    }
  }
  storySprite(princeX, 409 - jump, 1.42, 1, jumping ? "air" : "run", t * 19, false, 0, false);

  sceneFinish(Math.max(1 - passage(t, 0, 1), passage(t, 13, 14)));
  timedCaption("El príncipe corre tras ella hacia el puerto.", t, 1.1, 7.3);
  timedCaption("La gárgola vuela hacia la Isla de las Brasas.", t, 8.2, 13.8);
}

function drawRoyalCell(t) {
  const theme = themes[3];
  const opening = passage(t, 3.4, 6.5);
  const leave = passage(t, 15, 18.6);
  const meets = passage(t, 7, 12);
  const princessX = mix(649 - 68 * meets, 326, leave);
  const princeX = mix(350 + 198 * meets, 304, leave);
  const camera = passage(t, 6.2, 12.5);
  sceneCamera(1 + .23 * camera, 520, 315);

  shade("#151321", "#403040");
  for (let y = 0, row = 0; y < 406; y += 37, row++) {
    for (let x = -44 + row % 2 * 44, col = 0; x < W; x += 88, col++) {
      rect(x, y, 85, 34, (row * 3 + col) % 4 ? "#30263a" : "#392b40");
      rect(x + 1, y + 1, 83, 2, "#483549");
    }
  }
  arch(637, 319, 112, 162, "#614a55");
  arch(645, 315, 96, 153, "#1a3149");
  wash(698, 224, 89, "#8dccd04b");
  ellipse(695, 219, 21, 21, "#e5cea6");
  poly([[649, 305], [736, 305], [808, 408], [569, 408]], "#83bdc223");
  for (const x of [659, 677, 713, 730]) rect(x, 203, 4, 108, "#473845");
  rect(644, 307, 100, 8, "#735964");
  drawWall(278, 0, 40, 406, theme);
  drawWall(799, 0, 40, 406, theme);
  rect(0, 409, W, H - 409, "#2c1f2c");
  for (let x = 0; x < W; x += 48) rect(x + 1, 410, 45, 10, x % 96 ? "#563644" : "#65434b");
  drawDoor(350, 409, opening, true);
  torch(396, 279);
  torch(766, 279);

  const walking = (leave > 0 && leave < 1) || (meets > 0 && meets < 1);
  const reunion = passage(t, 10.4, 12.2) * (1 - passage(t, 14.2, 15));
  if (opening > 0) {
    ctx.globalAlpha = passage(t, 5, 7) * (1 - passage(t, 18.3, 19));
    sprite(princeX, 408, leave > 0 ? -1 : 1, walking ? "walk" : "rest", princeX / 5, false, reunion, meets > .5);
    ctx.globalAlpha = 1;
  }
  sprite(princessX, 408, -1, walking ? "walk" : "rest", princessX / 5, true, reunion, meets > .5);

  ctx.restore();
  sceneFinish(Math.max(1 - passage(t, 0, 1.2), passage(t, 17.9, 19)));
  timedCaption("Por fin, juntos.", t, 8, 17.8);
}

function drawCrossing(t) {
  const move = motion.matches ? 0 : t;
  const travel = passage(t, 0, 12);
  shade("#4c395e", "#f5a982", 0, 350);
  wash(746, 184, 197, "#ffae6c9e");
  ellipse(746, 184, 36, 36, "#ffe8ad");
  for (let i = 0; i < 13; i++) {
    const x = (i * 91 + move * 4) % (W + 90) - 70;
    rect(x, 105 + i * 19 % 164, 40 + i % 4 * 19, 3, "#fce0c44a");
  }
  hills(0, 350, "#514a69", [[0,307],[129,252],[277,294],[402,265],[650,309],[785,271],[960,304]]);
  shade("#555f83", "#25263f", 317, H - 317);
  for (let i = 0; i < 64; i++) {
    const y = 322 + i * 41 % 194;
    const x = (i * 143.7 + move * (6 + y * .025)) % (W + 80) - 40;
    rect(x, y, 11 + i % 8 * 5, 2, i % 3 ? "#96b6ce64" : "#ffd3aa86");
  }

  const boatX = mix(555, 290, travel);
  const boatY = 438 + Math.sin(move * 2.8) * 3;
  drawWake(boatX, boatY, -1, .68, move);
  ctx.save();
  ctx.translate(boatX, boatY);
  ctx.scale(1.7, 1.7);
  const wave = passage(t, 2.6, 4) * (1 - passage(t, 6.3, 8));
  sprite(8, -11, t < 8 ? 1 : -1, "rest", 0, false, wave * .22, true);
  sprite(35, -11, -1, "rest", 0, true, wave * .5, true);
  drawBoat(0, 0, -1, move);
  ctx.restore();

  sceneFinish(Math.max(1 - passage(t, 0, 1), passage(t, 11, 12)));
  timedCaption("Juntos, rumbo a casa.", t, 2, 10.8);
}

function drawHomecoming(t) {
  const walk = passage(t, .3, 8.1);
  const door = passage(t, 7.5, 10.6);
  const inside = passage(t, 9.1, 13.5);
  const princeX = mix(722, 203, walk) - 25 * inside;
  const princessX = mix(763, 239, walk) - 60 * inside;
  const walking = walk < 1 || inside > 0;
  sceneCamera(1.18, mix(574, 353, walk), 325);
  drawHomeExterior(motion.matches ? 0 : t, door, false);
  ctx.globalAlpha = 1 - passage(t, 11.4, 12.65);
  storySprite(princeX, 418, 1.43, walking ? -1 : 1, walking ? "walk" : "rest",
    princeX / 5, false, walking ? 0 : .54, true);
  ctx.globalAlpha = 1 - passage(t, 12.5, 13.65);
  storySprite(princessX, 418, 1.43, -1, walking ? "walk" : "rest", princessX / 5, true, .5, true);
  ctx.restore();

  sceneFinish(Math.max(1 - passage(t, 0, 1), passage(t, 13.2, 14)));
  timedCaption("¡Por fin en casa!", t, 5.2, 12.6);
}

function drawHomeInterior(t, caption) {
  const flicker = motion.matches || !caption ? 0 : Math.sin(t * 11) * 6;
  shade("#392940", "#7d484d");
  for (let y = 124; y < 398; y += 37) {
    rect(0, y, W, 2, "#5e3a43");
    rect(0, y + 2, W, 1, "#935858");
  }
  for (const x of [70, 418, 872]) {
    rect(x, 0, 28, 401, "#54343d");
    rect(x + 4, 0, 4, 401, "#8c594f");
  }
  rect(0, 399, W, H - 399, "#56363d");
  for (let y = 401; y < H; y += 22) {
    rect(0, y, W, 2, "#362733");
    rect(0, y + 2, W, 1, "#a46756");
  }

  arch(125, 373, 226, 189, "#422e3e");
  arch(145, 370, 186, 168, "#251e30");
  rect(116, 367, 243, 32, "#5b3e47");
  rect(117, 367, 241, 6, "#ac7064");
  wash(235, 350, 183 + flicker * 2, "#ff8c447c");
  poly([[178,369],[193,332],[207,345],[230,297-flicker],[242,329],[258,314],
    [278,344],[287,370]], "#f48654");
  poly([[198,369],[219,348],[234,329-flicker],[244,353],[257,341],[269,369]], "#ffd696");
  rect(172, 369, 120, 6, "#6a3c39");

  arch(660, 315, 154, 155, "#523546");
  arch(670, 306, 134, 133, "#ab7f83");
  ellipse(751, 213, 23, 23, "#ffdfac");
  arch(672, 307, 132, 44, "#7a697d");
  rect(732, 181, 7, 125, "#85595e");
  rect(670, 249, 134, 5, "#85595e");
  rect(655, 308, 165, 9, "#a77063");

  ellipse(642, 420, 217, 25, "#412a37");
  ellipse(642, 417, 207, 21, "#92535b");
  ellipse(642, 416, 191, 16, "#bd7b74");
  const meet = passage(t, 0, 2.7);
  const hug = passage(t, 2, 4.5);
  const princeX = mix(533, 583, meet);
  const princessX = mix(651, 625, meet);
  const mode = meet < 1 ? "walk" : "rest";
  storySprite(princeX, 419, 2.23, 1, mode, princeX / 6, false, hug * .28, true);
  storySprite(princessX, 419, 2.23, -1, mode, princessX / 6, true, hug * .32, true);

  rect(729, 376, 8, 45, "#432d38");
  rect(794, 376, 8, 45, "#432d38");
  rect(719, 371, 94, 8, "#a96f58");
  rect(750, 355, 14, 16, "#e5ba95");
  rect(776, 355, 14, 16, "#e5ba95");
  rect(754, 358, 7, 3, "#a76757");
  rect(780, 358, 7, 3, "#a76757");

  sceneFinish(caption ? 1 - passage(t, 0, 1) : 0);
  if (caption) timedCaption("A salvo y juntos otra vez.", t, 2.5, 9.1);
}

function drawCinematic() {
  if (phase === "won") drawHomeInterior(9, false);
  else if (phase === "arrival") {
    if (sceneTime < 26) drawAbduction(sceneTime);
    else if (sceneTime < 40) drawPursuit(sceneTime - 26);
    else drawIsland((sceneTime - 40) * HARBOR_ARRIVAL_LENGTH / 20, true);
  } else if (sceneTime < 10) drawRoyalCell(sceneTime * 19 / 10);
  else if (sceneTime < 25) drawIsland((sceneTime - 10) * 10 / 15, false);
  else if (sceneTime < 37) drawCrossing(sceneTime - 25);
  else if (sceneTime < 51) drawHomecoming(sceneTime - 37);
  else drawHomeInterior(sceneTime - 51, true);
}

function frame(now) {
  if (!lastFrame) lastFrame = now;
  const elapsed = (now - lastFrame) / 1000;
  lastFrame = now;
  if ($("story-view").hidden) {
    accumulator = 0;
    requestAnimationFrame(frame);
    return;
  }
  if (phase === "arrival" || phase === "ending") {
    accumulator = 0;
    if (!document.hidden) tick(elapsed);
  } else {
    accumulator += Math.min(.08, elapsed);
    while (accumulator >= STEP) {
      tick(STEP);
      accumulator -= STEP;
    }
  }
  if (phase === "arrival" || phase === "ending" || phase === "won") drawCinematic();
  else drawDungeon();
  requestAnimationFrame(frame);
}
loadRoom(roomIndex);
updateHud();
syncSound();
updateWeapon();
overlay("menu", false);
syncTouchControls();
requestAnimationFrame(frame);
