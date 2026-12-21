"use strict";

const skinCatalog = [
  { id: "prince", name: "Príncipe clásico", detail: "El héroe de Brasas" },
  { id: "winter", name: "Navidad", detail: "Jersey de copos y espada", file: "skins/jersey-navideno.png", crop: [22, 4, 163, 247], backgroundSeeds: [[105, 228]] },
  { id: "blue", name: "Caballero azul", detail: "Capucha, máscara y espada", file: "skins/caballero-azul.png", crop: [72, 0, 500, 640], backgroundSeeds: [[320, 630]] }
];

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
    try { skinTextures.set(skin.id, makeSkinTexture(image, skin.crop, skin.backgroundSeeds)); }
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

function drawSkin(painter, id, x, y, face, mode, stride, height = 50) {
  const texture = skinTextures.get(id);
  if (!texture) return false;
  const width = height * texture.width / texture.height;
  const walking = mode === "walk" || mode === "run";
  const step = walking ? Math.sin(stride) : 0;
  painter.save();
  painter.translate(x, y - Math.abs(step) * (mode === "run" ? 4 : 2));
  painter.scale(-face, 1);
  painter.rotate(mode === "air" ? -.08 : step * .055);
  painter.imageSmoothingEnabled = false;
  painter.drawImage(texture, -width / 2, -height, width, height);
  painter.restore();
  return true;
}
