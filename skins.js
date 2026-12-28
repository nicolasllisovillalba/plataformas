"use strict";

const skinCatalog = [
  { id: "prince", name: "Príncipe clásico", detail: "Brasas · Ataque a distancia", price: 0, moves: ["ember"] },
  { id: "winter", name: "Andrea", detail: "Puñetazos y patadas", price: 100, moves: ["punch", "kick"], file: "skins/jersey-navideno.png", crop: [22, 4, 163, 247], backgroundSeeds: [[105, 228]] },
  { id: "blue", name: "Halfbloodwiz", detail: "Espada · Combo de tres golpes", price: 200, moves: ["sword", "swordBackhand", "swordThrust"], file: "skins/caballero-azul.png", crop: [72, 0, 500, 640], backgroundSeeds: [[320, 630], [452, 0]] }
];

const combatMoves = {
  ember: { id: "ember", name: "Brasas", cooldown: .23, duration: .15, range: 0, damage: 1, tint: "#ffd38c" },
  punch: { id: "punch", name: "Puños", cooldown: .26, windup: .045, duration: .2, range: 69, level: 29, damage: 3, tint: "#ffd198" },
  kick: { id: "kick", name: "Patada", cooldown: .36, windup: .075, duration: .28, range: 89, level: 23, damage: 4, tint: "#9ce3ff" },
  sword: { id: "sword", name: "Espada", swordStyle: "cut", cooldown: .37, windup: .085, duration: .3, range: 108, level: 29, damage: 5, tint: "#bfe5ff" },
  swordBackhand: { id: "swordBackhand", name: "Espada", swordStyle: "backhand", cooldown: .31, windup: .066, duration: .27, range: 103, level: 27, damage: 5, tint: "#a9eaff" },
  swordThrust: { id: "swordThrust", name: "Espada", swordStyle: "thrust", cooldown: .45, windup: .105, duration: .37, range: 124, level: 28, damage: 6, tint: "#e5f7ff" }
};

function equippedMove(id, sequence = 0) {
  const { moves } = skinCatalog.find(skin => skin.id === validSkin(id));
  return combatMoves[moves[sequence % moves.length]];
}

function strikePoint(actor, attack, x, y) {
  const move = combatMoves[attack.id];
  if (!move.range || attack.landed || attack.age < move.windup || attack.age > move.windup + .105) return null;
  const edge = actor.x + attack.face * move.range;
  const start = actor.x + attack.face * 7;
  return {
    x: Math.max(Math.min(start, edge), Math.min(Math.max(start, edge), x)),
    y: Math.max(actor.y - move.level - 23, Math.min(actor.y - move.level + 23, y))
  };
}

const skinTextures = new Map();
function validSkin(id) {
  return skinCatalog.some(skin => skin.id === id) ? id : "prince";
}

// Recorta la imagen al dibujarla y trata el blanco conectado al marco como fondo.
// Los blancos interiores (ojos, máscara, ropa) siguen siendo opacos.
function makeSkinTexture(image, crop, backgroundSeeds = []) {
  const [x, y, width, height] = crop;
  const texture = document.createElement("canvas");
  texture.width = width;
  texture.height = height;
  const painter = texture.getContext("2d", { willReadFrequently: true });
  painter.drawImage(image, x, y, width, height, 0, 0, width, height);
  const pixels = painter.getImageData(0, 0, width, height);
  const rgba = pixels.data;
  const visited = new Uint8Array(width * height);
  const pending = new Int32Array(width * height);
  let head = 0;
  let tail = 0;
  function add(index) {
    if (visited[index]) return;
    visited[index] = 1;
    const offset = index * 4;
    if (rgba[offset] < 235 || rgba[offset + 1] < 235 || rgba[offset + 2] < 235) return;
    pending[tail++] = index;
    rgba[offset + 3] = 0;
  }
  for (let row = 0; row < height; row++) {
    add(row * width);
    add(row * width + width - 1);
  }
  for (const [px, py] of backgroundSeeds) add((py - y) * width + px - x);
  while (head < tail) {
    const i = pending[head++];
    if (i % width) add(i - 1);
    if (i % width < width - 1) add(i + 1);
    if (i >= width) add(i - width);
    if (i < width * (height - 1)) add(i + width);
  }
  painter.putImageData(pixels, 0, 0);
  return texture;
}

function requestSkin(skin, source = skin.file) {
  if (!skin.file) return;
  const image = new Image();
  image.onload = () => {
    try {
      const texture = makeSkinTexture(image, skin.crop, skin.backgroundSeeds);
      skinTextures.set(skin.id, texture);
    }
    catch {
      // Los navegadores pueden restringir la lectura de imágenes desde file://.
      const texture = document.createElement("canvas");
      texture.width = skin.crop[2];
      texture.height = skin.crop[3];
      texture.getContext("2d").drawImage(image, ...skin.crop, 0, 0, texture.width, texture.height);
      skinTextures.set(skin.id, texture);
    }
    window.dispatchEvent(new Event("skin-ready"));
  };
  image.src = source;
}
if (location.protocol === "file:") {
  // Usa los mismos PNG en forma de datos locales: Chrome protege los píxeles
  // de las imágenes cargadas directamente desde otros archivos file://.
  const localAssets = document.createElement("script");
  localAssets.src = "skins/datos-locales.js";
  localAssets.onload = () => skinCatalog.forEach(skin => requestSkin(skin, window.localSkinImages[skin.id]));
  localAssets.onerror = () => skinCatalog.forEach(skin => requestSkin(skin));
  document.head.append(localAssets);
} else skinCatalog.forEach(skin => requestSkin(skin));

function skinPart(painter, texture, points, pivotX, pivotY, angle, dx = 0, dy = 0) {
  const { width, height } = texture;
  const px = pivotX * width;
  const py = pivotY * height;
  painter.save();
  painter.translate(px + dx * width, py + dy * height);
  painter.rotate(angle);
  painter.translate(-px, -py);
  painter.beginPath();
  points.forEach(([x, y], i) => {
    if (i) painter.lineTo(x * width, y * height);
    else painter.moveTo(x * width, y * height);
  });
  painter.closePath();
  painter.clip();
  painter.drawImage(texture, 0, 0);
  painter.restore();
}

function drawSkin(painter, id, x, y, face, mode, stride, height = 50, attack = null) {
  const texture = skinTextures.get(id);
  if (id === "blue") {
    drawHalfbloodwiz(painter, texture, x, y, face, mode, stride, height, attack);
    return true;
  }
  if (!texture) return false;
  const width = height * texture.width / texture.height;
  const walking = mode === "walk" || mode === "run";
  const step = walking ? Math.sin(stride) : 0;
  const move = attack && combatMoves[attack.id];
  const effort = move ? Math.sin(Math.PI * Math.min(1, attack.age / move.duration)) : 0;
  const jump = mode === "air";
  painter.save();
  painter.translate(x, y - Math.abs(step) * (mode === "run" ? 4 : 2));
  painter.scale(-face, 1);
  painter.rotate(jump ? -.06 : step * .025);
  painter.imageSmoothingEnabled = false;
  if (!walking && !jump && !effort) {
    painter.drawImage(texture, -width / 2, -height, width, height);
  } else {
    painter.translate(-width / 2, -height);
    painter.scale(width / texture.width, height / texture.height);
    const belt = .624;
    const split = .52;
    const kick = move?.id === "kick" ? effort : 0;
    const punch = move?.id === "punch" ? effort : 0;
    skinPart(painter, texture,
      [[split,belt-.02],[1,belt-.02],[1,1],[split-.02,1],[split+.02,belt+.19]],
      .57, belt, -step * .2 - jump * .2 - kick * .2, 0, jump ? -.035 : 0);
    skinPart(painter, texture,
      [[0,belt-.022],[split+.03,belt-.022],[split+.02,belt+.19],[split-.02,1],[0,1]],
      .48, belt, step * .23 + jump * .24 + kick * 1.05, 0, -kick * .075);
    skinPart(painter, texture, [[0,0],[1,0],[1,belt+.035],[0,belt+.035]], .53, belt,
      step * .04 - punch * .12, -.115 * punch, 0);
    if (punch > .32) {
      skinPart(painter, texture, [[.11,.53],[.31,.53],[.36,.63],[.28,.685],[.10,.66]],
        .27, .57, -.2 * punch, -.22 * punch, -.057 * punch);
    }
  }
  painter.restore();
  return true;
}

function drawWeaponTrail(painter, x, y, facing, attack) {
  const move = attack && combatMoves[attack.id];
  if (!move || attack.age >= move.duration) return;
  const progress = attack.age / move.duration;
  const strength = Math.sin(progress * Math.PI);
  painter.save();
  painter.translate(x, y);
  painter.scale(facing, 1);
  painter.globalAlpha *= strength;
  painter.strokeStyle = move.tint;
  painter.lineCap = "round";
  if (move.swordStyle) {
    drawHalfbloodwizTrail(painter, move, attack.age);
  } else if (move.id === "ember") {
    painter.fillStyle = move.tint;
    painter.fillRect(20, -25, 7 + strength * 9, 4);
  } else if (move.id === "punch") {
    painter.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      painter.beginPath();
      painter.moveTo(20 + i * 5, -34 + i * 6);
      painter.lineTo(32 + 22 * strength + i * 5, -34 + i * 6);
      painter.stroke();
    }
  } else {
    painter.lineWidth = 3;
    const swing = .57;
    painter.beginPath();
    painter.ellipse(21, -move.level, move.range * .67, 20, .09, -swing + progress * swing, swing + progress * .65);
    painter.stroke();
  }
  painter.restore();
}
